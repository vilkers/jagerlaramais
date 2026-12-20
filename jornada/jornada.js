/* ═══════════════════════════════════════════════════════════════════
   JAGERLARAMAIS — A ESTRADA DOS 100
   ═══════════════════════════════════════════════════════════════════
   Modo solo de corrida: um esquadrão de três heróis atravessa 100 passos
   de estrada, parando onde o Dado Mestre mandar. Cada parada é uma briga,
   um baú, uma feira ou um chefe. Acaba no passo 100 ou quando o esquadrão
   inteiro cai.

   O QUE ESTE ARQUIVO *NÃO* FAZ: inventar conteúdo. Herói, item, condição,
   passiva e faixa de dado vêm todos de `data/catalogo.js`, como manda o
   CLAUDE.md. Não existe um 21º herói aqui, nem um item com preço diferente
   do da loja. O que é próprio da Estrada — tipo de casa, bênção, chefe —
   mora neste arquivo e em lugar nenhum mais.

   TRÊS DECISÕES QUE EXPLICAM O RESTO:

   1. O DADO ESCOLHE QUAL HABILIDADE SAI, não se ela acerta. É a regra da
      v49, e é ela que faz um combate automático ser legível em vez de ser
      uma barra de sorte: o jogador lê "saiu 6, saiu a Ultimate" e entende
      por que o round virou. Sem essa regra, auto-combate vira ruído.

   2. OS INIMIGOS SÃO OS HERÓIS QUE VOCÊ NÃO RECRUTOU. Nenhuma arte nova,
      nenhuma lore nova, e um gancho que já existe num MOBA: na estrada você
      encontra quem ficou de fora do seu time. Os chefes são os três épicos
      que já têm arte (Arauto, Dragão, Barão) mais um esquadrão rival.

   3. EFEITO DE POSIÇÃO NÃO EXISTE AQUI. Não há tabuleiro na estrada, então
      `puxar`, `empurrar`, `prendeVizinhos`, `zona` e `emboscada` não têm o
      que fazer. A tela diz isso ao jogador em vez de prometer e não cumprir
      (`EF_SEM_TABULEIRO` abaixo é a lista, e a ficha a imprime).
   ═══════════════════════════════════════════════════════════════════ */

/* ESCALA ESPELHADA de jogo/jogo.js (ESCALA_CTRL / ESCALA_ULT). Espelho e não
   import porque `jogo.js` é o motor do tabuleiro e carregá-lo inteiro aqui
   traria o `J` global junto. Se mudar lá, muda aqui — está no patch note. */
const JO_ESCALA = [1, 1.2, 1.25];

/* GOLPE QUE PEGA MAIS DE UM PEGA MAIS FRACO. Sem isto a habilidade em área é
   estritamente melhor que a de alvo único — e a Ira do chefe, que bate nos três
   de uma vez, apagava o esquadrão inteiro num round de 6 (medido: 51 de dano
   numa rolagem). No tabuleiro quem paga esse preço é a POSIÇÃO: área só acerta
   quem está junto. Na Estrada ninguém se espalha, então o preço vira número. */
const JO_MULT_AREA = .6;

/* Vitória devolve fôlego. Sem isso a corrida é só uma barra de vida que desce:
   o esquadrão chegava no passo 25 sem o que gastar, porque nunca sobrevivia
   até a feira. 15% do máximo por briga vencida mantém o desgaste sem fazer
   dele a única coisa que decide a corrida. */
const JO_SOPRO_VITORIA = .25;

const JO_PASSOS = 100;
const JO_ROUND_MAX = 40;   /* teto de impasse, ver joRound */

/* Os marcos param o esquadrão na casa exata, mesmo que o dado passasse dela.
   Sem isso o jogador pularia o chefe com um 6 bem rolado, e a corrida perderia
   a espinha. `arte` é a chave de ARTE_MONSTRO; `rival` monta esquadrão. */
const JO_MARCOS = {
  25:  {id:"arauto", n:"O Arauto",  arte:"arauto", vida:44, poder:4, arm:2, ouro:38,
        d:"Chegou antes de você e já cobrou pedágio de todo mundo."},
  50:  {id:"dragao", n:"O Dragão",  arte:"dragao", vida:78, poder:5, arm:3, ouro:60,
        d:"Dorme em cima do ferro-velho. Acorda de mau humor."},
  75:  {id:"rival",  n:"Esquadrão Rival", rival:3, ouro:80,
        d:"Três que você deixou passar no recrutamento. Eles lembram."},
  100: {id:"barao",  n:"O Barão",   arte:"barao",  vida:120, poder:8, arm:4, ouro:0,
        d:"O fim da estrada. Ninguém passou por ele ainda."}
};

/* Casas da estrada. `p` é peso, não probabilidade — a soma não precisa dar 100. */
const JO_TIPOS = [
  {id:"briga",    n:"Briga",     ico:"⚔", p:30, d:"Alguém no caminho."},
  {id:"bau",      n:"Achado",    ico:"◈", p:16, d:"Ouro largado."},
  {id:"feira",    n:"Feira",     ico:"⚖", p:16, d:"Três itens à venda."},
  {id:"elite",    n:"Encrenca",  ico:"☠", p:10, d:"Briga feia, paga melhor."},
  {id:"descanso", n:"Laje",      ico:"✚", p:12, d:"Senta e respira."},
  {id:"evento",   n:"Esquina",   ico:"?",  p:16, d:"Escolha sua."}
];

/* Efeitos que o motor do tabuleiro executa e a Estrada não tem onde executar.
   A ficha do herói imprime esta lista — promessa que não se cumpre é bug. */
const JO_EF_SEM_TABULEIRO = ["puxar","empurrar","prendeVizinhos","zona","emboscada",
  "recuar","teleporte","salto","revelaRaio","ward","muro","area","danoVizinhos",
  "condVizinhos","atravessa","perfuraLinha"];

/* As bênçãos são o único conteúdo novo da Estrada, e de propósito: são a
   escolha de rota do roguelite. Três sorteadas por chefe, escolhe-se uma. */
