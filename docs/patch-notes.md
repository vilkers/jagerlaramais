# Patch notes — JAGERLARAMAIS

Histórico de mudanças. **Append-only**: entrada nova vai no topo, entrada antiga nunca é reescrita.
Regra do projeto: *toda mudança de número vira patch note.*

Como escrever uma entrada:

```
## vX.Y — título curto · AAAA-MM-DD
### O que mudou
### Por quê
---

## v57.1 — dá para mandar um link · 2026-12-20

### O que mudou

**O servidor passou a servir o site inteiro.** Até a v56 ele servia `jogo`,
`data` e `arte`, e `/` **redirecionava para `/jogo/`**. Quem recebia o link caía
no jogo e nunca descobria que existiam manual, galeria de heróis e, agora, a
Estrada. A raiz serve a capa, e `/jogo/`, `/guia/` e `/jornada/` abrem — cada
uma com o próprio script, arte e catálogo. Pasta sem barra final redireciona
(`/guia` → `/guia/`), senão a página sobe sem motor.

**`.woff2` entrou na tabela de tipos.** As quatro fontes da capa saíam como
`application/octet-stream` e o Safari recusa uma `@font-face` assim, sem dizer
por quê.

**O quinto botão também abre.** `visual-lab/` tem stack própria (Next/Vite),
mas o que está versionado ali é um build **já pré-renderizado**: HTML com
conteúdo dentro, um CSS, um `static.js` e as imagens — isso um servidor de
arquivo estático entrega. Entra por **lista fechada**, não por pasta: dois
arquivos nomeados e duas subpastas. Liberar `visual-lab/` inteira serviria
junto `.npmrc`, `.openai/`, `db/`, `worker/`, `scripts/` e o `package-lock`;
nenhum tem segredo hoje — foi conferido —, mas é pasta de trabalho de outra
trilha, e ela muda sem passar por aqui. `/assets/…` é mapeado para
`visual-lab/assets/…` porque o CSS dele pede as três fontes por caminho
absoluto: servido em `/visual-lab/`, o navegador buscava `/assets/`, levava 404
e a página abria com fonte de sistema **sem erro nenhum no console**.

**O botão "As cartas" estava quebrado, e nem era de hoje.** Ele apontava para
`cartas/`, que guarda uma **cópia velha da capa (v50)**, não uma galeria — e os
links dela (`jogo/`, `guia/`) são relativos, então de dentro de `/cartas/`
apontavam para `/cartas/jogo/` e davam 404. A galeria de verdade sempre foi
`guia/#herois`, e é para lá que a capa manda agora. `cartas/index.html`
continua no repositório; o que saiu foi o link e a rota.

**A tela de fim da Estrada parava de parecer erro de conta.** Quem atravessava
os 100 passos e caía no Barão lia *"Parou no passo 100 de 100"*. Agora lê
*"Atravessou a estrada inteira e caiu no Barão, no fim dela"*.

### Por quê

O pedido foi *"faça tudo que precise para eu conseguir jogar e mostrar aos
outros desenvolvedores"*. Mostrar é mandar um endereço e a pessoa ver — e o
endereço levava a um terço do projeto.

Publicar uma vez (`render.yaml` na raiz, `New → Blueprint`) agora entrega as
quatro coisas de um golpe: a capa, o jogo com tutorial, o manual com os 20
heróis e a Estrada. A mesma URL serve o PvP, então ela também é a que vai em
`SALA_PADRAO`. `servidor/LEIA.md` abre com a tabela de rotas.

### Testes

`sim/rede.js` foi de 24 para 30. As seis novas perguntam o que um deploy
precisa responder: a raiz serve a capa; as três páginas abrem com o próprio
script junto; pasta sem barra redireciona; a Estrada vem com arte, catálogo e
fonte nos tipos certos; o Visual Guide abre **e só pelos arquivos que a capa
pede**; e **servir o site não abriu o disco** — `..`, `servidor/`, `sim/`,
`.git/` e `cartas/` continuam 404. A da lista fechada foi verificada por
mutação: trocando-a por `visual-lab` dentro de `PASTAS_OK`, ela cai sozinha.
Suíte: **378 testes** (312 motor · 30 rede · 13 cenário · 23 Estrada).

Conferido no Chromium contra o servidor de verdade: capa e os cinco botões,
nenhum recurso faltando, zero erro de página.

---

## v57 — A Estrada dos 100 · 2026-12-20

### O que mudou

**Modo solo novo, em `jornada/`.** Um esquadrão de três heróis atravessa 100
passos de estrada. O Dado Mestre diz quanto se anda; onde o esquadrão parar,
acontece: briga, achado, feira, encrenca, laje, esquina ou chefe. Fecha no
passo 100 ou quando os três caem. Vanilla, abre com duplo clique, lê
`data/catalogo.js` e `arte/imagens.js` como o jogo e o guia já leem.

**O conteúdo é o do catálogo, sem exceção.** Herói, item, preço, condição,
passiva e faixa de dado saem de `data/catalogo.js`. Os inimigos da estrada são
**os dezessete heróis que o jogador não recrutou** — nenhuma arte nova, nenhum
nome novo. Os chefes são os três épicos que já têm arte (Arauto no 25, Dragão
no 50, Barão no 100) mais um Esquadrão Rival no 75.

**O combate resolve sozinho, e quem explica o round é o dado.** A regra da v49
vale inteira: 1–2 a básica, 3–5 a segunda, 6 a Ultimate, com as faixas próprias
(`barata` 2–5, `cara` 4–5) respeitadas. Faixa própria num kit é o que separa um
Assassino de um Lutador, e o teste cobre as doze habilidades que declaram uma.

**O que não cabe na Estrada está dito na tela.** Não há tabuleiro, então
`puxar`, `empurrar`, `prendeVizinhos`, `zona` e `emboscada` não acontecem — a
tela de recrutamento diz isso em uma frase, e a feira marca o item cujo texto
só vale no tabuleiro (Passos do Vento, Botas Rúnicas, alcance).

**Bênção por chefe, e feira logo depois.** Três sorteadas de dez, escolhe-se
uma, vale para o esquadrão até o fim. A feira que abre em seguida é o que
transforma ouro guardado em esquadrão — ver "por quê".

**BUG, e ele vale para quem lê o catálogo:** a Tenacidade descontava um turno
de duração ao anular um controle em vez de se gastar inteira. Com
`{tu:2}` ela comia **dois** controles, e o Taxista deixava de ser o único que
atordoa. A carta sempre disse *"se gasta ao anular"*. Corrigido em
`jornada/jornada.js`; o motor da mesa (`jogo/jogo.js`) não tinha o defeito.

### Números da Estrada (próprios dela, não do tabuleiro)

| | |
|---|---|
| Passos | 100, marcos em 25 · 50 · 75 · 100 (o marco **freia**: dado não pula chefe) |
| Esquadrão | 3 de uma oferta de 6, uma por rota + 1 |
| Inimigos | 1 até o passo 25 · 2 até o 60 · 3 depois |
| Escala do inimigo | vida ×(1 + 0,9·passo/100), Poder +3·passo/100, Armadura +1,5·passo/100; Encrenca soma ×0,4 de vida, +2 de Poder, +1 de Armadura |
| Multiplicador de área | **0,6** por alvo quando o golpe pega mais de um |
| Sopro de vitória | +25% da vida máxima a quem terminou de pé; quem caiu volta com 40% |
| Laje | cura 35% da vida máxima |
| Teto de impasse | 40 rounds, e decide quem tem mais vida em pé |
| Ouro | briga 12 + passo/5 · encrenca 30 + passo/3 · achado 14–26 + passo/5 · Arauto 38 · Dragão 60 · Rival 80 |

### Por quê

O pedido foi *"tem um jogo chamado road to 100, conseguimos fazer um
semelhante só que com meus personagens aqui agora para navegador?"*.

A tradução que importava: **o dado escolhendo qual habilidade sai é o que faz
um combate automático ser legível.** Sem ela, auto-combate é uma barra de sorte
e o jogador não aprende nada entre uma corrida e outra. Com ela, ele lê "saiu
6, saiu a Ultimate" e entende por que o round virou — e é a regra que ele já
conhece da mesa.

**Os números acima foram medidos, não chutados.** A primeira versão fechava a
estrada em **0,5%** de 400 corridas de um agente de propósito burro (compra o
primeiro item que cabe, pega sempre a primeira opção). Três coisas estavam
erradas, e as três apareceram na medição:

- **A Ira do chefe apagava o esquadrão num round.** Ela batia nos três com
  `extra:6` e escala de Ultimate: 51 de dano numa rolagem de 6. Daí o
  multiplicador de área — no tabuleiro quem paga pela largura é a posição, e
  sem tabuleiro o preço tinha de virar número.
- **O degrau de Poder do inimigo era +5.** Poder entra antes da armadura, então
  +5 sobre uma base 3 não deixa o inimigo 2× mais forte, deixa 3×: a armadura
  do herói come uma fração cada vez menor. A briga de rotina custava ~75% da
  vida do esquadrão e **244 de 400 corridas morriam numa briga qualquer** — o
  chefe só assinava. Com +3 ela custa ~40%.
- **O jogador juntava dinheiro para morrer rico.** Com feira só nas casas
  sorteadas, o esquadrão chegava ao fim com 224 de ouro no bolso e 4,6 dos 9
  slots vazios. Abrindo uma feira em cada chefe, o ouro vira armadura antes do
  trecho que cobra por ela: 6,9 slots preenchidos.

Também: o Esquadrão Rival do 75 era elite e matava **110 de 400 corridas
sozinho** — mais que o Dragão e o Arauto juntos, e num ponto em que o jogador
já investiu meia hora. Três contra três no passo 75 já é o combate mais duro da
estrada sem o degrau por cima.

Depois disso: **18,0%** nas mesmas 400 sementes, com mortes espalhadas pela
estrada inteira em vez de amontoadas num muro. O agente é burro de propósito —
quem escolhe fecha mais. `sim/jornada.js` guarda a faixa 8–32% para gritar
quando um número tornar a corrida impossível ou trivial, não para travar
afinamento.

**E a derrota não troca a tela sozinha.** Se trocasse, o jogador nunca leria o
round que o matou — que é exatamente a informação de que ele precisa para a
corrida seguinte. Quem fecha a corrida é o botão.

### Testes

`sim/jornada.js`, 23 testes. Os quatro que mais importam foram verificados por
mutação — desligando o freio do marco, o multiplicador de área, a correção da
Tenacidade e a troca de fase na derrota, e cada um derrubou exatamente o seu
teste e nenhum outro. Suíte do projeto: **372 testes** (312 motor · 24 rede ·
13 cenário · 23 Estrada), e `npm test` agora roda as quatro.

---

## v55.2 — a ward do Pombo · 2026-08-21

### O que mudou

**A IA passou a plantar ward no mato.** O critério de cobertura dela era
`dist(...w.pos, ...h.pos) <= VISAO_WARD` — distância crua, ignorando a regra do
mato. Agora é `enxergaPorWard(t, ...h.pos)`: a mesma função que a visão usa.

**O texto da Invisibilidade ganhou a ressalva que faltava.** Era *"Ward e
Revelado cancelam"*. Agora: *"Revelado cancela, e Ward cancela **se ela enxergar
a casa** — dentro do mato, só ward plantada no mato"*. Igual em `docs/KITS.md`
e `docs/ESTADO.md`.

### Por quê

O relato: *"acho que o ward do pombo não tá funcionando"*.

A ward funciona — 307 testes passavam, incluindo *"Ward revela o Invisível"*. O
que não funcionava era a **promessa**. Medido: o Pombo nasce em `[4,4]`, que é
mato, e vive lá; das **20 casas de rota** dentro do raio 3 dele, **nenhuma**
revela. A ward obedece à regra do mato desde a v22, e a carta não dizia isso.
Então o jogador comprava a Sentinela, plantava na rota ao lado do bolsão, e não
acontecia nada — sem erro, sem aviso, sem motivo aparente.

O desenho em si está de pé: o mato tem dois bolsões (14 e 13 casas), uma ward
cobre raio 3, e entrar no bolsão para plantar é uma jogada de verdade, com
custo — você expõe um herói lá dentro. O que faltava era a carta dizer onde
plantar.

### O bug de verdade estava do lado da IA

Regra de visão e regra de cobertura eram funções diferentes, e desencontravam
exatamente onde importa: a IA parada **no mato**, com uma ward dela na **rota** a
três casas, achava aquilo coberto. Não estava — aquela ward não enxerga nada lá
dentro. Resultado: contra a IA, o Pombo Ciborgue não tinha contrajogo nenhum.

O teste novo falha com o código velho (`esperado 0, veio 1` — a Sentinela ficou
na mochila) e passa com o novo. Dois testes entraram: esse, e um que fixa a
regra do mato pelos dois lados, para que o dia em que o grupo decidir que a ward
fura o mato contra Invisibilidade seja uma decisão registrada e não efeito
colateral de outra mudança.

`node sim/testes.js` → **309 passaram · 0 falharam**.

---

## v56.2 — o teste que falhava 1 em 400 · 2026-08-21

### O que mudou

`quem começa rola +1 de movimento na rodada 1, e só nela` passou de **n=400**
para **n=800**, e as tolerâncias de `0.6–1.4` / `< 0.35` para `0.5–1.5` /
`< 0.5`. A suíte ficou **1,0s mais lenta** (10,6s → 11,7s).

### Por quê

Uma execução da suíte fechou em **311 · 1** e eu não soube dizer qual teste
caiu — tinha rodado `node sim/testes.js | grep passaram`, e o `grep` comeu
justamente a lista de falhas que o runner já imprimia. A informação existia; eu
que a escondi.

Depois disso a suíte rodou **91 vezes seguidas em verde**, o que já dizia que
não era o que eu tinha acabado de mexer — e também que procurar por repetição ia
custar caro. Custou: a falha só reapareceu numa varredura de **250 execuções**,
duas vezes (runs 140 e 148), sempre o mesmo teste e sempre sozinho.

### A conta

O teste compara a média do Dado Mestre entre quem começa e quem responde, 400
partidas de cada lado. Medi o desvio-padrão dessa diferença em 40 amostras:
**σ = 0,125** na rodada 1 e **0,107** na rodada 2.

| | faixa antiga | quantos σ | falha por execução |
|---|---|---|---|
| rodada 1 | 0,6 a 1,4 (±0,4) | 3,2σ | ~0,14% |
| rodada 2 | < 0,35 | 3,3σ | ~0,11% |

~0,25% somados — e as duas falhas observadas em 250 execuções batem com isso.
As duas mensagens também batem com as duas pontas: *"veio 1.42"* e *"diferença
média 0.40"*.

Dobrar `n` leva σ para **0,088**, e a faixa ±0,5 passa a cobrir **5,7σ** — uma
falha espúria a cada ~100 milhões de execuções. A folga continua apertada onde
importa: o que este teste separa é **0** (o bônus sumiu), **1** (certo) e **2**
(bônus dobrado), e o 2 fica a **17σ** da borda.

Conferido: 200 execuções só deste teste, todas verdes.

### E as outras estatísticas da suíte

Medi a margem das outras quatro que dependem de sorteio, para saber se alguma
estava no mesmo estado:

| estatística | limiar | medido |
|---|---|---|
| `comps.size` em 30 drafts | ≥ 20 | sempre 30 |
| `vistos.size` (heróis) | ≥ 16 | sempre 20 |
| `banidos.size` em 60 bans | ≥ 4 | 4 em 0,07% de 3000 amostras, nunca abaixo |
| melhor da rota / 200 picks | < 200 | máximo 194 |

Nenhuma precisa de conserto. `banidos.size` é a que encosta — ela toca o **4**
exato do limiar — e fica registrado aqui para quando alguém mexer no ban da IA.

### A regra que fica

Teste estatístico que falha 1 em 400 é pior que teste ausente: ele ensina a
suíte a mentir, e quem vê vermelho aleatório para de olhar para o vermelho.
Tolerância de teste probabilístico sai de **σ medido**, não de chute — e a
medição vai no comentário, para o próximo não ter de refazê-la.

E: **não filtrar a saída da suíte antes de commitar.** O runner já imprime o
nome de cada falha; passar por `grep passaram` troca dez minutos de leitura por
uma hora de caça.

---

## v56.1 — a névoa ganhou borda · 2026-08-21

### O que mudou

**A região que o jogador enxerga passou a ter contorno.** Uma linha clara corre
na aresta entre cada casa vista e cada casa em névoa. Ela é recalculada a cada
pintura, a partir de `enxergaCasa` — anda junto com as peças.

O HUD passou a contar o outro lado junto: `visão 62% · 44 na névoa`. E o manual
nomeia a linha: *"de um lado você enxerga, do outro é névoa"*.

### Por quê

O pedido: *"de alguma forma faça com que fique explícito até onde vá a
visualização do jogador, e onde é névoa"*.

A névoa existia desde a v22 e era **uma casa mais escura**. Isso diz que algo é
diferente, mas não responde a pergunta que o jogador faz antes de cada passo:
*"se eu andar para lá, ainda enxergo?"*. Com duas cores próximas em 116 casas a
resposta virava contar hexágono na cabeça, e num celular ela não existia.

Contorno é a resposta certa porque não é efeito em cima do mapa: a linha fica na
**aresta**, que é onde a regra muda. O que se vê é o limite, não uma sugestão
dele.

### A decisão que só apareceu olhando as duas versões

A primeira versão fechava o contorno também na **borda do tabuleiro** — 110
segmentos contra 54. Emoldurava o mapa e ficava bonito, e estava errado: ali a
visão não acaba por névoa, acaba porque o mapa acaba, e isso o desenho do
hexágono já diz. Com a moldura a linha significava duas coisas; sem ela,
significa uma: **daqui para lá você não enxerga**.

### Como a aresta é achada

Para cada casa iluminada e cada vizinho apagado, os **dois cantos mais próximos
do centro do vizinho** são os cantos daquela aresta. É geometria pura — não
depende de o hexágono ser de topo pontudo, nem da ordem em que os cantos são
gerados, nem de uma tabela de direção que teria de ser refeita junto com
`centro`. Os cantos do hexágono viraram `cantos(c,r)`, uma função só, porque
agora **duas** coisas dependem daquela geometria e duas cópias divergiriam no
primeiro ajuste de `R`.

O cálculo mora em `arestasDaNevoa(t)`, junto das outras contas de visão e
separado do desenho: assim a suíte pergunta a ele se o limite bate com
`enxergaCasa`, sem navegador.

### Três testes, e os dois que provam que eles pegam

- **exatidão e completude**: todo par vizinho aceso/apagado tem exatamente uma
  aresta — nem zero (buraco na linha), nem duas (traço dobrado);
- **geometria**: os dois cantos de cada aresta estão a um lado de distância do
  centro das **duas** casas, o que prova que o traço está na divisa e não numa
  corda qualquer. O lado é deduzido da própria distância entre centros (√3·lado),
  então o teste vale para qualquer tamanho de casa que o mapa venha a ter;
- **a linha anda**: mover a peça muda a fronteira, e a nova continua exata. Este
  projeto já pagou uma vez por visão vinda de cache velho (`seloVisao`, v21).

Conferido por mutação: pôr a moldura de volta derruba **só** o teste de
exatidão; pegar os dois cantos mais distantes em vez dos mais próximos derruba
**só** o de geometria.

`node sim/testes.js` → **312 passaram · 0 falharam**.

---

## v56 — a sala virou um link · 2026-08-21

### O que mudou

**Sumiu o campo de endereço do servidor.** O jogo agora descobre para onde
ligar sozinho, nesta ordem — o primeiro que responder `/saude` vence:

| Ordem | De onde | Para quê |
|---|---|---|
| 1 | `?srv=` na URL | apontar para outro servidor sem mexer no código |
| 2 | a própria origem | quando o jogo é servido pelo `sala.js`: mesma origem, sem CORS |
| 3 | `SALA_PADRAO` | o servidor publicado — o caminho de todo mundo |
| 4 | o que ficou salvo | quem já digitou um endereço continua com ele |

**Sumiu a senha do caminho comum.** `POST /criar` aceita corpo vazio; sala sem
senha abre só com o código. Quem quiser senha ainda pode mandar uma, e aí ela
continua sendo exigida — sal por sala, sha256, comparação em tempo constante.

**Apareceu o convite.** Criar a sala devolve um link
(`.../jogo/?sala=ABC123`) e dois botões: *Copiar convite* e *Copiar só o
código*. O código, que antes ficava escondido no título da tela, agora é o
maior elemento dela. Quem toca no link cai direto na partida.

**No lugar da senha, um freio.** `/entrar` conta erro por IP: **30 erros em 10
minutos** e aquele IP para de entrar até a janela virar. Conta erro, não
requisição — quem acerta o código na primeira nunca encosta nisso.

Três números novos: `ERROS_MAX = 30`, `JANELA_ERRO = 10 min`, e o código
continua em 6 caracteres de um alfabeto de 31.

### Por quê

O pedido: *"não gostei da forma de pvp, faça de uma forma que eu n precise
botar o ip no site, apenas criando a sala e passando o código"*.

Estava certo, e o defeito não era a tela — era o que a tela era obrigada a
perguntar. Endereço de servidor é **infraestrutura**, e infraestrutura não cabe
num campo de texto na frente de quem quer jogar. A v53 pedia o IP porque não
existia servidor publicado em lugar nenhum; enquanto isso for verdade, alguém
tem de digitar onde ele está. A resposta não é uma tela melhor — é publicar o
servidor uma vez e gravar o endereço no código.

E a senha era pior ainda, porque parecia proteção. Ela não estava comprando
segurança nova: o código já é um segredo de 6 caracteres num alfabeto de 31
(~887 milhões de combinações), numa sala que vive 2h, aceita **um** segundo
jogador e depois fecha. O que a senha comprava de verdade era um segundo
segredo para ditar por telefone. Trocada pelo freio de tentativa, a proteção
ficou igual e o caminho ficou com metade dos passos.

### O que ainda falta, e é um botão

`SALA_PADRAO` nasce **vazia**. `render.yaml` e `package.json` descrevem o
serviço inteiro, mas alguém precisa subir uma vez e colar a URL ali. Enquanto
isso não acontece, a tela de sala detecta que não há servidor e volta a pedir
endereço — explicando que está pedindo por isso, em vez de mostrar um campo
vazio e deixar o jogador adivinhar.

### Dois defeitos que apareceram ao testar no navegador de verdade

**O campo do código cortava o código.** Ele tinha `maxlength="6"`, e 6 é o
tamanho certo — mas ninguém manda o código pelado. Vem `AJB 6PS` colado da
conversa, ou com traço, ou em minúscula. O navegador cortava no sexto caractere
**antes** de a limpeza rodar, e o jogador colava o código certo e ouvia *"o
código tem 6 caracteres"*. Agora o campo aceita o que vier e normaliza a cada
tecla: o que aparece na tela já é o que vai ser enviado.

**`jogo.js` derrubava o servidor ao criar sala.** A entrada automática pelo
link roda na CARGA do arquivo, e `jogo.js` também é carregado sem navegador —
pelo servidor de salas e pela suíte de testes, num DOM falso onde `location` e
`URLSearchParams` não existem. Código que roda na carga precisa sobreviver a
isso.

### E um teste que mentia desde antes

`comprar na loja passa pelo servidor e o ouro sai` falhava em ~4 de 6
execuções, com *"travou — passou de 15000ms"*, e parecia lentidão. Não era: ele
pedia `ob.proximo()` para ler o estado do lado 1, mas `mesa()` **já** tinha
consumido um evento de cada canal. Quando a moeda dava a vez ao lado 1, o teste
esperava um empurrão que ninguém ia dar. Agora usa o `eb` que já estava na mão.

`node sim/rede.js` fecha em **24 passaram · 0 falharam**, cinco execuções
seguidas. Os quatro testes novos cobrem o caminho sem senha: cria e entra só
com o código, código errado recusado, terceiro jogador barrado, senha ainda
funcionando para quem escolher uma — mais o freio, que roda por último de
propósito, porque conta erro por IP e todo o arquivo fala do mesmo IP.

### Conferido com dois navegadores de verdade

Chromium, dois contextos separados, contra o servidor real: aparelho 1 abriu a
sala **sem campo de endereço e sem campo de senha**, criou, e recebeu o código
de 6. Aparelho 2 abriu **só o link de convite** e caiu dentro da partida — lado
1, mesma sala, tela fechada, 5 peças desenhadas de cada lado (que é a névoa
funcionando: cada um enxerga os próprios cinco). Zero erro de página. O caminho
de digitar também: código colado em minúscula e com espaço no meio entrou.

---

## v55.1 — o cenário recua para o fundo · 2026-08-20

### O que mudou

Cenário na rota caiu de **94% das casas com construção para 30%**, e de 212
peças para 142 no tabuleiro inteiro. Metade das casas de rota agora fica com
chão limpo, de propósito.

Três números viraram trava em `sim/cenario.js`: menos de 40% das casas de rota
com construção, no mínimo um terço vazio, no máximo 2 peças por casa.

### Por quê

A queixa: *"achei essa última imagem com o mapa muito carregado de informação,
de casas no cenário"*. Estava certa, e o comentário que eu mesmo tinha escrito
no CSS já dizia: *enfeite que disputa leitura com peça é bug de UX*.

Casa em toda casa não constrói bairro — constrói ruído. Cenário é FUNDO: o
tabuleiro precisa de chão vazio como texto precisa de margem, é o vazio que faz
o cheio significar. E o que disputava leitura não era enfeite qualquer, era
herói, torre, névoa e alvo de movimento.

### O defeito que apareceu ao consertar, e que era o mais grave de todos

Ao afinar a densidade, a rota ficou com **zero** cenário — nem 30%, nem 5%.
A causa não era o corte:

**`_cRnd` tinha semente degenerada.** O misturador de ruído era de uma rodada
só, e para a semente 90 não devolvia nada acima de 0,64 em nenhuma das 121
casas do tabuleiro. A regra estava escrita `if(_cRnd(c,r,90) > .64)` — e
simplesmente nunca disparava. Sem erro, sem aviso no console, sem teste
vermelho. Parecia decisão de design.

Ruído ruim não falha alto, falha calado. Agora são duas rodadas de avalanche
com `Math.imul` (finalizador murmur3), e um teste varre **128 sementes**
cobrando média entre 0,38 e 0,62 e cobertura das duas pontas em cada uma.

Vale dizer o que isso significa: qualquer regra futura escrita com uma semente
nova podia ter morrido calada do mesmo jeito. O teste é mais importante que a
correção.

### Correção ao registro da v55

A entrada da v55 diz "1.254 formas no total". Passou a ser **878**. A entrada
não foi reescrita — patch note é append-only, e número errado no histórico se
corrige aqui, não apagando lá.

---

## v55 — o mundo entra no tabuleiro · 2026-08-20

### O que mudou

**Uma camada de cenário no mapa do jogo.** Entre o chão e as peças, cada casa
ganhou o que existe nela: mata fechada no mato, junco e pedra na margem do rio,
e — na beira das rotas — construção. De um lado do rio, casa pintada, varal e
palmeira; do outro, barraco de chapa, contêiner, tambor e sucata. 1.254 formas
no total, todas geradas por código.

**A divisão dos dois mundos sai da distância às duas bases**, não de uma reta
escrita na mão. É exata, simétrica por construção e acompanha sozinha se o
tabuleiro mudar de tamanho.

**Paleta do terreno**, no jogo e no guia juntos:

| token | antes | agora | |
|---|---|---|---|
| `--rota` | `#C3B7A4` | `#C9B694` | areia quente no lugar do concreto lavado |
| `--selva` | `#7FA65C` | `#6E9350` | vegetação mais fechada |
| `--rio` | `#8FB0AE` | `#63ABA6` | água turquesa |

`--terra`, `--bloq`, `--traco`, `--ceu` e `--limao` não mudaram. A névoa
(`--cego`) também não: ela precisa continuar visivelmente mais escura que a
selva, e escurecer as duas juntas apagaria a diferença.

**Teste novo:** `node sim/cenario.js` — 9 testes do cenário.

### Por quê

O pedido foi identidade: *"o jogo tá muito padrão"*, com referência de arte na
mão — favela colorida de um lado, ferro velho do outro, torre de rádio, nexo
como base. O tabuleiro era terreno chapado com ícone de obstáculo, e a
referência é um lugar.

A referência não foi seguida até o fim, e isso é decisão, não preguiça: lá a
rota é asfalto cinza, e **aqui rota é 79 das 116 casas**. Cinza nelas deixaria o
tabuleiro inteiro cinza — o oposto do que esta paleta existe para fazer.

### Três armadilhas que o cenário tinha de evitar, e como

**O `getBBox`.** O `viewBox` do mapa é recalculado no fim de `desenhaMapa` a
partir de `svg.getBBox()`. Peça que escape do próprio hexágono infla a caixa e
**encolhe o mapa inteiro** — já aconteceu, com um anel de raio 3 em volta da
ward. O limite é o *inraio* (R·√3/2 ≈ 16,4), não o raio: o hexágono é apontado,
e uma peça a 19 na direção do lado já está fora.

**O clique.** O alvo de movimento é o `<polygon>` da casa. O grupo inteiro do
cenário é `pointer-events:none` — enfeite que come toque deixa o jogador sem
entender por que o herói não anda.

**A névoa.** Casa que o jogador não enxerga apaga o cenário junto. Cenário que
ignora névoa é radar de graça.

### Dois defeitos encontrados escrevendo isto

**O raio declarado mentia sobre o desenho.** `cenarioDa` devolve geometria pura
e `pecaCenario` desenha; o teste conferia o dado. Só que a sombra é desenhada
deslocada em (+0,8 +1) e o raio declarado não a contava — teste verde sobre um
desenho maior do que ele achava. Os raios agora são a conta real do que se
pinta.

**O sorteio de cor não sorteava.** O material da construção saía de
`km = c*7+r*3`, e `km%7` é `(r*3)%7` — depende só da LINHA; `km%3` é `c%3` —
depende só da COLUNA. Telhado de zinco aparecia em coluna inteira e o tabuleiro
ficava cinza uniforme, com cara de padrão em vez de bairro. Agora é hash.

### Um alarme falso, registrado para ninguém repetir

Durante o trabalho o `viewBox` parecia crescer de `354.5` para `355.3` com o
cenário ligado. Não era. `novo()` sorteia uma partida diferente a cada execução,
e a comparação estava sendo feita entre duas partidas — peça de herói em casa
diferente move a caixa. Removendo e recolocando o cenário **na mesma página**, o
`getBBox` dá `349.8` nos dois casos. Comparação de medida só vale com o resto
igual.


### 8. O manual, o guia e as regras contam a mesma história

Mudança de regra que não chega ao texto vira defeito de mesa. Os três lugares em
que o jogo se explica foram atualizados **e conferidos no navegador de verdade**:

**O manual do jogo** (o `?` no topo) ganhou três seções novas — *O creep é quem
paga o pedágio*, *Movimento máximo* e *A loja tem três faixas* — e teve corrigido
o que já estava errado antes desta versão:

| No manual dizia | Está certo |
|---|---|
| "Dado 6 natural → Crítico" | o crítico é **condicional** desde a v45; o 6 não crita |
| "Quem matou +4 de ouro" | **8** |
| "Torre tem 3 de vida, golpe de herói tira 1" | **20 de vida, 5 de Armadura, golpe calculado** |
| "a torre revida 2" | **4** (já era 4 antes desta versão) |
| "Retorno recupera 3" | **5** (idem) |
| "a cada 10 de ouro, +2 de Poder" | **20** |
| "reaplicar renova o prazo, não empilha" | **acúmulo soma; duração renova** — são duas unidades |
| rótulo da rota em duas cores | **três**: verde, âmbar e carmim |
| a rotação com quatro opções | **cinco** |

**`docs/REGRAS.md`** ganhou a seção de Movimento máximo, a fórmula do golpe em
estrutura, a regra do creep e a tabela de como a IA drafta; e teve os números de
ouro, revide, Reforço e Retorno corrigidos.

**O guia web** — o "manual" da página inicial — foi o pior dos três, e por um
motivo específico: **ele carregava uma camada inteira do desenho da v0.2**, de
antes de o jogo existir como está. Ninguém tinha voltado lá. Foi tudo conferido
contra o motor e reescrito:

