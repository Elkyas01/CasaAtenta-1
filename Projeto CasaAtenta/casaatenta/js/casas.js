/*
 * CasaAtenta - casas.js
 * Gestão das casas (utentes) de cada conta.
 *
 * Cada conta pode acompanhar uma ou mais pessoas. Cada pessoa tem a sua casa,
 * o seu kit (gateway + sensores) e o seu círculo de cuidado.
 *
 * NOTA: protótipo sem servidor. As casas criadas ficam no localStorage do
 * browser. No sistema real ficariam na base de dados da cloud (tabela "casas"
 * do relatório, secção 7.2) e o código do kit seria validado pela API.
 */

const Casas = {
  CHAVE: 'casaatenta_casas',

  // Casa de demonstração (D. Maria) - usada pelas contas de demonstração
  DEMO: {
    id: 'casa01', demo: true,
    nome: 'Maria Ferreira', tratamento: 'D. Maria', idade: 82, localidade: 'Viseu',
    codigoKit: 'CA-DEMO-01', seed: 2026, perfil: null,
    contactos: [
      { id: 1, nome: 'Ana Ferreira', email: 'ana@casaatenta.pt', relacao: 'rel.filha', nivel: 1, permissao: 'tudo', canais: ['push', 'sms', 'email'], ativo: true },
      { id: 2, nome: 'Rui Costa', email: 'rui@casaatenta.pt', relacao: 'rel.vizinho', nivel: 2, permissao: 'alertas', canais: ['push', 'sms'], ativo: true },
      { id: 3, nome: 'IPSS Santa Maria', email: 'ipss@casaatenta.pt', relacao: 'rel.ipss', nivel: 3, permissao: 'alertas', canais: ['sms', 'email'], ativo: true },
    ],
  },

  todas() {
    try { return JSON.parse(localStorage.getItem(this.CHAVE)) || []; }
    catch (e) { Debug.erro('casas', 'lista de casas corrompida, a ignorar', e); return []; }
  },

  guardarTodas(lista) { localStorage.setItem(this.CHAVE, JSON.stringify(lista)); },

  /** Casas que um utilizador pode ver: a demo (se for conta de demonstração) + as que criou ou onde é contacto. */
  doUtilizador(sessao) {
    const lista = [];
    if (this.DEMO.contactos.some(c => c.email === sessao.email)) lista.push(this.DEMO);
    for (const c of this.todas()) {
      if (c.dono === sessao.email || c.contactos.some(x => x.email === sessao.email)) lista.push(c);
    }
    Debug.log('casas', `${sessao.email} tem ${lista.length} casa(s)`);
    return lista;
  },

  obter(id) { return id === this.DEMO.id ? this.DEMO : this.todas().find(c => c.id === id) || null; },

  validarCodigo(codigo) {
    codigo = codigo.trim().toUpperCase();
    // os erros são chaves de textos.js (para aparecerem em PT ou EN)
    if (!/^CA-[A-Z0-9]{4}-[0-9]{2}$/.test(codigo)) return { ok: false, erro: 'kit.formato' };
    if (codigo === this.DEMO.codigoKit || this.todas().some(c => c.codigoKit === codigo)) return { ok: false, erro: 'kit.usado' };
    return { ok: true, codigo };
  },

  /** Gera um código de kit (para a demonstração, como se viesse na caixa). */
  gerarCodigo() {
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let parte = '';
    for (let i = 0; i < 4; i++) parte += letras[Math.floor(Math.random() * letras.length)];
    return `CA-${parte}-${String(Math.floor(Math.random() * 90) + 10)}`;
  },

  /** Rotina diferente para cada pessoa (a pessoa simulada não é igual à D. Maria). */
  gerarPerfil(seed) {
    const r = Utils.rng(seed);
    return {
      acordar: Math.round(420 + r() * 90),     // entre 07:00 e 08:30
      deitar: Math.round(1290 + r() * 110),    // entre 21:30 e 23:20
      idasNoite: +(0.4 + r() * 1.3).toFixed(2), // média de idas à casa de banho por noite
      saidas: +(0.35 + r() * 0.5).toFixed(2),  // probabilidade de sair de casa de manhã
    };
  },

  criar(sessao, dados) {
    const lista = this.todas();
    const seed = Math.floor(Math.random() * 1e6);
    const casa = {
      id: 'casa-' + Date.now().toString(36),
      demo: false,
      dono: sessao.email,
      nome: dados.nome, tratamento: dados.tratamento, idade: dados.idade, localidade: dados.localidade,
      codigoKit: dados.codigoKit,
      consentimento: { data: new Date().toISOString(), por: sessao.email },
      criadaEm: new Date().toISOString(),
      seed, perfil: this.gerarPerfil(seed),
      contactos: [
        { id: 1, nome: sessao.nome, email: sessao.email, relacao: dados.relacao || 'rel.familiar', nivel: 1, permissao: 'tudo', canais: ['push', 'sms', 'email'], ativo: true },
      ],
    };
    lista.push(casa);
    this.guardarTodas(lista);
    Debug.info('casas', `nova casa criada: ${casa.id} (${casa.tratamento}, kit ${casa.codigoKit})`, casa.perfil);
    return casa;
  },

  /** Guarda alterações do círculo de cuidado (só nas casas criadas, a demo não é guardada). */
  guardarContactos(id, contactos) {
    if (id === this.DEMO.id) return;
    const lista = this.todas();
    const casa = lista.find(c => c.id === id);
    if (!casa) { Debug.aviso('casas', `casa ${id} não encontrada ao guardar contactos`); return; }
    casa.contactos = contactos.map(c => ({ ...c }));
    this.guardarTodas(lista);
    Debug.log('casas', `contactos guardados (${id}): ${contactos.length}`);
  },

  /** Dias desde a instalação (conta o tempo real, para a aprendizagem ir avançando de dia para dia). */
  diasDesdeInstalacao(casa) {
    if (casa.demo) return null;
    return Math.max(0, Math.floor((Date.now() - new Date(casa.criadaEm).getTime()) / DIA));
  },
};