const JO_BENCAOS = [
  {id:"pneu",   n:"Pneu Careca",      ico:"🛞", d:"+1 no Dado Mestre — você anda mais por parada.", ef:{dadoMestre:1}},
  {id:"cafe",   n:"Café Requentado",  ico:"☕", d:"+2 de Poder para o esquadrão inteiro.",          ef:{poder:2}},
  {id:"laje",   n:"Laje Firme",       ico:"🧱", d:"+2 de Armadura para o esquadrão inteiro.",       ef:{arm:2}},
  {id:"fio",    n:"Fio Terra",        ico:"🔌", d:"+6 de Vida máxima e cura total agora.",          ef:{vida:6,curaTudo:1}},
  {id:"obra",   n:"Mão de Obra",      ico:"🧰", d:"30 de ouro na hora.",                           ef:{ouro:30}},
  {id:"boca",   n:"Ponto de Apoio",   ico:"🩹", d:"No fim de cada round, o mais ferido cura 3.",    ef:{regen:3}},
  {id:"pisante",n:"Pisante Novo",     ico:"👟", d:"O primeiro golpe de cada combate é Crítico.",    ef:{abertura:1}},
  {id:"gato",   n:"Gato na Fiação",   ico:"⚡", d:"Dado de ação 1 vira 2 — a básica ruim some.",     ef:{pisoDado:2}},
  {id:"faro",   n:"Faro de Rua",      ico:"👃", d:"+5 de ouro por parada, seja ela qual for.",      ef:{pedagio:5}},
  {id:"cascao", n:"Casco Grosso",     ico:"🐢", d:"Todo dano recebido cai 1, nunca abaixo de 1.",   ef:{aparo:1}}
];

/* ───────── sorteio com semente, para o teste poder repetir a corrida ───────── */
function joRng(semente){
  let s = (semente >>> 0) || 1;
  return () => {                      /* xorshift32 — basta e cabe em 3 linhas */
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;  s >>>= 0;
    return s / 4294967296;
  };
}
const joDado = rng => 1 + Math.floor(rng() * 6);
const joSorteia = (rng, lista) => lista[Math.floor(rng() * lista.length)];

/* Efeitos de item que só existem com tabuleiro. A feira marca o item com um
   aviso em vez de vender alcance para quem não tem onde alcançar. */
const JO_EF_ITEM_SEM_ESTRADA = ["alc","agil","movMax"];

/* ═══════════════════════════════════════════════════════════════════
   PEÇAS
   ═══════════════════════════════════════════════════════════════════ */

/* Um herói da Estrada. Os números vêm do catálogo e NÃO são copiados: se o
   balanceamento mudar em `data/catalogo.js`, muda aqui no mesmo instante. */
function joCriaHeroi(id){
  const d = HEROIS[id];
  if(!d) throw new Error("herói fora do catálogo: " + id);
  return {
    id, n:d.n, ep:d.ep, cls:d.cls, pos:d.pos, ideia:d.ideia,
    habs:d.habs, pas:d.pas,
    vidaMax:d.vida, vida:d.vida,
    poderBase:d.poder, armBase:d.arm,
    bonusPoder:0, bonusArm:0, bonusVida:0,
    itens:[], conds:{}, recurso:0,
    escudo:0, vivo:true, lado:"nos"
  };
}

/* Inimigo: o mesmo herói do catálogo, com um degrau de força conforme o passo.
   O degrau é multiplicativo na vida e aditivo no poder porque é assim que a
   briga continua durando o mesmo número de rounds enquanto o esquadrão cresce:
   vida acompanha o dano do jogador, poder acompanha a armadura dele. */
function joCriaInimigo(id, passo, elite){
  const h = joCriaHeroi(id);
  const grau = passo / JO_PASSOS;                 /* 0 no começo, 1 no fim */
  const mult = 1 + grau * .9 + (elite ? .4 : 0);
  h.vidaMax = Math.round(h.vidaMax * mult);
  h.vida    = h.vidaMax;
  /* O degrau de Poder é o que mais pesa, e por um motivo que a medição mostrou:
     Poder entra no dano ANTES da armadura, então +5 num inimigo de base 3 não
     deixa ele 2× mais forte, deixa 3× — a armadura do herói come uma fração
     cada vez menor. Com +5 a briga comum custava 75% da vida do esquadrão e
     244 de 400 corridas morriam numa briga qualquer. Com +3 ela custa ~40%. */
  h.bonusPoder = Math.round(grau * 3) + (elite ? 2 : 0);
  h.bonusArm   = Math.round(grau * 1.5) + (elite ? 1 : 0);
  h.lado  = "eles";
  h.elite = !!elite;
  return h;
}

/* Chefe: peça própria da Estrada, sem kit de catálogo. Ele bate com `golpe`
   simples e tem um `especial` que sai no 6 — o mesmo contrato de faixa de dado
   dos heróis, para o jogador ler o combate com a regra que já conhece. */
function joCriaChefe(marco){
  return {
    id:marco.id, n:marco.n, ep:marco.d, cls:"Chefe", chefe:1, arte:marco.arte,
    vidaMax:marco.vida, vida:marco.vida,
    poderBase:marco.poder, armBase:marco.arm,
    bonusPoder:0, bonusArm:0, bonusVida:0,
    itens:[], conds:{}, escudo:0, vivo:true, lado:"eles",
    habs:[
      {n:"Golpe",        ef:{dano:1}},
      {n:"Investida",    ef:{dano:1, extra:3, cond:[{t:"vulneravel", tu:2}]}},
      {n:"Ira",          ef:{dano:1, extra:2, todos:1, cond:[{t:"sangramento", st:1}]}}
    ]
  };
}

/* ───────── totais: a Estrada tem as mesmas somas do motor ─────────
   poderTotal/armTotal em jogo.js são `const` e lá não se reatribui; aqui a
   razão é a mesma — bônus entra por campo próprio, nunca sobrescrevendo a base. */
const joPoder = h => h.poderBase + h.bonusPoder + joItens(h,"poder") + joAura(h);
const joArm   = h => Math.max(0, h.armBase + h.bonusArm + joItens(h,"arm")
                                 - (h.conds.vulneravel ? COND_NUM.vulneravelArm : 0));
const joVidaMax = h => h.vidaMax + h.bonusVida + joItens(h,"vida");

