# CasaAtenta: protótipo com sensores simulados

Protótipo funcional do sistema descrito no relatório *CasaAtenta: Sistema IoT discreto de apoio a idosos que vivem sozinhos* (Projeto Final IoT, CTeSP PWDAM).

**Não precisa de hardware nem de instalar nada.** Basta abrir o `index.html` no Chrome, Edge ou Firefox (duplo clique). Uma casa virtual com uma pessoa simulada gera os mesmos dados que os sensores Zigbee reais enviariam, e a plataforma trata-os como se fossem reais.

O projeto tem três páginas:

| Página | O que é |
|---|---|
| `index.html` | **Site** para clientes (PT/EN, botão no menu): como funciona, vídeo de demonstração, para quem, preços, perguntas frequentes e contacto |
| `login.html` | **Entrar / criar conta** |
| `plataforma.html` | **Plataforma** (só abre com sessão iniciada): área de cliente (Início, Alertas, Relatório, Definições) + painel do simulador |

### Contas de demonstração (palavra-passe `demo1234`)

| E-mail | Perfil | O que vê |
|---|---|---|
| `ana@casaatenta.pt` | Filha (nível 1) | tudo |
| `rui@casaatenta.pt` | Vizinho (nível 2) | só alertas |
| `ipss@casaatenta.pt` | Instituição (nível 3) | só alertas |

As contas ficam no `localStorage` do browser, com a palavra-passe guardada em hash SHA-256 (protótipo sem servidor; no sistema real seria a API REST com HTTPS e 2FA).

### Cliente novo: adicionar uma pessoa

Uma conta nova não vê a D. Maria. Depois de criar a conta abre o assistente **"Adicionar pessoa"**, em 3 passos:

1. **Pessoa**: nome, como lhe chamam (ex.: D. Rosa), idade, localidade e relação.
2. **Kit**: o código da etiqueta do gateway (formato `CA-XXXX-00`). No protótipo há o botão "Gerar um código de demonstração".
3. **Consentimento (RGPD)**: confirmar a autorização da pessoa e a política de privacidade.

A pessoa nova fica com a **sua própria casa simulada**:
- com uma **rotina diferente** (hora de acordar e de deitar, idas noturnas à casa de banho, saídas), gerada para essa casa;
- a começar no **período de aprendizagem** ("dia 1 de 14"). Cada dia real que passa conta como um dia de aprendizagem.

Outras funcionalidades:
- Uma conta pode ter **várias pessoas** (útil para IPSS e lares). O seletor no topo ("D. Rosa ▾") muda de casa e tem a opção "+ Adicionar pessoa".
- Em **Definições → Círculo de cuidado** pode-se **convidar** alguém (nome, e-mail, nível, permissão, canais) ou remover um contacto. Se essa pessoa criar conta com o mesmo e-mail, passa a ver aquela casa com a permissão escolhida.
- As casas criadas ficam no `localStorage` (`js/casas.js`). No sistema real ficariam na base de dados da cloud.

### Vídeo de demonstração

A secção "Demonstração" do site mostra uma **animação com legendas e som** (cerca de 1 minuto, com play/pausa, barra de progresso e botão para tirar o som). O vídeo é só em português, mesmo com o site em inglês. O som: **narração** (se houver ficheiros `audio/narracao-1.mp3` … `narracao-9.mp3` gravados pelo grupo, usa-os; senão usa a voz portuguesa mais natural do sistema: **no Microsoft Edge há vozes "Natural"**, como a Raquel, que soam quase humanas), **música de fundo** com reverb que muda de cena para cena e **baixa enquanto há narração**, e **efeitos** (luz, notificações, alerta). O vídeo espera que cada frase acabe antes de passar à seguinte, por isso a narração nunca é cortada. O guião para gravar está em `audio/LEIA-ME.txt`.

### Logs de debug

Todo o código usa o módulo `js/debug.js`:

- `Debug.info / aviso / erro`: aparecem sempre na consola do browser (F12): alertas, notificações, luz noturna, login, modo, Internet…
- `Debug.log`: detalhe, só com o **modo debug ligado**: cada mensagem MQTT, os cálculos do z-score por hora, os comandos para as luzes…
- Ligar: abrir `plataforma.html?debug=1` (fica ligado até `?debug=0`), ou escrever `Debug.ligar()` na consola.
- Com o modo debug ligado aparece também um cartão **"Consola de debug"** na plataforma.
- Cada linha mostra a hora **simulada** e o módulo: `[03:10] [gateway] luz noturna ACESA (quarto, 1 lx, cama vazia)`.

