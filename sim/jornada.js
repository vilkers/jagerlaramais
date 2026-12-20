/* A ESTRADA DOS 100 CUMPRE O QUE PROMETE?

   O modo solo (`jornada/`) tem duas promessas que, se quebrarem, quebram ele
   inteiro — e as duas são invisíveis no navegador até alguém jogar meia hora:

     · O CONTEÚDO É O DO CATÁLOGO. Herói, item, condição e faixa de dado saem
       de `data/catalogo.js`. No dia em que a Estrada guardar um número próprio
       ela vira o quarto catálogo divergente do projeto, e o CLAUDE.md já conta
       como acabou das outras três vezes;
     · A CORRIDA ACABA. Ela é automática: se um combate empata para sempre ou
       uma fase não troca, o jogador fica olhando uma tela que não anda.

   O resto mede o que foi afinado com medição, para que a próxima mexida no
   número apareça aqui antes de aparecer na partida de alguém.

     node sim/jornada.js                                                       */

const fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "..");

/* PONTE. `jornada/jornada.js` é um arquivo de navegador: lê `HEROIS`, `CONDS`,
   `faixaHab` e companhia como global, do mesmo jeito que `jogo/jogo.js` faz.
   Em vez de duplicar o catálogo aqui, ele é posto no global e o arquivo é
   avaliado — é a mesma técnica de `sim/motor.js`, só que sem DOM falso,
   porque a regra da Estrada não toca na tela. */
const catalogo = require(path.join(RAIZ, "data/catalogo.js"));
Object.assign(globalThis, catalogo);
globalThis.module = { exports: {} };
(0, eval)(fs.readFileSync(path.join(RAIZ, "jornada/jornada.js"), "utf8"));
const J = globalThis.module.exports;