function joItens(h, campo){
  return (h.itens||[]).reduce((s,it)=> s + ((it.ef && it.ef[campo]) || 0), 0);
}
/* Coroa/Elmo dão +1 de Poder a "aliados adjacentes". Na Estrada o esquadrão
   anda junto o tempo todo, então adjacente é todo mundo menos quem carrega. */
function joAura(h){
  if(!h.esquadrao) return 0;
  return h.esquadrao.filter(o => o !== h && o.vivo && joItens(o,"aura") > 0).length;
}

/* ═══════════════════════════════════════════════════════════════════
   A ESTRADA
   ═══════════════════════════════════════════════════════════════════ */
function joMontaEstrada(rng){
  const peso = [];
  JO_TIPOS.forEach(t => { for(let i=0;i<t.p;i++) peso.push(t.id); });
  const casas = [];
  for(let i=0; i<=JO_PASSOS; i++){
    if(JO_MARCOS[i]) { casas[i] = "chefe"; continue; }
    if(i === 0)      { casas[i] = "saida"; continue; }
    /* os cinco primeiros passos nunca são Encrenca: perder a corrida no passo 3
       por um elite sorteado não ensina nada a ninguém */
    let t = joSorteia(rng, peso);
    if(i <= 5 && t === "elite") t = "briga";
    casas[i] = t;
  }
  return casas;
}

/* A oferta de recrutamento: seis heróis, dois de rotas diferentes garantidos,
   escolhe-se três. Garantir variedade de rota é o que impede a oferta de vir
   com quatro tanques e o jogador descobrir no passo 25 que não tem dano. */
function joOfertaRecrutamento(rng){
  const porRota = {};
  Object.keys(HEROIS).forEach(id => {
    const r = HEROIS[id].pos;
    (porRota[r] = porRota[r] || []).push(id);
  });
  const rotas = Object.keys(porRota);
  const oferta = [];
  /* um de cada rota primeiro — são cinco rotas, então já saem cinco */
  rotas.forEach(r => oferta.push(joSorteia(rng, porRota[r])));
  /* e o sexto de qualquer rota, sem repetir */
  const resto = Object.keys(HEROIS).filter(id => !oferta.includes(id));
  oferta.push(joSorteia(rng, resto));
  for(let i=oferta.length-1;i>0;i--){
    const j = Math.floor(rng()*(i+1));
    [oferta[i],oferta[j]] = [oferta[j],oferta[i]];
  }
  return oferta;
}

function joNovaJornada(semente){
  const sem = semente || (Math.floor(Math.random()*1e9) >>> 0);
  const rng = joRng(sem);
  return {
    semente:sem, rng,
    passo:0, ouro:0,
    casas:joMontaEstrada(rng),
    oferta:joOfertaRecrutamento(rng),
    esquadrao:[], bencaos:[],
    fase:"recrutar",
    combate:null, feira:null, escolha:null,
    log:[], paradas:0, quedas:0, chefesMortos:0,
    fim:null
  };
}

/* O dado da estrada: d6 + Ampulheta/Botas (`mov`) + bênção do Pneu. */
function joDadoMestre(JO){
  const bonusItem = JO.esquadrao.reduce((s,h)=> s + joItens(h,"mov"), 0);
  const bonusBen  = JO.bencaos.reduce((s,b)=> s + (b.ef.dadoMestre||0), 0);
  return {base:joDado(JO.rng), bonus:bonusItem + bonusBen};
}

/* ═══════════════════════════════════════════════════════════════════
   CONDIÇÕES — mesma máquina do motor, encolhida para a Estrada
   ═══════════════════════════════════════════════════════════════════
   Duração em TURNOS DO PORTADOR, como manda o catálogo: cobra no início do
   turno dele, cai no fim do turno dele. Contar em rounds daria ao lado que
   joga primeiro uma cobrança a mais, que é exatamente o erro que a v20 e a
   v37 já pagaram no tabuleiro. */
function joAplicaCond(alvo, c, reg){
  const d = CONDS[c.t];
  if(!d || !alvo.vivo) return;
  /* Tenacidade anula o próximo controle e se gasta ao anular */
  if(d.ctrl && alvo.conds.tenacidade){
    /* "se GASTA ao anular", diz a carta — e gastar é sair inteira, não perder
       um turno de duração. Descontando `tu`, uma Tenacidade de 2 turnos comia
       DOIS controles, e o Taxista deixava de ser o único que atordoa. */
    delete alvo.conds.tenacidade;
    if(reg) reg(`${CONDS.tenacidade.ico} ${alvo.n} aguenta — ${d.n} anulado`);
    return;
  }
  /* Revelado cancela Invisibilidade, e vice-versa não: quem foi revelado fica */
  if(c.t === "revelado") delete alvo.conds.invisivel;
  if(c.t === "invisivel" && alvo.conds.revelado) {
    if(reg) reg(`📡 ${alvo.n} está Revelado — não some`);
    return;
  }
  const atual = alvo.conds[c.t];
  if(d.pilha){
    const v = Math.min(d.max, (atual ? atual.st : 0) + (c.st || 1));
    alvo.conds[c.t] = {st:v};
  } else {
    const v = Math.min(d.max, Math.max(atual ? atual.tu : 0, c.tu || 1));
    alvo.conds[c.t] = {tu:v};
  }
  if(reg) reg(`${d.ico} ${alvo.n}: ${d.n}`);
}

function joLimpaConds(h, reg){
  let n = 0;
  Object.keys(h.conds).forEach(k => {
    if(CONDS[k] && CONDS[k].limpavel && CONDS[k].mal){ delete h.conds[k]; n++; }
  });
  if(n && reg) reg(`✨ ${h.n} se limpa — ${n} condição${n>1?"ões":""} fora`);
  return n;
}

/* Cobrança de início de turno. Devolve false se a peça morreu no processo. */
function joCobraConds(JO, h, reg){
  if(h.conds.sangramento){
    const d = h.conds.sangramento.st * COND_NUM.sangramentoPorStack;
    joTiraVida(JO, h, d, `🩸 ${h.n} sangra`, reg);
    if(h.vivo){
      h.conds.sangramento.st--;
      if(h.conds.sangramento.st <= 0) delete h.conds.sangramento;
    }
  }
  if(h.vivo && h.conds.veneno){
    joTiraVida(JO, h, COND_NUM.venenoDano, `☠️ ${h.n} definha`, reg);
  }
  return h.vivo;
}

