/* ═══════════════════════════════════════════════════════════════
   A ESTRADA DOS 100 — a tela
   ═══════════════════════════════════════════════════════════════
   Este arquivo NÃO tem regra de jogo. Ele desenha `JO` e chama as funções
   de `jornada.js`. Se uma decisão de balanceamento aparecer aqui, ela está
   no arquivo errado — foi assim que o projeto acabou com três catálogos.
   ═══════════════════════════════════════════════════════════════ */
let JO = null;
let relogio = null;          /* timer do combate automático */

const $  = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const retrato = id => (typeof ARTE !== "undefined" && ARTE[id]) ? ARTE[id] : "";
const retratoChefe = a => (typeof ARTE_MONSTRO !== "undefined" && ARTE_MONSTRO[a]) ? ARTE_MONSTRO[a] : "";

/* ───────── cabeçalho ───────── */
function desenhaCab(){
  if(!JO) return "";
  const pc = JO.passo / JO_PASSOS * 100;
  const marcos = Object.keys(JO_MARCOS).map(Number)
    .map(m => `<div class="marco" style="left:${m}%"></div>`).join("");
  const prox = joProximoMarco(JO.passo);
  return `<div class="cab">
    <div class="linha">
      <h1>A Estrada dos 100</h1>
      <div class="pill">passo <b>${JO.passo}</b></div>
      <div class="pill ouro">◈ ${JO.ouro}</div>
    </div>
    <div class="regua">
      <div class="feito" style="width:${pc}%"></div>${marcos}
      <div class="voce" style="left:${pc}%"></div>
    </div>
    <div class="reguaLeg"><span>0</span>
      <span>${prox !== undefined ? `próximo marco: ${prox}` : "fim da estrada"}</span>
      <span>100</span></div>
  </div>`;
}

/* ───────── uma peça com barra de vida ───────── */
function desenhaPeca(h, lado){
  const max = joVidaMax(h), pc = Math.max(0, h.vida/max*100);
  const img = h.chefe ? retratoChefe(h.arte) : retrato(h.id);
  const conds = Object.keys(h.conds).map(k =>
    `<b title="${esc(CONDS[k].d)}">${CONDS[k].ico} ${CONDS[k].n}${
      h.conds[k].st > 1 ? " ×"+h.conds[k].st : ""}</b>`).join("");
  const escudo = h.escudo > 0 ? `<b>⛨ ${h.escudo}</b>` : "";
  return `<div class="peca${h.vivo ? "" : " morta"}">
    ${img ? `<img class="mini" src="${img}" alt="">` : `<div class="mini"></div>`}
    <div class="info">
      <div class="nm"><div>${esc(h.n)}${h.elite ? " ☠" : ""}</div>
        <span>⚔${joPoder(h)} ⛨${joArm(h)} · ${Math.max(0,h.vida)}/${max}</span></div>
      <div class="barra ${lado}"><i style="width:${pc}%"></i></div>
      <div class="conds">${escudo}${conds}</div>
    </div></div>`;
}

