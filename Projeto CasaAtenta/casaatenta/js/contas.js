/*
 * CasaAtenta - contas.js
 * Contas de utilizador e sessão (login / registo / sair).
 *
 * NOTA: isto é um protótipo sem servidor. As contas ficam guardadas no
 * localStorage do browser e a palavra-passe é guardada com hash SHA-256.
 * No sistema real o login seria feito pela API REST (HTTPS + 2FA, ver relatório
 * secção 8) e as palavras-passe guardadas no servidor com bcrypt/argon2.
 */

const Contas = {
  CHAVE_UTILIZADORES: 'casaatenta_utilizadores',
  CHAVE_SESSAO: 'casaatenta_sessao',

  // Contas de demonstração (uma por tipo de perfil)
  DEMO: [
    { email: 'ana@casaatenta.pt', nome: 'Ana Ferreira', senha: 'demo1234', perfil: 'familia', contactoId: 1 },
    { email: 'rui@casaatenta.pt', nome: 'Rui Costa', senha: 'demo1234', perfil: 'vizinho', contactoId: 2 },
    { email: 'ipss@casaatenta.pt', nome: 'IPSS Santa Maria', senha: 'demo1234', perfil: 'instituicao', contactoId: 3 },
  ],

  async hash(texto) {
    if (window.crypto && crypto.subtle) {
      const dados = new TextEncoder().encode('casaatenta:' + texto);
      const resultado = await crypto.subtle.digest('SHA-256', dados);
      return [...new Uint8Array(resultado)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // alternativa simples se o browser não tiver crypto.subtle
    Debug.aviso('contas', 'crypto.subtle indisponível, a usar hash simples');
    let h = 5381;
    for (const c of texto) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
    return 'simples-' + h.toString(16);
  },

  lista() {
    try { return JSON.parse(localStorage.getItem(this.CHAVE_UTILIZADORES)) || []; }
    catch (e) { Debug.erro('contas', 'lista de utilizadores corrompida, a limpar', e); return []; }
  },

  validarEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email); },

  async registar(nome, email, senha) {
    email = email.trim().toLowerCase();
    nome = nome.trim();
    Debug.log('contas', `pedido de registo: ${email}`);
    if (nome.length < 3) return { ok: false, erro: 'Indique o nome completo.' };
    if (!this.validarEmail(email)) return { ok: false, erro: 'O e-mail não é válido.' };
    if (senha.length < 8) return { ok: false, erro: 'A palavra-passe tem de ter pelo menos 8 caracteres.' };
    if (this.DEMO.some(u => u.email === email) || this.lista().some(u => u.email === email)) {
      return { ok: false, erro: 'Já existe uma conta com este e-mail.' };
    }
    const utilizadores = this.lista();
    utilizadores.push({ nome, email, senhaHash: await this.hash(senha), perfil: 'familia', criadoEm: new Date().toISOString() });
    localStorage.setItem(this.CHAVE_UTILIZADORES, JSON.stringify(utilizadores));
    Debug.info('contas', `conta criada: ${email}`);
    return { ok: true };
  },

  async entrar(email, senha, lembrar) {
    email = email.trim().toLowerCase();
    Debug.log('contas', `tentativa de login: ${email}`);
    let utilizador = this.DEMO.find(u => u.email === email && u.senha === senha);
    if (!utilizador) {
      const guardado = this.lista().find(u => u.email === email);
      if (guardado && guardado.senhaHash === await this.hash(senha)) utilizador = guardado;
    }
    if (!utilizador) {
      Debug.aviso('contas', `login falhado: ${email}`);
      return { ok: false, erro: 'E-mail ou palavra-passe errados.' };
    }
    const sessao = { email: utilizador.email, nome: utilizador.nome, perfil: utilizador.perfil, contactoId: utilizador.contactoId || null, inicio: new Date().toISOString() };
    (lembrar ? localStorage : sessionStorage).setItem(this.CHAVE_SESSAO, JSON.stringify(sessao));
    Debug.info('contas', `login com sucesso: ${email} (${utilizador.perfil})`);
    return { ok: true, sessao };
  },

  sessao() {
    const texto = sessionStorage.getItem(this.CHAVE_SESSAO) || localStorage.getItem(this.CHAVE_SESSAO);
    try { return texto ? JSON.parse(texto) : null; } catch (e) { return null; }
  },

  sair() {
    const s = this.sessao();
    sessionStorage.removeItem(this.CHAVE_SESSAO);
    localStorage.removeItem(this.CHAVE_SESSAO);
    Debug.info('contas', `sessão terminada${s ? ': ' + s.email : ''}`);
  },

  /** Usado na plataforma: se não houver sessão, volta ao login. */
  exigirSessao() {
    const s = this.sessao();
    if (!s) {
      Debug.aviso('contas', 'sem sessão iniciada, a redirecionar para o login');
      location.href = 'login.html';
      return null;
    }
    return s;
  },
};