/* Fim do turno do portador: cai a duração do que conta turnos. */
function joEncerraTurno(h){
  Object.keys(h.conds).forEach(k => {
    const c = h.conds[k];
    if(c.tu !== undefined){ c.tu--; if(c.tu <= 0) delete h.conds[k]; }
  });
}

/* ═══════════════════════════════════════════════════════════════════
   DANO
   ═══════════════════════════════════════════════════════════════════ */
function joTiraVida(JO, h, bruto, txt, reg){
  let d = Math.max(0, Math.round(bruto));
  if(h.escudo > 0){
    const absorve = Math.min(h.escudo, d);
    h.escudo -= absorve; d -= absorve;
    if(absorve && reg) reg(`⛨ escudo de ${h.n} segura ${absorve}`);
  }
  h.vida -= d;
  if(reg && txt) reg(`${txt} — <b>${d}</b> (${Math.max(0,h.vida)}/${joVidaMax(h)})`);
  if(h.vida <= 0) joCai(JO, h, reg);
  return d;
}

function joCai(JO, h, reg){
  h.vida = 0; h.vivo = false; h.escudo = 0; h.conds = {};
  if(reg) reg(`💀 <b>${h.n}</b> cai`);
  if(h.lado === "nos") JO.quedas++;
  /* Digestão do Grumo: cura quando qualquer herói morre perto — na Estrada
     "perto" é o combate inteiro, que é o único espaço que existe aqui */
  (JO.esquadrao||[]).forEach(a => {
    if(a.vivo && a.pas && a.pas.id === "digestao"){
      joCura(JO, a, 4, `${a.pas.n}: ${a.n} aproveita`, reg);
    }
  });
}

function joCura(JO, h, q, txt, reg){
  if(!h.vivo || q <= 0) return 0;
  if(h.antiCura){ if(reg) reg(`🚫 ${h.n} não é curado`); return 0; }
  const antes = h.vida;
  h.vida = Math.min(joVidaMax(h), h.vida + Math.round(q));
  const real = h.vida - antes;
  if(real && reg && txt) reg(`✚ ${txt} <b>${real}</b> (${h.vida}/${joVidaMax(h)})`);
  return real;
}

/* O golpe. Fórmula idêntica à de jogo.js:
     bruto = round(Força × dano × escala) + Poder + extra
     sofrido = max(1, bruto + marcado − Armadura)
   Mantê-la igual é o que permite usar `textoHab` do catálogo sem mentir. */
function joGolpe(JO, quem, alvo, hb, slot, forca, reg, opts){
  const ef = hb.ef || {}, o = opts || {};
  let bruto = Math.round(forca * (ef.dano || 1) * (JO_ESCALA[slot] || 1))
            + joPoder(quem) + (ef.extra || 0);

  if(ef.bonusFerido && alvo.vida <= joVidaMax(alvo)/2) bruto += ef.bonusFerido;
  if(ef.bonusCond && alvo.conds[ef.bonusCond.t])       bruto += ef.bonusCond.dano || 0;
  if(ef.consome && alvo.conds[ef.consome.t]){
    const c = alvo.conds[ef.consome.t];
    const st = c.st || c.tu || 0;
    bruto += st * (ef.consome.danoPorStack || 0);
    delete alvo.conds[ef.consome.t];
  }

  /* Crítico: abertura abençoada, ou o critSe do kit que a Estrada consegue ler.
     `isolado` é verdade quando o alvo é o último em pé do lado dele — é a
     tradução honesta de "andou sozinho" num combate sem tabuleiro. */
  let crit = !!o.crit;
  if(ef.critSe === "isolado" && joVivos(o.inimigos||[]).length === 1) crit = true;
  if(ef.critSe === "eraInvisivel" && quem.eraInvisivel)               crit = true;
  if(crit) bruto = Math.round(bruto * COND_NUM.critico);
  if(o.area) bruto = Math.round(bruto * JO_MULT_AREA);

  const marca = alvo.conds.marcado ? alvo.conds.marcado.st : 0;
  if(marca) delete alvo.conds.marcado;

  let sofrido = Math.max(1, bruto + marca - (ef.perfura ? 0 : joArm(alvo)));
  if(alvo.lado === "nos" && JO.aparo) sofrido = Math.max(1, sofrido - JO.aparo);

  /* Execução: abaixo do limiar o alvo cai inteiro, sem passar pela armadura */
  const limiar = (ef.executa || 0)
    + (ef.execPorStack && alvo.conds[ef.execPorStack.t]
       ? (alvo.conds[ef.execPorStack.t].st || 0) * ef.execPorStack.v : 0);
  if(limiar && alvo.vida <= limiar && alvo.vida > 0){
    if(reg) reg(`☠ <b>${quem.n}</b> executa <b>${alvo.n}</b> (${hb.n})`);
    joTiraVida(JO, alvo, alvo.vida + 99, "", reg);
    return alvo.vida;
  }

  const dado = joTiraVida(JO, alvo, sofrido,
    `${crit?"💥 CRÍTICO — ":""}<b>${quem.n}</b> · ${hb.n} em <b>${alvo.n}</b>`, reg);

  /* Roubo de vida: item (garra/cálice) + passiva Insaciável + drena do kit */
  let roubo = joItens(quem,"roubo");
  if(quem.pas && quem.pas.id === "insaciavel") roubo += quem.vida <= joVidaMax(quem)/2 ? 4 : 2;
  if(ef.drena) roubo += Math.round(dado/2);
  if(roubo) joCura(JO, quem, roubo, `${quem.n} bebe`, reg);

  /* Cota do Espinho / Couraça: resposta de quem levou */
  const esp = joItens(alvo,"espinho");
  if(esp && alvo.vivo) joTiraVida(JO, quem, esp, `🌵 ${alvo.n} devolve`, reg);

  /* Selo da Ruína / Grilhão: quem foi atingido não é curado */
  if(joItens(quem,"antiCura")) alvo.antiCura = 2;

  /* Chinelada da Dona Chinela: todo golpe dela deixa sangramento */
  if(quem.pas && quem.pas.id === "chinelada" && alvo.vivo)
    joAplicaCond(alvo, {t:"sangramento", st:1}, reg);

  return dado;
}

const joVivos = lista => (lista || []).filter(h => h.vivo);