let passou = 0, falhou = 0;
const falhas = [];
function teste(nome, fn) {
  try { fn(); passou++; console.log(`  \x1b[32m✓\x1b[0m ${nome}`); }
  catch (e) { falhou++; falhas.push(nome); console.log(`  \x1b[31m✗\x1b[0m ${nome}\n      ${e.message}`); }
}
const ok = (c, m) => { if (!c) throw new Error(m); };
const eq = (a, b, m) => { if (a !== b) throw new Error(`${m} — esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };
const entre = (v, lo, hi, m) => { if (!(v >= lo && v <= hi)) throw new Error(`${m} — ${v} fora de [${lo}, ${hi}]`); };

/* UM AGENTE DE PROPÓSITO BURRO: compra o primeiro item que couber, pega sempre
   a primeira opção, nunca pensa. Se ELE fecha a estrada de vez em quando, o
   jogador que escolhe fecha mais. Se ele fechasse sempre, o jogo seria fácil
   demais; se nunca, impossível — é por isso que a taxa dele vira teste. */
function corre(semente) {
  const JO = J.joNovaJornada(semente);
  J.joRecruta(JO, JO.oferta.slice(0, 3));
  let giros = 0;
  while (JO.fase !== "fim" && giros++ < 900) {
    switch (JO.fase) {
      case "estrada": J.joAnda(JO); J.joResolveCasa(JO); break;
      case "combate": {
        let r = 0;
        while (!JO.combate.fim && r++ < J.JO_ROUND_MAX + 2) J.joRound(JO);
        J.joDepoisDoCombate(JO); break;
      }
      case "feira": {
        for (const it of [...(JO.feira || [])])
          for (const h of JO.esquadrao) if (J.joCompra(JO, it, h).ok) break;
        JO.feira = null; JO.fase = "estrada"; break;
      }
      case "evento": J.joEscolheEvento(JO, 0); break;
      case "bencao": J.joAplicaBencao(JO, JO.ofertaBencao[0]); break;
      default: giros = 1e9;
    }
  }
  JO.giros = giros;
  return JO;
}

console.log("\n  A ESTRADA DOS 100\n");

/* ═══════════ 1. O CONTEÚDO É O DO CATÁLOGO ═══════════ */

teste("todo herói do esquadrão e da estrada existe em data/catalogo.js", () => {
  for (let s = 1; s <= 40; s++) {
    const JO = corre(s * 7919);
    JO.esquadrao.forEach(h => ok(HEROIS[h.id], `herói fora do catálogo: ${h.id}`));
    JO.esquadrao.forEach(h => h.itens.forEach(i =>
      ok(ITENS_BASE.concat(ITENS_NOVOS).some(c => c.id === i.id),
         `item fora do catálogo: ${i.id}`)));
  }
});

teste("o herói da Estrada nasce com os números do catálogo, sem retoque", () => {
  Object.keys(HEROIS).forEach(id => {
    const d = HEROIS[id], h = J.joCriaHeroi(id);
    eq(h.vidaMax, d.vida, `vida de ${id}`);
    eq(J.joPoder(h), d.poder, `poder de ${id}`);
    eq(J.joArm(h), d.arm, `armadura de ${id}`);
    eq(h.habs, d.habs, `o kit de ${id} foi copiado em vez de referenciado`);
  });
});

teste("comprar guarda o item do catálogo, não uma cópia com outro preço", () => {
  const JO = J.joNovaJornada(1);
  J.joRecruta(JO, JO.oferta.slice(0, 3));
  JO.ouro = 999;
  const item = ITENS_BASE.find(i => i.id === "eclipse");
  /* a feira com metade do preço cobra 9, e o item continua valendo 18 */
  const r = J.joCompra(JO, item, JO.esquadrao[0], 9);
  ok(r.ok, "a compra não passou");
  eq(JO.ouro, 990, "cobrou o preço errado");
  eq(item.o, 18, "a feira adulterou o preço do catálogo");
  eq(JO.esquadrao[0].itens[0], item, "guardou uma cópia em vez do item");
});

teste("três slots de item por herói, como na mesa", () => {
  const JO = J.joNovaJornada(2);
  J.joRecruta(JO, JO.oferta.slice(0, 3));
  JO.ouro = 9999;
  const loja = ITENS_BASE.concat(ITENS_NOVOS);
  for (let i = 0; i < 5; i++) J.joCompra(JO, loja[i], JO.esquadrao[0]);
  eq(JO.esquadrao[0].itens.length, 3, "passou dos três slots");
});

/* ═══════════ 2. A REGRA DO DADO (v49) ═══════════ */

teste("o dado escolhe QUAL habilidade sai — 1–2 básica, 3–5 segunda, 6 Ultimate", () => {
  /* Dona Chinela tem faixa padrão nos três slots */
  const h = J.joCriaHeroi("kaross");
  [[1,0],[2,0],[3,1],[4,1],[5,1],[6,2]].forEach(([dado, slot]) =>
    eq(J.joBanda(h, dado), slot, `dado ${dado}`));
});

teste("quem declara faixa própria no catálogo a recebe, e o 2 compra a segunda", () => {
  /* A faixa `barata` 2–5 é o que faz um kit fugir do padrão: no 2 ele já
     compra a segunda, enquanto o padrão ainda está na básica. Se a Estrada
     ignorasse `hb.dados` e usasse sempre FAIXA_SLOT, essas classes
     desapareceriam sem nenhum erro no console. */
  let comFaixaPropria = 0;
  Object.keys(HEROIS).forEach(id => {
    const h = J.joCriaHeroi(id);
    h.habs.forEach((hb, i) => {
      if (!hb.dados) return;
      comFaixaPropria++;
      const alto = Math.max(...hb.dados);
      /* no maior número da faixa própria, nada acima dela pode roubar o dado,
         a não ser um slot maior que também o declare */
      const esperado = h.habs.reduce((best, outra, j) =>
        faixaHab(outra, j).includes(alto) ? j : best, 0);
      eq(J.joBanda(h, alto), esperado, `${id}, slot ${i}, dado ${alto}`);
    });
  });
  ok(comFaixaPropria >= 8, `só ${comFaixaPropria} habilidades com faixa própria no catálogo`);
  eq(J.joBanda(J.joCriaHeroi("kurr"), 2), 1, "Valti no 2 tinha de sacar o Talho de Facão");
  eq(J.joBanda(J.joCriaHeroi("pyk"),  2), 0, "Pyk tem faixa padrão: no 2 sai a básica");
});

teste("Silenciado tranca a segunda e a Ultimate, e só a básica sai", () => {
  const h = J.joCriaHeroi("kaross");
  J.joAplicaCond(h, {t:"silenciado", tu:1});
  [1,2,3,4,5,6].forEach(d => eq(J.joBanda(h, d), 0, `silenciado, dado ${d}`));
});

/* ═══════════ 3. A FÓRMULA DO GOLPE ═══════════ */

teste("o dano é o mesmo do motor: round(Força × dano × escala) + Poder − Armadura", () => {
  const JO = J.joNovaJornada(3);
  JO.esquadrao = [];
  const quem = J.joCriaHeroi("kaross");       /* poder 3 */
  const alvo = J.joCriaHeroi("vharn");        /* armadura 3, vida 25 */
  const hb = {n:"t", ef:{dano:1}};
  J.joGolpe(JO, quem, alvo, hb, 0, 4, null, {});   /* round(4×1×1) + 3 − 3 = 4 */
  eq(alvo.vida, 21, "básica com Força 4");

  const alvo2 = J.joCriaHeroi("vharn");
  J.joGolpe(JO, quem, alvo2, hb, 2, 6, null, {});  /* round(6×1.25)=8, +3 −3 = 8 */
  eq(alvo2.vida, 17, "Ultimate com Força 6");
});

teste("o piso de 1 vale aqui também — armadura não zera um golpe", () => {
  const JO = J.joNovaJornada(4);
  JO.esquadrao = [];
  const quem = J.joCriaHeroi("nyx");
  const alvo = J.joCriaHeroi("vharn");
  alvo.bonusArm = 50;
  J.joGolpe(JO, quem, alvo, {n:"t", ef:{dano:1}}, 0, 1, null, {});
  eq(alvo.vida, HEROIS.vharn.vida - 1, "o piso de 1 sumiu");
});

teste("golpe que pega mais de um pega mais fraco", () => {
  const JO = J.joNovaJornada(5);
  JO.esquadrao = [];
  const quem = J.joCriaHeroi("kaross");
  const so = J.joCriaHeroi("vharn"), varios = J.joCriaHeroi("vharn");
  const hb = {n:"t", ef:{dano:1}};
  J.joGolpe(JO, quem, so,     hb, 2, 6, null, {});
  J.joGolpe(JO, quem, varios, hb, 2, 6, null, {area:true});
  const dSo = HEROIS.vharn.vida - so.vida, dVarios = HEROIS.vharn.vida - varios.vida;
  ok(dVarios < dSo, `área bateu ${dVarios} contra ${dSo} de alvo único — não pagou nada pela largura`);
  eq(dVarios, Math.max(1, Math.round((8 + 3) * J.JO_MULT_AREA) - 3), "o multiplicador de área mudou sem patch note");
});

/* ═══════════ 4. CONDIÇÕES ═══════════ */

teste("Tenacidade anula o próximo controle e se gasta ao anular", () => {
  const h = J.joCriaHeroi("vharn");
  J.joAplicaCond(h, {t:"tenacidade", tu:2});
  J.joAplicaCond(h, {t:"atordoado", tu:1});
  ok(!h.conds.atordoado, "o atordoamento passou pela Tenacidade");
  J.joAplicaCond(h, {t:"atordoado", tu:1});
  ok(h.conds.atordoado, "a Tenacidade não se gastou — vira imunidade permanente");
});

teste("Sangramento cobra por acúmulo e perde um acúmulo por turno", () => {
  const JO = J.joNovaJornada(6); JO.esquadrao = [];
  const h = J.joCriaHeroi("vharn");
  J.joAplicaCond(h, {t:"sangramento", st:3});
  J.joCobraConds(JO, h, null);
  eq(h.vida, HEROIS.vharn.vida - 3 * COND_NUM.sangramentoPorStack, "o dano por acúmulo mudou");
  eq(h.conds.sangramento.st, 2, "o acúmulo não caiu");
});

teste("Revelado cancela Invisibilidade, e invisível não entra depois dele", () => {
  const h = J.joCriaHeroi("nyx");
  J.joAplicaCond(h, {t:"invisivel", tu:2});
  J.joAplicaCond(h, {t:"revelado", tu:2});
  ok(!h.conds.invisivel, "o revelado não cancelou");
  J.joAplicaCond(h, {t:"invisivel", tu:2});
  ok(!h.conds.invisivel, "ficou invisível mesmo revelado");
});

teste("o invisível não é alvo enquanto houver outro em pé — e vira alvo sozinho", () => {
  const a = J.joCriaHeroi("nyx"), b = J.joCriaHeroi("vharn");
  J.joAplicaCond(a, {t:"invisivel", tu:2});
  a.vida = 1;                                  /* o mais ferido, e ainda assim não */
  eq(J.joAlvo([a, b]).id, "vharn", "escolheu o invisível com outro em pé");
  b.vivo = false;
  eq(J.joAlvo([a, b]).id, "nyx", "sozinho, o invisível tinha de ser o alvo");
});

/* ═══════════ 5. A ESTRADA ═══════════ */

teste("a estrada tem 101 casas e os quatro marcos no lugar", () => {
  const casas = J.joMontaEstrada(J.joRng(99));
  eq(casas.length, J.JO_PASSOS + 1, "número de casas");
  [25, 50, 75, 100].forEach(m => eq(casas[m], "chefe", `o marco ${m} não é chefe`));
  eq(casas[0], "saida", "o passo 0 não é a saída");
});

teste("o marco FREIA — nenhuma rolagem pula um chefe", () => {
  for (let s = 1; s <= 300; s++) {
    const JO = J.joNovaJornada(s * 31);
    J.joRecruta(JO, JO.oferta.slice(0, 3));
    let anterior = 0;
    for (let i = 0; i < 60 && JO.passo < J.JO_PASSOS; i++) {
      const d = J.joAnda(JO);
      [25, 50, 75, 100].forEach(m => {
        if (anterior < m && JO.passo > m)
          throw new Error(`pulou o marco ${m}: ${anterior} → ${JO.passo} (dado ${d.andou})`);
      });
      anterior = JO.passo;
      JO.fase = "estrada";
    }
  }
});

teste("o inimigo da estrada é sempre alguém que ficou fora do esquadrão", () => {
  for (let s = 1; s <= 60; s++) {
    const JO = J.joNovaJornada(s * 17);
    J.joRecruta(JO, JO.oferta.slice(0, 3));
    JO.passo = 40;
    const meus = JO.esquadrao.map(h => h.id);
    J.joInimigosDaEstrada(JO, 3, false).forEach(i =>
      ok(!meus.includes(i.id), `${i.n} está dos dois lados ao mesmo tempo`));
  }
});

teste("a feira avisa quando o item não vale na Estrada", () => {
  const passos = ITENS_BASE.find(i => i.id === "passos");     /* Ágil + movMax */
  const eclipse = ITENS_BASE.find(i => i.id === "eclipse");   /* +2 de Poder */
  const a = J.joItemSoTabuleiro(passos), b = J.joItemSoTabuleiro(eclipse);
  ok(a.inutil, "Passos do Vento é só tabuleiro e a feira não avisa");
  eq(b.mortos.length, 0, "a feira avisou de um item que funciona");
});

/* ═══════════ 6. A CORRIDA ACABA ═══════════ */

teste("a derrota NÃO troca de fase sozinha — o jogador vê o round que o matou", () => {
  const JO = J.joNovaJornada(7);
  J.joRecruta(JO, JO.oferta.slice(0, 3));
  JO.passo = 100;
  J.joAbreCombate(JO, [J.joCriaChefe(J.JO_MARCOS[100])], "O Barão", 0);
  JO.esquadrao.forEach(h => { h.vida = 1; });
  let r = 0;
  while (!JO.combate.fim && r++ < 60) J.joRound(JO);
  ok(JO.combate.fim && !JO.combate.venceu, "o esquadrão de 1 de vida não caiu");
  eq(JO.fase, "combate", "a tela trocou antes do botão e o registro sumiu");
  J.joDepoisDoCombate(JO);
  eq(JO.fase, "fim", "o botão não fechou a corrida");
});

teste("o impasse decide por vida em pé, não vira derrota automática", () => {
  const JO = J.joNovaJornada(8);
  J.joRecruta(JO, ["vharn", "grumo", "kurr"]);
  /* dois lados de armadura absurda: todo golpe sai no piso de 1 */
  const inimigo = J.joCriaInimigo("vharn", 0, false);
  inimigo.bonusArm = 90; inimigo.vidaMax = 200; inimigo.vida = 200;
  /* o esquadrão sai do impasse quase inteiro e o inimigo bem mastigado: é a
     única forma de o teste medir A REGRA (decide quem está melhor) em vez de
     medir qual lado por acaso tinha mais pontos de vida na ficha */
  JO.esquadrao.forEach(h => { h.bonusArm = 90; h.bonusVida = 500; h.vida = J.joVidaMax(h); });
  J.joAbreCombate(JO, [inimigo], "impasse", 0);
  let r = 0;
  while (!JO.combate.fim && r++ < J.JO_ROUND_MAX + 5) J.joRound(JO);
  ok(JO.combate.fim, "o impasse não tem teto — a tela ficaria rodando para sempre");
  eq(JO.combate.round, J.JO_ROUND_MAX, "o teto de rounds mudou sem patch note");
  ok(JO.combate.venceu, "o lado com mais vida em pé perdeu o impasse");
});

teste("300 corridas inteiras terminam, nenhuma trava", () => {
  let maiorGiro = 0;
  for (let s = 1; s <= 300; s++) {
    const JO = corre(s * 104729);
    ok(JO.fase === "fim", `corrida ${s} parou em "${JO.fase}" no passo ${JO.passo}`);
    ok(JO.fim, `corrida ${s} acabou sem registro de fim`);
    maiorGiro = Math.max(maiorGiro, JO.giros);
  }
  ok(maiorGiro < 300, `uma corrida levou ${maiorGiro} giros — está perto do teto de 900`);
});

/* ═══════════ 7. O BALANCEAMENTO MEDIDO ═══════════ */

teste("o agente burro fecha a estrada às vezes, e não sempre", () => {
  /* Medido em 400 sementes fixas: 18,0%. A faixa é larga de propósito — ela
     não existe para travar o afinamento, existe para gritar quando um número
     tornar a corrida impossível (0,5%, como era antes de v57 ser medida) ou
     trivial. Afinou? Rode e ponha o número novo no patch note. */
  let v = 0;
  const N = 400;
  for (let s = 1; s <= N; s++) if (corre(s * 7919).fim.venceu) v++;
  entre(v / N * 100, 8, 32, "taxa de vitória do agente burro");
});

teste("a briga comum não custa a vida do esquadrão inteiro", () => {
  /* Era este o número que matava 244 de 400 corridas: a briga de rotina
     levava ~75% da vida do esquadrão, e aí o chefe só assinava. */
  let total = 0, n = 0;
  for (let s = 1; s <= 120; s++) {
    const JO = J.joNovaJornada(s * 2027);
    J.joRecruta(JO, JO.oferta.slice(0, 3));
    JO.passo = 40;
    const cheio = JO.esquadrao.reduce((a, h) => a + J.joVidaMax(h), 0);
    J.joAbreCombate(JO, J.joInimigosDaEstrada(JO, 2, false), "briga", 0);
    let r = 0;
    while (!JO.combate.fim && r++ < 60) J.joRound(JO);
    if (!JO.combate.venceu) continue;
    total += 1 - JO.esquadrao.reduce((a, h) => a + Math.max(0, h.vida), 0) / cheio;
    n++;
  }
  entre(total / n * 100, 10, 55, "custo médio de uma briga comum, em % da vida do esquadrão");
});

console.log(`\n  ${passou} passaram · ${falhou} falharam\n`);
if (falhou) falhas.forEach(f => console.log("    · " + f));
process.exit(falhou ? 1 : 0);
