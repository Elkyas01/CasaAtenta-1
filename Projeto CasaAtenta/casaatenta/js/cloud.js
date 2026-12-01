/*
 * CasaAtenta - cloud.js
 * CAMADA CLOUD (servidor na UE).
 *
 * No sistema real: API REST + PostgreSQL + serviço de alertas. Aqui as
 * "tabelas" ficam em memória, mas seguem o modelo de dados do relatório
 * (secção 7.2): casas, dispositivos, eventos, rotinas, alertas, utilizadores.
 *
 *  - Recebe do gateway (MQTT/TLS): alertas, eventos-chave e resumos.
 *  - Serviço de alertas: notifica o "círculo de cuidado" e ESCALA para o
 *    contacto seguinte se ninguém confirmar um alerta crítico a tempo.
 *  - Deteta o gateway offline (sem "heartbeat" há mais de 15 min).
 *  - Envia comandos para casa: modo (normal/visita/ausente/pausa) e limiares.
 *  - RGPD: retenção limitada, exportação e apagamento de dados, registo de acessos.
 */

class Cloud {
  /**
   * @param {object} dados  { casaId, casa: {nome, tratamento, idade, localidade}, contactos: [...] }
   *                        (vêm de casas.js; numa cloud real viriam da base de dados)
   */
  constructor(wan, clock, { casaId, casa, contactos }) {
    this.wan = wan; this.clock = clock; this.casaId = casaId;
    this.casa = { id: casaId, nome: casa.nome, tratamento: casa.tratamento, idade: casa.idade, localidade: casa.localidade };
    this.contactos = contactos.map(c => ({ ...c, canais: [...c.canais] }));
    Debug.log('cloud', `casa ${casaId} carregada (${this.casa.tratamento}, ${this.contactos.length} contactos)`);
    this.cfg = { ...CONFIG_PADRAO };
    this.cfgVersion = 0; this.modeVersion = 0; this.pendingMode = null;
    this.retencaoDias = 90;

    this.eventos = [];
    this.alertas = [];
    this.resumoHora = {};
    this.resumoDia = {};
    this.rotina = null;
    this.estado = null;
    this.lastHeartbeat = null;
    this.dispositivos = [];
    this.notificacoes = [];
    this.auditoria = [];
    this.gwOfflineAlert = null;
    this.version = 0;

    wan.subscribe(`casaatenta/${casaId}/#`, (topic, p) => this.onMessage(topic, p));
  }

  now() { return this.clock.now(); }
  bump() { this.version++; }
  audit(user, acao, detalhe = '') {
    Debug.info('cloud', `registo de acesso: ${user} -> ${acao} ${detalhe}`);
    this.auditoria.unshift({ ts: this.now(), user, acao, detalhe });
    if (this.auditoria.length > 200) this.auditoria.pop();
  }

  // ------------------------------------------------------------ entrada (gateway -> cloud)
  onMessage(topic, p) {
    const sub = topic.split('/').slice(2).join('/');
    Debug.log('cloud', `recebido ${sub}`);
    switch (sub) {
      case 'estado':
        this.estado = p;
        this.lastHeartbeat = this.now();
        if (this.pendingMode && p.modo === this.pendingMode) this.pendingMode = null;
        if (this.gwOfflineAlert) { this.normalize(this.gwOfflineAlert, 'voltou'); this.gwOfflineAlert = null; }
        break;
      case 'alertas':
        this.newAlert({ id: p.id, tipo: p.tipo, gravidade: p.gravidade, params: p.params, ts: p.ts, aprendizagem: p.aprendizagem });
        break;
      case 'alertas/fim': {
        const a = this.alertas.find(x => x.id === p.id);
        if (a) this.normalize(a, p.motivo, p.ts);
        break;
      }
      case 'eventos':
        this.eventos.push({ ts: p.ts, tipo: p.tipo, params: p.params || {} });
        break;
      case 'resumo_hora':
        (this.resumoHora[p.data] ||= Array(24).fill(null))[p.hora] = p;
        break;
      case 'resumo_dia':
        this.resumoDia[p.data] = p;
        break;
      case 'rotina':
        this.rotina = p;
        break;
      case 'dispositivos':
        this.dispositivos = p.lista;
        break;
      default:
        return; // config/set e modo/set são comandos nossos
    }
    this.bump();
  }

  // ------------------------------------------------------------ serviço de alertas
  newAlert(a) {
    const alert = { ...a, estado: 'novo', nivel: 0, lastEscalation: this.now(), normalizado: false, historico: [] };
    this.alertas.unshift(alert);
    Debug.info('cloud', `alerta recebido: ${alert.tipo} (${alert.gravidade}) id=${alert.id}`);
    if (!alert.aprendizagem && alert.gravidade !== 'info') this.notify(alert, 1);
    this.bump();
    return alert;
  }