/* ═══════════ TELA 1 — RECRUTAMENTO ═══════════ */
let escolhidos = [];
function telaRecrutar(){
  const cards = JO.oferta.map(id => {
    const h = HEROIS[id], on = escolhidos.includes(id);
    return `<button class="ficha${on ? " on" : ""}" data-id="${id}">
      ${retrato(id) ? `<img class="retrato" src="${retrato(id)}" alt="">` : ""}
      <div class="corpo">
        <p class="n">${esc(h.n)}</p>
        <p class="ep">${esc(h.ep)}</p>
        <div class="tags">
          <span class="tag" style="background:${POS_ROTA[h.pos].cor}">${POS_ROTA[h.pos].n}</span>
          ${/* Suporte e Atirador são rota E classe, e a ficha mostrava
               "SUPORTE SUPORTE". Repetir a palavra não informa nada. */
            POS_ROTA[h.pos].n === h.cls ? "" : `<span class="tag cls">${esc(h.cls)}</span>`}</div>
        <div class="st"><span>♥<b>${h.vida}</b></span><span>⚔<b>${h.poder}</b></span><span>⛨<b>${h.arm}</b></span></div>
      </div></button>`;
  }).join("");
  return `<div class="bloco">
    <h2>Monte o esquadrão</h2>
    <p class="sub">Três dos seis. Eles atravessam os 100 passos juntos — não dá para trocar
    depois. Os <b>dezessete que ficarem de fora</b> você encontra na estrada, do outro lado.</p>
    <div class="grade">${cards}</div>
    <button class="bt forte" id="btVai" ${escolhidos.length === 3 ? "" : "disabled"}>
      ${escolhidos.length === 3 ? "Pegar a estrada" : `Escolha ${3-escolhidos.length} ainda`}</button>
    <p class="nota">O combate resolve sozinho: a cada round cada herói rola um dado, e
    <b>o dado escolhe qual habilidade sai</b> — 1–2 a básica, 3–5 a segunda, 6 a Ultimate.
    É a mesma regra da mesa. O que a Estrada não tem é tabuleiro, então o que fala de
    posição (puxar, empurrar, prender, zona) não acontece aqui.</p>
  </div>`;
}

/* ═══════════ TELA 2 — A ESTRADA ═══════════ */
function telaEstrada(ultimo){
  const esquadrao = JO.esquadrao.map(h => desenhaPeca(h, "nos")).join("");
  const bens = JO.bencaos.length
    ? `<div class="bloco"><h2>Bênçãos</h2>${JO.bencaos.map(b =>
        `<div class="st" style="margin:4px 0"><span>${b.ico}</span><b>${esc(b.n)}</b></div>`).join("")}</div>`
    : "";
  return `<div class="bloco">
      <h2>${ultimo ? "A parada" : "A estrada"}</h2>
      ${ultimo || `<p class="sub">Role o Dado Mestre e ande. Onde parar, acontece.</p>`}
      <button class="bt forte rolar" id="btRola">Rolar e andar</button>
    </div>
    <div class="bloco"><h2>Esquadrão</h2>${esquadrao}</div>${bens}`;
}

function cartaoDaCasa(r, d){
  const t = {
    bau:      `<div class="dado">◈ +${r.ouro}</div><p class="dadoLeg">Achado no acostamento</p>`,
    descanso: `<div class="dado">✚ 35%</div><p class="dadoLeg">Uma laje, e o esquadrão respira</p>`,
    saida:    `<p class="sub">Estrada limpa aqui.</p>`
  }[r.tipo] || "";
  const pedagio = r.pedagio ? `<p class="nota">👃 Faro de Rua: +${r.pedagio} de ouro.</p>` : "";
  return `<div class="dado">${d.dado}${d.bonus ? ` <small style="font-size:22px">+${d.bonus}</small>` : ""}</div>
    <p class="dadoLeg">andou ${d.andou}${d.freado ? " — e o marco freou" : ""} · passo ${d.passo}</p>
    ${t}${pedagio}`;
}

/* ═══════════ TELA 3 — COMBATE ═══════════ */
function telaCombate(){
  const C = JO.combate;
  const log = C.log.map((l,i) =>
    `<div class="${i >= C.log.length-8 ? "novo" : ""}">${l.t}</div>`).join("");
  const acao = C.fim
    ? `<button class="bt forte" id="btSegue">${C.venceu ? "Seguir viagem" : "Ver o estrago"}</button>`
    : `<button class="bt" id="btPula">⏩ Resolver até o fim</button>`;
  return `<div class="bloco">
      <h2>${esc(C.titulo)}${C.round ? ` · round ${C.round}` : ""}</h2>
      <div class="lado"><h3>Eles</h3>${C.inimigos.map(h => desenhaPeca(h,"eles")).join("")}</div>
      <div class="lado"><h3>Nós</h3>${JO.esquadrao.map(h => desenhaPeca(h,"nos")).join("")}</div>
    </div>
    <div class="bloco"><h2>O que está acontecendo</h2>
      <div class="registro" id="reg">${log}</div>${acao}</div>`;
}