---

## 1. Como usar a plataforma

1. Abrir `index.html` → **Entrar** → escolher a conta da Ana.
2. O protótipo simula primeiro **14 dias de rotina** (período de aprendizagem) e começa às 21:00 de segunda-feira, 30 de novembro.
3. A página mostra **só o que o cliente vê**: Início, Alertas, Relatório e Definições (círculo de cuidado, dispositivos, regras e privacidade).
4. O botão **Simulador** (canto superior direito) abre um painel lateral com o que acontece em casa: relógio e velocidade da simulação, planta, cenários, gateway, monitor MQTT e consola de debug. Este painel só existe no protótipo, porque substitui os sensores reais.
5. Na lista do topo há três pontos de partida:
   - **Com 14 dias de rotina aprendida**: o normal para a demonstração.
   - **14 dias + declínio na última semana**: mais idas noturnas à casa de banho, menos saídas e levanta-se mais tarde. Serve para mostrar o relatório semanal.
   - **Instalação nova**: mostra o período de aprendizagem (dia 1 de 14).
6. Para ver as permissões, saia e entre com a conta do Rui ou da IPSS: só aparece o separador **Alertas**.

## 2. Guião sugerido para a apresentação (cerca de 5 min)

| # | Ação | O que mostrar / dizer |
|---|------|-----------------------|
| 0 | **Site** (index.html) e vídeo | O problema, como funciona e o vídeo de demonstração. Depois **Entrar** com a conta da Ana. |
| 1 | Separador **Início** (abrir o **Simulador** ao lado) | Estado geral, gráfico "hoje vs. normal" (média ± desvio-padrão aprendidos), linha do tempo. |
| 2 | Cenário **Levantar de noite** | A luz do quarto acende a 18% em tom quente, depois a do corredor, e apaga quando volta à cama. Decisão **local** no gateway (ver "Decisões locais" e o tópico `zigbee2mqtt/luz_quarto/set` no monitor MQTT). |
| 3 | **Cortar a Internet** e repetir o passo 2 | A luz acende na mesma: é edge computing. A "fila local" cresce; passados 15 min a cloud gera o alerta "Gateway sem ligação". Ao **repor a Internet**, a fila é enviada com as horas originais. |
| 4 | **Queda na casa de banho**, a 5 min/s | Aos 45 min: alerta **crítico** com push, SMS e e-mail para a Ana. Se ninguém carregar em "Vi" em 10 min, passa para o Rui (nível 2) e depois para a IPSS (nível 3). "Ajuda chegou" marca o alerta como normalizado. |
| 5 | **Porta de madrugada** | Aviso "porta aberta de madrugada" e, 30 min depois, crítico "saiu e não voltou". |
| 6 | Modo **Visita** na app | O comando vai para o gateway por MQTT (`casaatenta/casa01/modo/set`) e suprime os alertas que as visitas costumam disparar. |
| 7 | Reiniciar com **declínio** e abrir **Relatório** | O relatório semanal assinala mais idas noturnas, menos saídas e que se levanta mais tarde. |
| 8 | **Definições → Privacidade** | O que é e não é recolhido, retenção de 90 dias, exportação dos dados em JSON, apagamento e registo de acessos. |

## 3. Arquitetura (as 6 camadas do relatório)

```
 PERCEÇÃO (simulada)        casa.js     pessoa virtual + 9 dispositivos Zigbee
        │  zigbee2mqtt/<dispositivo>  (JSON igual ao Zigbee2MQTT real)
 REDE LOCAL                 mqtt.js     broker "LAN" (= Mosquitto no Raspberry Pi)
        │
 EDGE                       gateway.js  luz noturna · regras · rotina (z-score) · buffer
        │  casaatenta/casa01/...  (só alertas, eventos-chave e resumos)
 LIGAÇÃO                    mqtt.js     broker "WAN" (= MQTT sobre TLS, porta 8883)
        │
 CLOUD                      cloud.js    "tabelas" + serviço de alertas + escalamento
        │
 APLICAÇÃO                  plataforma.js  app PT/EN da família (+ site e login)
```

Cada camada só comunica com as outras por mensagens MQTT, nunca por variáveis partilhadas (o broker serializa tudo em JSON). Para ligar sensores reais bastaria trocar o `casa.js` pelo Zigbee2MQTT verdadeiro, porque os tópicos e os payloads são os mesmos.

