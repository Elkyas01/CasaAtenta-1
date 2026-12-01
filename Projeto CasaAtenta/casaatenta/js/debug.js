/*
 * CasaAtenta - debug.js
 * Logs de debug do projeto.
 *
 * Níveis:
 *   Debug.erro(...)   -> aparece sempre (vermelho)
 *   Debug.aviso(...)  -> aparece sempre (amarelo)
 *   Debug.info(...)   -> aparece sempre (azul)  - acontecimentos importantes
 *   Debug.log(...)    -> só com o modo debug ligado - detalhe (mensagens MQTT, regras...)
 *
 * Ligar o modo debug:
 *   - abrir a página com ?debug=1   (ex.: plataforma.html?debug=1)
 *   - ou na consola do browser (F12):  Debug.ligar()   /   Debug.desligar()
 */
const Debug = {
  ativo: false,
  silencio: false,      // true enquanto se simulam os 14 dias iniciais (seriam milhares de linhas)
  relogio: null,        // se existir, as linhas mostram a hora simulada
  historico: [],        // últimas linhas (usado pelo painel de debug da plataforma)

  iniciar() {
    const url = new URLSearchParams(location.search);
    if (url.get('debug') === '1') localStorage.setItem('casaatenta_debug', '1');
    if (url.get('debug') === '0') localStorage.removeItem('casaatenta_debug');
    this.ativo = localStorage.getItem('casaatenta_debug') === '1';
    if (this.ativo) console.log('%c[CasaAtenta] Modo debug LIGADO (Debug.desligar() para desligar)', 'color:#f2a62a;font-weight:bold');
  },

  ligar() { localStorage.setItem('casaatenta_debug', '1'); this.ativo = true; return 'Debug ligado'; },
  desligar() { localStorage.removeItem('casaatenta_debug'); this.ativo = false; return 'Debug desligado'; },

  hora() {
    if (this.relogio) {
      const d = new Date(this.relogio.now());
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
    return new Date().toLocaleTimeString('pt-PT');
  },

  escrever(nivel, modulo, mensagem, dados) {
    if (this.silencio && nivel !== 'erro') return;
    if (nivel === 'debug' && !this.ativo) return;
    const linha = { hora: this.hora(), nivel, modulo, mensagem };
    this.historico.unshift(linha);
    if (this.historico.length > 300) this.historico.pop();

    const cores = { erro: '#c8423b', aviso: '#b7791f', info: '#1b6f8f', debug: '#7a8794' };
    const texto = `%c[${linha.hora}] [${modulo}] ${mensagem}`;
    const estilo = `color:${cores[nivel]}`;
    const fn = nivel === 'erro' ? console.error : nivel === 'aviso' ? console.warn : console.log;
    if (dados !== undefined) fn(texto, estilo, dados); else fn(texto, estilo);
  },

  log(modulo, mensagem, dados) { this.escrever('debug', modulo, mensagem, dados); },
  info(modulo, mensagem, dados) { this.escrever('info', modulo, mensagem, dados); },
  aviso(modulo, mensagem, dados) { this.escrever('aviso', modulo, mensagem, dados); },
  erro(modulo, mensagem, dados) { this.escrever('erro', modulo, mensagem, dados); },
};

Debug.iniciar();

// Erros não apanhados também ficam registados
window.addEventListener('error', (e) => Debug.erro('janela', e.message, `${e.filename}:${e.lineno}`));