/* ═══════════ TELA 4 — FEIRA ═══════════ */
let itemAberto = null;
function telaFeira(){
  const preco = i => Math.round(i.o * (JO.desconto || 1));
  const itens = (JO.feira || []).map((i,n) => {
    const av = joItemSoTabuleiro(i);
    const caro = JO.ouro < preco(i);
    const aviso = av.mortos.length
      ? `<div class="aviso">${av.inutil ? "Não faz nada na Estrada" : "Na Estrada não vale: " +
         av.mortos.join(", ")} — não há tabuleiro aqui.</div>` : "";
    return `<div class="item${caro ? " caro" : ""}">
      <div style="flex:1">
        <p class="n">${esc(i.n)}</p><div class="d">${esc(i.d)}</div>${aviso}
        ${caro ? "" : `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${
          JO.esquadrao.map((h,hi) => `<button class="bt" data-compra="${n}" data-h="${hi}"
            style="width:auto;min-height:36px;padding:7px 11px;margin:0;font-size:12.5px"
            ${h.itens.length >= 3 ? "disabled" : ""}>${esc(h.n)} (${h.itens.length}/3)</button>`).join("")}</div>`}
      </div>
      <div class="pr">◈ ${preco(i)}</div></div>`;
  }).join("") || `<p class="sub">A feira acabou.</p>`;
  return `<div class="bloco">
      <h2>Feira${JO.desconto < 1 ? " — metade do preço" : ""}</h2>
      <p class="sub">Preço e efeito são os da loja da mesa — <code>data/catalogo.js</code>.
      Três slots por herói.</p>
      ${itens}
      <button class="bt forte" id="btFeiraSai">Seguir viagem</button>
    </div>
    <div class="bloco"><h2>Esquadrão</h2>${JO.esquadrao.map(h =>
      desenhaPeca(h,"nos") + (h.itens.length
        ? `<div class="conds" style="margin:-4px 0 8px 50px">${h.itens.map(i =>
            `<b title="${esc(i.d)}">${esc(i.n)}</b>`).join("")}</div>` : "")).join("")}</div>`;
}

/* ═══════════ TELA 5 — ESQUINA ═══════════ */
function telaEvento(){
  const ev = JO.escolha;
  return `<div class="bloco">
    <h2>Esquina</h2>
    <p class="sub"><b>${esc(ev.n)}</b> — ${esc(ev.d)}</p>
    ${ev.ops.map((o,i) => `<button class="bt" data-op="${i}">${esc(o.n)}<span class="d">${esc(o.d)}</span></button>`).join("")}
  </div>`;
}

/* ═══════════ TELA 6 — BÊNÇÃO ═══════════ */
function telaBencao(){
  return `<div class="bloco">
    <h2>O chefe caiu</h2>
    <p class="sub">Escolha uma. Vale para o esquadrão inteiro, até o fim da estrada.</p>
    ${JO.ofertaBencao.map((b,i) => `<button class="bt" data-ben="${i}">${b.ico} ${esc(b.n)}<span class="d">${esc(b.d)}</span></button>`).join("")}
  </div>`;
}

/* ═══════════ TELA 7 — FIM ═══════════ */
function telaFim(){
  const f = JO.fim;
  return `<div class="bloco fim">
      <p class="grande ${f.venceu ? "ok" : "nao"}">${f.venceu ? "100" : f.passo}</p>
      <p>${f.venceu
        ? "O Barão caiu e a estrada acabou. O esquadrão passou."
        : f.passo >= JO_PASSOS
          /* chegar ao 100 e cair no Barão não é "parou no passo 100 de 100" —
             é a corrida inteira feita e o último combate perdido, e o jogador
             merece ler isso em vez de uma frase que parece erro de conta */
          ? "Atravessou a estrada inteira e caiu <b>no Barão</b>, no fim dela."
          : `Parou no passo <b>${f.passo}</b> de 100 — ${esc(f.motivo)}.`}</p>
      <p class="nota">${JO.paradas} paradas · ${JO.chefesMortos} chefe${JO.chefesMortos===1?"":"s"}
        · ${JO.quedas} queda${JO.quedas===1?"":"s"} · ◈ ${JO.ouro} no bolso
        · semente <code>${JO.semente}</code></p>
      <button class="bt forte" id="btDeNovo" style="margin-top:16px">Outra corrida</button>
    </div>`;
}