### Dispositivos simulados (kit da secção 5)

| ID (Zigbee2MQTT) | Tipo | Payload de exemplo |
|---|---|---|
| `sensor_quarto`, `sensor_corredor`, `sensor_wc`, `sensor_sala` | Movimento + luz (Aqara P1) | `{"occupancy":true,"illuminance":2,"battery":91,"linkquality":150}` |
| `porta_entrada` | Contacto | `{"contact":false,"battery":67}` |
| `tapete_cama` | Presença na cama | `{"occupancy":false,"battery":71}` |
| `luz_quarto`, `luz_corredor` | Luz LED (atuador) | comando `.../set` → `{"state":"ON","brightness":46,"color_temp":454}` |
| `tomada_chaleira` | Tomada com medição (opcional) | `{"state":"ON","power":1890,"energy":0.412}` |

### Tópicos MQTT gateway ↔ cloud

| Tópico | Sentido | Conteúdo |
|---|---|---|
| `casaatenta/casa01/alertas` | → cloud | id, tipo, gravidade (info/aviso/crítico), parâmetros, aprendizagem |
| `casaatenta/casa01/alertas/fim` | → cloud | a situação normalizou (ex.: houve movimento noutra divisão) |
| `casaatenta/casa01/eventos` | → cloud | eventos-chave: levantou-se de noite, luz acendeu, saiu, regressou, chaleira… |
| `casaatenta/casa01/resumo_hora` | → cloud | minutos com movimento nessa hora + valor normal (média, desvio) |
| `casaatenta/casa01/resumo_dia` | → cloud | idas noturnas, horas na cama, hora de levantar, saídas, chaleira… |
| `casaatenta/casa01/rotina` (retida) | → cloud | perfil aprendido por hora (dias úteis / fim de semana) |
| `casaatenta/casa01/estado` (retida) | → cloud | heartbeat de 5 em 5 min: modo, aprendizagem, fila |
| `casaatenta/casa01/dispositivos` (retida) | → cloud | bateria, último contacto, sinal |
| `casaatenta/casa01/modo/set` (retida) | → casa | normal / visita / ausente / pausa |
| `casaatenta/casa01/config/set` (retida) | → casa | limiares das regras (com nº de versão) |

## 4. Regras implementadas no gateway

| Regra | Condição | Gravidade |
|---|---|---|
| Luz de presença | noite (22:00–07:00) **e** cama vazia **e** luminosidade < 10 lx **e** movimento no quarto/corredor/WC → 18%, tom quente. Apaga após 2 min sem movimento ou quando volta à cama | ação local |
| Possível queda na WC | última divisão com movimento = WC há > 45 min **e** cama vazia (confirmação por 2 fontes) | crítico |
| Cama vazia de noite | levantou-se durante a noite e não voltou em 40 min | aviso |
| Porta de madrugada | porta abre entre 23:30 e 06:30 (só à saída) | aviso |
| Saiu e não voltou | saiu de madrugada e está fora há > 30 min | crítico |
| Não se levantou | sem sair da cama até à **hora habitual aprendida + 90 min** (antes de aprender: 10:30) | crítico |
| Inatividade | sem movimento em casa há > 3 h durante o dia | crítico |
| Rotina anormal | z-score ≤ −3 (dia) ou ≥ +3 (noite) face à média por hora e tipo de dia | aviso / info |
| Pilha fraca / sensor offline | bateria ≤ 15% / sem comunicar há > 2 h | aviso |
| Gateway offline (cloud) | sem heartbeat há > 15 min | aviso |

**Presença em casa:** a porta abre e, durante 10 min, não há movimento → "saiu". O primeiro movimento a seguir → "regressou". Enquanto está fora, as regras de inatividade e de queda ficam suspensas.

**Aprendizagem:** nos primeiros 14 dias, só os alertas críticos são notificados; os outros ficam registados. A rotina usa uma janela deslizante (últimas ~20 amostras por hora), por isso adapta-se a mudanças lentas.

## 5. Melhorias face ao relatório (podem entrar na versão final)