| O manual ensinava | Existe? |
|---|---|
| A rodada tem **seis fases**: Manutenção, Comando Oculto, **Ordens**, Revelação, Combate, Loja | **não** — hoje é rotação → turno → turno → virada |
| "Dez rodadas fecham a partida", "45 minutos" | **não** — a mediana medida é **34 rodadas** |
| O Caçador **põe uma carta virada** numa de quatro zonas | **não** desde a v19 — virou escolha de região |
| A **Ward revela a carta da Selva** inimiga | **não** — ward acende o mato, que é onde ele vive |
| O Suporte **recupera do cemitério** e reduz respawn de aliado | **não** |
| **Sentinela Azul** e **Fera Escarlate** dão buff de re-rolagem e de dano | **não** — acampamento paga ouro, e só |
| **Nível 5** dá o quarto dado; itens de assinatura alargam a janela | **não** — não há níveis |
| "Super-creep, gerado por inibidor caído" | **não** — não há inibidor |
| O mapa tem **quatro acampamentos** e **dois covis** (Dragão e Barão separados) | **não** — três acampamentos e **um** poço que troca de morador |
| Comprimento das rotas: Topo **10**, Baixo 9, Meio 7 | **não** — **17, 17 e 12** (o esquema desenhado é 7×7; o tabuleiro é 11×11) |
| "a cada 10 de ouro, +2 de Poder" | agora **20** |
| A loja, escrita à mão, com preços e efeitos de outra versão | agora **lida do catálogo** |

O simulador de dados dele também dizia "Crítico disponível" quando saía um 6 —
ensinava uma regra que não existe desde a v45.

Ganhou, junto: a rodada de verdade, as válvulas contra a má sorte que **existem**
(placa, prioridade, retomada, cartas, dado doado, dado que vira movimento), e
Torre, Mergulho e Movimento máximo no glossário.

---

### 9. O mapa do manual era outro mapa, e a paleta era a antiga

Relato: *"ainda tem algumas coisas antigas, como o mapa anterior, além disso
atualize a paleta de cores"*.

**O mapa.** O guia desenhava um tabuleiro **próprio, escrito à mão**: 7×7, quatro
acampamentos e dois covis separados. O tabuleiro é **11×11**, com **116
hexágonos**, três acampamentos, **um** poço que troca de morador e **seis casas
bloqueadas**. Nada ligava os dois arquivos, então o desenho envelheceu sozinho.

Agora a planta é **gerada do motor** — `node sim/gera-mapa.js` escreve
`data/mapa.js`, e o guia lê de lá como já lia heróis, itens e condições do
catálogo. **Dois testes novos** falham se alguém mexer no mapa e esquecer de
gerar. O mapa do manual passou a mostrar as casas bloqueadas com o obstáculo
desenhado, o poço, as 12 torres e os dois lugares possíveis do acampamento
neutro (ele é sorteado — pinar um seria publicar uma planta que muda sozinha).

**A ilustração.** `arte/mapa/mapa.jpg` é **castelo medieval, cristal, covil de
dragão e cova de ossos**, em paleta de fantasia escura — e mostra **dois covis**
quando o jogo tem um poço só. Contradiz o canon em quatro itens
(`docs/DIRECAO-DE-ARTE.md` §8, §9, §13, §25). Saiu do guia; o arquivo ficou em
`arte/`, e **refazer é da trilha de criação**, não desta. Registrado na tabela de
estado da direção de arte.

**A paleta.** O terreno do guia era `--terreno-selva:#141E1A` — quase preto. É a
paleta de "selva noturna" de antes da v39, exatamente o que o §8 proíbe. O
tabuleiro do manual passa a usar **os mesmos tokens de `jogo/estilo.css`**:
cimento bege na rota, vegetação viva na selva, concreto com água no rio, marrom
na casa bloqueada, verde-limão no poço, céu atrás. E ele é **de dia nos dois
temas** — o chrome da página segue claro ou escuro, o tabuleiro não, porque ele
é o objeto iluminado em cima da mesa.

Os acentos das três telas (home, manual, jogo) foram alinhados no mesmo latão e
nos mesmos azul e carmim. O latão da home era `#C99A46` e o do jogo `#D4A24C` —
perto o bastante para ninguém notar, e diferente o bastante para a tela piscar de
cor na hora de entrar.

---

### O que isso quebra
```

Se você mudou um número, a linha tem que dizer **de quanto para quanto**.

---

## v54 — o servidor serve o jogo · 2026-08-20

> *"tá dando erro pra criar sala"*

Não era o servidor. E a mensagem que eu tinha escrito mandava procurar
exatamente no lugar errado.

---

### 1. O que estava acontecendo

A página vinha do **GitHub Pages, em HTTPS**. O servidor de sala roda em
**HTTP**, num IP de rede. O navegador **bloqueia** essa mistura:

```
Mixed Content: The page at 'https://…' was loaded over HTTPS, but requested an
insecure resource 'http://192.168.x.x/criar'. This request has been blocked.
```

A chamada **nunca chega no servidor**. Nada que se mexesse nele resolveria.

Reproduzido antes de consertar: página servida por HTTPS local, sala num IP de
rede, e o bloqueio apareceu igual. (Com `localhost` **não** aparece — o navegador
trata localhost como origem segura, e foi por isso que passou nos meus testes.)

---

### 2. O bug que era meu: a mensagem

A tela dizia *"não consegui falar com o servidor. Ele está de pé?"* — e o
servidor estava de pé. Um `catch` que engolia tudo numa frase só, e a frase
apontava para a causa errada.

Agora o caso é detectado **antes da tentativa** e explicado: veio de https,
aponta para http, e o navegador não deixa. Com o caminho que resolve, junto.

O outro ramo também parou de ser genérico: diz o endereço que tentou e o que
conferir.

---

### 3. O conserto de verdade: o servidor serve o jogo

Explicar um erro é o mínimo. Melhor é ele não existir.

`servidor/sala.js` passou a servir `jogo/`, `data/` e `arte/`. Abrindo o jogo
**pelo próprio servidor**, página e sala ficam na **mesma origem**: sem mixed
content, sem CORS, e o campo de endereço se preenche sozinho — a tela pergunta
`/saude` na origem dela e, se responder, é ele.

Vira um comando e uma URL para os dois jogadores. Ao subir, ele imprime o
endereço da rede pronto para copiar.

**A raiz redireciona para `/jogo/`, e não serve o arquivo ali.** Foi o erro
seguinte, achado no teste: `jogo/index.html` pede `jogo.js` e `estilo.css` por
caminho relativo; servido em `/`, o navegador os procurava em `/jogo.js` e a
página subia sem motor.

A lista de pastas servidas é **fechada** e `..` é barrado: este processo roda na
máquina de alguém, e um servidor de sala que serve o disco inteiro é um servidor
de arquivos com sotaque.

---

### 4. Conferido

| Caminho | Antes | Agora |
|---|---|---|
| site https → servidor http num IP | *"ele está de pé?"* | explica o bloqueio e diz o que fazer |
| jogo aberto **pelo** servidor | não existia | campo preenchido sozinho, sala criada |
| dois navegadores, partida | ok | ok — névoa dinâmica, 0→1 inimigo ao entrar em visão |

307 testes no motor · 19 no servidor · fumaça sem erro.

---

## v53 — o PvP joga · 2026-08-20

A v52 entregou o servidor e disse que o cliente ficava para depois. Depois é
agora: **dois aparelhos, uma sala, e cada um só enxerga o que os próprios heróis
enxergam.**

---

### 1. O desenho com estado filtrado — a parte que eu tinha marcado como difícil

Estava certo que era. E não foi resolvido por leitura: injetei um estado filtrado
num Chromium de verdade e vi o que estourava. **Cinco pontos**, e todos desciam
para poucas raízes:

| Raiz | O que fazia | Regra nova |
|---|---|---|
| `em(c,r)` | procurava peça na casa lendo `pos[0]` | peça sem posição não ocupa casa |
| `visivelPara` | terminava em `enxergaCasa(t,...h.pos)` | sem posição, invisível — e a guarda vem **antes** da checagem de lado |
| `naBase` | `dist(c,r,...h.pos)` | sem posição não está em base nenhuma |
| `rotaDaPos` | achava a rota mais próxima | sem posição não está em rota — que já era a regra do rótulo desde a v47 |
| `seloVisao` | chave do cache da névoa | ignora quem não tem posição |

São 109 lugares no motor que espalham `...h.pos`. Não precisou blindar 109:
herói escondido só chega neles por `em()` ou `todos()`, e guardar a raiz resolveu.

---

### 2. O achado de desenho: o cliente NÃO pode calcular o próprio "ESCONDIDO"

`escondido(h)` responde *"o inimigo está me vendo?"* — e para isso calcula o
**campo de visão do adversário**: onde as peças dele estão, onde ele plantou
ward.

Em rede o cliente não tem isso, e **não deve ter** — é o ponto inteiro do estado
filtrado. Então ele não pode saber se está escondido. Era o último estouro: o
selo de visão do lado inimigo lendo posição nula.

A resposta passou a **vir carimbada** do servidor, que tem o estado inteiro, em
`despercebido`. Em hotseat o campo não existe e a conta continua local — mesma
função, sem ramo morto.

É o tipo de coisa que só aparece tentando. Nenhuma leitura do código teria
apontado que "estou escondido?" é uma pergunta que depende do que eu não sei.

---

### 3. O modo `rede`, e a frase que o define

> **O gesto não muda o estado. Ele vira intenção e sobe.**

O estado volta inteiro pelo canal, já filtrado. O cliente **nunca roda a regra**
— se rodasse, existiriam duas implementações e a pergunta "quem está certo?",
que é exatamente o que o servidor autoritativo existe para não ter.

As duas portas continuaram sendo uma linha cada, como estava previsto desde a
v48: `ladoDaTela()` virou "eu sou sempre o meu lado" e `mesaTravada()` ganhou
"fora do meu turno, nada".

**14 ações roteadas**, não 4: mover, habilidade, estrutura, encerrar, rotação,
loja, gasto de ouro, venda, ward, carta, converter dado, re-rolar, prioridade e
os dois feitiços. Deixar loja e cartas de fora teria sido pior que não ter o
modo — elas mudariam o estado local e sumiriam no empurrão seguinte.

---

### 4. A tela de sala

Um cria e dita o código; o outro entra com código e senha. O endereço do servidor
fica guardado no aparelho e **não tem padrão embutido de propósito**: o jogo é
servido de um lugar estático e o servidor mora em outro, então cravar um endereço
seria cravar a infraestrutura de alguém dentro do jogo de todo mundo.

---

### 5. Conferido com dois navegadores de verdade

Duas abas, uma sala, contra o servidor:

- cada lado recebeu **os próprios 5 heróis e ZERO posições inimigas**;
- cada lado desenhou **5 peças** — só as suas;
- o código funcionou digitado em **minúscula**, que é como ele vai chegar;
- "encerrar" de um virou **"sua vez"** no outro;
- e a prova que fecha o argumento: quando uma peça entrou no campo de visão do
  outro, ela **apareceu** — de 0 para 1 inimigo visível, de 5 para 6 peças. **A
  névoa é dinâmica, e quem a aplica é o servidor.**

---

### 6. Dois erros meus no caminho, os dois no harness

**O teste de rede travava no 17º** e parecia bug de regra. Não era: o `fetch` do
Node compartilha um pool por origem, um stream SSE segura a conexão, e com dois
canais por sala o POST seguinte ficava sem socket. O canal de teste passou a usar
`http.get`, que dá o socket na mão. **O produto nunca esteve errado** — o
instrumento estava.

Antes disso, um teste que **pendurava sem falhar**. O corredor ganhou cão de
guarda: passou do prazo, vira falha com nome.

---

### 7. O que ainda não existe

- **reconexão e abandono** — cair no meio da partida hoje é perder;
- **draft em rede**: a sala começa com times sorteados;
- sala em memória: reiniciar o servidor derruba as partidas;
- **hospedagem** — roda em qualquer Node, mas para jogar fora da mesma rede
  alguém precisa subir em algum lugar.

**Testes: 302 → 307** (as guardas de posição nula, todas quebradas de propósito
antes de entrar) · **rede: 19** · fumaça no Chromium sem erro · hotseat intacto.

---

## v52 — o servidor de salas, e a névoa que vira regra · 2026-08-20

> *"crie um modo pvp com salas onde eu coloco a senha da sala e jogo com o amigo
> que a criou"*

**Metade construída, e a metade que importa.** O servidor está de pé e testado; o
cliente ainda não chega nele. Está escrito abaixo exatamente onde parei e por quê
— parar ali foi escolha, não falta de tempo.

---

### 1. A decisão: servidor AUTORITATIVO

`DECISOES-PENDENTES` item 13 listava três caminhos e recomendava o A. Vai o A, e
o motivo é um só: **a névoa é o jogo**.

Se o servidor fosse um repassador burro mandando o estado inteiro para os dois,
qualquer um abriria o console e leria a posição do Caçador escondido. Rotação
secreta, emboscada e blefe de gank — que são a coisa em torno da qual a partida
gira — virariam questão de honra.

---

### 2. `estadoPara(t)` — o que cada lado tem direito de saber

Até aqui a névoa era aplicada **na pintura**: o cliente tem o `J` inteiro e
`ladoDaTela()` decide o que desenhar. Em hotseat isso é perfeito — existe uma
tela só. Em rede seria mentira.

Esconde cinco coisas, e a quinta é a que quase passou:

| | Por quê |
|---|---|
| posição do herói inimigo fora da visão | o óbvio, e o menor deles |
| condições, itens, recursos e escudo dele | "alguém está sangrando" já entrega que ele existe e como está |
| a rotação do Caçador adversário | secreta **por regra** desde a v46 |
| as wards dele | olho plantado é informação comprada com ouro |
| **entradas do log que nomeiam esse herói** | 75 mensagens do motor citam o herói pelo nome: *"Dona Chinela está SANGRANDO"* entrega quem você não devia ver |

**Isto também conserta o hotseat.** O vazamento pelo console existe hoje, para
quem quiser espiar numa partida no mesmo aparelho.

---

### 3. `J` não era serializável, ao contrário do que eu tinha escrito (CORREÇÃO)

Estava registrado no `DECISOES-PENDENTES`: *"`J` é um objeto serializável — dá
para mandar em JSON sem cerimônia"*. **Errado**, e só apareceu quando o filtro
tentou clonar.

Há **uma** referência circular: `cond.dono` guarda o OBJETO do herói que aplicou
a condição — é assim que o motor credita a alguém o abate por sangramento.
`JSON.stringify` estoura nela. Na rede o dono vira `id`, e entrou teste para o
próximo que guardar objeto onde cabia identificador.

(Os `habs[].dados` pareciam ciclo e não são: é a mesma `FAIXA_SLOT` compartilhada
por todos os heróis desde a v49.)

---

### 4. O servidor

`servidor/sala.js`, **zero dependência** — só `http` e `crypto` do Node.

**Um motor só:** ele não reimplementa regra nenhuma. Carrega `jogo/jogo.js` pelo
mesmo `sim/motor.js` da suíte de testes. Regra que muda no jogo muda lá junto,
por construção — é o que impede hotseat e online de divergirem.

**O cliente manda intenção, nunca estado**, e a lista de ações é fechada. Se ele
pudesse mandar estado, o servidor autoritativo não serviria para nada: bastaria
mentir no envio.

**SSE + POST, não WebSocket.** Um jogo de turnos manda ~11 KB por jogada; a
`EventSource` do navegador resolve sem handshake. WebSocket sem biblioteca
custaria ~150 linhas de parsing de frame para ganhar latência que jogo de
tabuleiro não usa.

O que já está travado, cada um com teste: senha nunca guardada em claro (sal +
sha256) e comparada em tempo constante; código de sala sem `0 O 1 I L` porque ele
vai ser **ditado em voz alta**; terceiro jogador não entra; **não dá para jogar
fora do seu turno**; **não dá para mexer no herói do adversário**; **não dá para
mirar em quem você não enxerga** — a névoa vale para a jogada, não só para o
desenho.

`node sim/rede.js` — **19 testes** contra o servidor de verdade.

---

### 5. Achado no caminho: a compra de item estava escrita duas vezes

A regra de comprar item **morava dentro do handler de clique** da loja — e uma
segunda cópia dentro de `iaCompra`. Divergência latente que já existia: mexer no
preço, no desconto ou no bônus de vida exigia lembrar das duas.

Virou `compraItem(h,id,t)`, chamada pelos dois e agora pelo servidor. Foi o
servidor que expôs o problema: ele não tem clique, então não tinha como comprar
sem copiar a regra uma terceira vez.

---

### 6. Onde parei, e por quê

Falta **o cliente inteiro**: tela de sala, modo `rede`, e rotear os 11 pontos de
gesto para POST em vez de mudar o `J` local.

O trabalho de verdade não é nenhum desses três — é o **desenho com estado
filtrado**. O renderizador assume hoje que todo herói tem posição; com o filtro,
herói escondido chega com `pos:null`, e `visivelPara`/`enxergaCasa` estouram em
`...h.pos`. Isso precisa de navegador para validar, não de teste em Node.

**Parei aqui de propósito.** Meio cliente entregue quebraria o hotseat, que é o
que vocês jogam hoje e que continua com os 302 testes e a fumaça passando.

---

### 7. Verificado

`sim/testes.js` **302** (eram 292; 10 novos, todos quebrados de propósito antes
de entrar) · `sim/rede.js` **19** · fumaça no Chromium com a IA jogando a partida
inteira, sem erro.

---

## v51 — creme, e só creme · 2026-08-20

A v50 fez o site seguir o tema do aparelho. Durou uma versão. Vendo o creme
pronto na tela, o pedido foi direto:

> *"O que eu quero que mude agora é o tema para creme"*

Não como variante — como **a** paleta. Os dois caminhos viraram um.

---

### 1. O que sai, e por que isso é ganho

Saíram os blocos `@media (prefers-color-scheme)` dos quatro arquivos, os
`:root[data-theme]` do guia, o botão **Tema** (que ficava perdido lá embaixo ao
lado de *Repor peças*, como se fosse controle da demo do mapa) e o `theme-color`
duplicado.

Some junto uma classe inteira de defeito: **token sem par no tema oposto**. Ela
não aparecia como "ficou feio", aparecia como **texto invisível** — foi
exatamente o que a v50 pegou na tela de abertura, e o custo de manter dois
caminhos era ter de provar, a cada mudança de cor, que os dois continuavam
legíveis.

---

### 2. O que ficou escuro, e não devia (BUG de virada)

Quatro superfícies **flutuam por cima do tabuleiro**: o aviso (`.tst`), a
narração da IA, o botão *pular vez da IA* e a dica do tutorial. As quatro tinham
`rgba(11,18,15,…)` cravado.

Sobre chrome escuro isso passava despercebido — era escuro sobre escuro. Sobre
creme viraram **a coisa mais escura da tela**: o aviso "DONA CHINELA CAIU"
chegava como lápide no meio do tabuleiro. Agora as quatro leem `--flut-fundo`,
que é papel opaco com borda, como o resto do produto. O véu do sheet, que era
`rgba(0,0,0,.6)`, virou um cinza quente — preto puro sobre papel é o único
elemento que nunca pertenceu a esta paleta.

---

### 3. O tabuleiro não mudou — e é o ponto

`--rota`, `--selva`, `--rio`, `--terra`, `--bloq`, `--traco`, `--ceu` e
`--limao` estão com **exatamente os mesmos valores** de antes. O tabuleiro sempre
foi de dia (direção de arte, itens 8, 9 e 33); o chrome escuro é que era a
exceção.

**O que se perdeu, e está registrado para o playtest:** o chrome escuro comprava
CONTRASTE. Um tabuleiro claro dentro de um app escuro virava o assunto da tela
sozinho. Sobre creme esse empurrão não existe mais, e quem separa o tabuleiro do
resto passou a ser o traço do hexágono (`--traco`) e o céu atrás dele (`--ceu`).
Nas telas conferidas ele continua se lendo, mas isso é olho meu, não playtest. Se
na mesa o tabuleiro parecer que derreteu na página, **a alavanca é o traço, nunca
devolver o fundo escuro** — está escrito no CSS, ao lado dos tokens.

---

### 4. Os testes trocaram de pergunta

Os quatro da v50 perguntavam *"todo token tem valor nos dois temas?"*. Não há dois
temas. Entraram **seis** no lugar, e cada um foi quebrado de propósito antes de
entrar:

| Teste | Quebrei assim | Acusou |
|---|---|---|
| o site tem UMA paleta | devolvi um `@media` de tema | sim |
| as quatro telas usam os mesmos valores | mudei `--line` no guia num dígito | sim |
| a paleta é CREME (fundo claro, tinta escura) | escureci `--ground` nos quatro | sim |
| nenhuma superfície com texto tem fundo escuro cravado | devolvi o preto do `#tela` | sim |
| o tabuleiro continua de dia | fiz `--selva` virar creme | sim |
| guia e jogo pintam o mesmo terreno | mudei `--terreno-selva` no guia | sim |

O quinto é o que mais importa e o menos óbvio: ele existe contra a **correção
bem-intencionada**. Alguém vai olhar o creme, achar que o tabuleiro "esqueceu" de
acompanhar, e consertar — apagando a direção de arte sem saber.

---

### 5. Um erro meu no caminho

Ao quebrar os testes de propósito, guardei backups em `/tmp` usando `basename`.
`guia/index.html` e `index.html` **têm o mesmo basename**: o backup da home
sobrescreveu o do guia, e o restore trocou o manual inteiro pela página inicial.
Recuperado do backup certo, sem perda — mas a suíte só acusou porque o teste de
terreno existe. Sem ele, o guia teria ido para o `main` como cópia da home.

E a troca automática de valores deixou **comentário contradizendo o código**:
`--ground:#EDEBE2; /* verde-petróleo profundo: feltro de mesa, selva noturna */`.
Corrigido — comentário que discorda do código é pior que comentário nenhum.

**Testes: 290 → 292.**

---

## v50 — o site inteiro segue o aparelho · 2026-08-20

Relato, depois de três idas e vindas sobre "o site não está mudando":

> *"As cores estão erradas no site"* · *"o site todo está como antes"* ·
> *"n está mudando"*

O site **estava** atualizado nas três vezes. O que estava errado era outra coisa,
e levou três rodadas para aparecer: **metade do site trocava de cara com o
telefone e metade não.** O jogo e as cartas eram sempre escuros; a home e o guia
seguiam o aparelho. Quem entrava por uma metade e ia para a outra via dois
produtos. E os screenshots que eu mandava saíam claros (o padrão desta máquina)
enquanto o telefone dele estava no escuro — eu mostrava uma versão e entregava
outra.

Escolha do Vilker, entre uniformizar para escuro ou para o aparelho: **o
aparelho.** O jogo e as cartas ganharam tema claro.

---

### 1. Só o CHROME inverte. O tabuleiro é de dia nos dois

Isto não é detalhe de implementação, é a regra: `--rota`, `--selva`, `--rio`,
`--terra`, `--bloq`, `--traco`, `--ceu`, `--limao` e a névoa `--cego` **ficam
fora** do bloco claro. Direção de arte, itens 8, 9 e 33 — *o tabuleiro é o objeto
iluminado em cima da mesa, não o fundo da página*.

Foi o que tornou o trabalho pequeno: das 77 cores literais de `jogo/estilo.css`,
**mais de 60 são do tabuleiro** e não mudam. O chrome inteiro roda em cima de ~15
tokens, e o tema claro é um bloco `@media` redefinindo esses.

---

### 2. Dois defeitos que só existiam no claro (BUG)

Nenhum dos dois dava erro. Os dois **apagavam texto**.

**A tela de abertura ficava com o nome do jogo invisível.** `#tela` — a tela cheia
de fluxo (abertura, draft, cara-ou-coroa, vitória) — tinha `background:
rgba(6,10,8,.96)` cravado. No tema claro o fundo continuava preto e a tinta
passava a ser escura: "JAGERLARAMAIS" e "PARTIDA RÁPIDA" sumiam contra o próprio
fundo. **A primeira tela do jogo, com o nome do jogo apagado.** O fundo virou
`--tela-fundo`, com valor nos dois temas.

**Texto quase-preto sobre ouro escuro.** `#0B120F` estava escrito à mão em **seis
lugares** como "a tinta que vai em cima do latão" (ENCERRAR, os botões grandes, a
marca do dado selecionado, o botão do tutorial). No escuro é preto sobre ouro
brilhante e funciona; no claro o latão escurece para `#8A6420` e a mesma tinta
vira ilegível. Virou `--ink-brass`, que inverte junto.

---

### 3. A paleta clara é UMA, e o teste garante

Os valores de fundo, linha e tinta do jogo são **idênticos** aos do guia e aos das
cartas. Não por convenção — por teste. Trocar um dígito em qualquer um dos três
quebra a suíte.

Quatro testes novos, e cada um foi **quebrado de propósito antes de entrar**
(regra do projeto desde a v16 — teste que não falha antes não está testando nada):

| Teste | O que ele acusa |
|---|---|
| todo token de chrome tem valor nos dois temas | tirei `--ink-brass` do claro → acusou |
| o tabuleiro NÃO inverte com o tema | fiz `--selva` inverter → acusou |
| nenhuma tela de fluxo tem fundo cravado | devolvi o preto de `#tela` → acusou |
| jogo, guia e cartas usam a MESMA paleta | mudei `#EDEBE2` para `#EDEBE3` no guia → acusou |

O segundo é o mais importante dos quatro, e o menos óbvio: ele existe contra a
**correção bem-intencionada**. Alguém vai olhar o tema claro, achar que o
tabuleiro "esqueceu" de inverter, e consertar — apagando a decisão de arte.

---

### 4. A carta ainda ensinava a regra da v48

Achado ao conferir o tema claro, e não tem nada a ver com tema: a página de
cartas mostrava o rótulo novo (**1–2 · 3–5 · 6**) com o texto velho logo acima —
*"a Força ao lado de cada habilidade é o valor mínimo do dado... Ultimates pedem
5 ou 6"*. **Duas regras contraditórias na mesma tela**, e a errada era a que o
jogador lê primeiro.

Corrigido ali, e a varredura pegou mais três: o `README.md` (a porta de entrada do
repositório), um comentário órfão em `data/catalogo.js` e a descrição da escolha
automática de dado em `docs/03-jogabilidade.md`. `docs/02-regras.md` continua
falando da v0.2 de propósito — está marcado como arquivado desde a v20.

O rótulo da carta também deixou de dizer "Força" e passou a dizer **"dado"**: na
v49 a Força continua sendo o que entra na conta do dano, mas quem escolhe a
habilidade é a **faixa**. Chamar a faixa de Força era o resto da regra antiga
grudado no lugar errado.

---

### 5. Verificado

Tela de abertura, painel de comando, manual, loja e cartas — nos **dois temas**,
em 393px, no Chromium de verdade. Sem erro de JS em nenhuma. Fumaça com a IA
jogando a partida inteira: fecha, 8 torres caídas, nenhum erro.

**Testes: 286 → 290.**

---

## v49 — o dado escolhe QUAL habilidade sai · 2026-08-20

Quatro relatos do playtest do Vilker, e o quarto reescreveu o coração do turno.

> *"O jogo acabou quando o Nexus tava com 1 vida."*
> *"Cada personagem dá só 1 de dano né?"*
> *"Acho que poderia mudar o flash e o retorno de lugar. Não ficar ali no menu de mover/atacar."*
> *"O sistema de ataques ainda me confunde um pouco. (…) Um ataque que pode ser
> ativado com dados 1-2, outro 3-4-5 e a ulti somente 6. E não poder aproveitar o
> dado. Não é 1-2 ou mais. É só 1 ou 2 e acabou."*

---

### 1. A faixa de dado é exata — acabou o "ou mais"

Até a v48 cada habilidade tinha uma **Força mínima**, e um dado grande pagava
qualquer uma: um 6 servia à Ultimate, à do meio e à básica. Agora o valor do dado
escolhe **qual** das três habilidades sai, e a faixa é fechada:

| Dado | O que ele paga |
|---|---|
| **1** ou **2** | a habilidade **básica** |
| **3**, **4** ou **5** | a habilidade **do meio** |
| **6** | a **Ultimate** |

**Nenhum dado morre.** Um 6 é Ultimate — de qualquer um dos cinco heróis —, e um
1 é básica de qualquer um dos cinco. O que mudou não é a quantidade de opções, é
**onde a decisão mora**: a pergunta do turno deixou de ser *"que habilidade eu
destravo com este dado?"* e passou a ser **"quem recebe este dado?"**.

A básica ficou mais fraca de propósito — nunca mais sai com 5 ou 6. Foi aprovado
com essas palavras: *"a básica pode ser assim mesma pra ficar mais difícil"*.

---

### 2. A individualidade ficou na faixa, não na Força

O outro pedido: *"a ult vc pode deixar esses heróis com suas individualidades
desta forma sendo diferentes dos demais"*. A tabela acima é o **padrão**; quem
foge dele está escrito na própria habilidade, e são **14 de 60**:

| Faixa | Quantas | Quem, e por quê |
|---|---|---|
| **2–5** na do meio | 11 | Digerir, Talho de Facão, Eco, Drenar, Encher o Pulmão, Armadilha, Puff de Emergência, Recarregar, Empresta o Fone, Escudo de Pelo, Empréstimo — a segunda deles é **utilidade**, não pico: tem de sair quase sempre |
| **4–5** na do meio | 1 | Interferência (Parabólica Diabólica) — **silenciar** é controle forte, e controle forte paga caro |
| **5–6** na Ultimate | 2 | Ninguém Me Entende (Emerson Emo) e Vento Contrário (Vidra) — não matam ninguém: **reviver e escudar o time precisam chegar a tempo** |

Quem não declara faixa herda a do slot, e a herança é **carimbada na carga** —
não deduzida a cada chamada. Não é economia de código: enquanto a faixa dependia
de achar o índice dentro do kit, `dadoPara(hb)` caía calado na faixa da básica
nos pontos em que nenhum herói estava selecionado, e uma Ultimate paga por dado
extra respondia *"nenhum dado serve"*.

---

### 3. Medido: A/B na mesma execução, mesmos times

