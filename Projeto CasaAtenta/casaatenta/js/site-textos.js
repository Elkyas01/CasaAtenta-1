/*
 * CasaAtenta - site-textos.js
 * Tradução do site e do login para inglês.
 *
 * O texto em português está escrito no próprio HTML. Os elementos com o atributo
 * data-t="chave" recebem o texto inglês daqui quando se escolhe EN.
 * A língua escolhida fica guardada e passa também para a plataforma.
 */

const Lingua = {
  CHAVE: 'casaatenta_lingua',
  atual: localStorage.getItem('casaatenta_lingua') === 'en' ? 'en' : 'pt',
  aoMudar: [],     // funções chamadas quando a língua muda (ex.: vídeo)

  EN: {
    // ---- menu
    'nav.como': 'How it works', 'nav.demo': 'Demo', 'nav.precos': 'Pricing', 'nav.perguntas': 'Questions', 'nav.contacto': 'Contact', 'nav.entrar': 'Sign in',
    // ---- início
    'hero.h1': 'It is three in the morning. Your mother got up to go to the bathroom.',
    'hero.p1': 'CasaAtenta turns on a dim light in the hallway so she does not trip. If she does not get back to bed, we let you know.',
    'hero.p2': 'No cameras, no wristbands and no buttons to press: just a few small sensors that learn the routine of the house.',
    'hero.btn': 'Watch the demo', 'hero.link': 'or create an account →',
    'tel.estado': 'All is well with Mrs Maria', 'tel.atual': 'Updated at 08:10',
    'tel.l1': 'Got up for the day', 'tel.l2': 'Used the kettle', 'tel.l3': 'Back to bed (8 min)', 'tel.l4': 'Night light turned on',
    // ---- porquê
    'porque.p1': 'In 2021 there were <b>1,027,871 people living alone</b> in Portugal, 18% more than ten years earlier. Among people aged 80 or over, <b>37.8% live alone</b>, mostly in the interior of the country. That same year, the national police (GNR) flagged <b>44,484 older people</b> as alone, isolated or vulnerable.',
    'porque.p2': 'A fall at night can go unnoticed for hours. That is why we started this project.',
    'porque.fonte': 'Sources: INE, 2021 Census · GNR, Censos Sénior 2021',
    // ---- como funciona
    'como.h2': 'How it works',
    'como.1h': 'We install the kit at home',
    'como.1p': 'Four motion sensors, one on the front door, a mat under the mattress and two night lights. One of our technicians comes to the home and sticks everything to the wall: no building work, and it takes about half an hour.',
    'como.2h': 'For two weeks, the system only watches',
    'como.2p': 'It learns what time the person usually gets up, how many times they go to the bathroom at night, when they go out for coffee or shopping. During this phase we only alert in serious situations.',
    'como.3h': 'Then it lets you know when something is off',
    'como.3p': 'Forty-five minutes in the bathroom without coming out, the front door open at four in the morning, a whole morning without anyone leaving the bedroom. The family gets a notification on their phone and, on Sundays, a summary of the week.',
    'luz.h3': 'The part we like the most: the light',
    'luz.p1': 'Most falls at home happen at night, on the way to the bathroom. So when the mat detects that the person got out of bed and the sensor says it is dark, we turn on a warm light at 18% in the bedroom and the hallway. It turns off again when they lie down.',
    'luz.p2': 'This decision is made by the gateway, inside the house. If the Internet goes down, the light still turns on.',
    // ---- demonstração
    'demo.h2': 'A night at Mrs Maria\'s home',
    'demo.lead': 'Maria is 82 and lives alone in Viseu, Portugal. The video is about one minute long, has sound and is narrated in Portuguese.',
    'demo.depois': 'Want to look inside? <a href="login.html">Sign in to the platform</a> with the demo account of Ana, Maria\'s daughter.',
    // ---- o que faz
    'recebe.h2': 'What the family gets',
    'recebe.dt1': 'Alerts when the routine changes',
    'recebe.dd1': 'It is not an alarm that goes off whenever something moves. Each alert compares what is happening with what is normal <em>for that person</em>.',
    'recebe.dt2': 'A care circle',
    'recebe.dd2': 'The daughter, the neighbour, the care institution. If nobody opens a serious alert within 10 minutes, we move on to the next contact.',
    'recebe.dt3': 'A weekly summary',
    'recebe.dd3': 'How they have been sleeping, how often they got up at night, whether they went out, whether they had their meals. It helps to notice slow changes that would otherwise go unnoticed.',
    'casa.h2': 'What stays at home',
    'casa.dt1': 'The raw data',
    'casa.dd1': 'Every movement, room by room, stays on the gateway. Only summaries and alerts reach our platform, encrypted and hosted in the European Union.',
    'casa.dt2': 'The urgent decisions',
    'casa.dd2': 'The light and the safety rules run on the gateway, so they keep working without Internet.',
    'casa.dt3': 'Control',
    'casa.dd3': 'The person knows what is collected and can pause the system. There are no cameras or microphones.',
    // ---- kit
    'caixa.h2': 'What comes in the box',
    'caixa.p1': 'The sensors run on batteries (they last one to two years, and the platform warns before they run out) and talk to the gateway over Zigbee, a low-power, encrypted wireless network. The gateway plugs into the home router.',
    'caixa.p2': 'We chose parts that already exist on the market instead of inventing new hardware: it is cheaper and easier to replace.',
    'caixa.r1': 'Motion and light sensors <small>bedroom, hallway, bathroom, living room</small>',
    'caixa.r2': 'Door sensor <small>front door</small>',
    'caixa.r3': 'Presence mat <small>goes under the mattress</small>',
    'caixa.r4': 'Night lights <small>bedroom and hallway</small>',
    'caixa.r5': 'CasaAtenta gateway <small>Raspberry Pi 4 + Zigbee antenna</small>',
    'caixa.r6': 'Smart plug, optional <small>on the kettle, it gives us an idea of meals</small>',
    // ---- preços
    'precos.h2': 'Pricing',
    'precos.lead': 'These are the values we estimated in our business plan. They have not yet been validated with real customers.',
    'p1.h3': 'Family', 'p1.valor': '<b>€12.90</b> per month', 'p1.extra': 'plus €349 for the kit, installed by one of our technicians',
    'p1.txt': 'Alerts by notification, SMS and e-mail, up to five people in the care circle, weekly summary and battery replacement included.',
    'p.criar': 'Create account',
    'p2.h3': 'Family, with a rented kit', 'p2.valor': '<b>€19.90</b> per month', 'p2.extra': 'no upfront cost, 6-month minimum',
    'p2.txt': 'The same service, but the kit is ours. When it is no longer needed, you give it back and we pass it on to another family.',
    'p3.h3': 'Care institutions and councils', 'p3.valor': '<b>Price per person</b>', 'p3.extra': 'with a discount from 10 homes',
    'p3.txt': 'A dashboard with everyone you look after, on-site installation and maintenance, and reports for the care team.',
    'p3.btn': 'Ask for a quote',
    // ---- perguntas
    'faq.h2': 'Questions people ask us',
    'faq.q1': 'Does my mother have to wear anything or press buttons?',
    'faq.a1': 'No. That is the difference from alarm wristbands: it does not depend on her remembering anything. The sensors are on the wall and under the mattress.',
    'faq.q2': 'Are there cameras or microphones?',
    'faq.a2': 'No. We record motion per room, the front door, presence in bed, light level and, if you want, the kettle\'s power use. Nothing else.',
    'faq.q3': 'What if the Internet goes down?',
    'faq.a3': 'The light and the safety rules keep working, because they run on the gateway at home. The data is stored and sent when the connection comes back. If the gateway stops talking to us for 15 minutes, we let the family know.',
    'faq.q4': 'What about visitors, or a cat in the house?',
    'faq.a4': 'In the app you can set the home to "Visit" or "Away" mode. Also, the most serious alerts are only sent when two sensors agree.',
    'faq.q5': 'Does this replace a personal alarm service?',
    'faq.a5': 'No, and we do not want it to. It supports families and care institutions. It is not a medical device or an emergency service: in an emergency, call 112.',
    'faq.q6': 'Who can see the data?',
    'faq.a6': 'Only the people the person (or their legal representative) authorises. Some see everything, others only receive alerts. Every access is logged and detailed data is deleted after 90 days.',
    'faq.q7': 'Who installs the kit?',
    'faq.a7': 'We do. Once you have created your account, we arrange a visit. The technician installs the sensors, tests the night light and links the kit to your account. The family does not have to set anything up. On the rental plan, we also collect the kit at the end.',
    // ---- contacto
    'contacto.h2': 'Talk to us',
    'contacto.p': 'Do you have someone in the family who lives alone, or do you work at a care institution and want to try it with a few people? Write to us.',
    'contacto.hint': 'This is a school project: the form works, but the message is not sent anywhere.',
    'contacto.nome': 'Name', 'contacto.tipo': 'You are writing as',
    'contacto.op1': 'Family member', 'contacto.op2': 'Care institution / care home', 'contacto.op3': 'Local council', 'contacto.op4': 'Other',
    'contacto.msg': 'Message', 'contacto.enviar': 'Send',
    'contacto.erro': 'Please fill in your name, a valid e-mail and the message.',
    'contacto.ok': 'Thank you! We got your message and will reply soon.',
    // ---- rodapé
    'rodape.slogan': 'DISCREET SUPPORT FOR PEOPLE WHO LIVE ALONE',
    'rodape.produto': 'Product', 'rodape.ajuda': 'Help', 'rodape.cliente': 'Customer area',
    'rodape.nota': '© 2026 CasaAtenta · Internet of Things final project · CTeSP PWDAM. CasaAtenta is not a medical device and does not replace emergency services (112).',
    'nav.conta': 'My account',

    // ---- login
    'login.titulo': 'Discreet support for people who live alone.',
    'login.l1': 'See that all is well, without calling all the time.',
    'login.l2': 'Get an alert when something is off.',
    'login.l3': 'No cameras and no wristbands.',
    'login.rodape': 'School project · CTeSP PWDAM',
    'login.voltar': '← Back to the website',
    'login.tabEntrar': 'Sign in', 'login.tabRegistar': 'Create account',
    'login.senha': 'Password', 'login.lembrar': 'Keep me signed in', 'login.entrar': 'Sign in',
    'login.nome': 'Full name', 'login.senhaNova': 'Password <span class="hint">(at least 8 characters)</span>',
    'login.aceito': 'I have read and accept the privacy policy (GDPR)', 'login.criar': 'Create account',
    'login.demo': 'Demo accounts', 'login.demoSenha': '(password: demo1234)',
    'login.ana': 'Ana · daughter<small>sees everything</small>', 'login.rui': 'Rui · neighbour<small>alerts only</small>', 'login.ipss': 'Care institution<small>alerts only</small>',
  },

  // Mensagens de erro do login (vêm de contas.js em português)
  ERROS_EN: {
    'Indique o nome completo.': 'Please enter your full name.',
    'O e-mail não é válido.': 'The e-mail is not valid.',
    'A palavra-passe tem de ter pelo menos 8 caracteres.': 'The password must have at least 8 characters.',
    'Já existe uma conta com este e-mail.': 'There is already an account with this e-mail.',
    'E-mail ou palavra-passe errados.': 'Wrong e-mail or password.',
    'Preencha o e-mail e a palavra-passe.': 'Please fill in the e-mail and password.',
    'Tem de aceitar a política de privacidade.': 'You must accept the privacy policy.',
  },

  /** Texto numa das línguas (para mensagens criadas em JavaScript). */
  t(chave, textoPT) { return this.atual === 'en' && this.EN[chave] ? this.EN[chave] : textoPT; },
  erro(textoPT) { return this.atual === 'en' && this.ERROS_EN[textoPT] ? this.ERROS_EN[textoPT] : textoPT; },

  aplicar() {
    const en = this.atual === 'en';
    document.documentElement.lang = this.atual;
    document.querySelectorAll('[data-t]').forEach(el => {
      if (el.dataset.pt === undefined) el.dataset.pt = el.innerHTML;   // guarda o original em PT
      const chave = el.dataset.t;
      if (en && this.EN[chave] === undefined) Debug.aviso('lingua', `falta a tradução de "${chave}"`);
      el.innerHTML = en && this.EN[chave] !== undefined ? this.EN[chave] : el.dataset.pt;
    });
    document.querySelectorAll('[data-lingua]').forEach(b => b.classList.toggle('on', b.dataset.lingua === this.atual));
    for (const f of this.aoMudar) f(this.atual);
  },

  mudar(lingua) {
    this.atual = lingua;
    localStorage.setItem(this.CHAVE, lingua);
    Debug.info('lingua', `língua: ${lingua}`);
    this.aplicar();
  },

  iniciar() {
    document.querySelectorAll('[data-lingua]').forEach(b => b.addEventListener('click', () => this.mudar(b.dataset.lingua)));
    this.aplicar();
  },
};