  normalize(a, motivo, ts = this.now()) {
    if (a.normalizado) return;
    a.normalizado = true; a.normalizadoEm = ts; a.motivoFim = motivo;
    Debug.info('cloud', `alerta ${a.id} normalizado (${motivo})`);
    this.bump();
  }

  /** Envia a notificação aos contactos de um nível do círculo de cuidado. */
  notify(alert, nivel) {
    const dest = this.contactos.filter(c => c.ativo && c.nivel === nivel);
    if (!dest.length) { Debug.log('cloud', `não há contactos ativos no nível ${nivel}`); return false; }
    alert.nivel = nivel;
    alert.lastEscalation = this.now();
    for (const c of dest) {
      // Avisos: só push/e-mail (sem custo de SMS). Críticos: todos os canais.
      const canais = alert.gravidade === 'critico' ? c.canais : c.canais.filter(x => x !== 'sms');
      for (const canal of canais) {
        Debug.info('cloud', `notificação ${canal.toUpperCase()} -> ${c.nome} (nível ${nivel}): ${alert.tipo}`);
        this.notificacoes.unshift({ ts: this.now(), para: c.nome, canal, alertId: alert.id, tipo: alert.tipo, gravidade: alert.gravidade, params: alert.params, nivel });
      }
    }
    if (this.notificacoes.length > 300) this.notificacoes.length = 300;
    alert.historico.push({ ts: this.now(), acao: 'notificado', nivel });
    return true;
  }

  ack(id, user) {
    const a = this.alertas.find(x => x.id === id);
    if (!a || a.estado !== 'novo') return;
    a.estado = 'visto'; a.vistoPor = user; a.vistoEm = this.now();
    a.historico.push({ ts: this.now(), acao: 'visto', user });
    this.audit(user, 'audit.ack', a.tipo);
    this.bump();
  }

  resolve(id, user) {
    const a = this.alertas.find(x => x.id === id);
    if (!a || a.estado === 'resolvido') return;
    a.estado = 'resolvido'; a.resolvidoPor = user; a.resolvidoEm = this.now();
    a.historico.push({ ts: this.now(), acao: 'resolvido', user });
    this.audit(user, 'audit.resolve', a.tipo);
    this.bump();
  }

  openAlerts() { return this.alertas.filter(a => a.estado !== 'resolvido' && !a.normalizado && !a.aprendizagem && a.gravidade !== 'info'); }

  /** Estado geral mostrado à família: ok / atencao / alerta. */
  overall() {
    const open = this.openAlerts();
    if (open.some(a => a.gravidade === 'critico')) return 'alerta';
    if (open.length) return 'atencao';
    return 'ok';
  }

  // ------------------------------------------------------------ comandos (cloud -> gateway)
  setMode(modo, user) {
    this.modeVersion++;
    this.pendingMode = modo;
    this.wan.publish(`casaatenta/${this.casaId}/modo/set`, { modo, version: this.modeVersion, por: user }, { retain: true });
    this.audit(user, 'audit.mode', modo);
    this.bump();
  }

  saveConfig(partial, user) {
    this.cfg = { ...this.cfg, ...partial };
    this.cfgVersion++;
    this.wan.publish(`casaatenta/${this.casaId}/config/set`, { config: this.cfg, version: this.cfgVersion }, { retain: true });
    this.audit(user, 'audit.config', '');
    this.bump();
  }

  setContact(id, patch, user) {
    const c = this.contactos.find(x => x.id === id);
    if (!c) return;
    Object.assign(c, patch);
    this.audit(user, 'audit.contact', c.nome);
    this.bump();
  }

  /** Convidar um novo contacto para o círculo de cuidado. */
  addContact(dados, user) {
    const id = Math.max(0, ...this.contactos.map(c => c.id)) + 1;
    const contacto = { id, ativo: true, ...dados };
    this.contactos.push(contacto);
    this.audit(user, 'audit.invite', contacto.nome);
    this.bump();
    return contacto;
  }

  removeContact(id, user) {
    const c = this.contactos.find(x => x.id === id);
    if (!c) return;
    this.contactos = this.contactos.filter(x => x.id !== id);
    this.audit(user, 'audit.remove', c.nome);
    this.bump();
  }

  // ------------------------------------------------------------ RGPD
  exportData(user) {
    this.audit(user, 'audit.export', '');
    this.bump();
    return {
      exportadoEm: new Date(this.now()).toISOString(),
      casa: this.casa, contactos: this.contactos, configuracao: this.cfg,
      eventos: this.eventos, alertas: this.alertas, resumosDiarios: this.resumoDia,
      resumosHorarios: this.resumoHora, rotina: this.rotina, dispositivos: this.dispositivos,
      registoAcessos: this.auditoria,
    };
  }