/* ═══════════════════════════════════════════════════════════════════
   O DADO ESCOLHE A HABILIDADE (regra da v49)
   ═══════════════════════════════════════════════════════════════════
   Quando duas faixas cobrem o mesmo número — o Assassino tem a segunda em
   2–5 e a básica em 1–2, então o 2 serve às duas —, na mesa quem escolhe é o
   jogador. Aqui sai a de slot MAIOR, que é a mais forte: é o que cumpre a
   promessa da classe ("a mobilidade sai com quase qualquer dado"). */
function joBanda(h, dado){
  if(h.conds.silenciado) return 0;
  let melhor = 0;
  for(let i=0; i<h.habs.length; i++){
    if(faixaHab(h.habs[i], i).includes(dado)) melhor = i;
  }
  return melhor;
}

/* O alvo de um golpe: o mais ferido do outro lado — foco de fogo, que é o que
   um jogador competente faria. Invisível só é alvo se for o último em pé. */
function joAlvo(inimigos){
  const vivos = joVivos(inimigos);
  if(!vivos.length) return null;
  const visiveis = vivos.filter(h => !h.conds.invisivel || h.conds.revelado);
  const pool = visiveis.length ? visiveis : vivos;
  return pool.reduce((a,b) => (a.vida <= b.vida ? a : b));
}

function joUsaHab(JO, quem, dado, inimigos, aliados, reg){
  const slot = joBanda(quem, dado);
  const hb   = quem.habs[slot];
  const ef   = hb.ef || {};
  const forca = dado;

  if(ef.custoVida){
    quem.vida = Math.max(1, quem.vida - ef.custoVida);
    reg(`🩸 ${quem.n} paga ${ef.custoVida} de vida`);
  }

  /* habilidade de si mesmo */
  if(hb.alvo === "eu"){
    reg(`🎲 ${dado} · <b>${quem.n}</b> usa <b>${hb.n}</b>`);
    if(ef.cura)   joCura(JO, quem, ef.cura, `${quem.n} se cura`, reg);
    if(ef.escudo){ quem.escudo += ef.escudo; reg(`⛨ ${quem.n} ergue escudo ${ef.escudo}`); }
    if(ef.limpaEu) joLimpaConds(quem, reg);
    if(ef.ouro){ JO.ouro += ef.ouro; reg(`◈ +${ef.ouro} de ouro`); }
    (ef.condEu || []).forEach(c => joAplicaCond(quem, c, reg));
    /* Avalanche e parentes: sem tabuleiro, o que sobra é o dano em todos */
    if(ef.danoVizinhos){
      const alvos = joVivos(inimigos);
      alvos.forEach(alvo => joGolpe(JO, quem, alvo, {n:hb.n, ef:{dano:ef.danoVizinhos}},
        slot, forca, reg, {inimigos, area:alvos.length > 1}));
    }
    (ef.condVizinhos || []).forEach(c => joVivos(inimigos).forEach(a => joAplicaCond(a, c, reg)));
    joEncerraTurno(quem);
    return;
  }

  /* habilidade em inimigo */
  const alvo = joAlvo(inimigos);
  if(!alvo){ joEncerraTurno(quem); return; }
  reg(`🎲 ${dado} · <b>${quem.n}</b> usa <b>${hb.n}</b>`);

  const crit = JO.abertura && !JO.aberturaUsada && quem.lado === "nos";
  if(crit) JO.aberturaUsada = true;

  quem.eraInvisivel = !!quem.conds.invisivel;
  if(quem.conds.invisivel) delete quem.conds.invisivel;   /* atacar entrega */

  /* `todos`/`area` sem tabuleiro vira "o lado inteiro" — é o mais próximo de
     honesto: a habilidade continua sendo a que pega mais de um. */
  const alvos = (ef.todos || ef.area) ? joVivos(inimigos) : [alvo];
  const emArea = alvos.length > 1;
  alvos.forEach(a => {
    if(!a.vivo) return;
    joGolpe(JO, quem, a, hb, slot, forca, reg, {crit, inimigos, area:emArea});
    if(a.vivo) (ef.cond || []).forEach(c => joAplicaCond(a, c, reg));
  });
  if(ef.espalha) joVivos(inimigos).forEach(a => joAplicaCond(a, ef.espalha, reg));
  if(ef.ouro){ JO.ouro += ef.ouro; reg(`◈ +${ef.ouro} de ouro`); }

  joEncerraTurno(quem);
}

/* ═══════════════════════════════════════════════════════════════════
   O ROUND
   ═══════════════════════════════════════════════════════════════════
   Primeiro o esquadrão inteiro, depois o inimigo inteiro — a mesma estrutura
   de "turno de um lado, turno do outro" da mesa. Dentro do turno de cada peça:
   passiva de início, cobrança de condição, dado, habilidade, fim de turno. */
function joRound(JO){
  const C = JO.combate;
  if(!C || C.fim) return C;
  C.round++;
  const reg = t => C.log.push({r:C.round, t});
  reg(`<i>— round ${C.round} —</i>`);

  const turnoDe = (h, inimigos, aliados) => {
    if(!h.vivo) return;
    joPassivaInicio(JO, h, inimigos, reg);
    if(!joCobraConds(JO, h, reg)) return;
    if(h.conds.atordoado){
      reg(`⭐ ${h.n} está atordoado e perde o turno`);
      joEncerraTurno(h);
      joAplicaCond(h, {t:"tenacidade", tu:1}, reg);
      return;
    }
    let dado = joDado(JO.rng);
    if(h.lado === "nos" && JO.pisoDado && dado < JO.pisoDado){
      reg(`⚡ dado ${dado} vira ${JO.pisoDado}`);
      dado = JO.pisoDado;
    }
    if(h.conds.lentidao && dado > 1) dado--;      /* lentidão come a faixa */
    joUsaHab(JO, h, dado, inimigos, aliados, reg);
  };

  JO.esquadrao.forEach(h => turnoDe(h, C.inimigos, JO.esquadrao));
  if(joVivos(C.inimigos).length) C.inimigos.forEach(h => turnoDe(h, JO.esquadrao, C.inimigos));

  /* fim de round: regeneração abençoada e validade do anti-cura */
  if(JO.regen){
    const feridos = joVivos(JO.esquadrao).filter(h => h.vida < joVidaMax(h));
    if(feridos.length){
      const pior = feridos.reduce((a,b) => (a.vida/joVidaMax(a) <= b.vida/joVidaMax(b) ? a : b));
      joCura(JO, pior, JO.regen, `🩹 ${pior.n} se enfaixa`, reg);
    }
  }
  [...JO.esquadrao, ...C.inimigos].forEach(h => { if(h.antiCura) h.antiCura--; });

  if(!joVivos(C.inimigos).length)      joFechaCombate(JO, true);
  else if(!joVivos(JO.esquadrao).length) joFechaCombate(JO, false);
  else if(C.round >= JO_ROUND_MAX){
    /* IMPASSE. Acontece em ~0,4% das brigas: esquadrão sem dano contra inimigo
       com armadura alta, os dois no piso de 1. Perder a corrida inteira por um
       relógio seria a pior forma de acabar — então decide quem está melhor,
       que é a mesma pergunta que o combate estava respondendo devagar. */
    const frac = l => { const v = joVivos(l); return v.length
      ? v.reduce((s,h)=> s + h.vida/joVidaMax(h), 0) / l.length : 0; };
    joFechaCombate(JO, frac(JO.esquadrao) >= frac(C.inimigos),
                   "os dois lados cansaram — decidiu quem estava de pé");
  }
  return C;
}