Uma regra que muda o coração do turno precisa de mais que "ficou mais legal". O
script novo é `node sim/faixas.js` e ele roda **os dois builds na mesma
execução, com os mesmos times sorteados**: a regra nova contra a v48
reconstruída por troca de texto (`dadoServe` volta a ser *"vale o piso da faixa
ou mais"*, que é exatamente o que os `f:` do catálogo faziam).

Rodar duas vezes e comparar não serviria: já aconteceu neste projeto do mesmo
build dar 44, 48 e 50 rodadas. Aqui mesmo, a duração leu 57,6 → 51,5 em n=120 e
54,9 → 60,4 em n=40 — direções opostas, mesmo código. **n=400 de cada lado:**

| | v48 (≥ piso) | v49 (faixa) |
|---|---|---|
| duração média (rodadas) | 52,5 | **53,3** |
| **Ultimates por partida** | 25,4 | **35,5** |
| habilidades do meio, por partida | 111,8 | 113,5 |
| básicas por partida | 48,5 | **34,0** |
| Ultimate como % dos golpes | 13,7% | **19,4%** |
| **dado que ninguém podia usar** | 0,1% | **0,1%** |
| dano por golpe — média / mediana | 9,0 / 7 | 9,0 / 7 |
| partidas que terminaram | 99,8% | 100,0% |

**O número que autoriza a regra é o do dado morto: 0,1%, igual à v48.** Era o
risco central — dado que cai numa faixa que ninguém consegue usar vira turno
perdido, e turno perdido é o pior tipo de azar porque o jogador não escolheu
nada. Ele não acontece: cinco heróis × três faixas cobrem os seis valores, e o
dado que sobra ainda vira movimento.

**E saem MAIS Ultimates, não menos — 40% mais.** Era o medo oposto, e ele estava
de cabeça para baixo: na v48 um 6 era com frequência gasto numa básica ou numa
habilidade do meio, e o dado grande morria fazendo trabalho pequeno. Preso ao 6,
a Ultimate passou de 13,7% para 19,4% dos golpes.

**A partida não ficou mais longa** (52,5 → 53,3, dentro do ruído medido acima) e
o dano por golpe não mudou (9,0 de média nos dois). A básica mais fraca foi
compensada pela Ultimate mais frequente.

---

### 4. O Nexus não pula de 3 para 0 (BUG)

Relato: *"o jogo acabou quando o Nexus tava com 1 vida"*.

Ele estava certo. `fimDaRodada` cobrava o Nexus **rota por rota**: com as três
rotas abertas, as três cobravam na **mesma virada** e o Nexus ia de 3 a 0 — ou a
−2 — sem ninguém jogar no meio. A Última Muralha promete que **o último ponto é
de herói**, e a promessa não estava sendo cumprida.

O conserto guarda o valor no começo da virada e para na porta:

```js
const nexusNoInicio=[...J.nexus];
…
if(J.nexus[lado]<=0) return;
if(nexusNoInicio[lado]>=2&&J.nexus[lado]<=1) return;
```

Uma virada nunca leva o Nexus **de 2 ou mais para 0**. Chegar a 1 pela onda é
legítimo; fechar em 1 é trabalho de herói.

---

### 4b. *"Cada personagem dá só 1 de dano né?"* — não, e onde ele viu isso

A pergunta tem resposta medida, e ela é **não**: golpe de herói em herói tira
**9,0 de média e 7 de mediana** (tabela acima, n=400), pela fórmula
`Força × escala + Poder − Armadura`. Um herói de vida cheia aguenta dois ou três.

Onde o 1 aparece de verdade, e por quê:

| Onde | Quanto | Por quê |
|---|---|---|
| golpe de herói no **Nexus** | **1 fixo** | é a Última Muralha: o Nexus tem 3 de vida e cada golpe vale 1, para que o fim da partida seja **três jogadas**, não uma |
| **básica** contra torre | **1** (o piso) | a torre tem 5 de Armadura, e desde esta versão a básica sai com 1 ou 2 — torre não cai de cutucada |
| **Dragão** | 1 pela básica, 2 pela Ultimate | ele **conta golpes**, de propósito: o dado não muda nada nele. O Barão é o oposto — nele o dado importa muito |

Ou seja: o 1 que ele viu é real, mas é **de estrutura e de monstro**, não de
herói. **O Nexus continua fora da escala calculada** — está em
`docs/DECISOES-PENDENTES.md` como decisão em aberto, porque mexer nele muda a
duração do fim de partida e isso é escopo, não conserto.

---

### 5. O feitiço saiu do menu de mover/atacar

Relato: *"acho que poderia mudar o flash e o retorno de lugar, não ficar ali no
menu de mover/atacar, tentar deixar em algum cantinho separado"*.

Lampejo e Retorno eram dois botões no meio das habilidades — e **não são
habilidades**: não gastam dado, não gastam movimento, e a carga é **do time**,
não da peça. Misturados ali, o jogador procurava o Lampejo entre as habilidades e
contava o feitiço como se fosse uma quarta ação daquele herói.

Agora eles moram numa **faixa própria embaixo**, depois das três habilidades, com
a carga escrita **uma vez só** — porque a carga é uma só.

---

### 6. A torre: o piso vem antes do multiplicador (BUG)

Achado pela faixa exata, mas mais velho que ela. O golpe em estrutura era
`max(piso, round(útil × multiplicador))`, e com a básica presa ao 1–2 o `útil`
contra os 5 de Armadura da torre fica **negativo**: dobrar um número negativo
continua negativo, o piso comia o resultado, e o **Aríete prometia o dobro e
entregava o mesmo 1**. Agora é `max(piso, round(max(piso, útil) × multiplicador))`
— o dobro de 1 é 2, que é o que a carta diz.

**Contra estrutura, a faixa baixa bate no piso, e isso é de propósito.** Torre
não cai de cutucada: quem derruba torre é quem compromete o dado bom. Medido em
`node sim/torres.js 120 dificil` com a regra nova: primeira torre na **rodada 8**,
**7,2 de 12** torres caídas, dano médio por golpe **7,8** — os mesmos números da
v48, ou seja, a torre **não virou esponja**. A varredura de armadura (`arm=`)
confirmou: com 4, 3 ou 2 a torre cai de 6 a 8 e a diferença some no ruído; **a
armadura 5 continua sendo a certa**.

---

### 7. Os três lugares em que o jogo se explica

Mudança de regra que não chega ao texto vira defeito de mesa.

- **O manual do jogo** (o `?`): a tabela *"Habilidades básicas — Força 1+"* virou
  a tabela das três faixas, com o parágrafo do "um 6 não desce" e o das exceções;
- **`docs/REGRAS.md`**: seção reescrita, com a tabela das exceções por nome e a
  regra do piso contra estrutura;
- **O guia web**: o laboratório de dados parou de perguntar *"o maior dado
  destrava até onde?"* e passou a contar **gavetas** — "esta mão abre 1 ultimate ·
  2 do meio · 0 básicas". A tabela de classes deixou de ser "Força 1+ / 3+ / 5+",
  que virou mentira, e passou a descrever **o que cada faixa compra** naquela
  classe;
- **As cartas**: o número à esquerda da habilidade era `F+`; agora é a faixa.

E o rótulo da faixa **mora num lugar só**: `textoFaixaHab()` no catálogo. O jogo,
o guia e as cartas leem daí — foi assim que a v48 acabou com as quatro tabelas de
item divergentes, e não havia motivo para repetir o erro com o dado.

---

### 8. Os testes

**280 → 286.** A faixa exata quebrou 47 testes de uma vez, e cada um foi migrado
pela pergunta que ele fazia, não por conveniência:

- `dados(6,6,6)` era o idioma de *"mão que paga tudo"*, e deixou de ser. Virou
  **`maoCheia()`** — um dado de cada valor —, que paga tudo e ainda deixa cada
  habilidade sair no **piso da própria faixa**, que é previsível para quem mede
  dano;
- os testes do **empréstimo do Emo** foram remontados: o dado doado nasce com o
  valor do dado que o Emo gastou, e a faixa dele é 2–5 — o 6 do cenário antigo
  não existe mais. O 2 doado serve à básica da aliada exatamente como os 1 dela,
  que é a mesma armadilha do bug original;
- **três invariantes de kit foram reescritos.** *"A do meio não dá menos que a
  básica com o mesmo dado"* virou impossível de perguntar — o dado que paga uma
  não paga a outra. A régua agora é o **pior dado da faixa de cima contra o
  melhor dado da de baixo**, em dano **efetivo** contra a armadura mediana do
  elenco (2), porque `perfura` ignora armadura e comparar bruto puniria a
  Sentença do Cael e o Sinal Aberto da Parabólica por fazerem o que foram
  desenhadas para fazer;
- **um teste da IA foi aposentado**, e está escrito no lugar dele por quê:
  *"a IA não queima a Ultimate num alvo que ela não mata"* guardava uma troca que
  a v49 apagou — o 6 só paga Ultimate, então não há dado grande a desperdiçar.
  No lugar entraram as duas perguntas que sobraram: **a quem** a IA dá o 6, e se
  um 6 na mesa **nunca fica sem jogada**.

Testes novos: a faixa paga o que está dentro e recusa o que está fora *inclusive
quando é maior*; nenhum herói tem duas habilidades na mesma faixa; a régua padrão
cobre 1..6 sem sobra nem buraco; toda habilidade sai da carga com a faixa
carimbada; e a básica bate no piso contra a torre enquanto a do meio ainda
derruba.

---

## v48 — o jungle decide ficar, a torre vira objetivo, o ouro volta a doer · 2026-08-18

Sete frentes, todas a partir de relato. Cada número aqui foi medido antes e
depois; onde não deu para medir, está escrito que não deu.

---

### 1. Rotação do Caçador: entra **CONTINUAR ONDE ESTÁ**

Quinta opção, ao lado de Topo, Meio, Baixo e Selva. Ela **não é uma região**:

- **não reposiciona** — o Caçador fica exatamente na casa em que parou;
- **não paga bônus** — o que ela entrega é a posição;
- **não é a Selva**, não é voltar para a Selva, não é ir para o centro e não é
  reescolher a região atual.

O **timeout continua em 10 segundos e continua indo para a Selva**. Não mudou em
silêncio, que era o pedido explícito.

A IA avalia a quinta opção com a mesma régua das regiões, medida **de onde ele
está**: presa ao alcance, aliado para fechar o gank, poço colado, acampamento
maduro. **Gank já encostado vale +3**, porque a régua da região é "tem inimigo
naquela rota" e a de ficar é "tem inimigo AQUI" — e as duas não valem o mesmo.
Sem nada em volta, ficar vale 0 e qualquer região ganha.

`BONUS_REGIAO.ficar = {}` é obrigatório e não é enfeite: sem a entrada,
`pagaBonusRegiao` sai cedo e deixa `J.bonusPend` preso — o time pagaria o bônus
da rodada seguinte duas vezes.

---

### 2. O dado emprestado do Emo (BUG)

Relato: *"o Emo empresta o dado, o aliado ataca, e o jogo consome um dado de ação
normal — o jogador perde uma ação à toa."* Reproduzido, e verdadeiro.

**Causa.** `dadoPara()` escolhia o **menor** dado que atendesse à Força, e o dado
doado era só mais um da fila. Doado 6, com um 1 livre na mesa: ia o 1. O 6 doado
ficava inútil — ele tem **dono** (ninguém mais o gasta) e o dono já tinha `agiu`.
O time pagava **duas vezes**: o dado que o Emo queimou para doar e o dado que o
aliado gastou.

**Correção.** O emprestado sai primeiro entre os que atendem: é o único da mesa
que não serve a mais ninguém e que expira no fim do turno. A escolha à mão do
jogador continua ganhando de tudo.

**Não virou ação de graça.** O empréstimo continua valendo UMA ação, a de quem
recebeu, paga com o dado e o turno do Emo.

Dois defeitos vizinhos saíram junto: `iaJogadas` media a jogada com o dado errado
(chamava `dadoPara` antes de selecionar o herói, então a dona do dado era a peça
do laço anterior), e o dado emprestado não dizia de quem era na mesa.

---

### 3. Movimento máximo por herói

Relato: *"no fim da partida alguns heróis atravessam uma parcela enorme do mapa
numa jogada só"*.

Medido em `node sim/movimento.js` (script novo): o bolso do time — Dado Mestre
mais todos os dados de ação convertidos — tem **mediana 15 e máximo 21**. De base
a base são **15 casas**. Sem teto, um herói atravessava o mapa inteiro.

**O teto é em CASAS, não em pontos.** O herói pode ter 20 no bolso e ainda assim
andar no máximo `movMax` hexágonos por turno.

| Perfil | Teto | Quem |
|---|---|---|
| Pesado | **3** | Taxista, Grumo, Caramêlo, Torvald (Armadura 3+, alcance 1) |
| Normal | **4** | os onze do meio |
| Ágil | **5** | Pombo, Valti, Pyk, Zhet, Catarino |

**Ninguém tem 6**, e é escolha: 6 é o vão inteiro entre as duas torres exteriores
de uma rota — exatamente a jogada que o teto existe para tirar da mesa.

**NÃO contam para o teto** (decisão documentada): Lampejo, Retorno, Puff de
Emergência, Passo de Sombra, a carta Recuo e qualquer puxão/empurrão/troca.
Nenhum é caminhada, todos têm limite próprio e custo próprio.

**Item sobe o TETO**, não devolve movimento: Passos do Vento, Botas Rúnicas,
Ampulheta Rachada e Ampulheta Dourada dão **+1 cada**, com teto absoluto de **6**.

Ordem importa: o teto pessoal entra **depois** do piso de 1 da Lentidão, senão a
Lentidão devolvia movimento a quem já tinha andado tudo.

**Medido (n=400, `estilo=pvp`):** maior caminhada **8 → 5**, mediana inalterada
(2). Duração **38,5 → 42,6** rodadas; bola de neve **67,8% → 66,5%**.

---

### 4. A torre vira objetivo

Relato: *"está muito fácil derrubar torres"*. A torre tinha **3 de vida** e todo
golpe de herói tirava **1 fixo** — do tanque com dado 1 ao atirador com Ultimate e
três itens. Investir não mudava nada.

| | antes | depois |
|---|---|---|
| Vida da torre | 3 | **20** |
| Dano da onda | 1 por degrau | **7 por degrau** (`ONDA_GOLPE`) |
| Golpe de herói | 1 fixo | **calculado** — média 7,7, de 1 a 30 |
| Armadura da estrutura | não existia | **5** |
| Aríete do Barão em torre | +1 | **dobra o golpe** |

**A cadência da onda não mudou:** 3 rodadas de cerco para derrubar uma torre
cheia, 2 com a onda grossa, 1 no terceiro degrau. É a mesma da v47, que foi
medida e escolhida lá.

`golpeEmEstrutura()` é a porta única — motor e IA leem daqui, como em
`golpeNoPoco`. Entra: dado, escala do slot, Poder, Carregado, multiplicador da
habilidade, Aríete. **Não entra:** crítico, emboscada, drena, execução, condição.
Concreto não sangra.

**Perfurante ignora a armadura da estrutura**, e é assim que "boa contra
estrutura" aparece por mecânica, sem exceção por nome de herói.

**A armadura 5 saiu de varredura** (`node sim/torres.js 60 dificil arm=N`):

| arm | 1ª torre cai | torres/partida | duração |
|---|---|---|---|
| (v47) | rodada 5 | 7,8 | 30 |
| 3 | rodada 6 | 7,8 | 35 |
| **5** | **rodada 8** | **7,0** | **35** |
| 7 | rodada 9 | 6,5 | 36 |

Com 3 a torre volta a cair como caía; com 7 o golpe fraco vira 1 de 20 e a
estrutura começa a virar esponja, que é o que o pedido proibiu.

---

### 5. Creep protege, torre pune

```
CREEP PRESENTE  → o herói consegue pressionar.
SEM CREEP       → a torre pune o herói.
```

- **Perto** = **1 hexágono**. É a MESMA régua do +1 de Armadura de quem defende
  junto da própria torre: a zona de proteção e a de ameaça são a mesma casa,
  vistas dos dois lados;
- **Creep aliado** = a **Frente de Onda daquela rota, dentro da zona da torre** —
  não em qualquer lugar da rota. A Frente é a peça de creep deste jogo, e ela só
  encosta na torre inimiga quando a sua onda venceu o empurra-empurra;
- **Quando** = no encerramento do turno de quem se expôs, **antes** de a presença
  ser congelada, para que quem cair conte como morto na conta da rota;
- **Quantos** = **UM alvo por torre**: quem bateu na torre neste turno, depois o
  mais ferido, distância desempata;
- **Dano** = **5**, e **não mata** — deixa em 1, como o revide sempre fez.
  `mata()` precisa de autor para creditar o ouro. Na prática a torre não rouba o
  abate, ela **arma** o abate;
- **Não gasta** dado, ação, carta nem recurso de ninguém;
- **Torre caída não atira.**

A IA entende: pontua o golpe pelo dano real, desconta o risco de mergulhar sem
creep, e **sai de baixo da torre** no fim do turno. O Aprendiz não recua —
mergulhar é o erro de quem está aprendendo.

**Medido** (`sim/torres.js`, IA de verdade nos dois lados, 120 partidas):
primeira torre cai na **rodada 5 → 7**; torres por partida **7,8 → 7,1**;
mergulho punido **0 → 14,6 por partida**. Em `sim/defesa.js 400 estilo=pvp`:
duração **38,5 → 41,5**, bola de neve **67,8% → 63,0%**.

---

### 6. Economia: os itens deixam de estar prontos na rodada 8

Relato: *"os itens são adquiridos cedo demais"*.

**Auditoria** (`node sim/ouro.js 300`, com a medição de tempo nova): ouro inicial
0 · agiu 1 · farmou 3 · abate 4 · acampamento 3 (neutro 4) · **torre e objetivo
não pagam ouro nenhum** · renda **2,59 por herói por rodada**.

| | antes | depois |
|---|---|---|
| 1º item | rodada **4** | rodada **7** |
| 2º item | rodada **6** | rodada **14** |
| três slots cheios | rodada **8** | rodada **20** |
| renda por herói na partida | 88 | 96 |
| renda ÷ build mais caro | 3,5× | **1,3×** |
| ouro sobrando no fim | 63 | **24** |

**Preço em três faixas**, mantendo a ordem relativa de antes — o equilíbrio entre
itens já estava certo, errada estava a escala:

| Faixa | Preço | Itens |
|---|---|---|
| Simples | **12** (era 4–5) | Passos do Vento, Coração de Basalto, Égide, Manto de Cinzas, Coroa, Selo |
| Intermediário | **18** (era 6–7) | Eclipse, Cetro, Ampulheta Rachada, Espinho, Botas, Garra, Véu, Lente, Elmo, Espectro, Grilhão |
| Forte | **24** (era 8–9) | Presságio, Runa do Vazio, Cálice, Couraça, Ampulheta Dourada |

**E o que você FAZ passa a pagar mais que o que você espera.** Só subir o preço
faria a gota passiva (3 por rodada de quem farma) virar a fonte quase inteira, e o
jogo cobraria paciência em vez de jogo:

| Fonte | antes | depois |
|---|---|---|
| Abate | 4 | **8** |
| Acampamento próprio | 3 | **6** |
| Acampamento neutro | 4 | **8** |
| Invasão de acampamento | +1 | **+2** |
| Bônus da região Baixo | 3 | **6** |
| Agiu / farmou por rodada | 1 / 3 | **não mudou** |

Junto, o que media ouro em número antigo: **Suborno** (+4 → **+10**),
**Pechincha** (desconto 3 → **8**), as duas cartas de item grátis (passaram a
falar em **faixa**, não em número solto) e o **Digerir** do Grumo (3 → **8**).

A sobra de 24 ainda paga **dois Reforços** (10+14) — exatamente onde a curva foi
calibrada na v25. Ouro não virou inútil.

**O patamar do Atirador foi junto: 10 → 20 de ouro por degrau.** Não é ajuste de
atirador, é consequência do preço. O patamar lê o ouro **na mão**, e com item de
4 a 9 o herói gastava antes de acumular — cruzar 10 era raro e cruzar 30,
raríssimo. Com item de 12 a 24 ele precisa **guardar**, então o saldo passaria a
viver acima de 10 quase sempre e os três degraus chegariam de graça: +6 de Poder
por um comportamento que o preço novo obriga. Com 20, os três custam **60 de
ouro acumulado**, a ordem de grandeza do build completo (54).

---

### 7. O draft da IA deixa de ser sempre o mesmo

Relato: *"a IA sempre bane e escolhe praticamente os mesmos heróis"*.

**Causa, literal:** ela ordenava por `vida + poder×2 + arm×1,5 + ruído×2` e pegava
o primeiro. O ruído de ±2 não chega perto da distância entre os chassis (a vida
sozinha varia 7 pontos), então a ordem era sempre a mesma.

**Não virou `Math.random()`.** Virou nota ponderada com sorteio dentro do grupo
dos melhores:

| Parcela | O que lê |
|---|---|
| `draftForca` | o chassi, com a vida comprimida a um terço do peso antigo |
| `draftAmeaca` | o **kit**, lido de `ef`: atordoamento, silêncio, invisibilidade, execução, revive, perfurante, prende, zona, cura grande, área |
| `draftSinergia` | a composição do próprio time: a terceira peça da mesma classe pesa, time sem linha de frente valoriza quem segura |
| `draftContra` | o matchup — **hoje devolve 0 de propósito**, esperando a aprovação de `docs/MATCHUPS.md` |

O sorteio pega os `k` primeiros com peso proporcional à vantagem sobre o último do
grupo. `k` é personalidade de nível: Aprendiz 4 e peso liso, Veterano e Mestre 3,
e o Mestre pende forte para os dois primeiros. **No ban o grupo é três maior** — o
pool é o catálogo inteiro, e com o mesmo `k` os dois bans caíam sempre nos mesmos
quatro nomes.

**Medido** (`sim/draft.js`, novo, 200 drafts, IA dos dois lados, Veterano):

| | resultado |
|---|---|
| heróis que apareceram em algum time | **20/20** |
| composições distintas em 200 drafts | **199** |
| herói mais escolhido | 39% dos slots da rota dele |
| heróis banidos alguma vez | 9/20 |

Nos **30 drafts** que o pedido exige, os três níveis dão **30 composições
distintas**.

---

### O que isso quebra

- **Toda medição anterior à v48 sobre torre, ouro e duração está velha.** A escala
  da torre mudou de 3 para 20 e os preços quase triplicaram;
- `DANO_TORRE` **não existe mais** — quem lia a constante lê `golpeEmEstrutura`;
- a ponte do harness ganhou `movMaxDe`, `casasRestantes`, `golpeEmEstrutura`,
  `creepApoia`, `torreQueAmeaca`, `torresAtiram`, `iaEscolheDraft`, `draftAplica`
  e as constantes novas;
- quatro scripts de medição novos: `sim/movimento.js`, `sim/torres.js`,
  `sim/draft.js` e a seção de tempo em `sim/ouro.js`;
- **testes: 231 → 275.**

### O que NÃO mudou, de propósito

- o relógio da onda (`ONDA_ENGROSSA=16`, teto 3) e a cadência de cerco;
- a vida do Nexus (3) e o golpe de herói nele (1);
- a Última Muralha;
- a renda por rodada (agiu 1 · farmou 3);
- **nenhum kit de herói.** A rede de anti-picks está em `docs/MATCHUPS.md`
  esperando aprovação, e o gancho `draftContra` devolve 0 até lá.

---

## v47 — o defensor passa a contar · 2026-08-18

Relato do Vilker: *"tá muito fácil ganhar o jogo só empurrando torre, tem que ter
uma forma de defender mais efetiva"*.

Ele estava certo, e a causa não era número nenhum. **O defensor não contava.**

### O defeito

`rotaDaPos` decide quem exerce presença numa rota, e a presença é o que decide se
a onda anda. A regra dizia: *só conta quem já passou da própria Torre Exterior* —
correta para EMPURRAR (herói parado em casa não deve empurrar onda), e aplicada
igual nos dois sentidos. O efeito, medido e literal:

```
defensor em cima da própria torre exterior  → rota: null
atacante do outro time, na MESMA CASA       → rota: topo
```

Quem defende tem `idx === exterior`, e o teste pedia estritamente MAIOR. Ou seja:
**nenhuma posição do mapa fazia o defensor somar na conta que derruba a torre
dele.** Ele podia trazer os cinco heróis e a onda continuava andando. Defender
não era difícil — era impossível.

### A correção

Uma frase, em `rotaDaPos`:

> **Quem está encostado na Frente de Onda está na briga, e conta** — esteja de que
> lado estiver.

Ela não afrouxa a regra de cima: só liga quando a onda VEIO até você. Enquanto a
frente está no vão neutro, ninguém atrás da própria torre chega a 1 de distância
dela, então herói em casa continua não empurrando nada. É o equivalente de mesa a
"você foi defender".

### Duas irmãs foram escritas, medidas e DESCARTADAS

Junto da correção nasceram mais duas, e as duas parecem obviamente boas:

| | o que fazia |
|---|---|
| **empate segura** | a onda só machucaria a torre com presença estritamente maior |
| **reparo** | torre ferida recuperaria 1 por rodada enquanto a onda não estivesse em cima |

`sim/defesa.js` (script novo), 800 partidas por build:

| build | duração | quem derruba a 1ª torre vence |
|---|---|---|
| só a correção | 35,0 | **66,3%** |
| correção + empate segura | 37,4 | 70,0% |

**As duas deixam a partida mais longa E PIORAM a bola de neve.** O motivo não era
óbvio e vale guardar:

> **Defesa forte demais protege quem está na frente.** Quem lidera tem mapa para
> bancar o corpo a mais e continua sitiando; quem está atrás precisa de uma
> virada, e virada é ataque. Empilhar defesa cobrava justamente de quem precisava
> reagir.

Uma terceira também caiu: **cerco pesado** (dois corpos a mais fariam a onda tirar
2 em vez de 1), pensada para devolver ritmo. Comprava 2,5 rodadas e devolvia 2,8
pontos de bola de neve — exatamente o que o relato pedia para reduzir.

### O que mudou — números

| | v46 | v47 |
|---|---|---|
| quem derruba a primeira torre vence | 72,8% | **65,5%** |
| golpes de herói em torre, por partida | 3,4 | **4,8** |
| golpes de herói em épico, por partida | 4,1 | **6,5** |
| torres caídas por partida | 4,5/12 | 5,3/12 |
| quem começa | 52,1% | 53,4% (o relógio cobra ~1 ponto; ver abaixo) |
| Testes de regressão | 223 | **231** |

### A duração, e por que os dois números discordam

| | v46 | v47 |
|---|---|---|
| `sim/defesa.js` — agente quase-aleatório | 25,3 | **35,2** |
| `sim/niveis.js` — **a IA de verdade** | 24 | **25** |

O agente quase-aleatório alonga porque ele não sabe fechar: com a defesa
funcionando, ele empurra e recua sem nunca comprometer. A IA de verdade
compromete, e por isso a partida praticamente não mudou de tamanho — **25 rodadas
de mediana contra 24.** É o número da IA que se parece com o que se joga.

### A IA aprendeu a defender

Até aqui ela só voltava para casa com o Nexus em **1** — defendia quando já era
tarde. Não era falta de vontade: **defender não funcionava**, e mandar um herói
para lá só o tirava do mapa. Agora ela lê a rota como o jogador lê ("a torre está
caindo porque eles têm mais gente ali") e manda **um** herói, o mais perto. Um,
porque um corpo já muda a conta e dois seriam perder o resto do mapa.

Efeito colateral bem-vindo: os níveis se separaram mais. `sim/niveis.js 300`
passou de **68,0%** para **75,3%** de Mestre sobre Aprendiz (z=8,78) — o Aprendiz
não defende (`defende:0`), e agora isso custa.

### A presença virou informação de tela

A regra que decide quem empurra quem sempre existiu no motor e **nunca apareceu**:
defender era adivinhar. O rótulo de cada rota passa a mostrar a contagem —
`TOPO 1 · 2` —, **verde** quando dá para segurar e **carmim** quando o adversário
tem corpos a mais.

Conta a presença **viva** (onde os heróis estão agora), e não a congelada da
rodada passada, porque é sobre a viva que o jogador ainda pode agir. E **obedece
à névoa**: só entra o inimigo que este lado enxerga — mostrar o número real
entregaria de graça a posição do Caçador escondido, que é a informação em torno da
qual a partida inteira gira.

### O hotseat era o teste que faltava

*"Essa mudança tem que ocorrer para que quando for jogador × jogador também faça
sentido."* Estava certo, e a v47 tinha sido medida com o agente quase-aleatório e
com a IA — **nenhum dos dois é dois humanos que sabem defender.** Este jogo é
hotseat; PvP é o modo principal.

`sim/defesa.js estilo=pvp` (novo) roda dos DOIS lados uma política curta e
competente: *torre minha sob a onda e eles com presença igual ou maior? mando o
herói livre mais perto*. É o pior caso — um jogador que sempre defende.

| | v46 | v47 sem relógio |
|---|---|---|
| PvP, duração média | 25,4 | **49,3 rodadas** |

Nenhuma partida travou (0 de 1200 sem fim) — empate continua derrubando a torre,
então turtle puro não existe. Mas **49 rodadas são ~100 passagens de aparelho**, e
isso não é um jogo que alguém termina.

### O relógio: as ondas engrossam

A cada **16 rodadas** a onda passa a tirar **1 a mais** da torre, até 3.

```
rodadas 1–16    a onda tira 1
rodadas 17–32   tira 2
rodadas 33+     tira 3   — uma rodada de cerco derruba uma torre cheia
```

É **simétrico** (as duas ondas engrossam juntas), então não é alavanca para quem
está na frente, e só morde partida longa — exatamente o caso doente.

**Por que 16 e não menos, que encurtaria mais.** Porque passo curto **vaza
vantagem de ordem**: a partida fica mais decisiva por rodada e quem joga primeiro
colhe. Reprodutível em duas execuções de 1500 partidas — 54,6% e 54,4% com passo
10, contra 51,6% sem relógio nenhum.

| passo | PvP (pior caso) | 1ª torre vence | quem começa |
|---|---|---|---|
| sem relógio | 49,3 | 66,7% | 51,6% |
| **16** | **40,0** | **62,7%** | **52,9% e 53,4%** |
| 14 | 38,5 | 66,6% | — |
| 12 | — | — | 54,7% |
| 10 | 34,3 | 65,4% | 54,4% |

16 é o único que fica na faixa histórica de "quem começa" (52,4% a 53,2%, item 11
de `DECISOES-PENDENTES`) e ainda corta um terço do pior caso. Passo menor troca 5
rodadas por 1,5 ponto de desequilíbrio de ordem, e esse câmbio é decisão do grupo,
não do motor.

**O teto é 3 e não 2** porque com teto 2 a duração empaca em ~41 rodadas qualquer
que seja o passo: é o terceiro degrau que de fato fecha a partida.

**Medida e descartada no mesmo lugar:** torre com **2 de vida** em vez do relógio.
Parecia a alavanca simples e é pior nos dois eixos — PvP 38,9 rodadas e bola de
neve 67,0%.

### Os quatro cenários, no fim

| | v46 | v47 |
|---|---|---|
| **PvP, dois defensores** (pior caso) | 25,4 | **40,1 rodadas · 1ª torre vence 61,2%** |
| agente quase-aleatório | 25,3 | 32,4 · 64,3% |
| **IA de verdade** (mediana) | 24 | **25** |
| bateria, quem começa | 52,1% | 53,4% |

### O rótulo tem TRÊS cores, e o erro que isso corrigiu

A primeira versão pintava o **empate de verde**, com a leitura "dá para segurar".
**Mentia.** Empate impede a onda de ANDAR, mas a torre que está embaixo dela
continua apanhando 1 por rodada. Quem lesse o verde levaria o time para outra rota
e voltaria com a torre no chão.

```
verde    tenho MAIS gente  — a onda recua e a torre para de apanhar
âmbar    empate            — a onda está parada, mas a torre ainda cai
carmim   eles têm mais     — a onda avança
```

Rota vazia (`0 · 0`) não pinta nada: rota vazia não é empate.

### O hotseat foi conferido no navegador

Com a mesma torre sitiada, um defensor azul e dois carmins — **um deles
invisível**:

```
turno AZUL     TOPO 1 · 1    (não vê o inimigo escondido)
turno CARMIM   TOPO 2 · 1    (sabe do próprio invisível)
```

O contador **vira com o aparelho** e cada jogador recebe só a informação dele. Sem
vazamento — que era o risco real de pôr essa conta na tela.

### E a regra foi escrita no jogo

Em PvP não existe IA para imitar: regra que não está no manual não é jogada. A
seção *Presença · como se defende uma rota* foi reescrita e diz as três coisas que
faltavam — quem conta, que **empatar não salva a torre**, e o que as cores do
rótulo significam.

### O que isso quebra

- **`rotaDaPos` mudou de resposta** para herói perto da Frente de Onda. Quem
  medir presença em teste precisa saber que a frente agora faz parte da conta;
- **`contaRota` saiu de dentro de `desenhaMapa`** e virou função de módulo. Era
  regra de leitura morando no desenho, e o teste não a alcançava.

### Script novo

```
node sim/defesa.js 800              # defender é viável?
node sim/defesa.js 800 estilo=pvp   # DOIS jogadores que sabem defender (hotseat)
node sim/defesa.js 800 defensor=off # como era antes da v47
```

Mede os dois eixos juntos — **bola de neve e duração** — porque mexer só num
engana. Foi ele que reprovou as três regras descartadas.

### Erros que eu cometi nesta sessão

1. **Empilhei três regras e medi as três juntas.** Mediana de 24 para 41 rodadas,
   sem saber qual cobrava. A regra do projeto (*uma mudança de cada vez quando for
   medir*) existe exatamente para isso; tive que voltar e criar as chaves de
   isolamento depois.
2. **Instrumentei o cerco duas vezes errado.** Primeiro fotografando a presença
   antes de cada turno — mas ela é congelada no fim do turno de cada time, então o
   retrato já estava velho para um dos lados, e o script acusou "9,7% de dano com
   empate" numa build onde empate não podia causar dano nenhum. Depois tentei
   envolver `fimDaRodada`, que não pega: a atribuição cai na PONTE e as chamadas
   internas seguem indo para a original. É o mesmo tropeço que `sim/condicoes.js`
   já tinha levado na v45.
3. **Confiei num número de 250 partidas.** Anunciei "77,6% → 63,6%" e, a 1500,
   virou "72,8% → 65,5%". A direção estava certa, a precisão não.
4. **Medi um jogo de hotseat sem simular hotseat.** Validei com o agente
   quase-aleatório e com a IA, e os dois esconderam o problema — a IA compromete
   e por isso a duração dela mal mudou. Dois humanos cautelosos dobram a partida,
   e foi o Vilker quem teve de apontar que faltava esse teste. `estilo=pvp`
   nasceu daí e devia ter nascido antes.
5. **Pintei o empate de verde.** O rótulo dizia "dá para segurar" numa situação em
   que a torre continua caindo. Informação errada na tela é pior que informação
   nenhuma: ela faz o jogador sair da rota.

---

## v46 — os seis relatos do playtest · 2026-08-17

Seis pedidos do Vilker, três deles bugs reproduzidos antes de consertar. Dois já
tinham sido descritos como resolvidos no handoff da sessão anterior (a v40) —
**e não estavam no repositório**: aquela branch nunca foi mergeada, e a `main`
parou na v39. Vale como aviso: handoff descreve intenção, o `grep` descreve o
que existe.

### 1 · A rotação do Caçador acontece ANTES dos turnos, e paga bônus

**O defeito era de sequência, não de lugar.** `abreRotacoes` já era chamada no
início da rodada, mas abre tela **assíncrona** — e `fimDaRodada` seguia na mesma
pilha até `faseOculta`, que rola os dados e **começa o turno**. Na prática o
turno começava por baixo da tela de escolha: quem escolhia já estava jogando.

Agora o resto da virada é uma **continuação** que só roda quando os dois lados
responderem (em hotseat são duas telas). Enquanto a fila não fecha,
`J.fase==="rotacao"` e a mesa fica travada. **A rodada 1 também tem rotação** —
"no início de cada rodada" não abre exceção na primeira.

**O bônus voltou, e voltou diferente.** Até a v37 havia quatro *destinos* com
prêmio, pagos só se o Caçador **chegasse** lá; saíram na v38 junto com os
destinos. O que entra agora é **momentâneo**: a escolha deixa o bônus
**pendente**, ele é pago no **início do turno do dono** e vale **só aquele
turno**.

| Região | Bônus | Por quê |
|---|---|---|
| ▲ Topo | **+2 de Armadura** | a rota do duelo longo: aguentar a troca |
| ◆ Meio | **+2 de Poder** | a rota curta, onde o gank mata: fechar |
| ▼ Baixo | **+3 de ouro**, na hora | a rota do investimento, com dois heróis e a maior renda |
| ❦ Selva | **cura 4** e **+1 no Dado Mestre** da rodada | o quintal dele: farmar e circular |

Nenhum dá dano nem visão. E **nada disso vai para o `log`**, pelo mesmo motivo
que a posição não vai desde a v38: em hotseat o log é lido pelos dois, e "o
Caçador dele ganhou Armadura" é o mesmo que dizer "ele foi para o topo".

**Por que pendente, e não pago na hora da escolha.** A primeira versão pagava na
hora, e estava errada: a rotação acontece na virada da rodada, e a primeira coisa
que `iniciaTurno` faz é `expiraDoTime`, que limpa buff. O **+2 de Armadura** e o
**+2 de Poder** nasciam na virada e morriam no instante em que o dono ia usá-los
— os dois eram **letra morta**, e só ouro e cura (que não são buff) chegavam à
mesa. Ver a seção de medição: foi a bateria que denunciou.

### 2 · Não dá mais para mexer na mesa no turno do adversário

Relato repetido duas vezes: *"ainda consigo selecionar as teclas no turno do
adversário"*. A causa não é óbvia — **a própria IA pinta os destinos dela**.
Quando ela decide mover, o motor faz `selHeroi=h; modo="mover"; calcula()`, e
`pinta` desenha as casas verdes já com `onclick` funcionando. O dedo do humano
acha aquilo pronto na tela.

O painel de comando se protegia sozinho com `J.fase!=="jogando"`. O tabuleiro
não; os dados não; as placas não; o arrasto não — cada um tinha (ou não tinha) a
própria condição escrita à mão.

Agora existe **uma porta**, `mesaTravada()`, e **14 gestos** passam por ela:
casa de movimento, peça, torre, poço, Nexus, dado, os três botões do painel,
placa, re-rolar, prioridade, ward, converter dado, encerrar, carta, loja e
arrasto. **A IA não passa**: ela chama `moveAte`, `iniciaHab` e `confirmaHab`
direto, sem evento — e é por isso que a trava mora nos ouvintes de clique e não
dentro das funções de regra.

Ela fecha também **o rabo do turno da máquina**: `iaRodando` continua ligado
durante `encerraTurno`/`fimDaRodada`, que rodam de dentro do turno dela já com a
vez virada.

Medido antes e depois, no navegador de verdade: na v45 o clique numa casa verde
**movia a peça da IA** e o clique num dado **selecionava o dado dela**. Agora
nenhum dos dois faz nada.

### 3 · O dado extra cabe na barra

*"Estou ganhando um dado de ação extra mas não estou conseguindo usar."*

**Não era regra: era largura.** A barra tem ~243px num celular de 360, e quatro
ou cinco dados de 44px não cabem. A caixa rolava na horizontal, mas com
`scrollbar-width:none` não havia nada na tela dizendo que rolava — o 4º e o 5º
dado ficavam fora do vidro e o jogador nunca soube que estavam lá.

Agora os dados **encolhem para caber**: `flex:1 1 0` reparte a largura,
`max-width` impede que três fiquem gigantes, e `min-width:34px` é o piso de
toque. Medido em 320, 360 e 412px de tela:

| Dados na mesa | 3 | 4 | 5 | 6 |
|---|---|---|---|---|
| Largura de cada um | 44px | 44px | 43px | 35px |
| Todos dentro do vidro | sim | sim | sim | sim |

Seis é o teto real do jogo: 3 base + 2 de Retomada + 1 de Prioridade.

### 4 · Vender item

Volta **60% do preço de compra**, arredondado para baixo, mínimo 1. A janela é a
**mesma da compra**: na própria base ou morto.

A perda existe para que vender **não** seja jogada neutra. Sem ela os três slots
deixariam de ser escolha: dava para comprar errado, trocar de graça na rodada
seguinte e nunca pagar por ter errado. Com 60%, trocar de build custa 40% do que
já foi investido.

**Por que 60% e não metade:** com 50% um item de 5 devolveria 2, e 2 não compra
nada nesta loja — o botão existiria sem servir para nada. Com 60% ele devolve 3,
que já é meio Reforço ou uma Sentinela.

Item de vida **desfaz o `vidaMax`** na venda (e apara a vida atual), senão vender
um Coração de Basalto deixaria os +4 de vida de graça.

### 5 · A torre debaixo da própria peça

*"Mesmo que uma peça minha estiver em cima da torre, posso escolher atacá-la."*

`alvosNoHex` já sabia responder desde a v37 — **ninguém estava perguntando**. O
teste em `escolheHeroi` era `alvos.includes(h)`, e `alvos` só tem **inimigo**;
com a peça em cima da torre sendo **sua**, o `includes` dava falso, a função caía
no ramo de seleção e `limpaModo()` **cancelava a mira**. O jogador mirava a
torre, encostava nela e o toque desfazia a própria jogada — cercar a torre com o
herói em cima dela era impossível.

A pergunta certa é "há alvo nesta casa?", e não "este herói é alvo?".

### 6 · Alcance por habilidade

*"Os heróis podem ter só hab de longe, só de perto, ou as duas."*

Até aqui o alcance era do **herói**: um número na ficha, e as três habilidades
herdavam. Agora a habilidade pode declarar `alc` própria no catálogo:

- **sem `alc`** → segue o herói (padrão, e a maioria continua assim);
- **`alc:1`** → corpo a corpo, e **item de alcance não transforma em tiro** —
  `alc:1` é decisão de desenho, não um número baixo a consertar com 7 de ouro;
- **`alc:n`** → alcance próprio, maior **ou menor** que o do herói, e aí sim o
  item soma normalmente.

Dezenove habilidades ganharam régua própria. As que mudam a leitura de um kit:

| Herói | Antes | Agora |
|---|---|---|
| Dona Chinela | tudo em 1 | básica e Puxão em **1**, **Chinelo Voador em 3** — o chinelo é arremessado |
| Ilva | tudo em 2 | **Chama Espectral em 3**, **Ceifa em 1** — pica de longe, colhe colada |
| Valti | tudo em 2 | **Facão em 1**, **Talho e Coco em 3** — facão de perto, coco de longe |
| Pyk | tudo em 2 | **Arpão em 3**, Puxada em 4 (com o `alcExtra`), **Cova em 1** — arpoa, puxa, executa colado |
| Gari Mago | tudo em 3 | **Varrida em 1**, resto em 3 — ele varre a casa colada |
| Xhera | tudo em 1 | **Investir em 2** — a investida cobre chão |

A ficha do herói passou a mostrar **faixa** (`1–3`) quando as habilidades
divergem, em vez de um número que mentia para duas delas.

### O que isso quebra

- **`sim/motor.js` precisou responder à rotação.** Com a tela bloqueando de
  verdade, o harness (que só guarda o callback de `abre` e nunca clica) deixava
  toda partida parada em `J.fase==="rotacao"`. Medido na hora: a bateria de 3000
  reportou **"3000 estouraram o teto"** — zero partidas concluídas. O harness
  agora responde como a IA responderia, para os dois lados, do mesmo jeito e pelo
  mesmo motivo que já respondia ao cara ou coroa. Quem testa o **relógio** da
  rotação chama `g.rotacaoDeVerdade()` para desfazer o atalho;
- **um teste de presença de rota** presumia "1 herói do time 0 nesta rota". Com
  rotação na rodada 1 o Caçador nasce reposicionado e pode cair na mesma rota do
  herói do meio. O teste passou a **contar** em vez de fixar 1;
- **`J.fase` ganhou o valor `"rotacao"`.** Quem testar fase tem que saber que
  existe um estado entre rodadas em que ninguém joga.

### O que foi medido

| | v45 | v46 |
|---|---|---|
| Testes de regressão | 206 | **223** |
| `sim/niveis.js 300` — Mestre × Aprendiz | 72,5% | **64,7%** (z=5,08) |

O Mestre caiu ~8 pontos contra o Aprendiz, e a causa é o item 6: com alcance por
habilidade, a IA passou a ter mais jogadas possíveis por turno, e o Aprendiz —
que erra de propósito — passou a errar entre opções melhores. A diferença
continua real (z=5,08). Fica anotado como leitura, não como conclusão.

### A bateria encontrou o defeito do bônus

Primeira medição da v46, `sim/bateria.js 3000 times=espelho`:

| | v45 | v46 (1ª tentativa) |
|---|---|---|
| quem começa | 52,7% e 53,2% | **53,8% e 54,5%** (z≈4,1) |

Dois pontos acima, e fora do ruído. A regra do projeto — *uma mudança de cada vez
quando for medir* — cobrou o preço: a v46 mexeu em **duas** coisas capazes de
mover a mesma agulha. Entraram duas variantes na bateria para separá-las:

```
node sim/bateria.js 1500 times=espelho bonusrot=off   → 51,7% (z=1,29, ruído)
node sim/bateria.js 1500 times=espelho alchab=off
```

Com o bônus desligado a agulha voltava ao lugar — então era dele. E aí apareceu a
causa real, que **não era balanceamento e sim um defeito**: o bônus era pago na
virada da rodada e `expiraDoTime` o apagava antes de o dono jogar. Armadura e
Poder nunca chegavam à mesa; só ouro e cura chegavam, e eram eles, sozinhos, que
empurravam os dois pontos.

Com o bônus passando a ser pago **no início do turno do dono** — e agora com os
**quatro** funcionando de verdade, e não só dois:

| | v45 | v46 final |
|---|---|---|
| quem começa | 52,7% e 53,2% | **52,1%** (n=2000 e n=3000) |
| rodadas (mediana) | 22 e 23 | **24** |
| ações por partida | 56,5 | **66,4** |
| Barões por partida | 0,93 e 0,95 | **1,16** |
| Dragões por partida | 0,33 | **0,44** |

**Uma armadilha de leitura, e ela merece um parágrafo** porque vai reaparecer em
toda medição futura deste projeto. As duas execuções deram o **mesmo** 52,1%, e o
script imprimiu rótulos **diferentes**:

```
n=2000 → 52,1% (1042×958, z=1,88)  — dentro do ruído
n=3000 → 52,1% (1564×1436, z=2,34) ← VANTAGEM REAL
```

Nada piorou entre uma e outra: `z` cresce com a raiz de `n`, então amostra maior
detecta o **mesmo** efeito com mais confiança. O que o par de linhas diz é que a
vantagem de quem começa **existe e sempre existiu** — 52,1% está dentro da faixa
que a v44 e a v45 já mediam (52,4% a 53,2%), e é o **item 11 de
`DECISOES-PENDENTES`**, não algo que a v46 tenha criado. O rótulo do script
responde "dá para distinguir de 50%?"; a pergunta de desenho é "mudou em relação
à versão anterior?", e essa resposta é **não**.

**A partida ficou mais longa e mais densa, e isso é do item 6.** Com alcance por
habilidade, mais golpes chegam ao alvo: 9 ações a mais por partida, um quarto de
Barão a mais, um terço de Dragão a mais. Medido com `bonusrot=off` para
confirmar que não vinha do bônus — o alongamento aparece igual nas duas.

Se na mesa a partida parecer arrastada, **a alavanca é o alcance das Ultimates
arremessadas** (Chinelo Voador, Coco na Cabeça, Arpão), não o preço dos épicos —
que já foi medido duas vezes sem se mexer.

`node sim/condicoes.js 150` continua mostrando as doze condições vivas, nenhuma
em 0%, e os seis recursos chegando ao teto.

---

## v45 — a individualidade dos heróis · 2026-08-17

A entrega mais larga desde a v0.4, e a única até hoje que muda os **vinte** heróis
de uma vez. O pedido do Vilker foi específico: *"os heróis ainda parecem parecidos
demais durante o gameplay"* — e a queixa estava certa. Dezoito das vinte básicas
tinham como regra inteira "causa dano", e catorze Ultimates eram a básica com um
número maior. Trocar de herói mudava a planilha, não a partida.

**A tabela dos 20 kits está em `docs/KITS.md`**, com ideia mecânica, passiva, as
três habilidades, condições e contrajogo de cada um. Ela é para ser revisada herói
por herói: cada kit é uma linha de `data/catalogo.js` e nenhum deles exige mexer no
motor.

### O que mudou — o sistema

**Um registro central de condições** (`CONDS`, em `data/catalogo.js`) com **12
entradas**, contra as 2 que existiam (sangramento e veneno) e os 3 sinalizadores
soltos no herói (`marca`, `preso`, `intoc`). Uma entrada nova na tabela ganha de
graça: ícone na peça, linha na ficha, aviso de aplicação, aviso de fim, tooltip,
imunidade por Tenacidade e limpeza na morte.

As doze: 🩸 Sangramento · ☠️ Veneno · 🐌 Lentidão · ⭐ Atordoamento · 🌀 Banimento ·
👁️ Invisibilidade · 🎯 Marcado · 💢 Vulnerável · 🤐 Silenciado · 🛡️ Tenacidade ·
📡 Revelado · 💠 Marca do Catarino.

**Uma porta para aplicar** (`aplicaCond`) e **duas para processar**
(`processaCondsInicio` e `processaCondsFim`). O ciclo é assimétrico de propósito:

> **o dano é cobrado no INÍCIO do turno de quem carrega; a duração cai no FIM.**

Cobrar e gastar no mesmo instante fazia `atordoado por 1 turno` nascer e morrer
antes de o jogador tentar agir. A duração continua em **turnos do portador**, nunca
em rodadas — a mesma lição que a zona aprendeu na v20 e a v37 repetiu.

Consequência que vale escrever, porque ela pega qualquer um que for mexer nisso:
para condição posta num **inimigo**, `tu:1` já é um turno inteiro dele; para
condição posta em **si mesmo ou num aliado**, `tu:1` morre antes de o adversário
jogar, e o valor certo é `tu:2`. A assimetria é do relógio, não do desenho.

**Um registro de passivas** (`PASSIVAS`, em `jogo/jogo.js`) e **um barramento de
eventos**: `inicioTurno`, `fimTurno`, `hit`, `danoCausado`, `danoRecebido`,
`danoRecebidoAliado`, `matou`, `morreu`, `andou`, `habUsada`. Mais quatro consultas
que a passiva responde em vez de disparar: `poder`, `crit`, `reduzDano`, `veMato`.
O herói declara `pas:{id}` no catálogo e o id é a chave do registro — duas linhas
para uma passiva nova, e nenhum `if (heroi.nome === "X")` em lugar nenhum.

**Seis recursos de personagem**, que são de um herói só e não viram status
universal: ⚡ Carga · ♻️ Sucata · 🖤 Tristeza · 🔸 Cartucho · 🎈 Fôlego · 🔗 Almas.

### O que mudou — números

| | de | para |
|---|---|---|
| Condições no jogo | **2** (sangramento, veneno) | **12** |
| Passivas de herói | **0** | **20** (uma por herói) |
| Recursos de personagem | **0** | **6** |
| Sangramento | `dano` fixo por rodada, prazo em rodadas, reaplicar **renova** | **acúmulos**: 1 de dano por acúmulo no início do turno, −1 acúmulo no fim. Teto **5**. Reaplicar **empilha** |
| Veneno | `dano` variável (1 a 3, conforme a habilidade) | **2 fixos** por turno, prazo em turnos do portador, teto **4**. Reaplicar **renova pelo maior** |
| Marca | campo `alvo.marca`, número solto | condição 🎯 **Marcado** de acúmulos, teto 9 |
| Crítico | dado 6 natural — **escrevia no log e não fazia nada** | **1,5× o dano**, e sempre **condicional** (nunca sorte) |
| Ícones de estado na peça | **1** etiqueta de texto | até **3** ícones + a etiqueta, com `+N` quando sobra |
| Lentidão (novo) | — | **−2 casas** de caminhada, mínimo 1, e perde o passo grátis de Ágil |
| Vulnerável (novo) | — | **−2 de Armadura** enquanto durar |
| Estouro da Marca do Catarino (novo) | — | **5** de dano na 3ª marca, ignora armadura e escudo |
| Xhera · Lâmina Sedenta | `dano + 4 extra`, pagando 3 de vida | `dano` puro (a aposta migrou para a Ultimate) |
| Xhera · Investir | `dano` | `dano + 3` |
| Xhera · Sede Final | `dano`, cura 9, +3 em ferido | `dano + 4`, **paga 3 de vida**, +3 em ferido, **drena o dano causado** |
| Nyx · Voo Rasante | **intocável** por 1 turno | 👁️ **Invisível** por 2 turnos |
| Cael · Armadilha | zona de veneno | zona que aplica 🐌 **Lentidão** — e a passiva dele **crita** em alvo travado |
| Contra-emboscada (carta) | escrevia os escondidos **no log** | aplica 📡 **Revelado** de verdade |

### O bug mais velho que a v45 encontrou

`sim/condicoes.js` (script novo) mediu que a condição 🎯 **Marcado** aparecia em
**0% de 120 partidas** com a IA de verdade. A causa não era da v45: a marca era
pendurada no alvo **antes** do golpe da própria habilidade que a criava, e
`aplicaDano` a consumia no mesmo instante. O Arpão do Pyke marcava 3 e comia os 3;
o Eco da Zhet marcava 4 e comia os 4. Na prática `marca` nunca existiu como marca —
era só "+N de dano neste golpe", e o texto da carta ("o próximo dano nele leva +N")
prometia uma coisa que o motor nunca fez, desde que a marca existe.

Agora a condição no alvo entra **depois** da resolução do dano, e só se o alvo
sobreviveu. Medido de novo: 🎯 Marcado aparece em **68%** das partidas, com pico de
4 acúmulos. Tem teste (`a Marca sobrevive ao golpe que a aplica`).

### O que mudou — interface

- **Ícones ao lado do totem** (§17–§20): até três, ordenados por consequência, com
  `+N` quando há mais. O número aparece como `×2` para acúmulo e nada para prazo;
- **etiqueta grande** deixou de ser uma escada de `if` e passou a sair da mesma
  lista dos ícones — a de maior consequência ganha;
- **seção CONDIÇÕES na ficha** (§22), com ícone, nome e quantidade lida do jeito
  certo: `🩸 Sangramento ×2` para acúmulo, `☠️ Veneno · 2 turnos` para prazo;
- **tooltip de toque** (§21): tocar o selo mostra a regra da condição. Não depende
  de hover, porque no celular hover não existe;
- **aviso de aplicação e de fim** (§23–§24): "ATORDOADO!" quando chega, "VENENO
  TERMINOU" — menor e mais apagado — quando sai. "CRÍTICO!" tem tamanho próprio;
- **passiva e ideia principal** na carta do herói, no guia e na página de cartas;
- **seção Condições no guia** (`guia/index.html`), gerada do registro, com a coluna
  "aplica:" **derivada do catálogo** — quando alguém trocar de kit, o guia
  acompanha sem ninguém editar.

### O que mudou — IA

A IA passou a ler o vocabulário novo (§29) **sem trapacear** (§30):

- `iaDanoReal` conta o crítico, o consumo de acúmulos, o bônus contra alvo com
  condição e o gasto de recurso. Sem isso ela usava a Ceifa da Ilva em quem não
  estava envenenado e a Ultimate da Dona Chinela antes de empilhar nada;
- `iaLimiarExec` (nova) entende execução que **escala com condição**;
- `iaValorCondicoes` (nova) dá nota ao controle: atordoar vale 42, silenciar 26,
  lentidão 14. Somado, não multiplicado — habilidade de controle puro precisa poder
  ganhar de um golpe forte sem condição;
- **a IA passou a socorrer aliado.** A v44 não pontuava nenhuma habilidade em
  aliado: o suporte nunca curava, nunca escudava, nunca limpava. Com doze condições
  no jogo isso deixou de ser detalhe — limpar é metade do contrajogo;
- **invisibilidade não vaza.** `visivelPara` é o único caminho, e a IA passa por
  ele. `recuaLonge` também foi corrigida para só considerar inimigo visível.

### Contrajogo, item por item (§28)

| Mecânica | Resposta |
|---|---|
| 👁️ Invisibilidade | **Ward revela** (fonte de visão privilegiada), atacar entrega a posição, 📡 Revelado vence em qualquer lugar. Fontes: Vidente, Sinal Aberto, Ato Final, Presságio, carta Contra-emboscada |
| ⭐ Atordoamento | 🛡️ Tenacidade anula **e se gasta** — e sair de um atordoamento **já deixa Tenacidade**. Cadeia de atordoamento é impossível por regra |
| 🩸 Sangramento | decai 1 acúmulo por turno, sozinho |
| ☠️ Veneno | prazo curto, e limpeza tira (Digerir, Empresta o Fone, Varrida) |
| 🌀 Banimento | **1 turno**, teto de 1 no registro, e volta na **mesma casa** — previsível de propósito |
| ⚖ Cópia | nunca Ultimate, nunca cópia de cópia, um uso, e os autos ficam **visíveis na ficha** do Arden |
| CRÍTICO | sempre condicional, nunca aleatório. A condição está na peça ou no contador |

### O que isso quebra

- **`h.dots` deixou de existir.** `poeDot` e `cobraDots` continuam de pé como
  apelidos (a zona, o log e o teste antigo chamam por eles), mas o `dano` que
  `poeDot` recebe passou a ser lido como **intensidade**: quantos acúmulos de
  sangramento. Veneno ignora o parâmetro — ele agora tem dano fixo em `COND_NUM`;
- **`alvo.marca` deixou de ser lido.** Quem quiser marcar usa `ef.marca` no
  catálogo (que virou açúcar para a condição) ou `aplicaCond(alvo,"marcado",…)`;
- **seis testes da v25 foram reescritos** — eles mediam o modelo antigo (prazo em
  rodadas, sangramento sem acúmulo, veneno com dano variável). A regra mudou, então
  o teste mudou;
- **um teste da IA precisou revelar o alvo** (`a IA converte ação em movimento`).
  Ele media o Pombo Ciborgue sem saber, e o Pombo agora fica invisível sozinho —
  sem revelar, o teste passava a medir a névoa em vez da conversão de dado;
- **`HEROIS_NOVOS` ficou vazio.** O catálogo virou um bloco só, organizado por rota
  em vez de por história. As duas constantes continuam exportadas porque o guia e os
  testes as pedem pelo nome.

### O que foi medido

| | v44 | v45 |
|---|---|---|
| Testes de regressão | 161 | **206** |
| `sim/bateria.js 3000 times=espelho` — mediana de rodadas | 22 | **22 e 23** (duas execuções) |
| — Barões por partida | 0,93 | **0,93 e 0,95** |
| — Dragões por partida | 0,31 | **0,33** |
| — quem começa | 52,4% a 52,9% | **52,7% e 53,2%** |
| `sim/niveis.js 400` — Mestre × Aprendiz | — | **72,5%** (z=9,0) |
| `sim/habs.js` — habilidades abaixo da própria básica sem desculpa | 0 | **0** |

A estrutura da partida **não se moveu**: mesma duração, mesmas torres, mesmos
épicos. Era o resultado desejado — a reformulação é de identidade, não de ritmo.
"Quem começa" ficou na ponta de cima da faixa conhecida do arranjo espelhado
(item 11 de `DECISOES-PENDENTES`); não é conclusão, é uma leitura a mais.

**Um script novo:** `node sim/condicoes.js 200` — dirige a IA de verdade e conta
quantos heróis carregam cada condição ao fim de cada turno. Serve para achar
condição que é código morto e condição que virou clima.

### Erros que eu cometi nesta sessão

1. **Instrumentei `sim/condicoes.js` trocando `aplicaCond` por um invólucro.** No
   harness de Node o motor roda dentro de um `vm` próprio: substituir a função na
   PONTE não muda quem as funções internas chamam. Os contadores davam **zero em
   tudo** — uma medição que mente com convicção. A versão que ficou de pé olha o
   tabuleiro em vez de espionar a chamada.
2. **Dei `tu:1` à invisibilidade da passiva do Pombo.** Aplicada no início do turno
   dele, ela vencia no fim do mesmo turno: invisibilidade que o adversário nunca
   teve chance de não ver. É a assimetria do relógio, e ela pega em qualquer
   condição posta em si mesmo.
3. **Deixei a Tenacidade decrementar em vez de sair inteira.** Com `tu:2` ela
   anulava dois controles — na prática, imunidade, que é justamente o que não tem
   contrajogo.
4. **Pus a troca de lugar da Zhet DEPOIS do dano**, e a passiva dela (Passo de
   Sombra, que recua 1 casa ao causar dano) desfazia a troca. As duas metades do
   kit brigavam e vencia a última linha escrita.
5. **A básica da Xhera saiu melhor que a Ultimate dela.** `extra:4` numa habilidade
   de Força 1 — o teste `nenhuma Ultimate entrega menos que a básica` pegou, e o
   orçamento foi redistribuído para os slots que exigem dado alto.

---

## v39 — hexágonos bloqueados, e o tabuleiro passa a ser de dia · 2026-08-16

Primeira entrega da direção de arte do Vilker (`docs/DIRECAO-DE-ARTE.md`, agora
canon no repositório). Duas frentes: a **regra** escondida no item 4 do
documento, e a **repintura** do tabuleiro 2D existente. Miniaturas 3D não
entraram — exigem engine e modelos que não existem, e são decisão de escopo do
grupo.

### O que mudou — regra

**Seis casas da selva viraram obstáculo.** Herói não entra e não atravessa. Três
pares espelhados, com **ônibus abandonado, carros empilhados e caixa-d'água** em
cima — o obstáculo é o próprio hexágono, e conta a história do mundo.

| | |
|---|---|
| Casas bloqueadas | **6** de 27 de selva · selva livre 27 → **21** |
| Onde | só mato. Nunca rota, base, rio, poço, acampamento, ponto de pouso do Caçador ou vizinha do poço |
| Visão | continuam bloqueando, como todo mato |
| Ward, empurrão, puxão, pouso do Caçador | nenhum entra |
| Lampejo | passa **por cima**, não pousa dentro — é salto |

**Andar passou a ter duas réguas, e esta é a mudança de verdade.** `distância`
continua sendo a linha reta e continua valendo para **alcance de habilidade** — o
ônibus para o pé, não o tiro. Para **andar**, a régua virou o caminho que
contorna o obstáculo.

Sem isso o obstáculo seria enfeite: o movimento deste jogo sempre foi por
distância e não por caminho — `calcula` aceitava qualquer casa no alcance e
`moveAte` levava direto. O herói passaria por cima do ônibus e "corredor" não
existiria em regra nenhuma. **Herói continua não bloqueando caminho**; só o
obstáculo bloqueia.

A IA anda pela mesma régua. Com linha reta ela encostava no obstáculo e parava —
nenhuma vizinha reduzia a reta, e o herói ficava tremendo contra o ônibus a
partida inteira.

**As seis são derivadas da planta, não escritas à mão**, e passam por duas travas
que valem mais que a escolha: o tabuleiro continua inteiro (toda casa alcança
toda casa) e a **selva continua com as mesmas duas regiões** que já tinha.
Bloquear a casa errada partia a selva em ilhas e prendia o Caçador no próprio
quintal — aconteceu na primeira tentativa, com `[2,5]`, e o teste que trava isso
nasceu daí. Com as travas, o mapa 11×11 comporta 3 pares e satura sozinho.

**A planta não mudou.** 116 hexágonos, mesmas rotas, mesmas torres, mesmo poço —
item 1 da direção de arte, com teste de regressão em cima.

### O que mudou — pintura

O tabuleiro era escuro (`#0B120F` de fundo, selva `#101A15`). A direção de arte
pede o contrário: **dia claro e quente, céu azul, cores**. O chrome do app
continua escuro **de propósito** — o tabuleiro virou o objeto iluminado sobre a
mesa, e o contraste faz ele ser o assunto da tela.

| | Era | É |
|---|---|---|
| Rota | `#3B5147` verde-chumbo | `#C3B7A4` concreto claro |
| Selva | `#101A15` quase preto | `#7FA65C` vegetação viva |
| Rio | `#173540` | `#8FB0AE` canal de concreto |
| Névoa | `#070C0A` | `#4C453B` escura mas **quente** |
| Fundo | preto | céu azul → cimento bege |
| Traço do hexágono | `.9` fraco | `1.1` forte — item 2, tem de dar para contar |

**Sucata não é marrom** (item 10): ônibus amarelo com faixa vermelha, carros
empilhados vermelhos com porta azul, caixa-d'água azul. **Verde-limão** entrou
como assinatura da energia do cataclisma, e por enquanto só no poço — a cor vale
pela raridade.

Casa bloqueada tem chão bem mais escuro que a rota: "não passo aqui" tem de ser
lido antes de o jogador tentar. Objeto em casa sem visão apaga junto com ela.

### O que isso quebra

**A partida ficou mais curta e os épicos, menos disputados.** Obstáculo custa
movimento, e movimento gasto contornando é movimento que não foi para o poço.

| | v38 | v39 |
|---|---|---|
| Duração mediana | 24 rodadas | **22** |
| Barões por partida | 1,07 | **0,93** |
| Dragões por partida | 0,35 | **0,31** |
| Ações por partida | 60,6 | **57,2** |

Nenhum desses é grave, mas o conjunto anda numa direção só — **menos tempo, menos
objetivo**. Se o playtest achar que o poço ficou irrelevante, a alavanca barata é
`BLOQUEIOS_ALVO` (baixar de 3 para 2 tira um par de cada lado), e não o preço do
Barão, que acabou de ser medido duas vezes sem se mexer.

**Também corrigi um texto que mentia desde a v22.** O painel *Como jogar* dizia
que "uma Ward acende os dois matos de uma vez" — a regra do mato da v22 desfez
isso e o texto ficou. Estava no parágrafo vizinho ao que eu tinha de reescrever.
Agora diz o certo: ward acende o mato **onde ela está plantada**.

### Medição

Rodado com `times=espelho`.

| | v38 | v39 |
|---|---|---|
| Testes de regressão | 145 | **161** (16 novos, todos do bloqueio) |
| Quem começa (espelho) | 52,4% | **52,8%** (n=4500, z=3,73) |
| Tabuleiro simétrico | sim | sim |

Jogo aberto no Chromium: tabuleiro de dia, os seis obstáculos legíveis em três
pares espelhados, névoa apagando objeto junto com a casa, sem erro de console.

---

## v38 — a rotação do Caçador vira escolha de REGIÃO · 2026-08-16

Pedido do Vilker, em especificação escrita. A rotação deixa de ser uma aposta em
**quatro destinos com bônus** e passa a ser uma escolha de **quatro regiões do
mapa**, com reposicionamento imediato.

### O que mudou

**O menu.** Saíram `Acampamento próprio`, `Acampamento neutro`, `Acampamento
inimigo` e `O poço`. Entraram **Topo · Meio · Baixo · Selva**.

**O movimento.** Era **andar até 3 casas de graça** na direção do destino, ao
início do turno do dono. Agora é **reposicionamento imediato**, no instante da
escolha, no início da rodada. `migraCacador`, `passoNaDirecao` e
`ROTACAO_PASSOS` saíram do motor.

**Onde ele cai.** Sempre **dentro da selva**, na parte dela colada à região
escolhida, e **nunca dentro da rota**. As quatro casas são **derivadas da planta
do mapa**, não escritas à mão — o mapa não foi alterado em uma casa sequer para
caber a mecânica.

| Região | Time 0 | Time 1 |
|---|---|---|
| Topo | `[2,3]` | `[3,2]` |
| Meio | `[4,4]` | `[6,6]` |
| Baixo | `[7,8]` | `[7,7]` |
| Selva | `[5,7]` | `[4,3]` |

As três de rota ficam a **exatamente 1 casa** do corredor da própria rota, no
ponto mais perto do **vão neutro** — que é onde a rota é disputada. A de Selva é
a casa que minimiza a distância até a mais longe das outras três: o
entroncamento de onde se alcança qualquer rota.

**Os bônus saíram junto com os destinos.** +3 de ouro, +1 de Poder, +4 roubados e
+1 por golpe no poço deixam de existir. A rotação não paga mais nada — o que ela
entrega é **posição**. O Caçador continua coletando acampamento **por ocupação**,
como qualquer herói.

**Relógio de 10 segundos.** Sem escolha, a **Selva** é escolhida sozinha, com
aviso na tela, e a partida segue. Nunca trava esperando decisão.

**A escolha é secreta, e agora de verdade.** Nada da rotação vai para o `log` —
o log é lido pelos dois jogadores em hotseat, e uma linha dizendo "o Caçador foi
para o Topo" entregava de graça exatamente a informação que a névoa existe para
cobrar. Não há animação de percurso pelo mesmo motivo.

**A IA** escolhe por nota de região: inimigo **visível** na rota (ferido e longe
da torre dele valem mais), aliado na mesma rota (gank de um só não fecha), torre
própria ferida, e o poço puxando a Selva — com peso maior para o Barão que para
o Dragão. Ela lê a rota pelo **corredor**, não pelo ponto de pouso: os quatro
pontos ficam a poucas casas uns dos outros, e medir "inimigo perto do pouso"
fazia a mesma isca contar para duas regiões, com o desempate alfabético
decidindo o gank. O Aprendiz continua sorteando.

### Por quê

Foi pedido assim. A justificativa registrada do pedido é que a escolha do
Caçador passe a ser sobre **onde estar no mapa**, e não sobre qual bônus
arrecadar.

### O que isso quebra

**Esta entrada desfaz metade da correção do Vinicius na v19, e isso precisa
ficar escrito.** A v18 teve uma rotação em que o Caçador **saía do tabuleiro** e
reaparecia noutra entrada de selva; a v19 a desfez. Dois testes existiam desde a
v28 só para aquele desenho não voltar, e **os dois foram removidos aqui**:

- `o Caçador anda no mapa até o destino — nunca some do tabuleiro`
- `Caçador cercado pelo próprio time não teleporta: fica onde dá`

A metade da correção que **continua de pé**, e agora com teste próprio: o
Caçador **nunca deixa de estar num lugar real** do tabuleiro. Ele larga uma casa
e ocupa outra no mesmo instante, continua bloqueando passagem, continua
coletando acampamento e continua aparecendo ao sair do mato. O que ele deixou de
ser é **interceptável no caminho** — porque caminho não há mais.

**Uma previsão do handoff anterior não se confirmou, e isso vale mais registrado
que calado.** Ele dava o Barão em **59,1%** de fechamento e apontava o `+1 por
golpe` do destino "poço" como a causa do drift, com a recomendação de mexer nesse
`+1` caso o Barão caísse fácil demais no playtest. O `+1` **deixou de existir
nesta versão**, e o Barão foi a **58,4%** (n=1425): 0,7 ponto, dentro do ruído.

Ou seja: **o `+1` do destino "poço" não era a causa do drift do Barão.** A
alavanca recomendada pelo handoff acabou de ser puxada até o fim e o número não
se mexeu — quem quiser mover o Barão vai ter de procurar em outro lugar. O
`DECISOES-PENDENTES` herda essa pergunta em aberto.

**Também mudou o alcance da mecânica:** antes, comprometer o Caçador e não
chegar era o custo da aposta errada. Agora ele **sempre chega**. A aposta
continua às cegas, mas o preço de errar passou a ser só de posição.

### Medição

Rodado com `times=espelho`, obrigatório porque a mudança toca herói.

| | Antes (v37) | Agora (v38) |
|---|---|---|
| Testes de regressão | 123 | **145** — 6 da rotação antiga saíram, 28 novos entraram |
| Quem começa (espelho) | ~52,9% | **52,4%** (n=4500, z=3,19) |
| Barão fechado | 59,1% | **58,4%** (n=1425) |
| Dragão fechado | — | 33,8% (n=845) |
| Duração mediana | — | 24 rodadas |
| Mestre × Aprendiz | — | 72,5% (n=600, z=11,02) |

Nem "quem começa" nem o Barão saíram do lugar: as duas diferenças são menores que
o ruído da própria bateria. Tabuleiro segue simétrico (`sim/simetria.js`).

Jogo aberto no Chromium de verdade: tela das quatro regiões, contagem regressiva
de 10 a 1, timeout pousando no centro da selva, clique manual pousando no ponto
do Topo, relógio morto não disparando depois, e 6 turnos contra a IA — **sem um
erro de console**.

---

## v31 — as rotas certas, e os nomes certos · 2026-08-13

Correção da v30. Eu tinha deduzido quatro rotas e batizado quatro personagens
porque as fichas não traziam nem uma coisa nem outra. Vieram as duas informações,
e **eu tinha errado quatro rotas e três nomes**.

### Os nomes de verdade

| Eu chamei de | É |
|---|---|
| Vovó do Chinelo | **Dona Chinela** |
| Seu Coco | **Valti** |
| Bombinha | **Catarino** |

### As quatro rotas erradas

| Personagem | Eu pus em | É |
|---|---|---|
| **Valti** | Suporte | **Jungle** |
| **Gari Mago** | Suporte | **Mid** |
| **Emerson Emo** | Mid | **Suporte** |
| **Caramêlo 2.0** | Jungle | **Suporte** |

**A rota é propriedade do chassi**, então trocar só o campo `pos` quebraria a
distribuição de 4 heróis por rota. Cada um foi **remanejado para o chassi certo**,
e a escolha de qual chassi dentro da rota não foi sorteio:

- **Valti** herda o assassino de selva com **sangramento no slot de controle** — o
  Talho de Facão é literalmente um facão que faz sangrar.
- **Caramêlo** herda o suporte **corpo a corpo** (alcance 1, o mais duro do jogo):
  cachorro é linha de frente, e a Ultimate dele já era `danoVizinhos +
  prendeVizinhos`, que é o **Latido Caótico** da ficha ao pé da letra — *confunde
  e afugenta inimigos em uma área*.
- **Emerson** herda o suporte **encantador de alcance 3**: Ombro Amigo (escudo e
  cura), Empresta o Fone (doa o dado) e **Ninguém Me Entende**, que aqui traz um
  aliado caído de volta. A intensidade dele virou utilidade em vez de dano.
- **Gari Mago** herda o mago de meio com **zona**: a Coleta Seletiva Suprema
  espalha lixo que continua no chão cobrando de quem fica.

Nenhum efeito foi alterado — só nome e a que chassi cada personagem se liga.
123 testes, inalterados.

### O mapa de arte mudou junto

Quatro personagens trocaram de `id`, e é por `id` que a arte entra:

| Personagem | Arquivo |
|---|---|
| O Taxista | `arte/herois/web/vharn.jpg` |
| Dona Chinela | `kaross.jpg` |
| Pombo Ciborgue | `nyx.jpg` |
| **Valti** | **`kurr.jpg`** |
| Parabólica Diabólica | `solenne.jpg` |
| **Gari Mago** | **`nira.jpg`** |
| Zé Griteco | `vesper.jpg` |
| Catarino | `nessa.jpg` |
| **Caramêlo 2.0** | **`gorm.jpg`** |
| **Emerson Emo** | **`mirrha.jpg`** |

---

## v30 — dez heróis novos, mesmo chassi · 2026-08-13

Dez personagens vindos das fichas de arte entram no lugar de dez do elenco.
**Nenhum número de balanceamento mudou.**

### O método: troca a identidade, mantém o chassi

Cada personagem novo herda do substituído a **vida, o Poder, a Armadura, o
alcance e o formato das três habilidades**. Só mudam nome, epíteto e o nome de
cada habilidade.

Não é preguiça — é o que o `CLAUDE.md` já manda: *o que nasce na criação entra em
cima da base mecânica, nunca por cima dela*. Aqueles números carregam 29 versões
de medição: a escala ×1,2 do slot de controle, a regra de que a habilidade do meio
paga o próprio dado, o teto de escudo de 12, o efeito com prazo só em slot de
controle, o dano perfurante a 0,8. Reescrever stats a partir das fichas jogaria
tudo fora e exigiria remedir do zero.

**Os `id` internos não mudaram**, e isso é decisão, não descuido. São 206
referências espalhadas por 6 arquivos, incluindo os 123 testes e o confronto fixo
da bateria. Mantendo a chave: os testes seguem verdes, **toda a medição anterior
continua comparável** (a bateria roda mecanicamente os mesmos heróis) e a arte
entra sozinha — basta soltar a imagem em `arte/herois/web/<id>.jpg`.

### O elenco novo — 2 por rota, os 4 por rota preservados

| Rota | Novo | `id` (chassi herdado) | Habilidades |
|---|---|---|---|
| topo | **O Taxista** | `vharn` | Martelo Carburado · Buzina Infernal · Escudo de Porta |
| topo | **Vovó do Chinelo** | `kaross` | Chinelada · Puxão de Orelha · Chinelo Voador |
| selva | **Caramêlo 2.0** | `kurr` | Mordida · Rastrear · Pulo Bobão |
| selva | **Pombo Ciborgue** | `nyx` | Bicada · Voo Rasante · Rasante Final |
| meio | **Emerson Emo** | `nira` | Acorde Menor · Riff da Angústia · Ninguém Me Entende |
| meio | **Parabólica Diabólica** | `solenne` | Raio Diabólico · Interferência · Sinal Aberto |
| adc | **Zé Griteco** | `vesper` | Ovada Surpresa · Encher o Pulmão · Caminhão Fantasma |
| adc | **Bombinha** | `nessa` | Jato de Oxigênio · Puff de Emergência · Crise Alérgica |
| sup | **Gari Mago** | `gorm` | Varrida Purificadora · Escudo Reciclável · Redemoinho Sustentável |
| sup | **Seu Coco** | `mirrha` | Água de Coco · Passa o Canudo · Coco Gelado |

Ficam: Ilva e Xhera (topo), Grumo e Pyk (selva), Zhet e Arden (meio), Cael e Corvo
(adc), Torvald e Vidra (sup).

**Os encaixes não foram sorteados.** O Taxista pegou o chassi do tanque iniciador
porque a Buzina Infernal é literalmente `prendeVizinhos` e o Escudo de Porta é a
Muralha. O Riff da Angústia do Emerson é `prende`, e **Uma Lágrima** — *"altera o
terreno e reduz a visão"* — é exatamente a **zona** que entrou na v25, já embutida
na Ultimate dele. O Gari Mago varre, escuda e faz redemoinho, que é Empurrão,
Anteparo e Barreira sem trocar uma linha de efeito.

### E um catálogo divergente a menos

O **Laboratório de Dados** do guia tinha a lista de heróis e Forças mínimas
**escrita à mão no HTML**. No instante em que os nomes mudaram ele passou a mentir:
mostrava Vharn, Nyx, Solenne, Vesper e Mirrha com habilidades que não existem mais.
Era o terceiro catálogo divergente que a regra do projeto manda não criar. Agora
ele **deriva do `CATALOGO`** — muda lá, muda aqui.

### O que fica em aberto

**Quatro nomes são meus, não seus.** As fichas do vendedor de água de coco, do
menino do cilindro, do pombo e da vovó não traziam nome, e eu batizei para poder
entregar: **Seu Coco**, **Bombinha**, **Pombo Ciborgue** e **Vovó do Chinelo**.
Nomear personagem é trilha de criação (`visual-lab/`), não minha — trocar é uma
linha por herói em `data/catalogo.js`.

**Duas rotas foram dedução minha:** Emerson Emo (Meio, pelo kit de controle e
área) e o vendedor de coco (Suporte curandeiro, pela água de coco). As fichas não
declaravam.

**Falta a arte.** Os dez `.jpg` antigos continuam em `arte/herois/web/` e agora
mostram o personagem errado. Nada quebra — `RETRATO()` já cai num retrato
provisório —, mas até as imagens novas entrarem, o elenco novo aparece com a cara
do antigo.

123 testes, inalterados: nenhuma regra foi tocada.

---

## v29 — três níveis de IA, e um crash que só aparecia jogando · 2026-08-13

**O pedido:** *"coloca 3 níveis de dificuldade da IA"*.

**A regra que rege os três: dificuldade mexe na qualidade da decisão, nunca nos
números.** A IA difícil não ganha dano, vida, ouro nem dado a mais, e não enxerga
um hexágono além do que a névoa deixa — a v19 decidiu que ela obedece à mesma
névoa, e nível não é desculpa para desfazer isso. IA que trapaceia ensina a regra
errada: o jogador perde e não sabe o que fez de errado, porque não fez.

| | **Aprendiz** | **Veterano** | **Mestre** |
|---|---|---|---|
| Chance de não pegar a melhor jogada | **40%** | 20% | **0** |
| Piso de nota para agir | **26** (passivo) | 15 | 15 |
| Planta ward | **não** | sim | sim |
| Converte dado em movimento para chegar | **não** | sim | sim |
| Volta para defender o Nexus | **não** | sim | sim |
| Disputa o poço | **não** | sim | sim |
| Rotação do Caçador | **ao acaso** | pelo mapa | pelo mapa |
| Concentra fogo em quem está caindo | não | não | **sim** |

`erro` é o coração: a chance de a IA **não pegar a melhor jogada da lista que ela
mesma ordenou** — errar vendo a jogada certa, e não rolando dado escondido. Ela
nunca escolhe abaixo do piso, senão viraria IA aleatória em vez de IA fraca.
`minimo` é contraintuitivo de propósito: piso **alto** deixa a IA **passiva**,
porque ela desdenha a jogada pequena que somada ganha partida.

### Medidos, não afirmados

**`sim/niveis.js`** dirige a IA **de verdade** nos dois lados — as outras medições
usam o agente da bateria, que joga quase ao acaso e não é a IA do jogo. Os lados
alternam a cada partida, senão o número misturaria "o Mestre é melhor" com a
vantagem de ordem:

| Confronto | Resultado | z |
|---|---|---|
| Mestre × Veterano | **55,8%** × 44,2% | 2,86 |
| Veterano × Aprendiz | **72,7%** × 27,3% | 11,10 |
| Mestre × Aprendiz | **71,5%** × 28,5% | 10,53 |

O Aprendiz ganha **uma em cada quatro**, de propósito: nível fácil que nunca ganha
não é fácil, é quebrado.

**A primeira versão estava invertida, e a medição pegou.** O Mestre saiu com piso
8 (supus que "mais ativo = melhor") e **perdia do Veterano, 40% × 60%, z=−2,83**.
O comentário do próprio código já dizia o porquê: o piso existe para a IA guardar
o dado em vez de gastar num golpe inútil. Piso 15 nos dois. O Aprendiz também
nasceu quebrado — 97% a 3%, porque **não comprava item nenhum**; vinte rodadas sem
loja não é jogar mal, é não jogar.

### O crash que só aparecia jogando

Com o **time inteiro morto**, `iaJogaCartas` escolhia como alvo "o herói vivo mais
saudável" — que não existe — e jogava a carta com `selHeroi` indefinido. A
primeira carta que lê a posição do herói estourava `TypeError` e **a partida
morria**. Cinco heróis no respawn ao mesmo tempo é fim de partida normal.
**Nenhuma medição anterior pegaria isto: a bateria nunca executa a IA do jogo.**

123 testes.

---

## v28 — a rotação do Caçador · 2026-08-13

**O pedido:** *"no início da rodada ambos os jogadores escolhem pra onde o jungle
vai, e quando for seu turno o jungle migra pra aquela região, e dependendo de onde
ele for ele ganha um bônus"*.

No início da rodada os dois escolhem **escondido um do outro**; no seu turno o
Caçador migra; o bônus só sai **se ele chegar**.

| Destino | Bônus ao chegar |
|---|---|
| Acampamento próprio | +3 de ouro |
| Acampamento neutro | +1 de Poder até o seu próximo turno |
| Acampamento inimigo | +4 de ouro roubado |
| O poço | seus golpes no poço valem **+1** nesta rodada |

**Sem teleporte, e isso é o ponto.** Este jogo já teve uma rotação do Caçador: ela
entrou na v18 e foi desfeita na v19 porque lá ele **saía do tabuleiro**. A
correção veio do Vinicius — a peça continua existindo num lugar real, e o que muda
é quem enxerga. Aqui ele **anda**, até 3 casas de graça, no mapa, interceptável.
A rotação compra **tempo**, não ubiquidade. Dois testes existem só para a versão
da v18 não voltar.

**Dois consertos que a mecânica exigiu:** o Caçador ficava **preso atrás do próprio
time** saindo do canto da base (agora contorna por casa de mesma distância), e o
**foco no poço não valia contra o Dragão** — o `return` antecipado do morador que
conta golpes pulava o bônus, zerando esse destino em metade da partida.

**Medição:** ordem no espelho 53,04% (n=9000) contra 53,26% da v26 — ruído.
Duração 23. **O Barão subiu de 54,7% para 59,1%** de fechamento: o destino "poço"
soma +1 e a IA o escolhe sempre que está perto. Se no playtest ele cair fácil
demais, **o primeiro número a mexer é esse +1**, não a vida dele.

---

## v27 — o alvo embaixo do outro, e as Ultimates travadas · 2026-08-13

### O Nexus ficava intocável com um defensor em cima

**O relato:** *"eu estava com todos os creeps na base e ele com os heróis dentro do
nexus, eu não conseguia dar dano no nexus pra acabar a partida, e os creeps tão
não"*.

Empate travado, e as duas metades se alimentavam. A **última muralha** (v23)
segura a onda de propósito com o Nexus em 1 enquanto houver defensor — ela
**exige** o golpe de herói. Só que na tela o Nexus desenha alvo de toque com raio
**9**, o herói com **15,5**, e o herói é desenhado **depois**: um defensor em cima
do Nexus cobria o alvo por inteiro. **A regra pedia o golpe e a interface não
deixava dar.**

Agora, quando mais de um alvo divide o hexágono, o toque abre **janela
perguntando em quem bater**, com vida e revide de cada um. Um alvo só resolve
direto. Vale também para herói em cima da própria torre (relato da v15).

### As Ultimates travadas voltam a crescer

**O relato:** *"alguns ults tão travados em valores, não tá usando a regra de mult
da força e poder"*.

Julgamento, Ato Final e Sentença viraram `danoFixo` na v19 porque estavam
**piores que a própria básica**. O preço foi pararem no tempo: não cresciam com
dado, Poder, item, Reforço nem Herança, enquanto a básica do mesmo herói crescia
com tudo. Em partida longa a Ultimate virava a jogada pior.

Agora escalam **e** continuam ignorando armadura, com multiplicador **reduzido
(0,8)** — o preço do dano que passa por dentro. Contra alvo sem armadura rendem
menos que uma Ultimate comum; contra tanque, mais.

| | Era | Ficou |
|---|---|---|
| Julgamento (dado 6) | 8, sempre | **9** · com +2 de Poder: **11** |
| Sentença · Ato Final | 8, sempre | 8 a 9 · e crescem com Poder |

Elas também ganham papel contra o Barão, que tem 3 de armadura desde a v26.

---

## v26 — o Barão apanha como herói, e os escudos deixam de apagar o turno · 2026-08-13

Duas mudanças de regra, **simuladas antes de entrar** — os números foram varridos
com `sim/epicos.js baraodano= baraoarm=` sem tocar em `jogo/jogo.js`, e só depois
aplicados.

### Os dois moradores passam a contar coisas diferentes

| | Dragão | Barão |
|---|---|---|
| Vida | **3** | **16** |
| Armadura | — | **3** |
| Como apanha | **conta GOLPES**: básica 1, Ultimate 2, respingo 1 — o dado não entra | **conta DANO**: `Força + Poder − Armadura`, respingo pela metade, `danoFixo` ignora armadura |
| Revide | 2 | 4 |

**O Dragão não foi tocado.** Continua em Ultimate 2 e básica 1, e há teste
travando isso nos dois sentidos — um exige que a básica tire 1 e a Ultimate 2,
outro exige que o dado **não** mude o que ele leva.

**Por que os dois não são iguais.** Contar golpes achata o dado: contra o Dragão
o 1 e o 6 de uma básica valem o mesmo. Isso é aceitável num alvo de 3 que cai em
dois dados, na rodada 5, quando ninguém tem item e a conta de dano ainda é rasa.
Num alvo grande, achatar apagaria a decisão inteira.

### O que faz o Barão exigir um grupo é a ARMADURA, não a vida

A primeira tentativa deu a ele **22 de vida e 1 de armadura** — perto do herói
mais duro do jogo. Estava resolvendo o problema errado, e o retorno do playtest
foi direto: *"não precisa ter a vida até a do maior herói do jogo, tem que ser
equilibrado para necessitar de um grupo para levá-lo"*.

Com armadura baixa, todo dado contribui proporcionalmente: cinco cutucadas fracas
derrubam o objetivo igual a dois golpes comprometidos. Vida alta vira **barra
comprida**, não exigência de time — é o jeito preguiçoso de fazer um chefe.

**16 de vida e 3 de armadura.** Com Poder 3:

| Golpe | Conta | Tira |
|---|---|---|
| básica, dado 2 | `2 + 3 − 3` | **2** |
| básica, dado 6 | `6 + 3 − 3` | 6 |
| Ultimate, dado 6 | `round(6 × 1,25) + 3 − 3` | **8** |

**Quatro vezes** entre o pior e o melhor golpe. Cutucar com dado ruim quase não
anda, e é isso — e não o tamanho da barra — que obriga a comprometer o dado bom de
vários heróis ao mesmo tempo. Fechar num turno pede **4 dos 5 heróis** (`16 ÷ 4`).

E **16 fica abaixo da vida de todos os 20 heróis** — o mais frágil tem 18. O
objetivo não é mais o saco de pancada mais gordo da mesa. Há teste travando as
duas pontas: o Barão tem menos vida que o herói mais frágil, e a Ultimate tira
pelo menos 3× o que tira a básica de dado baixo.

**Dificuldade preservada**, n=2500 por braço:

| Regra | Barão morto | golpes | duração |
|---|---|---|---|
| golpes, vida 4 (v25) | 52,1% · 53,4% · 56,6% | 3,3–3,5 | 23 |
| **dano, 16/3 (v26)** | **54,7%** | 3,1 | 23 |

Dragão inalterado (34,8%). Ordem no confronto espelhado: **53,3%** (n=9000) contra
52,98% da v25 — 0,3 ponto, ruído.

### Os escudos apagavam o turno

**O relato:** *"achei os valores dos buffs mto fortes"*.

Confere. Heróis têm 18 a 25 de vida, e a Muralha do Vharn dava `Força + 11` — **17
num herói de 25**, ou 68% da vida máxima, de uma habilidade só. Isso não é
"absorve um golpe", é **ignore a rodada**. Foi exatamente o episódio que abriu a
v25: dois ataques no Vharn sem tirar um ponto de vida.

**Teto de 12** — metade da vida do maior herói do jogo, dois terços da do menor:

| Escudo | Era (dado 6) | Ficou | % da vida de quem recebe |
|---|---|---|---|
| **Muralha** (Vharn) | Força + 11 = **17** | Força + 6 = **12** | 68% → **48%** |
| **Vento Contrário** (Vidra) | Força + 9 = 15 | Força + 5 = **11** | 83% → **61%** |
| **Anteparo** (Gorm) | Força + 7 = 13 | Força + 4 = **10** | 52% → **40%** |

Os demais já estavam dentro (Sopro 10, Eco 11, Véu de Névoa 11, Reposicionar 10) e
não foram tocados. A faixa inteira saiu de **10 a 17** para **10 a 12**, e há teste
travando o teto.

### A Égide entregava 7 e a carta prometia 4

Achado ao auditar os buffs, e é o pior tipo de erro de balanceamento: **o jogador
escolhia a dádiva lendo um número e recebia outro.** `const BARAO_ESCUDO=7`, com a
carta dizendo *"Todos os seus heróis ganham 4 de escudo"*.

E 7 não é 4 com folga: por herói, por turno, com cinco heróis e duas rodadas,
somava **70 de escudo** — quase três heróis inteiros de vida, de graça, num jogo
em que o maior tem 25. **Agora entrega 4, como sempre esteve escrito**, e são 40 —
ainda a dádiva que "compra as brigas que você não podia comprar", sem apagar duas
rodadas de combate. Há teste conferindo que o motor entrega o número que a própria
carta promete.

### O degrau que a medição tem, e que é preciso saber

**O agente da bateria só compromete dado com o poço quando consegue FECHAR no
mesmo turno** — decisão de desenho antiga e documentada. A consequência é que a
medição do poço é **quantizada em degraus inteiros de heróis necessários**:

| Heróis necessários | Configurações | Barão morto |
|---|---|---|
| 4 | 16/3 · 22/1 · 24/0 · 18/2 | 55–58% |
| 5 | 25/1 · 27/1 · 25/2 | 44–46% |

Passar de 4 para 5 derruba 10 pontos de uma vez, porque precisar dos cinco livres é
muito mais raro que precisar de quatro. **Leitura de vida do poço acima de ~5
golpes típicos mede o agente desistindo, e não o objetivo** — foi por isso que a
primeira varredura mostrou um penhasco entre vida 30 e 36 que não existe no jogo.

### Duas correções de unidade que a mudança exigiu

Enquanto os dois moradores contavam golpes, motor e IA podiam calcular o golpe em
lugares diferentes sem ninguém notar. Com o Barão em dano, a divergência viraria a
IA achando que nunca fecha e **largando o objetivo**:

- **`iaJogadas`** avaliava `ep.vida <= (i===2?GOLPE_ULT:GOLPE_HAB)` — em golpes,
  enquanto o motor cobraria em dano;
- **o agente de simulação** avaliava `ep.vida <= podemAgir.length` — e teria
  reportado "ninguém quer o Barão" quando o que houve foi o agente ficar cego para
  a unidade.

O cálculo virou **uma função só**, `golpeNoPoco(h,hb,slot,F,ep)`, usada pelo golpe
mirado e pela IA, com teste conferindo que o que a IA usa para decidir é o que o
motor cobra. O agente de simulação ganhou a mesma conta, e a mudança é **no-op**
para morador que conta golpes — verificado antes de medir qualquer coisa.

112 testes.

---

## v25 — dois botões mortos, o escudo invisível e o tempo entrando no jogo · 2026-08-13

Cinco itens de playtest. Dois eram bug — e os dois eram **de tela, não de regra**,
que é o padrão que este lote deixa registrado: o motor estava certo e o jogador
não tinha como saber.

### O botão de comprar buff não fazia nada

**O relato:** *"não tô conseguindo comprar os itens de buff"*.

**A causa, de leitura direta.** A prateleira *Gastar ouro* desenha os botões com
`class="itC"` **e** `data-g`. O handler dos itens era ligado por
`querySelectorAll(".itC")` — que pega as **duas** prateleiras — e, por ser ligado
depois, **sobrescrevia** o clique do gasto. Clicar em Reforço caía no corpo de
compra de item, `ITEM[undefined]` dava `undefined` e `it.o` estourava
`TypeError`. Quatro botões mortos: Reforço, Requisição, Leva de Ferro e
Sentinela.

**Corrigido** trocando o seletor para `[data-i]`. A classe continua sendo de
aparência; quem manda no clique é o dado. É a armadilha nº 2 do `ESTADO.md`
(seletor pegando o que não devia) em roupa nova — antes foi `id` entre `<section>`
e container, agora foi `class` entre duas prateleiras.

### O escudo era invisível

**O relato:** *"dei 2 ataques contra o Vharn e não deu dano nem tirou escudo"*.

**Reproduzido no harness, e o motor estava certo:** Muralha dá **17** de escudo
num herói de 25; dois golpes de 6 levaram o escudo de 17 → 11 → 5 e a vida ficou
em 25/25. Absorção correta, expiração correta.

**O defeito era a tela, em dois lugares ao mesmo tempo:**

| Onde | O quê |
|---|---|
| `estadoDaPeca` | listava seis estados e **escudo não era um deles** — justamente a lista cujo trabalho é responder *"por que meu golpe não fez nada?"* |
| `revela()` | só emitia número flutuante quando o escudo **subia**. Descendo, nada |

E como a vida não mudou, não havia número de dano nem tremida. **Um golpe
inteiramente absorvido produzia zero feedback.** Da cadeira do jogador, o ataque
não aconteceu.

Agora: **ESCUDO** na peça (logo depois de INTOCÁVEL, antes de MARCADO — decide se
vale dar o golpe), `escudo 17` na gaveta do Time, e o escudo que desce sai como
`⛨−6` com a peça tremendo igual a um golpe que entrou.

### Efeito com prazo — sangramento e veneno

**O pedido:** *"hab que causem efeito com tempo tipo sangramento ou envenenamento
que causa dano por 2 rodadas"*.

Até aqui todo golpe resolvia no próprio turno: a única forma de pressionar alguém
era estar do lado dele com dado na mão. O efeito com prazo é a primeira coisa do
jogo que continua trabalhando depois que o dado acabou.

- **Cobra no início do turno da vítima**, uma vez por rodada — a mesma âncora de
  escudo, prisão e buff, então os dois lados têm sempre a mesma exposição.
- **Ignora armadura e escudo.** Não é o golpe chegando, é o golpe que já chegou.
  A consequência de desenho é a que faltava: contra um Vharn com 17 de escudo e 4
  de armadura não existia resposta nenhuma, e agora existe uma classe de dano que
  passa por dentro. Em troca, o número é pequeno e não escala com o dado.
- **Reaplicar renova**, não empilha. Empilhar transformaria o efeito em dano
  instantâneo com passos extras, que é o oposto do que ele é.
- **Morrer limpa.**

### Zonas — controle de área de verdade

**O pedido:** *"quero habilidades de controle de área"*.

`area`, `danoVizinhos` e `danoRaio` já existiam, mas todos acertam quem está lá
**no instante do golpe** e acabam ali: são explosões, não território. A **zona**
fica no chão e envenena quem **começa o turno dentro** — muda por onde o
adversário anda mesmo nas rodadas em que ninguém gasta dado.

**O prazo da zona é contado em TURNOS DO ADVERSÁRIO, não em rodadas** — e essa
distinção é a parte importante. A zona cobra no início do turno de quem está
dentro, então a criada por quem joga **primeiro** pegaria o adversário já na
mesma rodada, e a do segundo só na rodada seguinte: com prazo de 2 rodadas, uma
cobrava dois turnos adversários e a outra, um. **É exatamente o erro que a v20 já
corrigiu nas ondas** (comparar presença no fim da rodada dava 42% para quem
começa). Contando turnos, os dois lados recebem o mesmo número de exposições por
construção, e há teste travando isso.

### As sete habilidades

| Herói | Habilidade | Slot | O que ganhou |
|---|---|---|---|
| Kaross | Puxada | controle | sangramento 2/rodada × 2 |
| Kurr | Rastro | controle | sangramento 1/rodada × 2 |
| Xhera | Investir | controle | sangramento 2/rodada × 2 |
| Cael | Armadilha | controle | zona raio 1, veneno 1 |
| Ilva | Véu de Névoa | controle | zona raio 1, veneno 1 |
| Arden | Tribunal | Ultimate | zona raio 1, veneno 2 |
| Nira | Tapeçaria | Ultimate | zona raio 1, veneno 2 |

**O sangramento nasceu na BÁSICA do Kaross e do Kurr, e `sim/habs.js` matou a
ideia na hora:** com efeito de graça em todo golpe, o Talho (dado 1) passava a
valer mais que a Puxada (dado 3), e a habilidade do meio deixava de pagar o
próprio dado — a regra fechada na v23. Movido para o slot de controle, o Kaross
foi de **−1 para +5**. A regra que fica: **efeito com prazo é escolha, não
passiva.** Custa dado médio ou alto, e por isso pode ser forte. Há teste.

### A base trata, e o cerco interrompe

**O pedido:** *"o herói na base se cura um pouco por rodada, porém se tiver um
inimigo a 2 hexágonos dele só cura 1x até ele sair de perto"* — implementado como
descrito.

Não havia cura de base nenhuma: o único jeito de recuperar vida cheia era
**morrer**, e o respawn era a cura mais barata do jogo, que é o incentivo errado.
Agora **3 por rodada** na própria base, e voltar custa movimento.

A trava é a parte que importa. Com inimigo a **2 casas ou menos**, o herói se
trata **uma vez** e para até o cerco sair de perto. Sem ela, recuar viraria poço
de vida infinito e mergulhar na base deixaria de ser decisão.

### O Reforço era o Poder mais barato do jogo

**O relato:** *"além disso tá mto barato"*. Medido com um instrumento novo,
**`sim/ouro.js`**, em 600 partidas:

| | |
|---|---|
| Ouro que um herói acumula na partida | **61** |
| Build completo mais caro (3 itens) | **25** |
| Sobra | **36** |

Com a curva antiga (6, +2) essa sobra pagava **quatro** Reforços — 6+8+10+12 = 36,
ou **+4 de Poder permanente**. Nenhum item da loja dá mais de +2, e todos ocupam
um dos três slots; o Reforço não ocupa nada e não tem teto. **Curva 6+2 → 10+4:**
a mesma sobra compra dois, e o terceiro exige guardar em vez de gastar. O que se
comprou não foi número, foi escolha.

**O que este número NÃO resolve, e está medido:** a renda paga o build **2,4×**.
Mexer no preço de um gasto não fecha uma torneira aberta. `sim/ouro.js` já traz
`farma=`, `agiu=` e `matar=` para o grupo testar a renda quando quiser decidir —
ver `docs/DECISOES-PENDENTES.md`.

### A bateria estava medindo o confronto, não a ordem

**O achado mais importante deste lote, e ele não veio de relato nenhum** — veio de
o número não fechar.

`sim/bateria.js` sempre rodou **um confronto fixo**: vharn/nyx/solenne/vesper/mirrha
contra kaross/grumo/zhet/cael/torvald. Dez dos vinte heróis, repartidos
fixamente entre os lados. Para mudança **estrutural** (mapa, torre, onda, ouro,
respawn) isso não atrapalha — ela cai igual nos dois lados. Para mudança que toca
**herói**, cai só do lado em que aquele herói está.

Das sete habilidades da v25, **duas estavam no time 1 (Kaross e Cael) e nenhuma
no time 0.** A bateria acusou "quem começa" subindo de 51,2% para 53,5% com
z=6,60, e **eu cheguei a concluir que a v25 tinha custado 2 pontos de equilíbrio
de ordem.** Não tinha: o que eu media era o confronto que eu mesmo desequilibrei.

**`times=espelho`** põe os mesmos cinco heróis nos dois lados. Aí a única
diferença que sobra é quem joga primeiro — que é o que a métrica diz medir:

| Braço (espelhado, n=9000 cada) | quem começa |
|---|---|
| v25 completa | 52,98% |
| v25 com as três mecânicas desligadas | 52,73% |
| **diferença** | **+0,24 ponto · z=0,33 — ruído** |

**As mecânicas novas não movem o equilíbrio de ordem.** Duração mediana: 23 nos
dois braços — a cura de base não alongou a partida.

**E fica um número novo para o grupo:** no confronto espelhado, "quem começa"
mede **~52,9%**, e não os ~51% históricos. Os 51% eram do confronto assimétrico —
a composição de um lado compensava parte da vantagem de ordem. O item 1 de
`DECISOES-PENDENTES.md` foi atualizado com isso.

### Erros meus nesta sessão, registrados de propósito

1. **Li ruído como sinal, e depois li sinal como ruído.** Com braços de n=3000,
   `zonas=off` deu 51,6% (abaixo do build) e me convenceu de uma assimetria de
   zona; refeito depois da correção, deu 53,0% (**acima**). O braço inverteu de
   sinal — assinatura de ruído. Depois, a n=9000, li 53,5% como regressão real da
   v25 quando era o confronto. **A assimetria de zona que corrigi é real, mas foi
   achada LENDO o código, não medindo** — e a correção vale pelo raciocínio.
2. **Dois testes meus nasceram errados.** Um checava se o veneno gastava escudo
   chamando `iniciaTurno`, que expira o escudo por regra: o teste passaria medindo
   a coisa errada. Outro exigia etiqueta nula num herói que nasce no mato e
   legitimamente acende ESCONDIDO.
3. **O heurístico da IA para sair da zona não funcionava.** Eu procurava saída
   entre os vizinhos, mas zona de raio 1 cobre a casa **e** as seis em volta — não
   havia vizinho limpo, e a IA desistia. O teste pegou.
4. **O crédito da morte por sangramento ia para o herói errado.** Eu lia o autor
   depois de filtrar a lista de efeitos, e a cobrança que mata é justamente a que
   tira o efeito da lista — o ouro ia para o inimigo mais próximo. Achado na
   auditoria, antes de commitar.

### Texto do jogo que estava mentindo (de novo)

O guia dizia *"uma Ward acende os dois matos de uma vez"*, o que a regra da v22
desfez — ward só enxerga mato de dentro do mato. Ficou registrado na v24 e
**continua sem conserto**, porque é de outro lote.

---

## v24 — o Dragão cabe em dois dados · 2026-08-13

Um número só, medido sozinho de propósito. A v23 fechou com três regras novas no
mesmo lote e o aviso de que mexer no Dragão junto tornaria impossível dizer de
quem era qualquer efeito. Este lote é o Dragão, e nada além dele.

### Vida do Dragão: 4 → 3

**O relato, herdado da v23:** *"muito tentado e pouco fechado"* — o veredito que
`sim/epicos.js` imprimia sozinho, versão após versão.

**Medido em 1500 partidas antes de mexer:** o Dragão aparecia em 100% das
partidas, era atacado em 63,3% delas e morria em **21,5%**. O Barão, com a
**mesma vida 4 e um pedágio maior** (revide 4 contra 2), morria em 56,0%. A
diferença nunca foi preço de encostar — foi **janela**: o Dragão desce na rodada
5 e perde o lugar na 12, quando o Barão toma o poço mesmo com ele vivo. Sete
rodadas para juntar **duas Ultimates no mesmo poço**, que é o que 4 de vida
exigia.

**A regra:** o Dragão tem **3 de vida**. Cai em **Ultimate + básica** — dois
dados, de dois heróis, dentro de um turno. E continua **não caindo numa Ultimate
sozinha**: o segundo dado é o dilema, e ele ficou de pé.

| | v23 | v24 |
|---|---|---|
| Dragão morto (das partidas em que aparece) | 21,5% | **32,3%** |
| Golpes no Dragão por partida | 1,4 | **1,3** |
| Veredito de `sim/epicos.js` | *caro demais* | **disputado e fechável** |
| Barão morto | 56,0% | 53,2% |
| Duração mediana | 23 | 23 |

**O ponto que interessa é o par:** o Dragão passou a fechar mais **sem ser mais
atacado** — os golpes por partida até caíram. Não virou ímã nem farm; virou
tentativa que converte. Era exatamente o que faltava.

### O pedágio foi descartado por medição, não por gosto

O handoff da v23 apontava **duas** alavancas para o Dragão, `vdragao=` e
`revide=off`. A segunda foi medida e **não faz nada**:

| Variante (n=1500 cada) | Dragão morto |
|---|---|
| build v23 | 21,5% |
| `revide=off` (nenhum morador cobra pedágio) | **21,7%** |
| `rdragao=0` (pedágio zero só do Dragão) | 23,4% |
| **`vdragao=3`** | **33,1%** |
| `barao=14` (janela de 7 → 9 rodadas) | 34,5% |

Zerar o revide devolve 0,2 ponto. Faz sentido depois de visto: **quem desiste do
Dragão desiste por dado gasto, não por vida perdida** — o custo que pesa é o
turno que o herói não passou empurrando rota.

`barao=14` funciona tão bem quanto a vida 3, e foi **recusado pelo preço**: o
Barão deixa de aparecer em 7% das partidas (98,2% → 93,3%) e a mediana sobe para
24 rodadas. O fim de partida arrastando é preocupação aberta desde a v23, e a
correção do Dragão não podia ser paga pelo Barão.

### O que isso quebra

Nada de mecânica. **A vantagem de quem começa não se moveu** — A/B com a vida do
Dragão como única variável, n=6000 por braço:

| Braço | quem começa |
|---|---|
| vida 4 | 51,7% · 52,1% → **51,9%** |
| vida 3 | 50,9% · 51,4% → **51,2%** |

Diferença de 0,7 ponto, **z=0,75 — ruído**. Registro junto uma lição que já está
escrita na armadilha nº 4 e que quase repeti: numa das execuções de 2000 a v24
deu 52,8% com z=2,5, e o alerta de *"VANTAGEM REAL"* disparou. O A/B mostrou que
o braço da **vida 4** dava 51,9% na mesma condição. Era oscilação. Execução
isolada continua não distinguindo 51% de 53%.

### Texto do jogo que estava mentindo

Encontrado ao conferir onde a vida do Dragão aparecia escrita. O painel **Como
jogar**, dentro do jogo, descrevia o poço com números de **três versões atrás**:

| Dizia | É |
|---|---|
| Dragão: 8 de vida, revida 1, até a rodada 8 | 3 de vida, revida 2, rodada 5 |
| Barão: 14 de vida, revida 2, da rodada 8 | 4 de vida, revida 4, rodada 12 |
| Fúria: +2 de Poder no time e as ondas andam | **escolha de 1 de 3 dádivas**, nenhuma dá Poder |

`docs/REGRAS.md` errava os dois revides (1 e 2, contra 2 e 4 do motor) num
arquivo que se declara extraído do motor. O **guia** ainda dizia *"Dragão até a
rodada 8"* e descrevia a recompensa do Barão como a **Fúria** (+2 de Poder e as
ondas), que a escolha de três dádivas substituiu na v20. Tudo corrigido: bestiário
e glossário.

Nenhuma dessas linhas é regra — mas as três descreviam o poço para quem está
aprendendo a jogar, e é o sistema que este lote mexeu.

**Continua errado e não foi tocado:** o mesmo painel diz que *"uma Ward acende os
dois matos de uma vez"*, o que a regra da v22 desfez — ward só enxerga mato de
dentro do mato. Fica registrado aqui em vez de corrigido junto, porque é texto da
v22 e não deste lote.

---

## v23 — o fim de partida volta a ser jogado · 2026-08-13

Cinco itens do playtest. Dois de tela, três de regra — e o maior deles saiu de
uma medição que confirmou o relato quase em cima da vírgula.

### Creep não fecha mais partida com alguém defendendo

**O relato:** *"as lanes acabam empurrando... os creeps acabam levando o jogo
depois que eu levo as torres."*

**Medido em 1500 partidas da v22: 97,3% terminavam com a ONDA dando o golpe
final.** O jogador derrubava a rota e depois assistia três rodadas de contagem
regressiva em que nenhuma escolha mudava nada.

**A regra:** com o Nexus em **1**, a onda só passa se **não houver herói inimigo
defendendo** (a 1 de distância do Nexus). Base abandonada continua caindo
sozinha; base defendida exige matar o defensor.

*A primeira tentativa foi um piso duro — a onda para em 1, sempre. Ela morreu na
medição: sem ninguém obrigado a ir fechar, a bateria de 1200 partidas **não
terminou nenhuma**. Regra cujo fim depende de iniciativa trava contra quem não
toma iniciativa. A versão que ficou não pode empacar por construção.*

**A IA aprendeu a defender junto.** Com o Nexus em 1 e uma rota aberta, ela manda
**um** herói — o mais perto de casa — segurar a base. Sem isso a regra existiria
só para o humano, e o jogador nunca veria a última luta que ela devolve.

### Morrer custa mais conforme a partida anda

**O relato:** *"o herói dentro da base é curado... tem que fazer alguma coisa
para ele não ficar dentro da base se curando e lutando."*

Não existe cura de base neste jogo — o que existe é o **respawn**, que devolve
vida cheia a uma casa do Nexus. Custava **2 rodadas** do começo ao fim, então
defender o próprio Nexus morrendo de propósito era de graça.

**Agora:** 2 rodadas até a 8, **3** até a 16, **4** daí em diante. É a curva de
MOBA: cedo, morrer é lição; tarde, morrer é a partida — e é o que abre a janela
para o atacante fechar o Nexus com um herói.

### A habilidade do meio paga o próprio dado

**O relato:** *"otimiza as habilidades dos heróis, ainda mais algumas de
controle."*

Virou medição em `sim/habs.js` (instrumento novo): com o **mesmo dado**, quanto
cada habilidade entrega comparada à **básica do próprio herói**. Achado:
**Provocar, Puxada, Puxada Funda e Emaranhar davam exatamente o mesmo dano da
básica** — só que a básica sai com qualquer dado e elas exigem 3+. O jogador
pagava um dado mais raro pelo mesmo número, e o efeito vinha como se fosse
grátis.

| Mudança | De | Para | Por quê |
|---|---|---|---|
| **Escala da habilidade do meio** | ×1 | **×1,2** | +1 de dano em todo dado de 3 a 6. Com ×1,15 o arredondamento comia o bônus justo no dado 3 |
| **Caçada** (Nyx, Ultimate) | `dano 1` | `dano 1 · +3 · executa 6` | Era **pior que a própria básica**: Bote (F1) tem +2 e a Ultimate (F5) não tinha nada |
| **Recarregar** (Vesper, Corvo) | recarga 4 | **recarga 6** | Gastar a ação para guardar +4 rendia menos que bater |
| **Eco** (Zhet) e **Rastro** (Kurr) | só `marca 4` | `dano 1 · marca 4` | Marcar sem bater é guardar valor que só paga se um segundo golpe acertar |

A escala da Ultimate segue **×1,25**, e continua sendo o pico.

*Duas habilidades continuam abaixo da régua de propósito: **Doar Dado** (Mirrha)
e **Empréstimo** (Vidra) aparecem em −10 porque devolvem uma **ação inteira** a
um aliado, e ação não cabe em ponto de vida. **Sombra** (Nyx, intocável) e
**Investir** (Xhera, troca cura por agarrão) valem o que a situação valer.*

### Tela

**A ward mostra o que acende.** Antes era um pontinho com o prazo embaixo, e a
queixa foi direta: *"quando usar um ward, sinalizar no mapa onde ele tá"*. Agora
as casas dentro do alcance dela ganham borda tracejada — dá para escolher onde
plantar olhando o mapa, em vez de contar hexágono de cabeça. Recém-plantada, o
olho pulsa. *A primeira versão desenhava um anel de raio 3 em volta do olho e
quebrou a tela: o `viewBox` é recalculado por `getBBox()`, então um círculo de
~100px num tabuleiro de 300 inflava a caixa e **encolhia o mapa inteiro**.*

**O estado está escrito na peça.** *"Quando o herói tiver preso tem que estar
escrito nele."* Uma etiqueta por peça, a de maior consequência primeiro: `PRESO`,
`INTOCÁVEL`, `MARCADO`, `CARREGADO`, `SEM CURA` e — só para o dono da peça —
`ESCONDIDO` / `REVELADO`. Uma e não três: em peça de 19px, três etiquetas não são
três informações, são zero. A gaveta do Time passou a mostrar os números
(`marcado +4`, `carregado +6`) e ganhou `revelado` e `sem cura`.

### Balanceamento

`quem começa`, build v23, **três execuções de 2000**: **50,7% · 51,6% · 51,0%**
→ **51,1% em 6000 (z=1,76, dentro do ruído)**. A v22 fechou em 51,3% com z=2,0 e
com muito mais espalhamento entre execuções (49,6 a 52,6).

| Medição | v22 | v23 |
|---|---|---|
| Partidas fechadas pela **onda** | **97,3%** | ver nota |
| Duração mediana | 21 rodadas | **23** |
| Barão morto (das partidas em que aparece) | 49,9% | **54,6%** |
| Vitória de quem leva o Barão | 48,8% | **52,3%** |
| Torres por partida | 4,5/12 | 4,7/12 |

**Nota honesta sobre os 97,3%:** com a regra nova a bateria mede **94,8%**, e a
queda pequena não mede a regra — mede o agente. O agente quase aleatório **não
defende a própria base**, então a última muralha quase nunca dispara para ele. Em
partida de gente, quem está perdendo defende: é literalmente a queixa que abriu
este item. O efeito real se vê em partida contra a IA, que agora manda um herói
para casa, e no playtest humano.

O Barão melhorou nos três números ao mesmo tempo — mais fechado, mais atacado, e
levá-lo passou a correlacionar com vencer (48,8% → 52,3%). Fazia sentido: com o
último ponto do Nexus dependendo de golpe de herói, o **Aríete** (golpe de herói
em estrutura vale 2) virou dádiva de fim de partida de verdade.

**O Dragão continua caro** — 21,9% de fechamento, e `sim/epicos.js` segue
imprimindo *"muito tentado e pouco fechado"*. Não foi mexido nesta versão: já são
três regras novas no mesmo lote, e mexer no preço do Dragão junto tornaria
impossível dizer de quem é qualquer efeito medido depois.

### O que isso quebra

- Derrubar as torres **não fecha mais a partida sozinho** se o adversário levar
  um herói para casa. O último ponto é de herói.
- Morrer na rodada 20 custa **4 rodadas**, não 2.
- As habilidades do meio dão **+1 de dano** — inclusive as dos inimigos.
- Nyx ganhou execução (6 de vida ou menos) e **3 de dano** a mais na Ultimate.

**84 testes passam** (eram 81). Partida IA×IA completa no navegador: 33 a 47
rodadas, e o Nexus fica em 1 por **no máximo 1 rodada** — a regra nova não
arrasta o fim.

---

## v22 — o mato esconde de verdade · 2026-08-13

Quatro itens: um bug de visão, uma regra nova de defesa, um gasto de ouro e um
conserto de tela. Mais um bug latente que apareceu no meio do caminho.

### O mato voltou a esconder

**O relato:** *"continuo vendo os adversários no mato mesmo sem ter visão."*

**Medido na v21, no início da partida:** o time enxergava **78 dos 116**
hexágonos (67%), e **47 das 70** casas fora de rota. Com seis torres, três
ondas, a base e cinco heróis acendendo 2 de raio cada, sobrava pouco escuro — e
o pouco que sobrava não era o mato. **O acampamento Carmim nascia visível para
os dois lados.** O Caçador estava invisível na regra e à vista na tela.

**A regra nova, uma só:** *o mato só se enxerga de dentro do mato.* Vale para
toda fonte, inclusive a ward — ward plantada na rota **não** vê o mato ao lado.
Fora do mato, nada muda: raio continua raio.

**Medido agora, no mesmo início de partida:** **61 de 116** (53%), 30 das 70
fora de rota, e **os três acampamentos escuros** para os dois lados.

Os raios continuam os mesmos (herói 2, torre 2, base 2, onda 2, ward 3).
Diminuir raio teria escurecido o mapa inteiro por igual — o que faltava era o
mato ser **terreno**, não só pintura.

**Quem ataca fica revelado.** Golpe em herói inimigo entrega a posição de quem
bateu: ele fica visível para o adversário **até sair da casa de onde atacou**.
É o preço da emboscada (+2 de Força, que continua valendo) — o mato deixa de ser
ninho de tiro grátis, e sair de lá vira decisão.

*Guardado como a casa de onde ele bateu, e não como um sinalizador: andar
invalida sozinho, em qualquer caminho que mexa na posição (passo, recuo,
Convocar, respawn).*

### Bug latente: o cache de visão podia mentir

Achado enquanto o teste da ward falhava sem explicação. A chave do memo de visão
somava `x = x*31 + termo` em `Number` comum. Com 5 heróis, 6 torres, 3 frentes e
as wards, `x` passa de 1e19 antes do fim — e a partir daí **o ulp do float é
maior que os termos que ainda faltam entrar**. Na prática, mover a ward de uma
casa para a vizinha dava a **mesma chave**, e a visão vinha do cache velho.

Agora a conta é em inteiro de 32 bits (`Math.imul`), onde nenhum bit se perde por
magnitude. Vale desde a v21, e é parte de por que a névoa parecia grudar.

### Defender junto da torre — **+1 de Armadura**

Herói colado (distância ≤ 1) numa torre **viva do próprio time** ganha
**+1 de Armadura**. A torre do adversário não protege quem está mergulhando.

Um ponto e não mais: com a vida da v21 (18–25) e o golpe médio em 6–8, +1 tira
cerca de **um sétimo** do dano. Muda a conta da troca sem tornar o par
torre+herói impossível de quebrar — que era exatamente o risco levantado quando
a ideia foi proposta. E o bônus **cai junto com a torre**.

### Ouro depois dos três itens — a **Sentinela**

Quarto e último gasto da prateleira: **4 de ouro, +2 a cada compra do mesmo
herói**, teto de **2 na mochila**.

Compra na base (ou morto), como todo o resto. Não vira ward na hora: vira
**carga**. Plantar é de graça — nem dado, nem movimento, nem submenu — pelo botão
`◉ plantar ward`, que só existe quando o herói tem carga.

**Ficou uma opção e não cinco**, que era o pedido. Entre os cinco candidatos
discutidos (ward, consumível, carta, creep, re-rolagem), a ward foi escolhida
porque é a única que **ficou melhor com a regra do mato**: agora que o mato só se
vê de dentro, saber onde o adversário está é problema de verdade. O consumível de
cura, o candidato mais próximo, fica de fora por redundância — quem compra está
na base ou morto, e os dois estados já curam.

A IA compra e planta pelas mesmas regras: só no mato, e só onde ainda não
enxerga.

### Tela: as pastilhas atravessavam a faixa colorida

**O relato:** *"no canto superior direito está quebrado o layout fora da linha
vermelha."*

A linha das pastilhas (ouro, placas, prioridade, herança, fúria, retomada,
feitiço, visão) chega a **oito** e cabiam quatro. Sem `flex-wrap` e sem
`min-width:0` ela não tinha como ceder: o texto de dentro de cada pastilha
quebrava em duas alturas e a última **atravessava a borda** da faixa.

Agora quem quebra é a **lista** (pastilha inteira desce de linha, alinhada à
direita), nunca o texto de dentro. No mesmo passo, os três ícones do HUD deixaram
de encolher: num 320 de largura eles apertavam para **29px**, abaixo do mínimo de
toque de 40. Medido depois: `scrollWidth == clientWidth` em 320, 375, 390 e 430.

### Balanceamento — o que a medição diz

`quem começa`, build v22, **três execuções de 2000 partidas**:
**52,6%** (z=2,37) · **51,6%** (z=1,48) · **49,6%** (z=−0,36).
Somadas: **51,3% em 6000 partidas (z=2,0)**.

Isoladas, uma de cada vez, n=2000 (variantes novas na bateria: `armtorre=`,
`mato=off`, `revelar=off`, `passo1=`):

| Variante | quem começa |
|---|---|
| build v22 completo | 52,6% (z=2,37) |
| `armtorre=0` — sem a armadura de torre | 51,8% (z=1,61) |
| `revelar=off` — atacar não revela | 51,6% (z=1,43) |
| `passo1=0` — sem o Primeiro Passo | 51,9% (z=1,70) |
| **`mato=off`** — mato volta a não bloquear | **50,4% (z=0,36)** |

A regra do mato responde pela subida. **Nada foi mexido para compensar**, por
dois motivos. Primeiro: a diferença entre as três execuções do mesmo build
(49,6 → 52,6) é maior que o efeito que se quer corrigir — uma execução isolada de
2000 não distingue 51 de 53. Segundo, e mais importante: a bateria é
**declaradamente cega para agência**, e névoa é a mecânica de agência por
excelência. O agente quase aleatório não colhe o prêmio de se esconder, só paga o
custo de não enxergar alvo — então este número tende a **superestimar** o
prejuízo. Fica registrado para o playtest humano decidir.

*Ritmo inalterado: mediana 21 rodadas, 4,5/12 torres, 0,2 Dragões e 0,7 Barões
por partida.*

### O que isso quebra

- Quem jogava contando com ver o mato da rota **não vê mais**. Ward na rota
  também não. É a mudança que mais muda o hábito.
- Atirar do mato deixou de ser grátis: o primeiro golpe entrega a casa.
- Torre viva agora vale **+1 de Armadura** para quem defende — mergulho em torre
  ficou mais caro.
- Texto do manual atualizado: a seção do Caçador ainda descrevia a **rotação da
  v18**, removida na v19, e a do Suporte falava em "sair da rotação".

**77 testes passam** (eram 67; dez novos, todos escritos antes da correção).

---

## v21 — visão por fontes, e o fim do hitkill · 2026-08-12

Nove itens do playtest. Quatro eram bug, três eram número, dois eram regra nova.

### Visão — agora vem das peças, como num MOBA

**A névoa por região saiu.** A v19 escondia só o mato, e rota/rio/base eram
sempre visíveis. Agora **você enxerga o que as suas peças enxergam**, e o resto
do tabuleiro é escuridão — inclusive pedaço de rota.

| Fonte | Raio |
|---|---|
| Herói | 2 |
| Torre viva | 2 |
| Base | 2 |
| Frente de Onda (o creep) | 2 |
| **Ward** | **3** |

*Medido no início de partida: ~67% do mapa visível, 38 hexágonos escuros.*

**A Ward virou peça no mapa**, com posição e prazo de 3 rodadas, em vez de um
sinalizador abstrato do time. É o que a faz interagir com a visão por raio:
acende um pedaço onde você não tem ninguém.

**Na vez da IA a tela é a do humano.** O tabuleiro desenhava pela perspectiva de
`J.vez`, então durante o turno dela o jogador via os heróis dela saindo do mato —
a névoa vazava exatamente para o lado errado. Agora `ladoDaTela()` é sempre o
humano em partida contra IA.

### Bugs

**Ágil dava movimento infinito.** "A 1ª casa andada é grátis" valia por
MOVIMENTO, não por turno: andando de 1 em 1 hexágono, todo passo custava zero.
Agora o desconto é uma vez por turno.

**Respingo de Ultimate tirava 1 do poço** enquanto o golpe mirado tirava 2 — o
Cerco do Torvald, que é Ultimate, valia como habilidade básica. O peso do golpe
passou a ser da habilidade, não do caminho por onde ele chega.

**Carta de item sumia sem entregar nada.** Com o inventário cheio ela ia para o
cemitério e só escrevia "sem item disponível" no log. Agora fica apagada quando
não há slot livre ou item elegível. *A escolha de 3 itens sempre funcionou — o
que falhava era esse caso.*

**Acampamento era corrida, não disputa.** Pisar coletava na hora, e quem jogava
primeiro com um Dado Mestre alto varria os três sem o adversário poder responder.
Agora **pisar ocupa; o ouro sai no fim da rodada, para quem ainda estiver lá** —
um turno inteiro de janela para matar, empurrar ou chegar antes.

### Números

**Fim do hitkill.** Medido: vida de herói 10–14 contra Ultimates de 11–13 —
**11 das 12 Ultimates matavam de um golpe**, e todos os 12 heróis morriam em duas
básicas. Três mudanças juntas:

- **vida ×1,8** (10–14 → 18–25), e com ela tudo que é medido em vida: escudo,
  cura, roubo, espinho, item de vida, Égide do Barão, Retorno, cartas defensivas,
  revide de torre (2 → 4) e revide dos épicos;
- **escala da Ultimate 1,5 → 1,25**;
- **dano fixo ×0,75** (Julgamento 11 → 8, Ato Final 10 → 8, Sentença 10 → 8).

*Resultado: **0 de 12** Ultimates matam de um golpe, e só 3 de 12 heróis morrem
em duas básicas. A duração da partida não mudou (mediana 21) — quem marca o
relógio é a torre, não o abate.*

**Alcance com teto de 4.** O Corvo tinha base 4 e somava Cetro +1 com Lente +2:
atirava a **sete** hexágonos. Corvo 4 → 3, Lente de Âmbar +2 de Alcance → +1 de
Alcance e +2 de Poder, e um teto duro de 4.

### Regra nova

**Cara ou coroa.** Quem começa deixou de ser sempre o Azul. Começar tem valor
medido — o Primeiro Passo existe por isso —, e num jogo de dois no mesmo
aparelho a ordem fixa era um presente silencioso para quem sentasse do lado azul.

### Correção no instrumento

O memo do campo de visão nasceu com invalidação manual (`sujaVisao()` em cada
ponto que move peça) e quebrou na primeira mutação direta de estado. Foi
trocado por uma **chave derivada do estado** — ~25 números somados, barata o
bastante para rodar a cada consulta e correta por construção. A vizinhança de
cada hexágono também passou a ser pré-calculada na carga: sem isso a bateria de
2000 partidas deixava de terminar.

### O que isso quebra

- **O tabuleiro fica bem mais escuro.** ~1/3 do mapa é névoa a qualquer momento.
- **Combate ficou mais longo:** de 1–2 golpes para 3. Fica a dúvida de playtest
  se as brigas agora arrastam.
- **Quem começa:** 50,5% (n=2000, z=0,49) e 51,9% (n=800). Dentro do ruído.
- Os três heróis de dano fixo perderam ~20% de dano; contra tanque continuam
  sendo o melhor golpe, porque seguem ignorando armadura.

## v20 — ordem equilibrada, Barão com escolha, e ouro com prazo · 2026-08-12

Três frentes pedidas no playtest, medidas uma de cada vez.

### 1 · Equilíbrio de ordem — de 42,0% para 48,6%

O problema era **assimetria de informação**, não falta de bônus: a onda avançava
comparando presença de rota **no fim da rodada**, ou seja, depois que o segundo
jogador já tinha se posicionado. Ele via o adversário e respondia; o primeiro
jogava às cegas.

**A presença de cada time passa a ser congelada no fim do próprio turno.** Os
dois declaram posição sem ver a resposta do outro. Sozinha, essa mudança levou
42,0% → 46,8%.

**Primeiro Passo:** quem começa a partida rola **+1 no Dado Mestre na rodada 1**,
e só nela. Fecha o resto: **48,6%** (n=6000, três execuções de 2000 — 48,9 · 48,1
· 48,8).

Testadas e descartadas, uma por vez: **+1 de movimento toda rodada** dá 59,7% —
vira vantagem, não compensação; **+2 na rodada 1** empata com +1, porque na
primeira rodada não há o que fazer com tanto movimento.

### 2 · Leva de Ferro — o gasto que encarece com o relógio

Terceiro gasto tardio, ao lado de Reforço e Requisição: **a sua onda de uma rota
avança 1 casa**. O preço começa em **4** e sobe **1 a cada três rodadas, até 12**.

Os outros dois encarecem conforme *você* compra; este encarece conforme a
*partida* anda — de propósito, porque ele compra território, que é a coisa cujo
valor mais muda com o tempo. A curva cruza a renda de um herói parado (3 por
rodada) por volta da rodada 12, que é quando o Barão desce e o mapa passa a valer
mais que o cofre.

A IA passou a distribuir o gasto em vez de despejar tudo no Reforço — comprar
sempre o mais caro fazia dela refém do único item que encarece a cada compra.

### 3 · Barão — o defeito, o preço e a dádiva

**Medição primeiro** (`sim/epicos.js`, novo). No build v19, 800 partidas:

| | aparece | atacado | morto | vitória de quem leva |
|---|---|---|---|---|
| Dragão | 100% (r5) | 90,8% | 64,6% | 53,4% |
| Barão | **55%** (r17) | 28,4% | **6,8%** | 60,0% |

O Barão tinha dois problemas, e o primeiro era um **defeito**: o poço só trocava
de morador quando estava vazio. Se ninguém matasse o Dragão, ele ficava sentado
lá a partida inteira e o Barão nunca descia — daí os 55%, quase exatamente a taxa
em que o Dragão morre. **Agora o Barão toma o poço na rodada dele**, Dragão vivo
ou não, o que de quebra dá ao Dragão um prazo.

**Timing e preço, medidos um de cada vez:** Barão na rodada 8 deixava o Dragão
com 3 rodadas de janela (caía em 1,3%); na **12** ele recupera 7. Vida do Barão
**6 → 4**.

**Dádiva de escolha.** O prêmio era sempre o mesmo (+2 de Poder e ondas
andando), e prêmio fixo produz estratégia fixa. Quem fecha agora escolhe **uma de
três**:

- **Ondas de Ferro** — as três ondas avançam sozinhas;
- **Égide do Barão** — 4 de escudo no time no início de cada turno seu;
- **Aríete** — golpes de herói em torre e Nexus causam 2 em vez de 1.

Nenhuma dá Poder bruto. O Barão deixou de ser "seu time bate mais forte" e virou
**pressão de mapa** — que é o que o torna útil para quem está atrás sem o jogo
entregar vantagem a quem perde. A virada continua tendo de ser ganha.

Resultado (1500 partidas): Barão aparece em **97,8%**, atacado em **80,8%**,
morto em **47,7%**, e a vitória de quem leva caiu de **70,3% para 51,3%** — o
objetivo parou de ganhar a partida sozinho.

### Correção no instrumento de medida

`sim/motor.js` passou a neutralizar `iaExecutaTurno`. Em `simMode` o motor
disparava a IA a cada turno; ela é `async`, o `setTimeout` do harness nunca chama
o callback, e ela travava no primeiro `await` **deixando `iaRodando` preso em
true**. Efeito: a IA comprava na primeira partida da bateria e em nenhuma das
seguintes, e o resultado do run inteiro dependia do jogo nº 1. O mesmo build deu
**47,6% e 50,4%** em execuções diferentes — 3 pontos que não eram do jogo.
Depois do conserto, três execuções seguidas variam 0,8 ponto.

*Toda medição anterior à v20 que use a bateria carrega esse viés.*

### O que isso quebra

- O **Dragão** paga o prazo: morto em 18,7% contra 64,6% antes. Boa parte é
  artefato do agente aleatório, que é lento e precisa de ~10 rodadas para fechar
  qualquer coisa — mas o número precisa de playtest humano antes de mexer de novo.
- Quem contava com o Barão como pico de Poder precisa reaprender: agora ele dá
  território, escudo ou aríete, e nada de dano.
- Sobrou **1,4 ponto** de desvantagem para quem começa. Cada execução individual
  cai dentro do ruído, mas as três somadas ainda pendem para o segundo.

## v19 — névoa no mato: o Caçador some sem sair do tabuleiro · 2026-08-12

Corrige o rumo da v18. A rotação tirava o Caçador do tabuleiro, e não era isso
que o projeto queria: a peça tem que continuar em algum lugar real — o que muda é
quem consegue vê-la.

### O que mudou

**A regra, em uma frase: rota, rio e base todo mundo vê; o mato você só enxerga
se tiver alguém dentro.** Duas regiões — mato de cima e mato de baixo — que se
enxergam separadamente. Um herói na selva desaparece do mapa do adversário que
não tem ninguém lá. Ele continua andando, farmando e empurrando rota
normalmente; o oponente é que parou de ver. Ao pisar numa rota, reaparece.

**Por que presença e não raio de visão.** O mapa é 11×11 e quase sempre há um
herói em cada rota. Névoa por raio revelaria o tabuleiro quase inteiro o tempo
todo — muita regra para nenhum efeito. Amarrada à presença, a informação passa a
custar **uma peça**, e isso é decisão: mando alguém vigiar o mato ou ele rende
mais pressionando a rota?

**Emboscada substitui o Plano de Caça.** Quem ataca vindo do mato sem ter sido
visto ganha **+2 de Força** no golpe. O bônus deixou de ser prêmio por cumprir
uma ficha declarada e virou consequência de posição.

**A IA obedece à mesma névoa.** Toda leitura de herói inimigo passa por
`iaInimigosVisiveis`, que aplica exatamente a regra do jogador. Ela às vezes anda
para dentro de uma emboscada — é o preço de jogar limpo, e é o que acontece com o
humano. *Sem isso a névoa seria uma regra que só um dos dois obedece.*

**Na tela.** O mato sem visão fica visivelmente mais escuro, e o HUD diz o estado
da informação ("mato todo sem visão", "sem visão no mato de cima", "2 no mato,
sem ser visto"). O poço épico fica fora da névoa: é objetivo compartilhado e o
relógio da partida precisa ser legível para os dois.

**Ward** acende os dois matos de uma vez, enquanto posta.

**Removido:** a rotação da v18 (sair do tabuleiro, as quatro entradas de selva, a
emergência no turno seguinte) e o que restava do Plano de Caça.

### O que isso quebra

- **Quem começa continua em desvantagem: 42,0%** (n=1500, z=−6,2). Uma medição
  intermediária de n=250 deu 50,0% e chegou a ser comemorada como efeito
  colateral da névoa; era ruído. Com amostra grande o desequilíbrio segue igual
  ao da v16, e a névoa **não** o corrige. Continua pendente — ver
  `docs/DECISOES-PENDENTES.md` item 1. *Lição registrada: 250 partidas não bastam
  para essa medição; use 1500 ou mais.*
- O mapa fica bem mais escuro no começo da partida, quando os dois times estão
  nas rotas e ninguém tem olhos no mato.
- Quem jogava contando as peças inimigas no tabuleiro precisa reaprender: agora
  a contagem pode mentir.
- Um herói escondido ainda **pressiona rota**, então a onda avançando é uma
  pista de que tem alguém ali. É informação de graça, e é de propósito.

## v18 — a IA que avalia, e o Caçador que some de verdade · 2026-08-12

### O que mudou

**IA — de gulosa para avaliadora.** Ela varria heróis e habilidades na ordem do
catálogo e executava a PRIMEIRA jogada válida, com escada fixa de prioridade. Por
isso batia num herói de passagem enquanto o Barão morria ao lado. Agora
`iaJogadas` enumera toda jogada possível (herói × habilidade × alvo) e pontua numa
escala declarada — 1000 ganhar agora, 300 matar, 100 torre, 10 dano comum — e
executa a maior. Com piso de nota 15 ela também RECUSA jogada ruim, preferindo
converter o dado em movimento.

**IA — movimento com motivo.** Andar era o que ela fazia quando não sabia o que
fazer. Agora cada herói tem destino nomeado (recua / objetivo / farma / caça /
pressiona / avança) e ela só anda se o passo APROXIMAR. Movimento inútil fica no
bolso.

**Acampamentos.** Só o Caçador buscava. Agora qualquer herói a até 3 hexágonos
vai; o Caçador mantém raio 9.

**Acampamento neutro: uma posição fixa → duas, sorteadas por partida.** Ambas a
**7** das duas bases. A justiça não é sorteada, só o lado.

**Vida do épico: Dragão 8 → 4, Barão 14 → 6.** Medido: a 1–2 de dano por ação e 3
dados por turno, o Dragão custava ~2,7 turnos do time INTEIRO e o Barão ~4,7 —
contra uma torre de 3 golpes que leva direto à vitória. Não havia dilema, e foi
por isso que a IA, depois de ganhar avaliação, parou de bater no poço: ela estava
certa, o preço é que estava errado. *Medido depois, n=300: **0,69 Dragões por
partida**, contra 0,01 antes; golpes de herói no poço de 0,1 para 2,8.*

**Ultimate de dano fixo — as três que faltavam.** Julgamento, Ato Final e
Sentença não escalavam com nada e PIORAVAM ao longo da partida. `danoFixo` passa a
**ignorar armadura**: vira dano garantido, função diferente em vez de versão pior,
e o melhor golpe contra tanque. Com a mecânica distinguindo as duas,
**Julgamento 8 → 11, Ato Final 7 → 10, Sentença 6 → 10**. Medido: em 16 heróis com
dano, **zero** têm básica alcançando a Ultimate, contra alvo de 0 e de 3 de
armadura.

**Jungle: as 5 fichas saíram, entrou a ROTAÇÃO.** Antes o Caçador escolhia uma de
cinco fichas numa tela antes do primeiro turno, e a Ward revelava qual — informação
abstrata numa interface, sobre uma peça que continuava visível o tempo todo. Agora
ele gasta **uma ação** para entrar em rotação: **sai do tabuleiro**, escolhe em
segredo uma de **quatro entradas de selva** (fixas e espelhadas entre os times), e
reaparece lá **no início do seu próximo turno**, com **+2 de Força** no primeiro
golpe ofensivo. Fora do mapa ele não pode ser atacado, mas também **não segura
rota** — a onda anda sem ele. O turno inteiro fora é o que impede de parecer
teleporte. **Ward** passou a revelar **por onde ele vai sair**.
*Removidos: a fase de comando oculto antes do primeiro turno, o bônus FARM, e a
Ward que revelava ficha.*

**Prioridade** explica e pede confirmação antes de gastar a carga.
**Pular a vez da IA** salta direto para a resolução em vez de acelerar.
**Fim sem autor** (Nexus derrubado pela onda) mostra os cinco heróis do time.

**Gasto de ouro tardio**, só na base: **Reforço** (6 de ouro, +2 a cada compra do
mesmo herói → +1 de Poder permanente; o preço subindo é o que impede virar renda)
e **Requisição** (5 de ouro → 1 carta). A IA usa os dois ao fechar o inventário.

**Favicon** consertado — o SVG usava aspas duplas, a segunda fechava o `href` e o
resto vazava como texto visível acima do HUD.

### Por quê

A queixa do playtest foi "IA muito fácil, sem noção de urgência, sem avaliação,
sem estratégia" — e a causa não eram heurísticas ruins, era a ausência de
comparação. Corrigida a avaliação, ela passou a recusar o épico, o que revelou que
o preço do objetivo é que estava errado. Um conserto expôs o outro.

### O que isso quebra

- **Ultimates ficaram mais fortes** em 3 heróis, e ignorar armadura é uma regra
  nova no jogo. Não medido em playtest humano.
- **Épico muito mais barato.** Dobra a frequência de Herança e Fúria numa partida;
  o efeito no ritmo precisa de playtest.
- **Quem começa continua em desvantagem: 43,3%** (n=300). Sem compensação
  definida — ver `docs/DECISOES-PENDENTES.md` item 1.
- Partidas do agente aleatório subiram para mediana 23 rodadas.
- Quem jogava em volta do Plano de Caça precisa reaprender o Caçador do zero.

## v16 — a revisão dos nove bugs · 2026-08-12

Primeira versão depois do playtest da v15. Nove bugs relatados, cinco causas
reais. Detalhe de cada decisão que ficou em aberto: `docs/DECISOES-PENDENTES.md`.

### O que mudou

**Estrutura do repositório (nenhuma regra afetada).**
A v15 chegou como um arquivo único de 3,3 MB em `jogo/index.html`. Isso deixou
`jogo/jogo.js`, `jogo/estilo.css` e `data/catalogo.js` órfãos e defasados em ~730
linhas, quebrou `teste/empacota.js` em silêncio (não casava mais as tags, não
substituía nada e saía com código 0) e fez `sim/motor.js` medir o motor da v0.6.2
achando que media o da v15. O monolito foi desmontado de volta nas fontes.
Verificado: regerar produz arquivo idêntico ao da v15, token a token.

**Fim de partida.** `J.fim = 1 - lado` combinado com testes escritos `if(J.fim)`.
Quando o AZUL (time 0) derrubava o Nexus, `J.fim` valia **zero** — falso em
JavaScript. A partida continuava, o CARMIM jogava o turno inteiro, e se ele
derrubasse o Nexus no contragolpe levava a partida que já tinha perdido. Agora
existe porta única, `encerraPartida()`, que congela `J.fase="fim"` na hora.

**Escudo.** `esc` não expirava em lugar nenhum — só era zerado ao morrer. Muralha
do Vharn (escudo 6 + Força) empilhava até **12 por uso**, rodada após rodada, e o
herói virava intocável de fato. Agora todo efeito temporário expira no início do
próximo turno do dono.

**Duração de efeito: "até o fim da rodada" → "até o início do seu próximo
turno".** Vale para escudo, intocável, buff de Poder, buff de Armadura, Ágil e
prisão. Com a regra antiga, o escudo de quem jogava em **segundo** nascia e morria
dentro do próprio turno, sem o adversário nunca ter tido chance de bater nele.
Agora os dois lados têm exatamente um turno adversário de exposição.

**Área e o Dragão.** Os três efeitos de área (`area`, `danoVizinhos`, `danoRaio`)
liam `em()`, que só conhece herói. O Cerco do Torvald com o Dragão no hexágono
vizinho não tirava um ponto dele. Agora existe `inimigosNosHex()`, um lugar só
para "o que dá para acertar aqui", e os três passam por ele. Respingo no morador
do poço vale **1 golpe** (mesmo valor de habilidade básica).

**Torre e Nexus: trava de um golpe por rodada REMOVIDA.** Era invisível — quem
gastava o dado doado pelo Suporte para bater de novo via a ação sumir sem
explicação. O teto agora é dado na mesa e herói que ainda não agiu; o revide de
**2** continua sendo o pedágio. *Consequência de balanceamento: derrubar torre com
o time inteiro ficou mais rápido. Não medido ainda em playtest humano.*

**Escala da Ultimate: dado × 1,0 → dado × 1,5.** Medido no catálogo: em **15 dos
16** heróis que causam dano, a básica com um dado 6 batia mais que a própria
Ultimate — Nyx e Cael por 3 pontos. A causa era a fórmula, não os números: as
duas rendiam `round(Força × dano) + Poder`, e como quase toda básica e quase toda
Ultimate têm `dano:1`, davam o mesmo resultado com o mesmo dado — só que a básica
aceita qualquer dado e a Ultimate exige 5+. Nenhum número do catálogo foi mexido.
Resolve 13 dos 16; Solenne, Corvo e Cael usam `danoFixo` e continuam pendentes.

**Turnos: A C | C A → A → C → A → C.** A iniciativa alternava a cada rodada desde
a v0.5 para diluir a vantagem de quem começa, e o efeito colateral era cada
jogador jogar **dois turnos seguidos** na virada da rodada. *Consequência medida:
quem começa passou de 50,5% para **45,6%** de vitórias (n=3000, z=−4,78) — o sinal
inverteu, e quem começa agora está em desvantagem. Ver DECISOES-PENDENTES item 1.*

**Acampamento neutro: [6,4] → [6,7].** Estava a **8** da base Azul e **5** da
Carmim — três hexágonos de vantagem geográfica num objetivo neutro. Não era
design: era um número que sobreviveu ao tabuleiro crescer de 8×8 para 11×11.
Agora a posição é derivada (equidistante das bases, a mais central fora das
rotas): **7 e 7**. Os acampamentos de time ficaram em [3,4] e [7,6] — foram
medidos e já eram espelho um do outro (6 da própria base, 8 da adversária).

**Recuo.** `ef.moverReacao` somava +1 em `J.mov`, que pertence a quem está na vez
— jogada como reação, a carta **dava movimento ao adversário** e o herói não saía
do lugar. Agora destaca as casas vizinhas e anda exatamente 1, sem custo.

**Forja de Campo.** Sorteava um item e equipava sozinha; a carta era um dado
disfarçado. Agora sorteia **3** e o jogador escolhe **1**.

**Relicário / quarto slot.** `h.slots||3` estava copiado em quatro lugares. Virou
`capacidade(h)`, uma pergunta só.

**Quarto dado.** A conversão em movimento virou função com nome (`converteDado`),
a IA sabe usá-la, e existe `dadoSemUso()` para a tela avisar quando é a única
saída restante.

**IA.** Quatro heurísticas novas: `iaCompra` (compra item), `iaJogaCartas` (gasta
a mão), `iaObjetivos` (disputa o poço antes de procurar herói de passagem) e
`iaPlanejaAlcance` (converte ação em movimento para alcançar e atacar — com duas
ações e o inimigo a três casas, ela ficava parada).

**Tela de vitória.** Mostra o rosto do herói que deu o golpe final e tem saída
para o menu.

**Ferramentas.** `sim/testes.js`: 24 testes de regressão, um por sintoma
relatado. Regra nova do projeto: **bug relatado vira teste antes de virar
correção**.

### Por quê

Sete dos nove bugs vinham de cinco causas estruturais, não de sete descuidos: um
zero tratado como falso, um efeito sem prazo de validade, uma função de consulta
que só conhecia um tipo de entidade, uma trava sem feedback e um estado copiado
em quatro lugares. Corrigir a causa era mais barato que corrigir os sintomas — e
é o que o relatório de revisão pediu explicitamente.

### O que isso quebra

- **Quem começa perde 4,4 pontos de vitória.** Efeito direto da alternância
  limpa. Precisa de decisão do grupo antes de virar número final.
- **Torre cai mais rápido** com time agrupado, agora que não há trava por rodada.
  Não medido em playtest humano.
- **Ultimate ficou mais forte** em 13 heróis. É a intenção, mas desloca a curva
  de dano da partida inteira para cima.
- Escudos e buffs duram menos em termos absolutos que antes em alguns casos —
  quem jogava em primeiro perdeu um pedaço de janela que tinha de graça.
- `docs/ESTADO.md` foi atualizado; medições antigas de `patch-notes` anteriores à
  v16 foram feitas contra o motor da v0.6.2 via `sim/`, e não contra a v15.

## v0.6.2 — selva de verdade, e o placar vira gaveta · 2026-08-10

> **Em teste. Não aprovado.** Muda tamanho do tabuleiro.

### O que mudou

**Tabuleiro 9×9 → 11×11.** Casas jogáveis **77 → 116** (5 saem da grade por não
terem par no espelho, contra 4 antes).

| | 9×9 (antes) | 11×11 |
|---|---|---|
| **Selva** | 16 casas | **30 casas** |
| Rota (corredor) | 57 | **82** |
| Espinha topo/meio/baixo | 13/9/13 | 17/12/17 |

**Nenhuma casa de rota foi perdida — as rotas cresceram junto.** A selva é o
*interior* do mapa e cresce ao quadrado; a rota é o *perímetro* e cresce linear,
então aumentar o lado engorda a selva quase o dobro sem tirar nada das rotas.

> A selva chegou a marcar 38 casas numa medição intermediária desta mesma leva.
> Não valia: naquele momento a rota do meio ainda estava fina e partida (ver
> abaixo). Consertá-la devolveu 8 casas para a rota, e é assim que fica.

**O placar de estruturas saiu do painel e virou gaveta**, no botão **⌂** do
cabeçalho. Com o tabuleiro maior quem precisa do espaço vertical é o mapa, e
vida de torre é *consulta*, não HUD — olha-se de vez em quando. Na gaveta cabe
mais do que cabia no painel: **torre por torre**, não só o total da rota, com a
que aceita golpe agora marcada **ALVO**.

O que fica sempre à vista é só o aviso no botão: **vermelho** quando é a sua
rota que abriu, **dourado** quando foi a do adversário. Ninguém perde uma rota
abrindo sem perceber.

### Por que 11 e não 10

Medido, 2500 partidas por caso:

| | 9×9 (antes) | 10×10 | **11×11** |
|---|---|---|---|
| Quem começa | 57,1% | **59,7%** | **55,0%** |
| Dragões por partida | 0,76 | **0,21** | 0,55 |
| Mediana | 15 rodadas | 16 | **18** |

**10×10 foi medido e descartado**: piora a assimetria e o poço quase nunca é
disputado — 0,21 Dragão por partida, contra 0,55 em 11×11. A casa do poço é
deduzida quando `N` muda, e em 10 a dedução cai num lugar ruim.

**11×11 derruba a vantagem de quem começa de 57,1% para 55,0%**, que era a
regressão aberta desde a v0.6.

### O número final, no n que o projeto exige

Confirmado em **n=20000**, já com a rota do meio consertada:

| Build | Quem começa | Mediana |
|---|---|---|
| v0.5.8 (base da leva) | 53,5% (z=9,8) | 15 rodadas |
| v0.6.1 (9×9) | 57,1% (z=20,1) | 15 |
| **v0.6.2 (11×11)** | **55,5% (z=15,41)** | **19** |

O tabuleiro maior **devolveu 1,6 ponto** dos 3,6 que a leva tinha custado. Ainda
sobram **+2,0 pontos** sobre a v0.5.8, e o z=15,41 diz que não é ruído — o freio
continua sendo o comeback, que não existe.

**A partida alongou 4 rodadas**, de 15 para 19 de mediana. É o preço do mapa
maior, e é mais do que as 3 estimadas em n=2500. Quatro rodadas a mais numa
partida de mesa não é detalhe: **precisa de playtest para dizer se cansa.**

### O que a rota do meio escondia

Alargar a rota destapou dois defeitos nela, os dois só visíveis em 11×11:

**1. A espinha do meio estava PARTIDA em duas.** Entre os passos 4 e 5 havia um
vão de **3 casas** — `(4,6)` e `(6,4)` não são vizinhas. Como `frentes` guarda um
índice da espinha e a onda anda de um índice para o seguinte, **a onda
atravessava o buraco como se nada fosse**.

A causa: o eixo da rotação em N=11 cai *entre* casas (não existe hexágono
central), e a metade escrita parava na linha do centro em vez de avançar uma
linha além dela. Em 9×9 o defeito não aparecia porque lá existe casa fixa, que
fechava a emenda sozinha. A metade agora desce uma linha a mais — aí a última
casa dela e o espelho dessa casa são vizinhas — e a costura de emergência
caminha até fechar o vão, em vez de tentar uma casa só.

**2. A rota do meio era mais fina que as outras duas.** Tinha **6 casas extras
para 10 de espinha**, contra 12 para 17 do topo. O estreitamento do meio da rota
era calculado sobre a *metade* da lista — o meio é escrito pela metade e
espelhado — então caía no lugar errado. O estreitamento do meio saiu; só a
**boca da base** continua com uma casa. Agora o meio tem **10 extras para 12 de
espinha** e seção mínima **2 em todo o percurso**.

`sim/simetria.js` ganhou a verificação **4b — espinha contínua**, que compara
cada passo com o seguinte. Era o teste que faltava: o de largura reportava
`min=2` e passava, porque uma casa extra pode servir a dois passos vizinhos.
Rodado em N=9, 10, 11, 12 e 13: contínua nas três rotas.

### Duas ressalvas honestas

**1. A selva cresceu, mas continua vazia.** Não existem acampamentos — os buffs
Azul e Vermelho seguem na lista de *o que NÃO existe*. As 30 casas valem por
espaço tático (flanco, gank, rota de fuga), não por conteúdo. Quem esperava
"mais o que fazer na selva" vai encontrar mais chão para andar, e só.

**2. O hexágono encolheu para ~33px** numa tela de 390px de largura, contra os
**44px** de referência de toque do projeto. A peça do mapa vale o hexágono
inteiro, então dá para jogar, mas é o menor alvo já medido. Foi por isso que o
placar saiu do painel — devolveu altura ao mapa. **Precisa de olho humano numa
tela pequena antes de aprovar.**

---

## v0.6.1 — o herói cerca sozinho, e dá para ler a vida das estruturas · 2026-08-10

> **Em teste. Não aprovado.** Muda condição de vitória.

### O que mudou

**A torre deixou de depender da onda.** Estava assim:

```js
if(J.frentes[tr.rota]!==tr.i) return false;   // só com a ONDA em cima da torre
```

O herói só podia bater na torre se o creep já tivesse chegado nela. Na prática
ninguém cercava: esperava. Agora quem decide é a **posição do herói**, e a onda
voltou a ser o que devia ser — pressão constante, não permissão.

**No lugar do portão da onda entrou a torre exposta.** Só aceita golpe a torre
**mais avançada que ainda está de pé** naquela rota. Enquanto ela vive, a de trás
está protegida — senão dava para passar por fora da linha de frente e bater direto
na porta da base. Uma torre continua aguentando **um golpe de herói por rodada**,
e o revide de 2 continua sendo o preço de encostar.

**O Nexus passou a ter caminho de dano por herói**, que não existia: até aqui só a
onda o derrubava, e a partida terminava sem ninguém dar o golpe final.

| | Regra |
|---|---|
| Quando | Só depois que uma **rota inteira** daquele lado cai — as duas torres no chão |
| Alcance | O herói precisa alcançar a base inimiga |
| Dano | **1** por golpe, **um golpe por rodada** (`J.nexusBatido`) |
| Revide | **Nenhum** — quem chegou até aqui já pagou o pedágio das duas torres |

**Placar de estruturas abaixo do mapa.** Os números já existiam desenhados dentro
da torre e do Nexus, com ~6px de altura em tela — ninguém lia. Agora há uma coluna
por lado, uma linha por rota, vida em bolinha cheia/vazia, aviso de **rota aberta**
e de **Nexus exposto**, e marca de torre **já batida** nesta rodada.

### O que isso muda no ritmo

Medido, n=3000:

| | Antes (v0.6) | Agora |
|---|---|---|
| Golpes de herói em torre, por partida | 1,4 | **4,8** |
| Golpes de herói no Nexus | — | **0,3** |
| Torres caídas | 5,5/12 | 5,8/12 |
| Duração (mediana) | 16 | **14** rodadas |
| Quem começa | 56,4% | **56,1%** (z=6,65) |

O herói virou fonte real de pressão em estrutura — era o buraco — e a partida
encurtou duas rodadas.

### O custo acumulado da leva, medido no tamanho que o projeto exige

`ESTADO.md` manda medir assimetria com **n=20000**, porque a n=3000 a banda de
ruído é ±1,8 ponto a 2σ. Rodado:

| Build | Quem começa |
|---|---|
| v0.5.8 (base desta branch) | 53,5% (z=9,8) |
| v0.5.9 + v0.6 + v0.6.1 | **57,1%** (z=20,1) |

**+3,6 pontos**, e o z não deixa dúvida. Não é ruído: as três mudanças juntas
pioraram a vantagem de quem abre. O mapa simétrico responde por boa parte —
ele tirou do caminho a assimetria que empurrava para o outro lado e mascarava
o problema. Mediana da partida: 15 rodadas, igual à de antes.

**Isto é assunto de aprovação, não de conserto silencioso.** O freio continua
sendo o comeback, que segue sem existir. Enquanto ele não entra, quem abre leva
57 partidas em 100 contra um adversário que joga igual.

### Duas coisas que este trabalho encontrou

**1. O agente da bateria não sabia atacar o Nexus.** `sim/agente.js` só olhava
épico, torre e herói. Sem o ramo novo, a bateria mediria um jogo que não é o que
está no arquivo — regra nova com zero cobertura. Ele agora ataca o Nexus com
prioridade máxima (é condição de vitória) e `sim/motor.js` expõe `alvoNexus` na
ponte, que é `let` e não vira propriedade do global sozinha.

**2. `--pos` nunca foi declarada na paleta do CSS.** É usada em quatro lugares;
três são anteriores a este trabalho (`.fic`, `.fic .ps`, e a borda da linha 436).
Variável indefinida invalida a declaração inteira, então a cor simplesmente não
pinta. O placar novo usa `--vivo`, que existe. **As outras três continuam lá** —
conserto separado, para não misturar aparência com regra nesta leva.

---

## v0.6 — o tabuleiro vira 9×9, simétrico, e a rota cabe em dois · 2026-08-10

> **Em teste. Não aprovado.** Muda geometria e posição de torre.

### O que mudou

**Tabuleiro 8×8 → 9×9.** Casas jogáveis: 64 → **77**. Quatro casas da última coluna
(linhas ímpares) **saíram do tabuleiro** por não terem contraparte no espelho — eram
casas que só existiam para um dos lados.

**A rota passou a ter 2 hexágonos de largura.** Separou-se o que estava junto:

| | O que é | Largura |
|---|---|---|
| **Espinha** (`ROTAS`) | indexa torre e onda — `frentes` guarda índice dela | 1 casa |
| **Corredor** (`LANE`) | por onde os heróis andam | **2 casas** |

Corredor por rota: topo **13 → 22** casas, baixo **13 → 22**, meio **9 → 13**.
Seção mínima de topo e baixo = **2** em todo o percurso. O meio mantém **2
estreitamentos de propósito**, nas bocas de base, para que ainda exista onde
segurar avanço. Era a queixa registrada em `ESTADO.md`: suporte e atirador não
cabiam na mesma rota.

**Comprimento da espinha:** topo 12 → **13**, baixo 11 → **13**, meio 8 → **9**.
Topo e baixo agora têm o mesmo comprimento — antes diferiam em uma casa.

**Torres.** As duas fórmulas diferentes por lado viraram uma só, medida a partir da
própria base: distâncias **1** e **round(n×0,28)**, espelhadas por construção.

### Por quê

O espelho era `(COLS-1-c, LINS-1-r)`, que **parece** rotação e não é numa grade
offset odd-r: as linhas ímpares andam meio hexágono, então a fórmula quebra a
vizinhança justamente nelas. O estrago era medível — rotas de comprimentos
diferentes, bases fora do espelho e torres a distâncias diferentes da própria base.

Agora a rotação passa por **coordenada cúbica** e o mapa é **gerado por metade**:
escreve-se topo e meia rota do meio, o resto é o espelho. Assimetria deixa de ser
coisa para consertar e passa a ser impossível de escrever.

O eixo da rotação fica nos **cantos opostos**, não no "hexágono central": em lado
par o centro cai entre casas e o cubo sairia fracionário. Por isso `N` continua
valendo par e ímpar — `mapa=8` e `mapa=10` seguem rodando na bateria.

### O aviso que este trabalho encostou

O código trazia um aviso para **não** "consertar" o desencontro das torres: fazê-lo
sozinho jogava a vitória de quem começa de 51,1% para 40,8%, porque o desencontro
compensava a assimetria do mapa. O aviso pedia medir os dois lados juntos, e foi o
que se fez. Medido, 1500 partidas por caso:

| Variante | Quem começa |
|---|---|
| 9×9 simétrico + **torre simétrica** | **58,7%** (z=6,7) |
| 9×9 simétrico + torre antiga (assimétrica) | 73,5% (z=18,2) |

No mapa simétrico a compensação virou o problema. Ela sai, e o aviso sai com ela.

### O que isso custa

**Vantagem de quem começa: 55,0% → 56,4%** (z=6,97, n=3000). **Duração: mediana
15 → 16 rodadas.** O mapa simétrico não conserta a bola de neve — nunca prometeu.
Ele tira do caminho a assimetria que mascarava parte dela; o freio continua sendo
o comeback, que segue sendo a próxima coisa.

### Ferramenta nova

`node sim/simetria.js` (aceita `mapa=N`) percorre o tabuleiro e compara cada casa
com o espelho: casas sem par, comprimento e espelhamento das rotas, bases, distância
das torres e largura da rota. Sai com código 1 se algo falhar — serve de teste.

### Três bugs que a mudança revelou

Casa fora do tabuleiro precisava sumir de todo lugar que varre a grade. Estavam
faltando: o **destino de movimento** (dava para andar até uma casa inexistente), o
**alvo do toque** (`hexSob` mirava casa removida) e a **escolha do poço**. O
`viewBox` do SVG, que estava fixo no HTML para 8×8, passou a ser derivado da
geometria — trocar `N` redesenha sem ninguém lembrar de ajustar à mão.

---

## v0.5.9 — dois acertos para matar · 2026-08-10

> **Em teste. Não aprovado.** Muda regra de combate e precisa de partida de teste
> antes de virar oficial.

### O que mudou

**Piso de vida em 10.** Nenhum herói entra em partida com menos:

| Herói | Vida |
|---|---|
| Nyx | 9 → **10** |
| Solenne | 9 → **10** |
| Zhet | 9 → **10** |
| Cael | 9 → **10** |
| Corvo | 9 → **10** |
| Nessa | 8 → **10** |
| Vesper | 9 → **11** |

**Poder.** Os assassinos de alcance longo desceram, os tanques subiram:

| Herói | Poder |
|---|---|
| Nyx | 4 → **3** |
| Kurr | 4 → **3** |
| Corvo | 4 → **3** |
| Vharn | 2 → **3** |
| Grumo | 2 → **3** |
| Gorm | 2 → **3** |
| Torvald | 2 → **3** |

**Ultimates de dano fixo, todas cortadas:**

| Habilidade | Dano fixo | Alcance |
|---|---|---|
| Solenne · Julgamento | 11 → **8** | inalterado |
| Corvo · Ato Final | 10 → **7** | ilimitado → **alcance normal (4)** |
| Cael · Sentença | 9 → **6** | ilimitado → **alcance normal (3)** |

**Nyx · Caçada** deixa de aplicar o dano duas vezes (`dano:2` → **`dano:1`**).
**Kurr · Salto Mortal**: bônus de dano 4 → **2**.

**Mirrha vira a única curandeira do jogo.** Poder 1 → **2**, alcance 2 → **3**.
Sopro passa a curar **3** além do escudo de 2. Eco devolve o aliado com **4 de vida
e 3 de escudo**, em vez de só levantar.
Em troca, **Vidra · Vento Contrário perde o revive** — mantém o escudo de 5.

### Por quê

O dano ia de 4 a 12 contra vidas de 8 a 9: um golpe matava, e a partida virava quem
age primeiro. Com o teto de dano em 9 e o piso de vida em 10, **abate exige dois
acertos** e existe janela para reagir, curar ou recuar.

O Corvo era o único herói com alcance 4 e a ultimate ignorava alcance — ou seja,
matava de qualquer casa do mapa, sem exposição. Perdeu o alcance ilimitado e um de Poder.

A Mirrha era dominada pela Vidra em todos os eixos: menos alcance, menos poder, e a
Vidra ainda revivia com escudo maior. Em vez de inflar a Mirrha, o revive saiu da
Vidra — cura vira identidade de uma heroína só.

Tanques ganharam +1 de Poder porque eram ignoráveis: sem ameaça de dano, ninguém
precisava respeitar o corpo deles.

### O que isso quebra

Nada no motor — só `data/catalogo.js`. Guia e visualizador de cartas leem daqui e
acompanham sozinhos.

**Três habilidades ainda matam um alvo de vida cheia** (verificado por script, com
Força 6 contra armadura 1): Nyx · Bote, Cael · Armadilha e Kurr · Salto Mortal
chegam a **10** por causa do bônus fixo de +2, contra o piso de vida de 10.
Baixar esse bônus de 2 para 1 nas três levaria o golpe a 9 e fecharia a meta.
**Não aplicado** — decisão pendente.

---

## v0.5.8 — arrastar para andar · 2026-08-10

### O que mudou

**Arrastar o herói move.** Encosta, puxa, solta. As casas ao alcance acendem durante o gesto e a
casa sob o dedo fica marcada. O caminho antigo continua inteiro — tocar, abrir o comando, tocar
MOVER, tocar a casa: o arrasto só nasce depois que o dedo anda **7px**, e abaixo disso tudo é
toque normal. Ao soltar, o herói fica selecionado, para você já agir com ele.

**Segurar uma habilidade por meio segundo abre a ficha dela:** Força mínima, alvo, alcance, a
regra por extenso e **o resultado de cada um dos dados que estão na mesa naquela rodada** — que é
a pergunta real do jogador ("com o 4 que eu tenho, isso mata?"). Vale nas habilidades apagadas
também, que é justamente quando mais se quer saber. Para isso as habilidades deixaram de usar
`disabled` (que engole evento de ponteiro) e passaram a usar a classe `.naoPode`; tocar numa
apagada continua explicando por que ela não serve, como já explicava.

**A tela de campeão virou placar.** Antes só dizia quem venceu. Agora mostra Nexus, torres
derrubadas e ouro acumulado dos dois lados, e o motivo da vitória. `J.motivoFim` já está plumbado
para o dia em que o limite de rodadas entrar.

### Duas armadilhas que este trabalho encontrou

**1. Arrasto não pode repintar a tela.** A primeira versão chamava `pinta()` ao começar o gesto,
para acender as casas. Só que selecionar o herói faz o painel de comando crescer, o palco encolher
e **o mapa inteiro se redimensionar — com o dedo encostado nele**. Medido: a casa sob o dedo
pulava de `[0,5]` para `[0,7]` só por causa disso, e o herói ia parar no lugar errado.
Agora o alcance é calculado sem tocar na tela e as casas são realçadas direto nos polígonos que já
estão no DOM. O `pinta()` só acontece depois de soltar.

**2. Os eventos moram no `<svg>`, nunca na peça.** `pinta()` reconstrói o mapa a todo momento, e
um handler preso à peça morreria junto com ela no meio do arrasto — inclusive o
`setPointerCapture`, que é o que garante receber o `pointerup` se o dedo sair de cima do elemento.

Também precisou de `touch-action:none` na peça: sem isso o navegador entende o arrasto como
rolagem e engole os `pointermove`. E de uma trava de clique de 350ms depois de soltar — o
navegador ainda dispara um `click` no fim do gesto, que sem a trava movia o herói duas vezes.

### O que não mudou

Nenhuma regra. A bateria dá os mesmos números, e a auditoria de toque continua sem estouro
horizontal e sem corte vertical nos quatro tamanhos.

---

## v0.5.7 — a loja abre · 2026-08-10

### O que mudou

Vieram de fora, na revisão do Vinicius e do Matheus (documento escrito contra a v0.4.1).
São as três correções da seção 1 que ainda valiam contra o código de hoje. **Nenhuma muda regra.**

**`ARTE_ITEM` nunca existiu.** `jogo/jogo.js` pedia esse índice em três lugares e
`arte/imagens.js` só definia `ARTE`, `ARTE_CARTA`, `ARTE_MAPA` e `ARTE_MONSTRO`. No instante em
que a loja montava os cards, o JavaScript parava com `ARTE_ITEM is not defined` e a gaveta abria
vazia. As imagens estavam lá o tempo todo, em `arte/itens/web/` — faltava o índice.
Só **12 dos 22** itens têm arte, então os 10 de `ITENS_NOVOS` caem num selo de latão com a
inicial, desenhado por `itemProv()`. Quem lê usa `RETRATO_ITEM(id)`, nunca o índice direto.

**Ninguém era reconhecido na base.** `naBase` comparava o hexágono exato, e a base tem dois
hexágonos para cinco heróis: `desempilha()` empurra três deles para as casas vizinhas já na
largada. Medido — na rodada 1 de toda partida, **zero dos cinco** contavam como estando na base,
e a loja abria dizendo "Loja fechada". Agora vale a base e o entorno imediato (`dist<=1`), o que
dá **3 dos 5** na largada.

**A barra de ações ficava morta com qualquer gaveta aberta.** O véu (z-index 19) e a gaveta (20)
cobriam a barra, que não tinha camada. `elementFromPoint` no botão TIME devolvia a gaveta. O
código sempre foi escrito para alternar de gaveta com um toque — `sheetAberto==="Time" ?
fechaSheet() : abreTime()` — e essa intenção estava anulada. A barra foi para z-index 21, com
fundo próprio (invisível quando não há gaveta) e o corpo da gaveta reservando a altura dela.

### O que veio no documento e NÃO entrou

Duas correções da mesma seção **já estavam feitas** e o documento não sabia:

- **Herói morto não comprava** — corrigido na v0.5.1. O filtro é `h.morto||naBase(h)` desde então.
- **Botões saindo da tela** — corrigido na v0.5.6, com o teto e a rolagem da lista de comando.

E uma da seção 5: **Doar Dado deixando agir duas vezes** — o filtro `hb.ef.doar&&o.agiu` já
existe. Doar hoje é a suporte gastando a ação dela para dar ação a um aliado que ainda não agiu.

As seções 2, 3 e 4 do documento (tabuleiro 9×9, rotas largas, santuário, cerco por herói, limite
de rodadas, painel de cerco, ficha por toque longo) **não entraram nesta versão** — mudam regra
ou conflitam com medição registrada. A análise item a item está em `docs/REVISAO-EXTERNA.md`.

### O que isso quebra

O equilíbrio da loja mudou de fato, e para mais fácil: voltar para comprar custa menos movimento
do que custava, porque não é mais preciso pisar na casa exata. Somado à compra durante o respawn
(que já valia desde a v0.5.1), a loja pesa menos na decisão. **A bateria não mede isso** — o
agente não faz compras — então é item de playtest.

---

## v0.5.6 — o dedo não mira no desenho · 2026-08-10

### O que mudou

Auditoria de toque em quatro tamanhos de celular, com o navegador de verdade medindo cada
alvo. A referência é **44px** (Apple HIG; Material pede 48dp). **Antes, os 27 alvos da tela
estavam todos abaixo disso** — o menor tinha 22,5px, e a peça do herói, que é o gesto mais
repetido do jogo, tinha 25px no iPhone 12 e **12,4px** num aparelho de 568 de altura.

**O alvo da peça passou a valer o hexágono inteiro.** Um círculo invisível de raio 15,5 leva
o toque até a borda do hexágono sem mudar uma linha do desenho. 15,5 é o teto: os centros
vizinhos ficam a `sqrt(3)·R ≈ 32,9`, então raio 16,45 já roubaria o toque do vizinho.
Vale para herói, para torre sob mira e para o poço.

| Alvo | 390×844 | 360×800 | 375×667 | 320×568 |
|---|---|---|---|---|
| peça do herói | 25,1 → **40,4** | 21,9 → **35,3** | 14,6 → **32,7** | 12,4 → **27,9** |
| poço / torre sob mira | 22,1 → **40,2** | 19,3 → 36 | 12,9 → 33 | 10,9 → 28 |

**Os botões subiram para 44px** (40 em tela de até 760 de altura, senão o painel não cabe):
ícones do HUD e o ✕ do comando de 32, o ✕ do bottom sheet de 30, a barra de ações de 39,
as linhas de comando de 42, o dado de 42.

**Os três mini-botões do dado eram o pior alvo da tela**, 65×22,5, empilhados. Viraram uma
linha de três com altura de alvo de verdade — e **somem quando nenhum dos três serve**, o que
devolve ~45px ao mapa e tira três botões apagados da frente do jogador.

**Dois estouros reais, corrigidos.** O painel empurrava a tela para fora nos quatro tamanhos
(no iPhone SE sobravam 14px). Agora a lista de comando é a única coisa que rola por dentro, e
é ela que cede altura ao mapa — dados e ações ficam sempre à vista. E com Prioridade e
Retomada juntas dá para ter **seis dados** na linha, que estourava a largura em todos os
aparelhos: em vez de encolher o dado, a linha rola de lado nesse caso raro.

### O que era falso positivo

O medidor acusava corte vertical nos quatro tamanhos mesmo quando a soma batia exata. Era o
**bottom sheet estacionado fora da tela** com `translateY(101%)`: ele conta no `scrollHeight`
e não é corte, porque `body` é `overflow:hidden`. As pílulas do HUD e as torres fora de mira
também apareciam como "alvo pequeno" — não são tocáveis, são leitura. O medidor foi corrigido
para olhar a soma hud + palco + painel contra a janela, e só o que tem `onclick`.

### O limite que não dá para consertar com CSS

Num aparelho de 568 de altura, um tabuleiro 8×8 em 266px de palco dá hexágono de ~28px.
Chegar a 44 exigiria menos hexágonos ou mapa com deslocar-e-ampliar. **27,9px já é 2,2× o que
era**, e nesse tamanho a lista de comando mostra uma linha por vez e rola — a última desbota
para indicar que há mais. É o preço, e está escolhido de propósito: o mapa é o gesto principal.

### O que isso quebra

`jogo/index.html` mudou de estrutura em dois pontos: `#extraBts` saiu de dentro de `#dados` e
virou linha própria, e `#dadosAcao` perdeu o `style` inline para a regra ir ao CSS.
Nenhuma regra de jogo foi tocada — `sim/bateria.js` dá os mesmos números.

---

## v0.5.5 — o poço, a Retomada, e a descoberta de que a bateria é cega · 2026-08-10

### O que mudou

**Existe um poço no meio do mapa, e ele muda de morador.** Casa `[4,4]`, terreno de ninguém.
Até a rodada 8 quem desce é o **Dragão** (3 de vida, revida 1, volta 3 rodadas depois de cair);
da rodada 8 em diante é o **Barão** (5 de vida, revida 2, volta em 4). Poço vazio mostra na tela
a rodada em que o próximo desce — o relógio da partida ficou visível.

Bater no poço usa a mesma porta da torre: mira vermelha, um toque, 1 de dano. Duas diferenças,
as duas de propósito: **não tem limite por rodada** e **não tem dono**. Quem dá o último golpe leva
o prêmio inteiro, e é essa janela que faz do objetivo uma briga em vez de uma fila.

| Prêmio | O quê | Dura |
|---|---|---|
| **Herança do Dragão** | +1 de Poder em todo o time, **acumula** a cada Dragão | para sempre |
| **Fúria do Barão** | +2 de Poder no time e as **três ondas avançam sozinhas**, com herói na rota ou sem | 2 rodadas |

**A Retomada entrou como freio de bola de neve.** O jogo conta o perigo de cada lado: cada torre
sua caída vale 2, cada hexágono de onda inimiga do seu lado do vão vale 1. Passou a conta do
adversário em **2**, você rola **+1 dado de ação**; em **4**, também ganha **+1 no Dado Mestre**.
Automático, aparece no HUD, e some sozinho quando a diferença fecha.

### O achado que vale mais que os dois recursos: a bateria é cega a agência

Dando à Retomada 1, 2 e 3 dados extras **por grau de atraso** — até 6 dados a mais num turno —
a vitória de quem começa ficou em 52,2%, 53,0% e 52,9%, contra 52,9% sem Retomada nenhuma.
**Resposta-dose completamente plana.** 10 000 partidas por dose.

O motivo é o agente: ele escolhe herói e habilidade quase ao acaso. Dado a mais só vira vitória
na mão de quem escolhe bem. Então `sim/bateria.js` mede muito bem **estrutura** — geometria,
regra de onda, posição de torre, ritmo — e **não enxerga nada** que dependa de escolha:
Retomada, Prioridade, Placas, itens, cartas e o prêmio do épico.

O sintoma aparece cru na medição do poço: **o time que levava 62% dos épicos perdia a partida.**
A bateria via o custo (dado gasto, revide levado) e não via o prêmio (Poder). Quem confiar no
número de `quem começa` para julgar essas mecânicas vai otimizar na direção errada — o ótimo,
por esse número, é tornar o objetivo irrelevante. O aviso está agora no cabeçalho de
`sim/bateria.js`. **Épico e Retomada se validam em playtest humano, não aqui.**

### Correção de um número que estava no ESTADO

A vantagem de quem começa na v0.5.4 estava registrada como **52,4% (z=3,4)**, medida com 5 000
partidas. Com 20 000, a mesma build dá **50,5% a 51,0%**. A n=5 000 a banda de ruído é ±1,4 ponto
a 2σ, e boa parte daqueles 2,4 pontos era ruído. Medições de assimetria deste projeto passam a
querer 20 000.

| | v0.5.4 | v0.5.5 |
|---|---|---|
| quem começa, sem épico e sem Retomada | 50,5% (z=1,4) | 50,5% (z=1,4) |
| quem começa, build completa | — | **53,5% (z=9,8)** |
| mediana da partida | 15 | 15 |
| média da partida | 16,5 | 17,0 |

20 000 partidas por medição. Os 3 pontos que o poço acrescenta são, em boa parte, o custo que a
bateria enxerga sem o prêmio que ela não enxerga — mas **não** são zero: sobra um resto real de
acesso desigual, medido em 48,0% contra 52,0% de encontros.

### Três desenhos que a medição matou antes de virarem regra

**1. Dois poços, um por metade do mapa.** Colocados "à mesma distância das duas bases", que parecia
o critério justo. Não é: herói não mora na base, mora na rota. O time 1 ficava ao alcance do poço
**43% mais vezes** que o time 0. Um poço central resolveu.

**2. A casa do poço por fórmula.** Distância no papel não prevê encontro no tabuleiro. `[3,3]` e
`[4,4]` têm acesso teórico praticamente igual (19-19 contra 17-19) e dão 45,4% e 48,0% de encontros;
`[4,4]` e `[5,5]` têm acesso teórico idêntico e dão 48,0% contra 35,6%. Nenhuma fórmula estática
separa esses casos. `[4,4]` foi escolhida **medindo**: a mais parelha das seis testadas, e a que
mais gera disputa — 43% mais encontros que `[3,3]`.

**3. Espelhar as torres.** As duas fórmulas de `TORRES_DEF` não batem por índice: no topo o time 0
fica em `[1,3]` e o time 1 em `[9,10]`, quando o espelho de `[1,3]` seria `[8,10]`. Trocar a segunda
por `n-1-i` parece o conserto óbvio e **joga a vitória de quem começa de 51,1% para 40,8%**. O
desencontro compensa outra assimetria do sistema. Está revertido, com o experimento anotado no
código para ninguém "consertar" de novo.

E uma quarta, que era só o medidor errado: a Retomada media atraso **só em torre caída** e
disparava na **rodada 12,9** de uma partida que acaba na 15 — chegava depois de a partida estar
decidida. Somar hexágono de onda invadida trouxe para a 12,1, e o divisor teve que ser o meio do
vão **sem arredondar**: com `centroRota` o freio socorria o líder (37,4% dos turnos do time 0
contra 28,8% do time 1), e com o meio da rota o time 1 nascia com Retomada de graça (25,1% × 53,3%).
Com o divisor certo, 30,6% × 37,1% — dispara para quem está atrás, e não para quem está na frente.

### O que isso quebra

`sim/agente.js` mudou: ele agora bate no poço, mas **só quando consegue terminar o serviço na
rodada**. A versão que batia sempre gastava ~11 golpes por partida para levar 0,4 Dragão e inflava
a vantagem de quem começa de 52% para 55,6% — ralo de dado, não disputa.

Quem tiver medição antiga anotada: números de antes da v0.5.5 medidos com n=5 000 têm ±1,4 ponto
de ruído e não dá para comparar de perto com os novos.

---

## v0.5.4 — mapa 8x8 · 2026-08-09

### O que mudou

**O tabuleiro foi de 7x7 para 8x8.** Rota de **10 para 12 hexágonos**. Como a geometria virou regra
na v0.5.3, foi trocar `const N=7` por `const N=8` — rotas, bases, rio e posição das torres se
recalculam sozinhos.

| | 7x7 | 8x8 |
|---|---|---|
| rota | 10 hex | **12 hex** |
| mediana da partida | 13 rodadas | **15 rodadas** |
| vantagem de quem começa | 55,9% (z=8,3) | **52,4% (z=3,4)** |

5000 partidas por medição.

### Correção de uma coisa que eu disse na v0.5.3

Eu tinha escrito que aumentar o mapa **não** mexia na vantagem de quem começa. Estava medindo mapa
maior **sem** a iniciativa alternada. Os dois se somam: com a alternância, o 8x8 leva de 55,9% para
52,4%. Sozinho, nenhum dos dois resolvia.

Ainda sobra 2,4 pontos acima do justo — é o que o comeback tem que fechar.

---

## v0.5.3 — a iniciativa alterna, e o mapa virou parâmetro · 2026-08-09

### O que mudou

**A iniciativa alterna a cada rodada.** `J.primeiro` era 0 e **nunca mudava**: o mesmo time jogava
primeiro nas ~12 rodadas de uma partida inteira. Agora troca no fim de cada rodada, e o log diz
quem começa. **De 60,3% para 56,8% de vitórias de quem abre a partida** (3000 partidas por medição).

**O tabuleiro virou parâmetro.** `L_TOPO`, `L_BOT`, `BASE` e `RIO` eram listas de coordenadas
escritas à mão para um 7×7. Agora saem de regra a partir de `const N=7`, e em N=7 a regra reproduz
as listas antigas **hexágono por hexágono** — verificado antes de trocar. Mudar N muda mapa, rotas,
bases e posição das torres de uma vez. Nenhuma mudança de comportamento nesta versão: continua 7.

**`sim/` ganhou variantes e um experimento.** `node sim/bateria.js 3000 mapa=9 mov=2d10` roda a
variante sem sujar `jogo/jogo.js`. `node sim/ordem-vs-time.js` separa vantagem de ordem de vantagem
de elenco.

### Três hipóteses minhas que a medição derrubou

Registro porque duas quase viraram decisão de design.

**1. "O mapa pequeno causa a vantagem de quem começa."** Eu tinha escrito na v0.5.2 que a raiz era
`6+4=10` — Dado Mestre até 6 mais alcance 4 cobrindo a rota inteira de 10 hexágonos. **Falso.**
Mapa 9 (rota de 14) dá **60,6%**, o mesmo do mapa 7. Mapa 11 dá **65,1%**, pior. Aumentar o mapa é
defensável pelo motivo que o Matheus deu — espaço para o suporte e o atirador dividirem rota — mas
não conserta a assimetria, e cobra caro: a mediana vai de **12 para 18 rodadas** em N=9 e **22** em
N=11.

**2. "Compensar o segundo jogador com ouro resolve."** Testei +3, +6 e +10 de ouro por herói.
Deu 60,7%, 59,7% e 60,3%. **Não move nada** — e +10 por herói é mais que um item inteiro.

**3. "Pode ser o elenco, não a ordem."** Em partida sem draft os times são fixos, então ordem e
composição estavam grudados na mesma medição. Rodei metade das partidas com os elencos trocados:
**ordem 60,6% (z=13,3), elenco 50,1% (z=0,1).** A ordem é real e os dois times padrão estão
notavelmente equilibrados. O confundimento existia, mas não era a explicação.

O que sobra dos 56,5% é o tempo de abertura, e isso é trabalho de **comeback** — que já está na
lista de buracos conhecidos desde a v0.4.

### E o pacote de dados fica esperando

O Matheus e o Vinicius pediram d20/2d10 no movimento e d8 na ação com ultimate em 7–8. Medido, cada
dado maior **piora** a assimetria: d8 leva a 62,6%, 2d10 a 66,1%, os dois juntos a 68,1%, e mapa 11
com 2d10 chega a **74,6%**. Dado maior no mesmo tabuleiro é mais alcance, e mais alcance é mais
primeiro golpe. O pacote continua de pé, mas depois do comeback — não antes.

---

## v0.5.2 — um dado de ação por herói · 2026-08-09

### O que mudou

**Um herói recebe no máximo um dado de ação por rodada.** Dava para empilhar os três dados no mesmo
herói e atacar três vezes seguidas — o Matheus e o Vinicius acharam roubado em playtest, e estavam
certos: **o manual do próprio jogo já prometia isso** desde a v0.2. "Você tem 3 dados de ação e 5
heróis. Nunca dá para todos... quem não recebe dado farma 3." A economia inteira depende de dois
heróis ficarem de fora todo turno. O motor marcava `h.agiu=1` e nunca usava para bloquear.

Consequências que já estavam escritas nas cartas e agora valem:

- A carta **Segunda Chance** (`reativar`, limpa o `agiu`) não fazia nada, porque não havia limite
  para contornar. Agora é a única forma de um herói agir duas vezes na mesma rodada.
- **Doar Dado** parou de aceitar aliado que já agiu — antes era jogar o dado no lixo.
- Movimento continua livre: sai do Dado Mestre, que é do time. Só a ação é limitada.

**Ritmo:** 140 partidas simuladas, 69 concluídas, **mediana de 16 rodadas** (era ~15 documentado).
Dentro da faixa.

### Sobre a vantagem de quem começa

O Matheus levantou que quem joga primeiro leva vantagem. **Ele está certo, e é grande:
58,3% de vitórias para quem começa — 1748 contra 1252 em 3000 partidas, z = 9,06.**

Registro o erro porque ele quase virou decisão: minha primeira medição deu 52,2% em 69 partidas
(z = 0,36) e eu escrevi aqui que não havia vantagem estrutural. Amostra pequena demais para enxergar
um efeito desse tamanho. Foi a chegada do simulador headless — 3000 partidas em 5 segundos, contra
69 em 20 no navegador — que mostrou o número real.

O mecanismo é aritmético: `L_TOPO` tem **10 hexágonos**, o Dado Mestre chega a **6** e o Corvo tem
alcance **4**. **6 + 4 = 10 = a rota inteira.** Dá para sair da base e acertar alguém do outro lado
antes de o adversário jogar. Quem começa usa isso primeiro.

Fica para a v0.5.3, junto com o tamanho do mapa — e **antes** de qualquer mudança de dado.

---

## v0.5.1 — a torre virou alvo, e sete habilidades voltaram a funcionar · 2026-08-09

### O que mudou

**Herói agora derruba torre.** Era o gesto central de MOBA que não existia: as torres estavam no
motor desde a v0.1, mas a lista de alvos só era preenchida com heróis, então o jogador empurrava
onda e esperava. Agora:

- Torre vira alvo de qualquer habilidade de dano contra inimigo — mira vermelha, um toque.
- **Só se a sua Frente de Onda já estiver encostada nela.** Sem isso um assassino sozinho derrubaria
  a base pelas costas. Quem derruba torre é a onda; o herói acelera.
- Golpe de herói tira **1 fixo** — a Força não entra. Torre não tem armadura, escudo nem status.
- **Uma torre aceita um golpe de herói por rodada.** Zera no fim da rodada.
- A torre **revida 2** em quem encostou. O revide **nunca mata**: para no último ponto de vida.
  É pedágio, não morte sem autor — `mata()` precisa de alguém para creditar o ouro.
- O golpe que derruba a torre não leva revide.

**Vida da torre: de 2 para 3.** Com o herói somando dano, 2 fazia a torre evaporar. Simulei partidas
por configuração com jogador aleatório: com **2** a mediana era **10 rodadas**, com **4** passava de
**18**, com **3** deu **13** — perto do alvo de ~15, e ainda sobra espaço para o herói cortar o
cerco pela metade.

### Bugs corrigidos

**`desloca()` estava com a direção invertida e ignorava a distância.** Puxar afastava e empurrar
aproximava, e todo deslocamento era de 1 casa independente do valor da habilidade — o Gancho do
Torvald (`puxar:3`) arrastava 1 casa, para o lado errado. Sete habilidades voltaram a funcionar:
Provocar, Puxada, Investida, Gancho, Investir, Puxada Funda e Empurrão.

**Item de alcance não valia para habilidade.** A mira usava `h.alc` cru em vez de `alcTotal(h)`.
O Cetro Cinéreo diz "+1 de Alcance", a carta do herói mostrava 4, e o motor mirava com 3.

**Gank ignorava os itens do Caçador.** O dano usava `cac.poder` em vez de `poderTotal(cac)` — os
itens e a aura ficavam de fora justo na jogada principal da selva.

**"Nova partida" não reiniciava o baralho.** A tela de fim chamava `novo()`, que reseta o tabuleiro
mas não o Deck de Comando: a partida seguinte começava com as mãos e o cemitério da anterior.
Agora chama `partida()`.

**Carta "avance a Frente de Onda" empurrava sem limite.** Não passava por trava nenhuma, e a frente
podia sair da rota. Agora usa a mesma regra do fim de rodada — torre viva trava o avanço.

**A loja estava fechada a partida inteira.** O filtro era `!h.morto && naBase(h)`, mas a regra
escrita na própria tela sempre disse "na própria base **ou morto**" — o herói morto, que é justamente
quem deveria comprar enquanto espera o respawn, estava **excluído**. E como desde a v0.1 todo mundo
começa na entrada da rota e não na base, ninguém nunca cumpria a condição. Agora é
`h.morto || naBase(h)`. Reportado pelo Matheus em playtest.

### Faxina

Quatro funções tinham duas definições no mesmo arquivo, com a segunda sobrescrevendo a primeira em
silêncio: `calcula`, `perguntaCaca`, `abreLoja` e a órfã `alocaDado`. Quem editasse a cópia de cima
não veria efeito nenhum — o mesmo tipo de armadilha que os três catálogos de herói já criaram uma
vez. **78 linhas mortas a menos.**

### O que isso quebra

Quem tinha decorado que Provocar afastava vai levar um susto: agora puxa, que é o que a carta sempre
disse. Nenhum número de herói ou item mudou.

### Ressalva honesta

A calibragem da torre veio de jogador **aleatório**, que quase nunca usa o golpe em torre — mede o
ritmo só-onda. Amostra pequena e muitas partidas nem fecharam dentro do orçamento de tempo. Serve
para escolher entre 2, 3 e 4; **não** substitui playtest humano.

---

## v0.4 — corte de pool, arte completa e fonte única · 2026-08-08

### O que mudou

**Pool de heróis: 45 → 20.** Quatro por rota, um arquétipo distinto cada.

| Rota | Heróis |
|---|---|
| Topo | Vharn (tanque de controle) · Kaross (executor) · Ilva (mago de rota) · Xhera (bruiser com dreno) |
| Selva | Nyx (assassino) · Grumo (tanque que farma) · Kurr (rastreador à distância) · Pyk (gancho e execução) |
| Meio | Solenne (artilharia) · Zhet (assassino) · Nira (controlador) · Arden (dreno em área) |
| Atirador | Vesper (sustentado) · Cael (armadilheiro) · Nessa (móvel, executa) · Corvo (sniper alcance 4) |
| Suporte | Mirrha (curandeira) · Torvald (gancho com visão) · Gorm (escudo e engage) · Vidra (visão e doação de dado) |

Saíram 25: Draska, Orbek, Sarn, Thane, Vixa, Morgo, Vysh, Sombro, Lumen, Vok, Astra, Lyra, Bruk,
Rhia, Duno, Wren, Elna, Iseu, Vera, Ondi, Grald, Brann, Umbro, Skarn, Ygra.
Ficam em `docs/herois-aposentados.md`, prontos para colar de volta — nenhum foi perdido.

**Nenhum número de herói foi alterado.** Os 20 que ficaram mantêm vida, poder, armadura, alcance
e Força mínima exatamente como estavam.

**Banimento agora respeita a rota.** Antes: dois bans livres. Agora: **uma rota só pode perder um herói**.
Com 4 por rota, dois bans na mesma rota deixariam exatamente 2 heróis para 2 escolhas — counterpick zero.

**Arte:** 10 → 20 retratos. Todo herói do pool tem retrato pintado. O retrato provisório
(inicial sobre a cor da rota) virou só rede de segurança para id novo sem imagem.

**Deck de Comando ganhou face ilustrada.** As 22 cartas têm arte própria. Quando você compra no início
do turno, a carta **vira na tela** em tamanho grande, com a ilustração. Na mão, cada carta traz miniatura.
Nenhum efeito de carta mudou.

**Mapa ilustrado.** Entrou em `arte/mapa/mapa.jpg` e aparece no guia, seção 05. É referência de ficção —
o tabuleiro hexagonal continua sendo o que se joga.

**Peso dos arquivos.** `arte/imagens.js` era 275 KB de base64; virou índice de caminhos, 1,5 KB.
As ilustrações de monstro foram de ~23 MB (PNG) para 636 KB (JPG). O repositório inteiro de arte
fecha em ~9 MB.

### Por quê

O pool de 45 tinha 35 heróis sem arte, com retrato de letra. O draft ficava longo, feio e sem
identidade, e ninguém decorava 45 nomes. 20 com arte vale mais que 45 sem.

### O que isso quebra

Time salvo com herói aposentado não carrega mais. Como não existe save, não quebra nada em jogo.

---

## v0.4 — fonte única de verdade (mesmo patch, mudança estrutural) · 2026-08-08

### O que mudou

O jogo tinha **três catálogos de heróis** vivendo em paralelo:

| Onde | O que tinha | Estava |
|---|---|---|
| `jogo/index.html` | os 10 originais, formato do motor | correto |
| `guia/index.html` | os mesmos 10, formato próprio | **números da v0.1** — Vharn com 8 de vida em vez de 14 |
| `cartas/index.html` | os mesmos 10, terceiro formato | textos divergindo do motor |

Agora **`data/catalogo.js` é o único lugar** com conteúdo. Ele exporta:

- `HEROIS_BASE` — os 10 originais (vieram de dentro do `jogo/index.html`)
- `HEROIS_NOVOS` — os 10 da expansão
- `HEROIS` — os dois juntos, o catálogo de verdade
- `CLASSES` — a tabela de personalidade por classe
- `textoHab(hab)` — traduz o objeto de efeito do motor para português de manual
- `ITENS_NOVOS`, `DECK`, `montaDeck()`, `ORDEM_DRAFT`, `BANS`

`jogo/`, `guia/` e `cartas/` passaram a carregar `../data/catalogo.js` e a renderizar a partir dele.

### Por quê

Mexer no número de um herói exigia lembrar de três arquivos. Ninguém lembra de três arquivos.
Com três pessoas mexendo ao mesmo tempo, isso vira conflito toda semana.

### O que isso quebra

Quem tinha edições locais na lista de heróis do guia ou do visualizador de cartas perde essas
edições — o conteúdo agora vem do catálogo. Refaça em `data/catalogo.js` e as três telas pegam juntas.

---

## v0.3 — draft e Deck de Comando · 2026-08-08

- **Draft** com 2 banimentos e escolha alternada por rota (counterpick).
- **Deck de Comando**: 46 cartas em 22 tipos, 7 famílias (dado, tempo, reação, mapa, economia, buff, item).
  Compra 1 no início do turno, mão máxima 3, usadas vão para o cemitério.
- Buffs temporários (`aplicaBuff`/`limpaBuffs`) duram até o fim da rodada.
- Pool foi para 45 heróis e a loja para 22 itens.
- Partida completa passou a fechar em ~15 rodadas (era ~30 sem deck).

## v0.2 — jogabilidade e tutorial · 2026-08-08

- Seis conflitos de interface corrigidos (ver `docs/03-jogabilidade.md`): painel de comando explícito,
  cancelamento antes de gastar o dado, aviso de "ninguém no alcance", confirmação em dois toques,
  estado de seleção unificado, descrição calculada do efeito.
- Tutorial guiado de 9 passos.
- `<meta viewport>` — sem ele o celular renderizava a 980px e o jogo saía minúsculo.

## v0.1 — protótipo jogável · 2026-08-08

- Motor: mapa hexagonal, movimento, combate, morte, respawn, torres, ondas, Nexus.
- Dado Mestre de movimento + 3 dados de ação.
- Caçador com comando oculto. Placas do Topo, Prioridade do Meio.
- 10 heróis, 12 itens, loja.