/* ═══════════ DESENHO E EVENTOS ═══════════ */
let cartao = "";
function desenha(){
  const corpo = {
    recrutar: telaRecrutar, estrada: () => telaEstrada(cartao), combate: telaCombate,
    feira: telaFeira, evento: telaEvento, bencao: telaBencao, fim: telaFim
  }[JO.fase] || (() => "");
  $("app").innerHTML = desenhaCab() + corpo() +
    `<a class="volta" href="../">← voltar ao Jagerlaramais</a>`;
  const reg = $("reg"); if(reg) reg.scrollTop = reg.scrollHeight;
  liga();
}

function liga(){
  const on = (sel, fn) => document.querySelectorAll(sel).forEach(e => e.onclick = () => fn(e));

  on(".ficha", e => {
    const id = e.dataset.id;
    if(escolhidos.includes(id)) escolhidos = escolhidos.filter(x => x !== id);
    else if(escolhidos.length < 3) escolhidos.push(id);
    desenha();
  });
  if($("btVai")) $("btVai").onclick = () => { joRecruta(JO, escolhidos); cartao = ""; desenha(); };

  if($("btRola")) $("btRola").onclick = () => {
    const d = joAnda(JO);
    const r = joResolveCasa(JO);
    cartao = cartaoDaCasa(r, d);
    desenha();
    if(JO.fase === "combate") tocaCombate();
  };

  if($("btPula")) $("btPula").onclick = () => {
    pausa();
    let n = 0;
    while(!JO.combate.fim && n++ < JO_ROUND_MAX + 2) joRound(JO);
    desenha();
  };
  if($("btSegue")) $("btSegue").onclick = () => { joDepoisDoCombate(JO); cartao = ""; desenha(); };

  on("[data-compra]", e => {
    const item = JO.feira[+e.dataset.compra], h = JO.esquadrao[+e.dataset.h];
    const r = joCompra(JO, item, h, Math.round(item.o * (JO.desconto || 1)));
    if(r.ok) JO.feira = JO.feira.filter(i => i !== item);
    desenha();
  });
  if($("btFeiraSai")) $("btFeiraSai").onclick = () => {
    JO.feira = null; JO.desconto = 1; JO.fase = "estrada";
    cartao = ""; desenha();
  };

  on("[data-op]", e => {
    const r = joEscolheEvento(JO, +e.dataset.op);
    cartao = "";
    desenha();
    if(r && r.briga) tocaCombate();
  });
  on("[data-ben]", e => { joAplicaBencao(JO, JO.ofertaBencao[+e.dataset.ben]); cartao = ""; desenha(); });
  if($("btDeNovo")) $("btDeNovo").onclick = comeca;
}

/* O combate roda sozinho — é o que faz dele uma coisa que se ASSISTE. Um round
   por segundo é o ritmo em que dá para ler o registro sem perder o fio. */
function tocaCombate(){
  pausa();
  relogio = setInterval(() => {
    if(!JO.combate || JO.combate.fim){ pausa(); desenha(); return; }
    joRound(JO);
    desenha();
  }, 1000);
}
function pausa(){ if(relogio){ clearInterval(relogio); relogio = null; } }

function comeca(){
  pausa();
  escolhidos = []; cartao = "";
  JO = joNovaJornada();
  desenha();
}
window.addEventListener("DOMContentLoaded", comeca);