/* Passivas de início de turno que a Estrada consegue executar inteiras. As de
   posição (Ponto de Ônibus, Miasma) valem para "quem está colado", e na Estrada
   todo mundo está colado — então valem para o lado inimigo inteiro. */
function joPassivaInicio(JO, h, inimigos, reg){
  if(!h.pas) return;
  const vivos = joVivos(inimigos);
  switch(h.pas.id){
    case "pontoDeOnibus":
      vivos.forEach(a => joAplicaCond(a, {t:"lentidao", tu:1}, reg)); break;
    case "miasma":
      vivos.forEach(a => joAplicaCond(a, {t:"veneno", tu:1}, reg)); break;
    case "vooSilencioso":
      /* "se nenhum inimigo estiver colado": na Estrada, se ele ainda não foi
         atingido neste combate — é o que sobra da ideia sem tabuleiro */
      if(!h.foiAtingido) joAplicaCond(h, {t:"invisivel", tu:2}, reg); break;
  }
}

/* ═══════════════════════════════════════════════════════════════════
   ABRIR E FECHAR COMBATE
   ═══════════════════════════════════════════════════════════════════ */
function joAbreCombate(JO, inimigos, titulo, premio){
  JO.esquadrao.forEach(h => { h.escudo = 0; h.foiAtingido = false; h.antiCura = 0; });
  JO.aberturaUsada = false;
  JO.combate = {titulo, inimigos, premio:premio||0, round:0, log:[], fim:null, venceu:null};
  JO.fase = "combate";
  return JO.combate;
}

function joFechaCombate(JO, venceu, motivo){
  const C = JO.combate;
  C.fim = true; C.venceu = venceu;
  const reg = t => C.log.push({r:C.round, t});
  if(motivo && venceu) reg(`<b>${motivo}.</b>`);
  if(venceu){
    const ouro = C.premio;
    JO.ouro += ouro;
    reg(`<b>Caminho livre.</b> +${ouro} de ouro.`);
    /* quem caiu volta em pé para a próxima parada, com 40% da vida: a queda
       custa o combate, não a corrida. A corrida só acaba se caírem todos. */
    JO.esquadrao.forEach(h => {
      h.conds = {}; h.escudo = 0; h.antiCura = 0;
      if(!h.vivo){ h.vivo = true; h.vida = Math.max(1, Math.round(joVidaMax(h)*.4)); }
      else h.vida = Math.min(joVidaMax(h), h.vida + Math.round(joVidaMax(h)*JO_SOPRO_VITORIA));
    });
  } else {
    reg(motivo ? `<b>Fim:</b> ${motivo}.` : `<b>O esquadrão caiu.</b>`);
    /* a fase NÃO vira "fim" aqui. Se virasse, a tela trocaria no instante da
       última pancada e o jogador nunca leria o round que o matou — que é
       exatamente a informação de que ele precisa para a próxima corrida.
       Quem fecha é `joDepoisDoCombate`, depois do botão. */
    JO.fim = {venceu:false, passo:JO.passo, motivo:motivo || "o esquadrão caiu"};
  }
  return C;
}

/* ═══════════════════════════════════════════════════════════════════
   AS PARADAS
   ═══════════════════════════════════════════════════════════════════ */

/* Quem o esquadrão encontra: heróis do catálogo que não foram recrutados.
   Se o pool acabar (não acaba — são 20 contra 3), repete-se sem dó. */
function joInimigosDaEstrada(JO, quantos, elite){
  const meus = JO.esquadrao.map(h => h.id);
  const livres = Object.keys(HEROIS).filter(id => !meus.includes(id));
  const lista = [];
  const usados = [];
  for(let i=0;i<quantos;i++){
    const pool = livres.filter(id => !usados.includes(id));
    const id = joSorteia(JO.rng, pool.length ? pool : livres);
    usados.push(id);
    lista.push(joCriaInimigo(id, JO.passo, elite));
  }
  return lista;
}

/* Quantos inimigos por parada: cresce com a estrada, mas nunca passa de 3 —
   4 contra 3 vira uma bola de neve que o jogador não consegue ler. */
function joTamanhoDaBriga(JO){
  if(JO.passo < 25) return 1;
  if(JO.passo < 60) return 2;
  return 3;
}

/* A feira: três itens do catálogo, preço do catálogo. Nunca repete item que o
   esquadrão já carrega — slot de item é 3 por herói, como na mesa. */
function joOfertaFeira(JO){
  const todos = ITENS_BASE.concat(ITENS_NOVOS);
  const tem = {};
  JO.esquadrao.forEach(h => h.itens.forEach(i => tem[i.id] = (tem[i.id]||0)+1));
  const pool = todos.filter(i => (tem[i.id]||0) < 2);
  const of = [];
  while(of.length < 3 && pool.length){
    const i = Math.floor(JO.rng()*pool.length);
    of.push(pool.splice(i,1)[0]);
  }
  return of;
}