  deleteHistory(user) {
    this.eventos = []; this.resumoHora = {};
    this.audit(user, 'audit.delete', '');
    this.bump();
  }

  /** Política de retenção: eventos detalhados só durante N dias. */
  applyRetention() {
    const limit = this.now() - this.retencaoDias * DIA;
    const before = this.eventos.length;
    this.eventos = this.eventos.filter(e => e.ts >= limit);
    Debug.log('cloud', `retenção: ${before - this.eventos.length} eventos com mais de ${this.retencaoDias} dias apagados`);
    const limitKey = Utils.dayKey(limit);
    for (const k of Object.keys(this.resumoHora)) if (k < limitKey) delete this.resumoHora[k];
    if (this.eventos.length !== before) this.bump();
  }

  // ------------------------------------------------------------ ciclo (1 vez por minuto)
  tick() {
    const t = this.now();
    // Gateway offline?
    if (this.lastHeartbeat && t - this.lastHeartbeat > 15 * MIN && !this.gwOfflineAlert) {
      Debug.aviso('cloud', `gateway sem heartbeat desde ${Utils.fmtTime(this.lastHeartbeat)}`);
      this.gwOfflineAlert = this.newAlert({ id: 'cloud-' + t, tipo: 'gateway_offline', gravidade: 'aviso', params: { desde: Utils.fmtTime(this.lastHeartbeat) }, ts: t, aprendizagem: false });
    }
    // Escalamento de alertas críticos sem resposta
    for (const a of this.alertas) {
      if (a.gravidade !== 'critico' || a.estado !== 'novo' || a.normalizado || a.aprendizagem || !a.nivel) continue;
      if (t - a.lastEscalation >= this.cfg.escalateMin * MIN) {
        Debug.aviso('cloud', `alerta ${a.id} sem resposta há ${this.cfg.escalateMin} min, a escalar para o nível ${a.nivel + 1}`);
        if (this.notify(a, a.nivel + 1)) { a.historico.push({ ts: t, acao: 'escalado', nivel: a.nivel }); this.bump(); }
        else a.lastEscalation = Infinity; // não há mais níveis
      }
    }
    if (Utils.minuteOfDay(t) === 180) this.applyRetention();
  }

  // ------------------------------------------------------------ relatório semanal
  weekly() {
    const today = Utils.startOfDay(this.now());
    const days = (from, n) => Array.from({ length: n }, (_, i) => this.resumoDia[Utils.dayKey(today - (from + i) * DIA)]).filter(Boolean);
    const cur = days(1, 7), prev = days(8, 7);
    const avg = (arr, f) => { const v = arr.map(f).filter(x => x != null); return v.length ? Utils.mean(v) : null; };
    const metric = (key, f, betterWhen, fmt) => {
      const a = avg(cur, f), b = avg(prev, f);
      const ch = a != null && b != null && b !== 0 ? (a - b) / b : null;
      return { key, cur: a, prev: b, change: ch, betterWhen, fmt };
    };
    const metrics = [
      metric('nightTrips', d => d.nightTrips, 'down', 'dec1'),
      metric('lightTrips', d => d.lightTrips, 'none', 'dec1'),
      metric('sleep', d => d.sleepMin / 60, 'none', 'hours'),
      metric('wake', d => d.wakeMin, 'none', 'hm'),
      metric('outings', d => d.outings, 'up', 'dec1'),
      metric('kettle', d => d.kettle, 'up', 'dec1'),
      metric('active', d => d.activeMin, 'up', 'int'),
    ];
    const flags = [];
    const m = Object.fromEntries(metrics.map(x => [x.key, x]));
    if (m.nightTrips.change != null && m.nightTrips.change > 0.4 && m.nightTrips.cur - m.nightTrips.prev >= 0.7) flags.push('flag.nightTrips');
    if (m.outings.change != null && m.outings.change < -0.35) flags.push('flag.outings');
    if (m.kettle.change != null && m.kettle.change < -0.25) flags.push('flag.kettle');
    if (m.active.change != null && m.active.change < -0.15) flags.push('flag.active');
    if (m.wake.cur != null && m.wake.prev != null && m.wake.cur - m.wake.prev >= 20) flags.push('flag.wake');
    const series = Array.from({ length: 14 }, (_, i) => {
      const k = Utils.dayKey(today - (14 - i) * DIA);
      return { data: k, d: this.resumoDia[k] || null };
    });
    return { metrics, flags, series, nCur: cur.length, nPrev: prev.length };
  }
};
