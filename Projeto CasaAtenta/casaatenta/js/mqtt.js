/*
 * CasaAtenta - mqtt.js
 * Mini broker MQTT em memória (publish / subscribe).
 *
 * No sistema real existem dois brokers:
 *   - LAN: Mosquitto no Raspberry Pi (onde o Zigbee2MQTT publica os sensores)
 *   - WAN: broker da cloud, ligado por MQTT sobre TLS (porta 8883)
 * Aqui os dois são simulados com esta classe. Suporta os wildcards "+" e "#",
 * mensagens "retained" e converte sempre o payload para JSON, para que cada
 * camada só receba cópias (como numa rede a sério).
 */

class BrokerMQTT {
  constructor(nome) {
    this.nome = nome;
    this.subscricoes = [];
    this.retidas = new Map();
    this.observadores = [];
    this.contador = 0;
  }

  /** Verifica se um tópico corresponde a um filtro MQTT (com + e #). */
  static match(filtro, topico) {
    const f = filtro.split('/');
    const t = topico.split('/');
    for (let i = 0; i < f.length; i++) {
      if (f[i] === '#') return true;
      if (i >= t.length) return false;
      if (f[i] !== '+' && f[i] !== t[i]) return false;
    }
    return f.length === t.length;
  }

  subscribe(filtro, funcao) {
    this.subscricoes.push({ filtro, funcao });
    Debug.log('mqtt-' + this.nome, `subscribe "${filtro}"`);
    // Entrega logo as mensagens retidas que correspondem ao filtro
    for (const [topico, texto] of this.retidas) {
      if (BrokerMQTT.match(filtro, topico)) funcao(topico, JSON.parse(texto));
    }
  }

  /** Lê a última mensagem retida de um tópico (usado quando o gateway volta a ligar). */
  getRetained(topico) {
    const texto = this.retidas.get(topico);
    return texto === undefined ? undefined : JSON.parse(texto);
  }

  publish(topico, payload, opcoes = {}) {
    const texto = JSON.stringify(payload);
    this.contador++;
    if (opcoes.retain) this.retidas.set(topico, texto);
    Debug.log('mqtt-' + this.nome, `publish ${topico}${opcoes.retain ? ' (retain)' : ''}`, texto);

    for (const obs of this.observadores) obs(this.nome, topico, texto);
    for (const s of this.subscricoes.slice()) {
      if (!BrokerMQTT.match(s.filtro, topico)) continue;
      try {
        s.funcao(topico, JSON.parse(texto));
      } catch (e) {
        // um subscritor com erro não pode parar o resto do sistema
        Debug.erro('mqtt-' + this.nome, `erro ao tratar ${topico}: ${e.message}`, e);
      }
    }
  }

  /** Observador passivo (usado pelo "Monitor MQTT" da plataforma). */
  tap(funcao) { this.observadores.push(funcao); }
}