function joCompra(JO, item, heroi, preco){
  /* o preço pode vir de fora (feira com desconto), mas o ITEM guardado é o do
     catálogo, sem cópia: herói com item adulterado é catálogo divergente de
     novo, só que escondido dentro de um save */
  const p = preco === undefined ? item.o : preco;
  if(JO.ouro < p) return {ok:false, por:"ouro curto"};
  if(heroi.itens.length >= 3) return {ok:false, por:"os três slots estão cheios"};
  JO.ouro -= p;
  heroi.itens.push(item);
  if(item.ef && item.ef.vida) heroi.vida += item.ef.vida;   /* vida nova vem cheia */
  if(JO.feira) JO.feira = JO.feira.filter(i => i !== item);
  return {ok:true};
}

/* Um item serve na Estrada? A feira avisa quando parte do texto não vale aqui. */
function joItemSoTabuleiro(item){
  const e = item.ef || {};
  const mortos = JO_EF_ITEM_SEM_ESTRADA.filter(k => e[k]);
  const vivos  = Object.keys(e).filter(k => !JO_EF_ITEM_SEM_ESTRADA.includes(k));
  return {mortos, inutil: mortos.length > 0 && vivos.length === 0};
}

/* As esquinas: escolha com consequência, sem combate. */
const JO_EVENTOS = [
  {n:"Carro parado no acostamento", d:"Dá para mexer no porta-malas. Também dá para ir embora.",
   ops:[{n:"Mexer", d:"+20 de ouro, mas o esquadrão perde 4 de vida cada", ef:{ouro:20, dano:4}},
        {n:"Seguir", d:"Nada acontece", ef:{}}]},
  {n:"Fogueira debaixo do viaduto", d:"Tem gente dividindo comida.",
   ops:[{n:"Comer", d:"Cura 8 em todos", ef:{cura:8}},
        {n:"Pagar a conta", d:"−10 de ouro, cura total", ef:{ouro:-10, curaTudo:1}}]},
  {n:"Sucata aberta", d:"Ninguém olhando.",
   ops:[{n:"Levar peça", d:"Um herói ganha +2 de Poder para sempre", ef:{poderUm:2}},
        {n:"Levar chapa", d:"Um herói ganha +3 de Armadura para sempre", ef:{armUm:3}}]},
  {n:"Pedágio clandestino", d:"Cobram para deixar passar.",
   ops:[{n:"Pagar", d:"−15 de ouro e segue limpo", ef:{ouro:-15}},
        {n:"Furar", d:"Briga na hora", ef:{briga:1}}]},
  {n:"Mercado fechando", d:"O dono quer se livrar do estoque.",
   ops:[{n:"Garimpar", d:"Uma feira com preço pela metade", ef:{feiraBarata:1}},
        {n:"Dormir ali", d:"Cura 12 em todos", ef:{cura:12}}]}
];

/* ═══════════════════════════════════════════════════════════════════
   ANDAR
   ═══════════════════════════════════════════════════════════════════
   O marco FREIA: se a rolagem passaria de 25, 50, 75 ou 100, o esquadrão para
   em cima dele. Sem isso um 6 bem rolado pula o chefe e a corrida perde a
   espinha — e o jogador que pulou nem fica sabendo que pulou. */
function joProximoMarco(de){
  return Object.keys(JO_MARCOS).map(Number).filter(m => m > de).sort((a,b)=>a-b)[0];
}

function joAnda(JO){
  if(JO.fase !== "estrada") return null;
  const d = joDadoMestre(JO);
  const bruto = d.base + d.bonus;
  const marco = joProximoMarco(JO.passo);
  let destino = JO.passo + bruto;
  let freado = false;
  if(marco !== undefined && destino > marco){ destino = marco; freado = true; }
  if(destino > JO_PASSOS) destino = JO_PASSOS;
  JO.passo = destino;
  JO.paradas++;
  return {dado:d.base, bonus:d.bonus, andou:bruto, freado, passo:destino};
}

/* O que a casa faz. Devolve um "cartão" que a tela desenha: tipo, texto e,
   quando for o caso, o combate/feira/escolha que ficou aberto. */
function joResolveCasa(JO){
  const tipo = JO.casas[JO.passo];
  const pedagio = JO.bencaos.reduce((s,b)=> s + (b.ef.pedagio||0), 0);
  if(pedagio) JO.ouro += pedagio;

  if(JO.passo === JO_PASSOS || JO_MARCOS[JO.passo]){
    const m = JO_MARCOS[JO.passo];
    /* o Esquadrão Rival NÃO é elite: três contra três no passo 75 já é o
       combate mais duro da estrada sem precisar do degrau por cima. Com elite
       ele matava 110 de 400 corridas sozinho — mais que o Dragão e o Arauto
       juntos, e num ponto em que o jogador já investiu meia hora. */
    const inimigos = m.rival ? joInimigosDaEstrada(JO, m.rival, false) : [joCriaChefe(m)];
    joAbreCombate(JO, inimigos, m.n, m.ouro);
    return {tipo:"chefe", n:m.n, d:m.d, pedagio};
  }

  switch(tipo){
    case "briga": {
      const n = joTamanhoDaBriga(JO);
      joAbreCombate(JO, joInimigosDaEstrada(JO, n, false), "Briga na estrada",
                    12 + Math.round(JO.passo/5));
      return {tipo, pedagio};
    }
    case "elite": {
      const n = Math.max(1, joTamanhoDaBriga(JO) - 1);
      joAbreCombate(JO, joInimigosDaEstrada(JO, n, true), "Encrenca",
                    30 + Math.round(JO.passo/3));
      return {tipo, pedagio};
    }
    case "bau": {
      const o = 14 + Math.round(JO.rng()*12) + Math.round(JO.passo/5);
      JO.ouro += o;
      JO.fase = "estrada";
      return {tipo, ouro:o, pedagio};
    }
    case "descanso": {
      /* proporcional: um número fixo cura 40% no começo e 12% no fim, e a casa
         deixa de valer parada exatamente quando o jogador mais precisa dela */
      JO.esquadrao.forEach(h => joCura(JO, h, joVidaMax(h)*.35, "", null));
      JO.fase = "estrada";
      return {tipo, cura:"35%", pedagio};
    }
    case "feira":
      JO.feira = joOfertaFeira(JO);
      JO.desconto = 1;
      JO.fase = "feira";
      return {tipo, pedagio};
    case "evento":
      JO.escolha = joSorteia(JO.rng, JO_EVENTOS);
      JO.fase = "evento";
      return {tipo, pedagio};
    default:
      JO.fase = "estrada";
      return {tipo:"saida", pedagio};
  }
}