1. **Escalamento de alertas no círculo de cuidado.** Se ninguém confirmar um alerta crítico em 10 min, passa ao contacto seguinte (vizinho, depois IPSS). Resolve o risco "e se a filha não vir o telemóvel?".
2. **Confirmação por duas fontes** na regra da casa de banho (sem movimento noutra divisão **e** cama vazia), para reduzir falsos alarmes, como a secção 12 já sugeria.
3. **Hora de alerta "não se levantou" personalizada.** Usa a hora habitual de acordar aprendida, em vez de uma hora fixa igual para todos.
4. **O gateway ignora a luz que ele próprio acendeu** ao medir a luminosidade. Sem isto, a luz noturna "achava" que já não estava escuro. É um detalhe técnico que vale a pena referir na defesa.
5. **Saída noturna sem regresso** (desorientação/demência) como regra própria e crítica.
6. **Pausa com expiração automática** (4 h). O idoso pode pausar por privacidade sem o risco de alguém se esquecer de voltar a ligar. A luz noturna continua a funcionar durante a pausa.
7. **Comandos cloud → casa com mensagens MQTT retidas e versionadas.** Se a casa estiver offline, a alteração é aplicada quando voltar a ligar.
8. **Deteção de gateway offline do lado da cloud** (heartbeat), além do buffer local.
9. **Notificações por gravidade:** os avisos só seguem por push/e-mail e os críticos usam todos os canais, incluindo SMS. Isto poupa custo de SMS (liga à secção 9, Custos).
10. **Métrica do piloto "luz acionada à noite"** já calculada no relatório semanal ("vezes que a luz noturna ajudou").
11. **Relatório semanal em PDF**: no separador "Relatório", o botão "Descarregar PDF" gera o ficheiro PDF no próprio browser e descarrega-o logo (`js/relatorio-pdf.js`, escrito por nós, sem bibliotecas). O PDF tem cabeçalho com logótipo, pessoa, período e quem o gerou, o gráfico, a tabela e uma nota a dizer que não é um diagnóstico médico. Se o site for aberto com duplo clique (file://), o browser não deixa ler a imagem do logótipo e o PDF usa o nome "CasaAtenta" em texto.
12. **Permissões por papel** (vê tudo / só alertas) e **registo de acessos** (RGPD).

## 6. Limitações (para dizer com honestidade)

- Os dados são simulados. A pessoa virtual segue uma rotina gerada com aleatoriedade controlada (semente fixa, por isso a demonstração é sempre igual).
- Os brokers MQTT, a base de dados e as notificações estão simulados no browser. No sistema real seriam o Mosquitto, o PostgreSQL e um serviço de push/SMS.
- Os sensores PIR só detetam movimento: uma pessoa imóvel numa divisão "parece" ausente. Por isso as regras usam a última divisão com movimento e combinam vários sensores.
- Não é um dispositivo médico: apoia a família, não substitui a teleassistência.

## 7. Ficheiros

| Ficheiro | Para que serve |
|---|---|
| `index.html`, `css/site.css`, `js/site.js` | Site institucional e vídeo de demonstração animado |
| `login.html`, `css/login.css`, `js/login.js` | Página de entrar / criar conta |
| `js/contas.js` | Contas de utilizador e sessão |
| `js/casas.js` | Casas/pessoas de cada conta, códigos dos kits, rotina de cada pessoa |
| `js/relatorio-pdf.js` | Gera o relatório semanal em ficheiro PDF (sem bibliotecas) |
| `plataforma.html`, `css/plataforma.css`, `js/plataforma.js` | Plataforma: liga as camadas e desenha a interface |
| `js/casa.js` | Perceção: pessoa e sensores simulados |
| `js/mqtt.js` | Rede: broker MQTT (LAN e WAN) |
| `js/gateway.js` | Edge: regras, luz noturna, rotina, fila local |
| `js/cloud.js` | Cloud: dados, alertas, escalamento, RGPD |
| `js/textos.js` | Textos PT/EN da plataforma |
| `js/site-textos.js` | Tradução do site e do login para inglês (a língua escolhida passa para a plataforma) |
| `js/utils.js` | Relógio simulado e funções de ajuda |
| `js/debug.js` | Logs de debug |
| `css/comum.css` | Cores do logótipo e estilos partilhados |
| `img/` | Logótipo (`logotipo.jpg` original e `logo-icone.svg`) |
| `video/` | Onde pôr o `demo.mp4` (opcional) |

## 8. O que falta preencher

- O plano **"Família · aluguer" (19,90 €/mês)** é uma proposta nova, baseada na sugestão de aluguer do kit que está no relatório (secção 11). Confirmem se o querem manter.