function joEscolheEvento(JO, idx){
  const ev = JO.escolha;
  if(!ev) return null;
  const op = ev.ops[idx], e = op.ef || {};
  JO.escolha = null;
  if(e.ouro)     JO.ouro = Math.max(0, JO.ouro + e.ouro);
  if(e.cura)     JO.esquadrao.forEach(h => joCura(JO, h, e.cura, "", null));
  if(e.curaTudo) JO.esquadrao.forEach(h => { h.vida = joVidaMax(h); });
  if(e.dano)     JO.esquadrao.forEach(h => joTiraVida(JO, h, e.dano, "", null));
  if(e.poderUm)  JO.esquadrao[0].bonusPoder += e.poderUm;
  if(e.armUm)    JO.esquadrao[0].bonusArm   += e.armUm;
  if(e.feiraBarata){ JO.feira = joOfertaFeira(JO); JO.desconto = .5;
                     JO.fase = "feira"; return {feira:1}; }
  if(e.briga){
    joAbreCombate(JO, joInimigosDaEstrada(JO, joTamanhoDaBriga(JO), false),
                  "Furou o pedágio", 14 + Math.round(JO.passo/6));
    return {briga:1};
  }
  /* o evento pode ter derrubado o esquadrão inteiro: a corrida acaba ali */
  if(!joVivos(JO.esquadrao).length){
    JO.fim = {venceu:false, passo:JO.passo, motivo:"o esquadrão não aguentou a esquina"};
    JO.fase = "fim";
    return {fim:1};
  }
  JO.fase = "estrada";
  return {ok:1};
}

/* ═══════════════════════════════════════════════════════════════════
   BÊNÇÃOS — a escolha depois de cada chefe
   ═══════════════════════════════════════════════════════════════════ */
function joOfertaBencao(JO){
  const tenho = JO.bencaos.map(b => b.id);
  const pool  = JO_BENCAOS.filter(b => !tenho.includes(b.id));
  const of = [];
  while(of.length < 3 && pool.length){
    const i = Math.floor(JO.rng()*pool.length);
    of.push(pool.splice(i,1)[0]);
  }
  return of;
}

function joAplicaBencao(JO, b){
  JO.bencaos.push(b);
  JO.ofertaBencao = null;
  const e = b.ef;
  if(e.poder)    JO.esquadrao.forEach(h => h.bonusPoder += e.poder);
  if(e.arm)      JO.esquadrao.forEach(h => h.bonusArm   += e.arm);
  if(e.vida)     JO.esquadrao.forEach(h => { h.bonusVida += e.vida; h.vida += e.vida; });
  if(e.curaTudo) JO.esquadrao.forEach(h => { h.vida = joVidaMax(h); });
  if(e.ouro)     JO.ouro += e.ouro;
  if(e.regen)    JO.regen    = (JO.regen||0)    + e.regen;
  if(e.aparo)    JO.aparo    = (JO.aparo||0)    + e.aparo;
  if(e.abertura) JO.abertura = 1;
  if(e.pisoDado) JO.pisoDado = Math.max(JO.pisoDado||0, e.pisoDado);
  /* FEIRA DE CHEFE. Medição: com a feira só nas casas sorteadas, o esquadrão
     chegava no fim com 224 de ouro no bolso e 4,6 dos 9 slots vazios — o
     jogador juntava dinheiro para morrer rico. Abrindo uma feira em cada
     chefe, o ouro vira armadura antes do trecho que cobra por ela. */
  JO.feira    = joOfertaFeira(JO);
  JO.desconto = 1;
  JO.fase     = "feira";
  return JO;
}

/* Depois de vencer um combate: chefe dá bênção, resto volta para a estrada. */
function joDepoisDoCombate(JO){
  const C = JO.combate;
  if(!C || !C.fim) return JO.fase;
  if(!C.venceu){ JO.fase = "fim"; return JO.fase; }
  const eraChefe = !!JO_MARCOS[JO.passo];
  JO.combate = null;
  if(JO.passo >= JO_PASSOS){
    JO.fim = {venceu:true, passo:JO_PASSOS, motivo:"a estrada acabou"};
    JO.fase = "fim";
    return JO.fase;
  }
  if(eraChefe){
    JO.chefesMortos++;
    JO.ofertaBencao = joOfertaBencao(JO);
    JO.fase = "bencao";
  } else {
    JO.fase = "estrada";
  }
  return JO.fase;
}

function joRecruta(JO, ids){
  JO.esquadrao = ids.map(joCriaHeroi);
  JO.esquadrao.forEach(h => h.esquadrao = JO.esquadrao);   /* para a aura */
  JO.fase = "estrada";
  return JO;
}

/* ponte para os testes em Node — o navegador não usa isto */
if(typeof module !== "undefined" && module.exports){
  module.exports = {
    JO_PASSOS, JO_ROUND_MAX, JO_MARCOS, JO_TIPOS, JO_BENCAOS, JO_EVENTOS, JO_ESCALA,
    JO_MULT_AREA, JO_SOPRO_VITORIA,
    JO_EF_SEM_TABULEIRO, JO_EF_ITEM_SEM_ESTRADA,
    joRng, joDado, joNovaJornada, joRecruta, joCriaHeroi, joCriaInimigo, joCriaChefe,
    joMontaEstrada, joOfertaRecrutamento, joPoder, joArm, joVidaMax, joItens,
    joBanda, joAlvo, joGolpe, joAplicaCond, joCobraConds, joEncerraTurno, joLimpaConds,
    joRound, joAbreCombate, joFechaCombate, joVivos, joAnda, joProximoMarco,
    joResolveCasa, joEscolheEvento, joOfertaFeira, joCompra, joItemSoTabuleiro,
    joOfertaBencao, joAplicaBencao, joDepoisDoCombate, joDadoMestre,
    joTamanhoDaBriga, joInimigosDaEstrada, joCura, joTiraVida
  };
}
