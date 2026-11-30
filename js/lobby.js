/* =====================================================================
   LOBBY DO CAÇADOR · EQUIPAMENTO · DROPS · MISSÕES DIÁRIAS · PENALIDADE
   Depende das globais definidas em index.html (estado, ls, CHAVE, XPK,
   calcJogo, renderJogo, reagirJogo, ITENS_JOGO, GRUPOS, ATRIB, etc.)
   ===================================================================== */
(function(){
const $ = id => document.getElementById(id);
const RCOR = {comum:"#9aa6b2", raro:"#3d8bff", epico:"#a855f7", lendario:"#f5b82e", mitico:"#ef4444"};
const RORDEM = {mitico:0, lendario:1, epico:2, raro:3, comum:4};
const SLOTS = [["arma","⚔️ Arma"],["elmo","🪖 Elmo"],["armadura","🛡️ Armadura"],["luvas","🧤 Luvas"],["botas","👢 Botas"],["acessorio","💍 Acessório"],["titulo","🏷️ Título"]];
const slotNome = s => (SLOTS.find(x=>x[0]===s)||[,"🏆 Relíquia"])[1];
const PONTOS = {comum:3, raro:6, epico:10, lendario:16, mitico:25};
const lerJSON = (k, padrao) => { try{ return JSON.parse(ls.get(CHAVE+k)) ?? padrao; }catch(e){ return padrao; } };
const gravar = (k, v) => ls.set(CHAVE+k, JSON.stringify(v));

function statsBoss(id, r){
  const p = PONTOS[r], a = ATRIB.find(x=>x.g.includes(id));
  if(a) return {[a.k]: p};
  const todos = {}; ATRIB.forEach(x=>todos[x.k]=Math.ceil(p/3));
  const sem = {"sprint-s1":"INT","sprint-s2":"FOR","sprint-s3":"VIT"}[id];
  return sem ? {[sem]: p} : todos;
}

/* ---------- aleatoriedade determinística (marcar/desmarcar não rerrola) ---------- */
let SEED = ls.get(CHAVE+"-seed");
if(!SEED){ SEED = Math.random().toString(36).slice(2,10); ls.set(CHAVE+"-seed", SEED); }
function rnd(str){   /* cyrb53: hash de 53 bits bem distribuído → número entre 0 e 1 */
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for(let i=0;i<str.length;i++){ const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1>>>16), 2246822507) ^ Math.imul(h2 ^ (h2>>>13), 3266489909);
  h2 = Math.imul(h2 ^ (h2>>>16), 2246822507) ^ Math.imul(h1 ^ (h1>>>13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1>>>0)) / 9007199254740992;
}
function chanceDe(k){
  if(k.startsWith("s30-")) return XPK[k]>=100 ? 1 : .5;
  if(k.startsWith("sem-") || k.startsWith("livros-")) return 1;
  return XPK[k]===20 ? .35 : XPK[k]===15 ? .3 : .2;
}
function raridadeDe(k){
  const grande = /^(s30|sem|livros)-/.test(k);
  const pesos = grande ? [["comum",35],["raro",38],["epico",18],["lendario",8],["mitico",1]]
                       : [["comum",60],["raro",28],["epico",9],["lendario",2.7],["mitico",.3]];
  let r = rnd(SEED+k+"r") * 100;
  for(const [n,p] of pesos){ if((r-=p) < 0) return n; }
  return "comum";
}
/* o item sorteado fica guardado: itens novos no LOOT não trocam drops antigos */
let CACHE = lerJSON("-dropcache", {});
function drops(){
  const out = []; let mudou = false;
  for(const k of Object.keys(estado)){
    if(!XPK[k] || rnd(SEED+k) >= chanceDe(k)) continue;
    let id = CACHE[k];
    if(!id){ const r = raridadeDe(k), lista = LOOT.filter(l=>l[4]===r); id = lista[Math.floor(rnd(SEED+k+"i")*lista.length)][0]; CACHE[k] = id; mudou = true; }
    out.push({uid:"d:"+k, id});
  }
  if(mudou) gravar("-dropcache", CACHE);
  return out;
}

/* ---------- moedas e loja ---------- */
let COMPRAS = lerJSON("-compras", []);
const moedaDe = k => k.startsWith("s30-") ? 20 : k.startsWith("sem-") ? 30 : k.startsWith("livros-") ? 40 : XPK[k]===20 ? 5 : XPK[k]===15 ? 3 : 2;
function moedas(j){
  j = j || calcJogo();
  let m = 0;
  for(const k of Object.keys(estado)) if(XPK[k]) m += moedaDe(k);
  m += j.itens.length * 50;
  m += Object.keys(j.pd).filter(d=>diariaCompleta(d, j.pd)).length * 25;
  if(window.MISSOES_JOGO) m += MISSOES_JOGO.recompensas().moedas;
  return m - COMPRAS.reduce((a,c)=>a+c.preco, 0);
}
/* estoque do mercador: troca a cada hora cheia e é igual para todos os jogadores */
const PRECO_RAR = {comum:60, raro:140, epico:320, lendario:800};
function estoque(){
  const hora = Math.floor(Date.now()/3600e3);
  const pool = [...LOJA_ITENS.map(l=>({id:l[0], preco:l[8], l, exclusivo:true})),
                ...LOOT.filter(l=>l[4]!=="mitico").map(l=>({id:l[0], preco:PRECO_RAR[l[4]], l}))];
  const itens = [];
  for(let i=0; itens.length<5 && i<60; i++){
    const c = pool[Math.floor(rnd("loja-gorim-"+hora+"-"+i)*pool.length)];
    if(!itens.includes(c)) itens.push(c);
  }
  const resta = Math.ceil(((hora+1)*3600e3 - Date.now())/60000);
  return {hora, itens, resta};
}
function comprar(id){
  const saldo = moedas(), est = estoque();
  let itemId, preco;
  if(id==="bau"){
    preco = BAU_PRECO; if(saldo < preco) return toast("Mercador", "Moedas insuficientes, caçador.");
    let r = Math.random()*100, rar = "comum";
    for(const [n,p] of [["comum",30],["raro",40],["epico",20],["lendario",9],["mitico",1]]){ if((r-=p) < 0){ rar = n; break; } }
    const lista = LOOT.filter(l=>l[4]===rar); itemId = lista[Math.floor(Math.random()*lista.length)][0];
  } else {
    const c = est.itens.find(x=>x.id===id); if(!c) return toast("Mercador", "Esse item saiu do estoque. Volte na próxima hora!");
    preco = c.preco; if(saldo < preco) return toast("Mercador", "Moedas insuficientes, caçador.");
    if(c.exclusivo && COMPRAS.some(x=>x.id===id)) return toast("Mercador", "Você já tem esse item.");
    if(COMPRAS.some(x=>x.id===id && x.hora===est.hora)) return toast("Mercador", "Só uma unidade por estoque.");
    itemId = id;
  }
  COMPRAS.push({id:itemId, ts:Date.now(), preco, hora:est.hora}); gravar("-compras", COMPRAS);
  const it = itemDe({uid:"s:"+COMPRAS[COMPRAS.length-1].ts, id:itemId});
  const ok = document.getElementById("popOk"); if(ok) ok.click();
  popup(`<small>[ MERCADOR GORIM ] ${id==="bau" ? "BAÚ MISTERIOSO" : "COMPRA FEITA"}</small><span class="ic">${it.ic}</span><h5 style="font-size:22px">${it.nome}</h5>
    <small style="color:var(--r)">${RARIDADE[it.r]} · ${slotNome(it.slot)}</small><p>${it.desc}<br><br><b style="color:#fff">${statsTxt(it.stats)}</b><br><br>−${preco} 🪙 · Já está no seu baú.</p>`, it.r);
  window.dispatchEvent(new CustomEvent("missao", {detail:{tipo:"comprar"}}));
  renderJogo();
}
function abrirLoja(){
  const saldo = moedas(), est = estoque();
  window.dispatchEvent(new CustomEvent("missao", {detail:{tipo:"mercador"}}));
  const linha = (id, ic, nome, r, info, preco, tem) => `<li style="display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px dotted #2fa8ff33;text-align:left">
    <span style="font-size:24px">${ic}</span><span style="flex:1"><b style="color:${RCOR[r]||"#fff"}">${nome}</b><br><small style="letter-spacing:0;font-size:11.5px;color:#9fb6d6">${info}</small></span>
    <button data-comprar="${id}" ${tem||saldo<preco?"disabled":""} style="padding:4px 10px;font-size:12px;opacity:${tem||saldo<preco?.45:1}">${tem?"Comprado":preco+" 🪙"}</button></li>`;
  popup(`<small>[ MERCADOR GORIM ]</small><h5 style="font-size:22px">"Olá, caçador! Dê uma olhada."</h5>
    <p style="margin:4px 0 8px">Seu saldo: <b style="color:#facc15">${saldo} 🪙</b> · ⏳ Novo estoque em <b style="color:#fff">${est.resta} min</b></p>
    <ul style="list-style:none;margin:0 0 14px;padding:0;max-height:46vh;overflow:auto">
      ${linha("bau","🎁","Baú Misterioso","lendario","Um item aleatório, com chance de Lendário e Mítico. Sempre disponível.", BAU_PRECO, false)}
      ${est.itens.map(c=>linha(c.id, c.l[1], c.l[2], c.l[4], `${c.exclusivo?"⭐ Exclusivo · ":""}${RARIDADE[c.l[4]]} · ${slotNome(c.l[3])} · ${statsTxt(c.l[5])}`, c.preco,
        c.exclusivo ? COMPRAS.some(x=>x.id===c.id) : COMPRAS.some(x=>x.id===c.id && x.hora===est.hora))).join("")}
    </ul>
    <p style="font-size:12px;margin:0 0 12px">O estoque muda a cada hora cheia e é o mesmo para todos os caçadores.</p>`, "raro");
}
document.addEventListener("click", e=>{ const b = e.target.closest("[data-comprar]"); if(b && !b.disabled) comprar(b.dataset.comprar); });

/* ---------- inventário e equipamento ---------- */
function itemDe(e){
  if(e.uid.startsWith("b:")){
    const id = e.uid.slice(2), [ic,nome,r,desc] = ITENS_JOGO[id], [slot,tipo] = BOSS[id]||["reliquia"];
    return {uid:e.uid, ic, nome, r, desc, slot, tipo, stats: slot==="reliquia" ? {} : statsBoss(id,r), origem:"Chefe"};
  }
  const l = LOOT.find(x=>x[0]===e.id) || LOJA_ITENS.find(x=>x[0]===e.id);
  return {uid:e.uid, ic:l[1], nome:l[2], slot:l[3], r:l[4], stats:l[5], tipo:l[6], desc:l[7], origem: e.uid.startsWith("s:") ? "Loja" : "Drop"};
}
function inventario(j){
  j = j || calcJogo();
  return [...j.itens.filter(id=>ITENS_JOGO[id]).map(id=>({uid:"b:"+id})), ...j.drops, ...COMPRAS.map(c=>({uid:"s:"+c.ts, id:c.id}))].map(itemDe)
    .sort((a,b)=>RORDEM[a.r]-RORDEM[b.r] || a.nome.localeCompare(b.nome));
}
let EQUIP = lerJSON("-equip", {});
let VISTOS = new Set(lerJSON("-vistos", []));
function equipados(inv){
  const m = {};
  SLOTS.forEach(([s])=>{ const it = inv.find(i=>i.uid===EQUIP[s] && i.slot===s); if(it) m[s]=it; });
  return m;
}
function bonus(eq){
  const b = {}; Object.values(eq).forEach(it=>Object.entries(it.stats).forEach(([k,v])=>b[k]=(b[k]||0)+v)); return b;
}
const statsTxt = st => Object.entries(st).map(([k,v])=>`+${v} ${k}`).join(" · ") || "Sem atributos: fica exposto na estante do quarto";

/* ---------- missões diárias e Zona de Penalidade ---------- */
const TAREFAS_DIA = ["Resolver 3 exercícios de algoritmo", "30 min de leitura técnica (doc ou livro)", "Fazer pelo menos 1 commit no GitHub"];
const TAREFAS_PEN = ["Resolver 10 exercícios de algoritmo", "Revisar por 1 h a última fase estudada", "30 min de flashcards + escrever um resumo do que aprendeu"];
let DIARIAS = lerJSON("-diarias", {});
let PEN = lerJSON("-pen", {limpoAte:null, hist:[], tarefas:[false,false,false]});
let INICIO = ls.get(CHAVE+"-inicio");
if(!INICIO){ INICIO = hoje(); ls.set(CHAVE+"-inicio", INICIO); }

const descanso = d => new Date(d+"T12:00:00").getDay()===0;   // domingo
function diariaCompleta(d, pd){
  pd = pd || porDia();
  return ((pd[d]||{n:0}).n >= 5) && (DIARIAS[d]||[]).filter(Boolean).length === TAREFAS_DIA.length;
}
window.diariaCompleta = diariaCompleta;

function diasPerdidos(){
  const pd = porDia(), out = [];
  const d = new Date(INICIO+"T12:00:00");
  const limite = PEN.limpoAte;
  while(diaDe(d) < hoje()){
    const s = diaDe(d);
    if((!limite || s > limite) && !descanso(s) && !diariaCompleta(s, pd)) out.push(s);
    d.setDate(d.getDate()+1);
  }
  return out;
}
function penalidadePendente(){
  const p = diasPerdidos();
  if(!p.length) return null;
  const ini = new Date(p[0]+"T00:00:00"); ini.setDate(ini.getDate()+1);
  return {dias:p, ini: ini.getTime()};
}
function janelas(){
  const j = PEN.hist.map(h=>({ini:h.ini, fim:h.fim}));
  const p = penalidadePendente(); if(p) j.push({ini:p.ini, fim:Infinity});
  return j;
}

/* ---------- integra com o motor de XP ---------- */
const _calc = window.calcJogo, _render = window.renderJogo, _reagir = window.reagirJogo;
window.calcJogo = function(){
  const j = _calc(), jan = janelas();
  let menos = 0;
  if(jan.length) for(const [k,v] of Object.entries(estado))
    if(typeof v==="number" && v>1000 && jan.some(w=>v>=w.ini && v<w.fim)) menos += Math.floor((XPK[k]||0)/2);
  j.xp -= menos; j.debuff = menos;
  if(window.MISSOES_JOGO) j.xp += MISSOES_JOGO.recompensas().xp;
  j.nivel = nivelDe(j.xp); j.rank = rankDe(j.nivel);
  j.drops = drops();
  return j;
};
window.reagirJogo = function(antes, marcou, k){
  _reagir(antes, marcou, k);
  const dep = calcJogo();
  dep.drops.filter(d=>!antes.drops.some(a=>a.uid===d.uid)).forEach(d=>{
    const it = itemDe(d), raro = it.r==="lendario" || it.r==="mitico";
    popup(`<small>[ SISTEMA ] ${raro ? "DROP "+RARIDADE[it.r].toUpperCase()+"!" : "ITEM OBTIDO"}</small>
      <span class="ic">${it.ic}</span><h5 style="font-size:22px">${it.nome}</h5>
      <small style="color:var(--r)">${RARIDADE[it.r]} · ${slotNome(it.slot)}</small>
      <p>${it.desc}<br><br><b style="color:#fff">${statsTxt(it.stats)}</b><br><br>Abra o baú no Lobby para equipar.</p>`, it.r);
  });
  checarDiaria(antes);
};
let diariaAntes = diariaCompleta(hoje());
function checarDiaria(){
  const agora = diariaCompleta(hoje());
  if(agora && !diariaAntes) popup(`<small>[ SISTEMA ]</small><h5 style="font-size:26px">MISSÃO DIÁRIA CONCLUÍDA</h5><p>Recompensa: <b style="color:#fff">+100 XP</b><br>Você ficou um pouco mais forte hoje.</p>`, "raro");
  diariaAntes = agora;
}
window.renderJogo = function(){ _render(); renderExtras(); };

/* ---------- render dos painéis ---------- */
function renderExtras(){
  const j = calcJogo(), inv = inventario(j), eq = equipados(inv), b = bonus(eq);

  /* atributos com bônus de equipamento */
  const attrsEl = $("attrs");
  if(attrsEl) attrsEl.innerHTML = ATRIB.map(a=>{
    let tot=0, c=0;
    a.g.forEach(id=>{ const g=GRUPOS.find(x=>x.id===id); if(g){ tot+=g.n; c+=g.c; } });
    a.s.forEach(d=>{ tot+=3; if(estado["s30-"+d]) c+=3; });
    const base = 10 + Math.round((tot?c/tot:0)*90);
    return `<li title="${a.desc}"><span>${a.k} · ${a.nome}</span><b>${base}${b[a.k]?` <span style="color:#4ade80">+${b[a.k]}</span>`:""}</b></li>`;
  }).join("");

  const feitasHoje = (DIARIAS[hoje()]||[]).filter(Boolean).length + ((j.pd[hoje()]||{n:0}).n>=5?1:0);
  if($("stDiaria")) $("stDiaria").textContent = `${feitasHoje}/4${feitasHoje===4?" ✔":""}`;

  renderMissao(j);
  renderEquip(inv, eq, b, j);
  renderInv(inv, eq);
  LOBBY.estado = {j, eq, inv, pen: penalidadePendente(), diaria: diariaCompleta(hoje(), j.pd), novos: inv.some(i=>!VISTOS.has(i.uid))};
}

function tempoRestante(){
  const f = new Date(); f.setHours(24,0,0,0);
  const m = Math.max(0, Math.floor((f - Date.now())/60000));
  return `${String(Math.floor(m/60)).padStart(2,"0")}h ${String(m%60).padStart(2,"0")}min`;
}
function renderMissao(j){
  const el = $("missao"); if(!el) return;
  const d = hoje(), n = (j.pd[d]||{n:0}).n, man = DIARIAS[d] || [], pen = penalidadePendente();
  const fmt = s => s.split("-").reverse().slice(0,2).join("/");
  const cumpridas = Object.keys(DIARIAS).filter(x=>diariaCompleta(x, j.pd)).length;
  let h = "";
  if(pen){
    h += `<div class="pen"><div class="pen-tit">⚠️ ZONA DE PENALIDADE</div>
      <p>Você não concluiu a missão diária de <b>${pen.dias.map(fmt).join(", ")}</b>.<br>
      <b>Debuff ativo:</b> −50% de XP em tudo que concluir até cumprir a penalidade. Sua sequência foi zerada.</p>
      <ul class="dq">${TAREFAS_PEN.map((t,i)=>`<li class="${PEN.tarefas[i]?"ok":""}"><label><input type="checkbox" data-pen="${i}" ${PEN.tarefas[i]?"checked":""}> ${t}</label></li>`).join("")}</ul>
      <p class="mut">Cumpra as 3 tarefas para sair da Zona de Penalidade.</p></div>`;
  }
  h += `<div class="dq-tit">MISSÃO DIÁRIA: TREINO DO PROGRAMADOR</div>
    ${descanso(d) ? `<p class="mut" style="text-align:center">Domingo é dia de descanso: a missão é opcional e não gera penalidade.</p>` : ""}
    <ul class="dq">
      <li class="${n>=5?"ok":""}"><span>☑ Concluir 5 tópicos ou passos do roadmap</span><b>${Math.min(n,5)}/5</b></li>
      ${TAREFAS_DIA.map((t,i)=>`<li class="${man[i]?"ok":""}"><label><input type="checkbox" data-dq="${i}" ${man[i]?"checked":""}> ${t}</label></li>`).join("")}
    </ul>
    <div class="dq-rodape"><span>🎁 Recompensa: <b>+100 XP</b></span><span>⏳ Restam <b id="dqTempo">${tempoRestante()}</b></span></div>
    <p class="dq-aviso">${diariaCompleta(d, j.pd) ? "✔ Missão de hoje cumprida. Descanse bem, caçador." : "Se a missão não for concluída até 23:59, você será enviado à <b>Zona de Penalidade</b>."}</p>
    <p style="text-align:center;margin:8px 0 0;font-size:14px">🪙 Moedas: <b style="color:#facc15">${moedas(j)}</b> <span class="mut">· gaste com o Mercador Gorim na cidade</span></p>
    <p class="mut" style="text-align:center;margin:4px 0 0">Missões cumpridas: <b>${cumpridas}</b> · Penalidades cumpridas: <b>${PEN.hist.length}</b></p>`;
  el.innerHTML = h;
}

function renderEquip(inv, eq, b, j){
  const el = $("equip"); if(!el) return;
  const poder = Object.values(b).reduce((a,v)=>a+v,0) + j.nivel*10;
  el.innerHTML = `<div class="eq-wrap"><canvas id="avatarBig" width="240" height="240" aria-label="Seu personagem"></canvas>
    <div class="eq-lado"><div class="poder">PODER DE COMBATE <b>${poder}</b></div>
    <ul class="eq-slots">${SLOTS.map(([s,n])=>{ const it = eq[s];
      return `<li class="${it?"r-"+it.r:""}"><span class="sl">${n}</span>${it?`<span class="nm" style="color:${RCOR[it.r]}">${it.ic} ${it.nome}</span><button data-desequipar="${s}" title="Remover">✕</button>`:`<span class="nm vazio">vazio</span>`}</li>`;
    }).join("")}</ul></div></div>`;
  const c = $("avatarBig").getContext("2d");
  c.setTransform(6,0,0,6,0,0); c.imageSmoothingEnabled = false;
  c.fillStyle = "#0a1430"; c.fillRect(0,0,40,40);
  desenharHeroi(c, 19, 38, "baixo", 0, eq, j.rank, null, null, performance.now()/1000);
}

let FILTRO = "todos", SELEC = null;
function renderInv(inv, eq){
  const el = $("inv2"); if(!el) return;
  const filtros = [["todos","Todos"], ...SLOTS, ["reliquia","🏆 Relíquias"]];
  $("invFiltros").innerHTML = filtros.map(([k,n])=>`<button class="${FILTRO===k?"on":""}" data-filtro="${k}">${n}</button>`).join("")
    + `<button data-vistos="1">👁️ Marcar todos como vistos</button>`;
  const lista = inv.filter(i=>FILTRO==="todos" || i.slot===FILTRO);
  const equipadosUid = new Set(Object.values(eq).map(i=>i.uid));
  el.innerHTML = lista.length ? lista.map(i=>`<div class="item r-${i.r} ${SELEC===i.uid?"sel":""}" data-item="${i.uid}" tabindex="0">
      ${!VISTOS.has(i.uid)?`<em class="novo">NOVO</em>`:""}${equipadosUid.has(i.uid)?`<em class="eqp">E</em>`:""}
      <span class="ic">${i.ic}</span><b>${i.nome}</b><small>${RARIDADE[i.r]}</small><p>${slotNome(i.slot)}</p></div>`).join("")
    : `<p class="mut">Nada aqui ainda. Conclua tópicos, passos e dias do sprint: cada um tem chance de drop.</p>`;
  const s = inv.find(i=>i.uid===SELEC);
  $("invDet").innerHTML = s ? `<div class="det r-${s.r}"><span class="ic">${s.ic}</span><div>
      <b style="color:${RCOR[s.r]}">${s.nome}</b><small>${RARIDADE[s.r]} · ${slotNome(s.slot)} · ${s.origem}</small>
      <p>${s.desc}</p><p><b>${statsTxt(s.stats)}</b></p>
      ${s.slot==="reliquia" ? "" : equipadosUid.has(s.uid) ? `<button data-desequipar="${s.slot}">Remover</button>` : `<button data-equipar="${s.uid}">Equipar</button>`}
    </div></div>` : `<p class="mut">Clique num item para ver os detalhes e equipar.</p>`;
}

/* ---------- eventos dos painéis ---------- */
document.addEventListener("click", e=>{
  const t = e.target.closest("[data-equipar],[data-desequipar],[data-filtro],[data-item],[data-vistos]");
  if(!t) return;
  if(t.dataset.equipar){
    const it = inventario().find(i=>i.uid===t.dataset.equipar);
    if(it){ EQUIP[it.slot] = it.uid; gravar("-equip", EQUIP); window.dispatchEvent(new CustomEvent("missao", {detail:{tipo:"equipar"}})); toast("Equipado", `${it.ic} <b>${it.nome}</b><br>${statsTxt(it.stats)}`); }
  } else if(t.dataset.desequipar){ delete EQUIP[t.dataset.desequipar]; gravar("-equip", EQUIP); }
  else if(t.dataset.filtro){ FILTRO = t.dataset.filtro; }
  else if(t.dataset.item){ SELEC = t.dataset.item; VISTOS.add(SELEC); gravar("-vistos", [...VISTOS]); }
  else if(t.dataset.vistos){ inventario().forEach(i=>VISTOS.add(i.uid)); gravar("-vistos", [...VISTOS]); }
  renderJogo();
});
document.addEventListener("change", e=>{
  const t = e.target;
  if(t.dataset.dq !== undefined){
    const antes = calcJogo();
    const d = hoje(); DIARIAS[d] = DIARIAS[d] || [false,false,false];
    DIARIAS[d][+t.dataset.dq] = t.checked; gravar("-diarias", DIARIAS);
    renderJogo();
    const dep = calcJogo();
    if(dep.nivel > antes.nivel) popup(`<small>[ SISTEMA ]</small><h5>LEVEL UP!</h5><p>Nível ${antes.nivel} → <b style="color:#fff">${dep.nivel}</b></p>`);
    checarDiaria();
  }
  if(t.dataset.pen !== undefined){
    PEN.tarefas[+t.dataset.pen] = t.checked;
    if(PEN.tarefas.every(Boolean)){
      const p = penalidadePendente();
      if(p) PEN.hist.push({ini:p.ini, fim:Date.now(), dias:p.dias});
      const ontem = new Date(); ontem.setDate(ontem.getDate()-1);
      PEN.limpoAte = diaDe(ontem); PEN.tarefas = [false,false,false];
      popup(`<small>[ SISTEMA ]</small><h5 style="font-size:26px">PENALIDADE CUMPRIDA</h5><p>O debuff foi removido. O XP volta ao normal a partir de agora.<br><br>Não deixe acontecer de novo, caçador.</p>`, "raro");
    }
    gravar("-pen", PEN); renderJogo();
  }
});
setInterval(()=>{ const t=$("dqTempo"); if(t) t.textContent = tempoRestante(); if(LOBBY.dia !== hoje()){ LOBBY.dia = hoje(); renderJogo(); } }, 30000);

/* =====================================================================
   DESENHO EM PIXEL ART
   ===================================================================== */
const PELE = "#f1c8a0", CABELO = "#1b1830";
function px(c, x, y, w, h, cor){ c.fillStyle = cor; c.fillRect(x, y, w, h); }

/* ---------- herói em pixel art (sprite 20x36, original) ----------
   K cabelo · H brilho do cabelo · h sombra do cabelo · S pele · s sombra da pele
   E olho · O brilho do olho · M boca · C casaco · c sombra do casaco · L luz do casaco
   T acabamento (cor da raridade) · W camisa · w sombra da camisa · P calça · p sombra da calça
   B botas · b sombra das botas · G mãos/luvas */
const SPR_FRENTE = [
"......K...KK.K......",
".....KKK.KKKKKK.....",
"....KKHKKKKHKKKK....",
"...KKHHKKKKHHKKKK...",
"...KKKHKKKKKHKKKK...",
"..KKKKKKKKKKKKKKKK..",
"..KhKKSKKSSKKSKKhK..",
"...hKSSSSSSSSSSKh...",
"...hKSOESSSSOESKh...",
"....KSEESSSSEESK....",
"....KsSSSSSSSSsK....",
".....sSSSSMSSSs.....",
"......ssSSSSss......",
"....LCCCsSSsCCCc....",
"...LLCCTWWWWTCCcc...",
"..LLCCCTWWWWTCCCcc..",
"..LCCcCTWWwWTCcCCc..",
"..LCCcCTWWWWTCcCCc..",
"..LCCcCTWwWWTCcCCc..",
"..LCcCCTWWWwTCCcCc..",
"..GGcCCTWWWWTCCcGG..",
"..GGcCCTPPPPTCCcGG..",
"...LcCCTPPPPTCCcc...",
"...LcCCTPPPPTCCcc...",
"..LccCCTPP.PTCCccc..",
"..LcCCCTPP.PTCCCcc..",
".LccCCCTPP.PTCCCccc.",
".LcCCC.TPP.PT.CCCcc.",
".LcCC...PP.PP..CCcc.",
".cC.....PP.PP...Ccc.",
"........PP.PP.......",
"........Pp.Pp.......",
"........Pp.Pp.......",
".......BBB.BBB......",
".......BbB.BbB......",
"......bBBB.BBBb....."];
const SPR_LADO = [
".......KKK.K........",
"......KKKKKKKK......",
".....KKHKKKKKKK.....",
"....KKHHKKKKKKKK....",
"....KKKHKKKHKKKKK...",
"...hKKKKKKKKKKSKK...",
"...hKKKKKKKSSSSK....",
"....hKKKKKSSSSSS....",
"....hKKKKSSSOESS....",
".....KKKKSSSEESS....",
".....hKKSSSSSSSs....",
"......KsSSSSSMs.....",
".......ssSSSss......",
"......LCCsSCCc......",
".....LCCCTWWCc......",
".....LCCCTWWCCc.....",
"....LLCCCTWWCCc.....",
"....LCCCCTWWCCc.....",
"....LCCCCTWwCCc.....",
"....LCCGGTWWCCc.....",
"....LCCGGTPPCCc.....",
"....LCCCCTPPCCc.....",
"...LcCCCCTPPCcc.....",
"...LcCCCCTPPCcc.....",
"..LccCCCCTPPCcc.....",
"..LcCCCCCTPPCcc.....",
".LccCCCCC.PPCcc.....",
".LcCCCCC..PP.cc.....",
"LcCCC.....PP........",
"cCc......PP.P.......",
".........PP.P.......",
".........Pp..P......",
"........Pp...p......",
"........BBB..BB.....",
"........BbB..BBB....",
".......bBBB..bBBB..."];
/* costas: rosto vira cabelo e a camisa vira casaco */
const SPR_COSTAS = SPR_FRENTE.map((l,i)=> i>=6 && i<=12 ? l.replace(/[SsEOM]/g,"K") : i>=13 ? l.replace(/[Ww]/g,"C").replace(/T/g,"c") : l);

/* ---------- aparência personalizável ---------- */
let VISUAL = Object.assign({}, PRESETS[0], lerJSON("-visual", {}));
function misturar(hex, alvo, f){
  const a = parseInt(hex.slice(1),16), b = parseInt(alvo.slice(1),16);
  const ch = s => Math.round(((a>>s)&255)*(1-f) + ((b>>s)&255)*f);
  return "#" + ((1<<24) + (ch(16)<<16) + (ch(8)<<8) + ch(0)).toString(16).slice(1);
}
const clarear = (h,f) => misturar(h, "#ffffff", f), escurecer = (h,f) => misturar(h, "#000000", f);

function desenharSprite(c, mapa, ox, oy, pal, espelhar, balanco, jaqueta){
  for(let r=0;r<mapa.length;r++){
    const linha = mapa[r];
    for(let i=0;i<linha.length;i++){
      const ch = linha[i]; if(ch==="." || !pal[ch]) continue;
      const desl = r>=26 && "CcLT".includes(ch) ? balanco : 0;   /* só a barra do casaco balança; pernas nunca */
      if(jaqueta && r>=23 && (ch==="C" || ch==="c" || ch==="T")) continue;
      c.fillStyle = pal[ch];
      c.fillRect(ox + (espelhar ? 19-i : i) + desl, oy + r, 1, 1);
    }
  }
}

/* desenha o herói numa tela auxiliar e cola com contorno escuro (silhueta) */
const BUF = document.createElement("canvas"); BUF.width = 64; BUF.height = 80;
const SIL = document.createElement("canvas"); SIL.width = 64; SIL.height = 80;
const bg = BUF.getContext("2d"), sg = SIL.getContext("2d");
const BX = 22, BY = 30;   /* onde o canto do sprite fica dentro da tela auxiliar */

function desenharHeroi(c, x, y, dir, quadro, eq, rank, nome, nivel, t, vis){
  const V = vis || VISUAL;
  const cor = s => eq[s] ? RCOR[eq[s].r] : null;
  const andar = quadro ? -1 : 0;
  const ox = Math.round(x-10), oy = Math.round(y-35) + andar;

  /* aura das sombras (rank A/S ou item mítico) — atrás de tudo */
  if(rank==="S" || rank==="A" || Object.values(eq).some(i=>i.r==="mitico")){
    for(let i=0;i<10;i++){
      const f = (t*0.7 + i/10) % 1;
      c.globalAlpha = (1-f)*0.75;
      px(c, ox+3+((i*7)%15), oy+34-f*34, 1, 2+(i%2), i%2 ? "#6d28d9" : "#1e0b3a");
    }
    c.globalAlpha = 1;
  }
  c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(x, y, 7, 2, 0, 0, Math.PI*2); c.fill();

  /* ---- monta o sprite na tela auxiliar ---- */
  bg.setTransform(1,0,0,1,0,0); bg.clearRect(0,0,BUF.width,BUF.height);
  bg.setTransform(1,0,0,1,BX-ox,BY-oy);
  const g = bg;
  const lend = eq.armadura && RORDEM[eq.armadura.r] <= 1;
  const bota = cor("botas") || "#3a3a46";
  const casaco = lend ? misturar(V.casaco, cor("armadura"), .12) : V.casaco;
  const pal = {
    K:V.cabelo, H:clarear(V.cabelo,.28), h:escurecer(V.cabelo,.32),
    S:V.pele, s:escurecer(V.pele,.15), M:escurecer(V.pele,.38),
    E: rank==="S" ? "#a855f7" : V.olhos, O:"#ffffff",
    C:casaco, c:escurecer(casaco,.42), L:clarear(casaco,.2),
    T: cor("armadura") || clarear(casaco,.3), W:V.camisa, w:escurecer(V.camisa,.22),
    P:V.calca, p:escurecer(V.calca,.35), B:bota, b:escurecer(bota,.4), G: cor("luvas") || V.pele
  };
  const balanco = quadro ? 1 : 0;   /* casaco só balança no passo; parado fica imóvel */
  const mapa = dir==="cima" ? SPR_COSTAS : (dir==="esq" || dir==="dir") ? SPR_LADO : SPR_FRENTE;
  const lado = dir==="esq" || dir==="dir", esp = dir==="esq";
  const pm = (x0, y0, w, h, cr) => px(g, esp ? ox + 20 - x0 - w : ox + x0, oy + y0, w, h, cr);
  /* cabelo atrás do corpo */
  if(V.estilo==="longo" && lado){ pm(3, 6, 4, 13, V.cabelo); pm(3, 6, 1, 11, pal.H); pm(6, 8, 1, 10, pal.h); }
  if(V.estilo==="rabo" && lado){ pm(2, 5, 3, 2, V.cabelo); pm(1, 7, 2, 7, V.cabelo); pm(1, 8, 1, 5, pal.H); pm(1, 14, 1, 2, pal.h); }
  desenharSprite(g, mapa, ox, oy, pal, esp, balanco, V.roupa==="jaqueta");
  /* cabelo/capuz na frente */
  if(V.estilo==="longo"){
    if(dir==="baixo"){ pm(2, 6, 2, 12, V.cabelo); pm(16, 6, 2, 12, V.cabelo); pm(2, 7, 1, 9, pal.H); pm(17, 8, 1, 9, pal.h); }
    if(dir==="cima"){ pm(3, 6, 14, 12, V.cabelo); pm(5, 7, 1, 9, pal.H); pm(12, 7, 1, 9, pal.H); pm(3, 16, 14, 2, pal.h); }
  }
  if(V.estilo==="rabo"){ if(dir==="cima"){ pm(9, 9, 2, 8, V.cabelo); pm(9, 9, 1, 6, pal.H); } if(dir==="baixo"){ pm(15, 1, 2, 3, V.cabelo); pm(15, 1, 1, 2, pal.H); } }
  if(V.estilo==="capuz" && !eq.elmo){
    const hc = casaco, hs = escurecer(casaco,.4), hl = clarear(casaco,.18);
    if(dir==="baixo"){ pm(3, 0, 14, 6, hc); pm(3, 6, 2, 9, hc); pm(15, 6, 2, 9, hc); pm(5, 5, 10, 1, hs); pm(4, 1, 1, 12, hl); }
    else if(dir==="cima"){ pm(3, 0, 14, 17, hc); pm(9, 2, 1, 13, hs); }
    else { pm(4, 0, 12, 6, hc); pm(4, 6, 5, 10, hc); pm(9, 5, 6, 1, hs); pm(5, 1, 1, 12, hl); }
  }
  if(eq.acessorio && dir!=="cima") px(g, ox+(dir==="baixo"?9:10), oy+14, 2, 1, cor("acessorio"));
  /* elmo */
  if(eq.elmo){
    const ce = cor("elmo"), n = eq.elmo.nome || "";
    if(/Coroa/.test(n)){ px(g, ox+5, oy-1, 10, 2, ce); px(g, ox+5, oy-3, 1, 2, ce); px(g, ox+9, oy-3, 2, 2, ce); px(g, ox+14, oy-3, 1, 2, ce); px(g, ox+9, oy-1, 2, 1, "#fff"); }
    else if(/Fones/.test(n)){ px(g, ox+4, oy, 12, 1, ce); px(g, ox+2, oy+6, 2, 4, ce); px(g, ox+16, oy+6, 2, 4, ce); }
    else if(/Lente/.test(n)){ if(dir==="baixo"){ px(g, ox+5, oy+8, 3, 2, ce); px(g, ox+12, oy+8, 3, 2, ce); px(g, ox+8, oy+8, 4, 1, ce); } }
    else if(/Chapéu/.test(n)){ px(g, ox+2, oy+3, 16, 2, ce); px(g, ox+5, oy-1, 10, 4, ce); px(g, ox+5, oy+2, 10, 1, "#1b1830"); }
    else { px(g, ox+3, oy+1, 14, 4, ce); px(g, ox+2, oy+4, 2, 7, ce); px(g, ox+16, oy+4, 2, 7, ce); px(g, ox+4, oy+4, 12, 1, "rgba(0,0,0,.3)"); px(g, ox+5, oy+1, 6, 1, "rgba(255,255,255,.35)"); }
  }
  /* arma na mão */
  let brilhoArma = null, mao = null;
  if(eq.arma && dir!=="cima"){
    const cw = cor("arma"), tipo = eq.arma.tipo, brilho = RORDEM[eq.arma.r] <= 2;
    const hx = dir==="esq" ? ox+3 : dir==="dir" ? ox+12 : ox+17, hy = oy + (dir==="baixo" ? 21 : 20);
    const lamina = brilho ? cw : "#dfe6ee";
    if(brilho){ g.shadowColor = cw; g.shadowBlur = 5; brilhoArma = cw; mao = [hx, hy]; }
    if(tipo==="espada"){ px(g, hx, hy+1, 1, 13, lamina); px(g, hx+1, hy+2, 1, 10, "rgba(255,255,255,.5)"); px(g, hx-1, hy, 3, 1, "#2a2a3a"); px(g, hx, hy-2, 1, 2, "#5a3d2e"); }
    else if(tipo==="adaga"){ px(g, hx, hy+1, 1, 7, lamina); px(g, hx-1, hy, 3, 1, "#2a2a3a"); }
    else if(tipo==="katana"){ px(g, hx, hy+1, 1, 15, lamina); px(g, hx+1, hy+3, 1, 11, "rgba(255,255,255,.35)"); px(g, hx-1, hy, 3, 1, "#151524"); px(g, hx, hy-3, 1, 3, "#7a1f2b"); }
    else if(tipo==="cajado"){ px(g, hx, hy-12, 1, 26, "#6b4a36"); px(g, hx-1, hy-15, 3, 3, cw); px(g, hx, hy-14, 1, 1, "#fff"); }
    else if(tipo==="martelo"){ px(g, hx, hy-6, 1, 16, "#6b4a36"); px(g, hx-3, hy-9, 7, 4, "#8a8f99"); px(g, hx-3, hy-9, 7, 1, cw); }
    else if(tipo==="grimorio"){ px(g, hx-1, hy, 4, 5, cw); px(g, hx-1, hy, 4, 1, "#fff"); px(g, hx, hy+2, 2, 1, "#fff"); }
    else if(tipo==="lanca"){ px(g, hx, hy-14, 1, 28, "#6b4a36"); px(g, hx-1, hy-17, 3, 3, lamina); px(g, hx, hy-19, 1, 2, lamina); px(g, hx-1, hy-13, 3, 1, cw); }
    else if(tipo==="foice"){ px(g, hx, hy-12, 1, 26, "#3f3a52"); px(g, hx-6, hy-14, 7, 2, lamina); px(g, hx-7, hy-12, 2, 2, lamina); px(g, hx-8, hy-10, 1, 2, lamina); }
    else if(tipo==="arco"){ px(g, hx, hy-8, 1, 2, cw); px(g, hx+1, hy-6, 1, 3, cw); px(g, hx+2, hy-3, 1, 8, cw); px(g, hx+1, hy+5, 1, 3, cw); px(g, hx, hy+8, 1, 2, cw); px(g, hx, hy-6, 1, 14, "rgba(255,255,255,.6)"); }
    g.shadowBlur = 0;
  }

  /* ---- contorno: silhueta escura deslocada 1 px nas 4 direções ---- */
  sg.setTransform(1,0,0,1,0,0); sg.globalCompositeOperation = "source-over";
  sg.clearRect(0,0,SIL.width,SIL.height); sg.drawImage(BUF, 0, 0);
  sg.globalCompositeOperation = "source-in"; sg.fillStyle = "#07060d"; sg.fillRect(0,0,SIL.width,SIL.height);
  sg.globalCompositeOperation = "source-over";
  const dx = ox-BX, dy = oy-BY;
  c.globalAlpha = .9;
  c.drawImage(SIL, dx-1, dy); c.drawImage(SIL, dx+1, dy); c.drawImage(SIL, dx, dy-1); c.drawImage(SIL, dx, dy+1);
  c.globalAlpha = 1;
  c.drawImage(BUF, dx, dy);

  /* partículas da arma (por cima, sem contorno) */
  if(brilhoArma){
    for(let i=0;i<3;i++){ const f=(t*1.2+i/3)%1; c.globalAlpha=1-f; px(c, mao[0]+(i-1), mao[1]+12-f*10, 1, 1, brilhoArma); }
    c.globalAlpha = 1;
  }
  /* nome */
  if(nome) etiqueta(c, x, oy, nome, nivel, rank, eq.titulo ? RCOR[eq.titulo.r] : "#eaf4ff");
}

/* nome acima da cabeça: NPC = só o nick · jogador = emblema de nível na cor do rank + nick */
const RANK_COR = {E:"#94a3b8", D:"#22c55e", C:"#3b82f6", B:"#a855f7", A:"#f97316", S:"#ef4444"};
function etiqueta(c, x, oy, nome, nivel, rank, corNome){
  const fs = c.canvas.width >= 1400 ? 8 : 6.5;          /* a cidade é mais reduzida na tela que o quarto */
  c.font = `bold ${fs}px 'Segoe UI', sans-serif`; c.textAlign = "left";
  const wn = c.measureText(nome).width, h = fs + 4, y0 = oy - h - 3;
  const temNivel = nivel != null, eb = temNivel ? h + 2 : 0;
  c.font = `bold ${fs*0.82}px 'Segoe UI', sans-serif`;
  const wl = temNivel ? Math.max(h, c.measureText(String(nivel)).width + 5) : 0;
  const w = wn + 8 + (temNivel ? wl + 2 : 0), x0 = x - w/2;
  c.fillStyle = "rgba(4,10,26,.82)"; c.fillRect(x0, y0, w, h);
  if(temNivel){
    const cr = RANK_COR[rank] || RANK_COR.E;
    /* emblema em forma de escudo com o número do nível */
    c.fillStyle = cr; c.fillRect(x0, y0, wl, h);
    c.beginPath(); c.moveTo(x0, y0+h); c.lineTo(x0+wl/2, y0+h+2.5); c.lineTo(x0+wl, y0+h); c.fill();
    c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(x0, y0, wl, 1);
    c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(String(nivel), x0 + wl/2, y0 + h - 2.6);
  }
  c.font = `bold ${fs}px 'Segoe UI', sans-serif`; c.textAlign = "left";
  c.fillStyle = corNome; c.fillText(nome, x0 + (temNivel ? wl + 5 : 4), y0 + h - 2.5);
}

function desenharPet(c, x, y, nivel, t){
  const bob = Math.sin(t*4)*0.6;
  c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(x, y, 4, 1.2, 0, 0, Math.PI*2); c.fill();
  let nome;
  if(nivel < 3){
    nome = "Ovo misterioso";
    const w = Math.sin(t*3)*0.25;
    c.save(); c.translate(x, y-4); c.rotate(w);
    c.fillStyle = "#f4f1ea"; c.beginPath(); c.ellipse(0, 0, 3, 4, 0, 0, Math.PI*2); c.fill();
    px(c, -2, -1, 1, 1, "#7fc8ff"); px(c, 1, 1, 1, 1, "#7fc8ff"); px(c, 0, -3, 1, 1, "#7fc8ff");
    c.restore();
  } else if(nivel < 10){
    nome = "Bitlin";
    c.fillStyle = "#5ad1ff"; c.beginPath(); c.ellipse(x, y-3+bob, 4.5, 3.5, 0, 0, Math.PI*2); c.fill();
    px(c, x-2, y-5+bob, 1, 1, "#0b1030"); px(c, x+1, y-5+bob, 1, 1, "#0b1030");
    px(c, x-3, y-6+bob, 1, 1, "rgba(255,255,255,.7)");
  } else if(nivel < 20){
    nome = "Kilobit";
    c.fillStyle = "#3d9bff"; c.beginPath(); c.ellipse(x, y-4+bob, 5, 4, 0, 0, Math.PI*2); c.fill();
    px(c, x-4, y-9+bob, 2, 3, "#3d9bff"); px(c, x+2, y-9+bob, 2, 3, "#3d9bff");
    px(c, x+5, y-4+bob, 3, 1, "#3d9bff"); px(c, x+7, y-6+bob, 1, 2, "#ffd34d");
    px(c, x-2, y-5+bob, 1, 1, "#0b1030"); px(c, x+1, y-5+bob, 1, 1, "#0b1030");
  } else {
    nome = "Megadrako";
    const asa = Math.sin(t*8) > 0 ? 0 : 1;
    px(c, x-8, y-10+asa+bob, 4, 4, "#4b2fa8"); px(c, x+4, y-10+asa+bob, 4, 4, "#4b2fa8");
    c.fillStyle = "#7a5cff"; c.beginPath(); c.ellipse(x, y-5+bob, 5.5, 5, 0, 0, Math.PI*2); c.fill();
    px(c, x-3, y-12+bob, 1, 2, "#e9d5ff"); px(c, x+2, y-12+bob, 1, 2, "#e9d5ff");
    px(c, x-2, y-7+bob, 1, 1, "#facc15"); px(c, x+1, y-7+bob, 1, 1, "#facc15");
    px(c, x+5, y-3+bob, 4, 1, "#7a5cff");
  }
  c.font = `bold ${c.canvas.width >= 1400 ? 6 : 4.8}px 'Segoe UI', sans-serif`; c.textAlign = "center"; c.fillStyle = "#9fd6ff";
  c.fillText(nome, x, y+4);
}

/* =====================================================================
   O QUARTO (LOBBY)
   ===================================================================== */
const T = 16, LW = 320, LH = 192, ESC = 3;
const OBJ = [
  {id:"estante", nome:"Estante", acao:"Trilha completa", r:{x:16,y:14,w:48,h:32}, solido:true},
  {id:"quadro", nome:"Quadro de missões", acao:"Missões diárias", r:{x:80,y:12,w:36,h:20}},
  {id:"janela", nome:"Janela", acao:"Ligar/desligar a chuva", r:{x:128,y:6,w:58,h:28}},
  {id:"mesa", nome:"Computador", acao:"Status do Jogador", r:{x:200,y:28,w:56,h:22}, solido:true},
  {id:"portal", nome:"Portal da Masmorra", acao:"Sprint de 30 dias", r:{x:270,y:10,w:36,h:40}, solido:true},
  {id:"cama", nome:"Cama", acao:"Descansar", r:{x:14,y:130,w:38,h:56}, solido:true},
  {id:"bau", nome:"Baú", acao:"Inventário e equipamento", r:{x:270,y:152,w:28,h:20}, solido:true},
  {id:"porta", nome:"Porta", acao:"Sair para a cidade", r:{x:148,y:180,w:24,h:12}}
];
const LOBBY = {dia: hoje(), estado:null, chuva:false};
const heroi = {x:160, y:110, dir:"baixo", passo:0, andando:false};
const pet = {x:140, y:116};
const teclas = new Set();
let alvo = null, acaoPendente = null, ultimo = performance.now();
const estrelas = Array.from({length:14}, (_,i)=>({x:130+((i*37)%54), y:8+((i*23)%22), f:i*0.7}));
const livros = Array.from({length:22}, (_,i)=>["#c2410c","#1d4ed8","#15803d","#a21caf","#ca8a04","#0e7490","#be123c"][(i*5)%7]);

const cv = $("lobby"), ctx = cv ? cv.getContext("2d") : null;
if(cv){ cv.width = LW*ESC; cv.height = LH*ESC; }

function livre(x, y){
  if(x < 10 || x > LW-10 || y < 52 || y > LH-6) return false;
  const hb = {x:x-4, y:y-3, w:8, h:4};
  return !OBJ.some(o=>o.solido && hb.x < o.r.x+o.r.w && hb.x+hb.w > o.r.x && hb.y < o.r.y+o.r.h && hb.y+hb.h > o.r.y);
}
function perto(o){
  const m = 14, r = o.r;
  const cx = Math.max(r.x, Math.min(heroi.x, r.x+r.w)), cy = Math.max(r.y, Math.min(heroi.y-6, r.y+r.h));
  return Math.hypot(heroi.x-cx, heroi.y-6-cy) < m + (o.r.y < 50 ? 14 : 0);
}
function maisPerto(){ return OBJ.find(perto) || null; }

function interagir(o){
  if(!o) return;
  if(o.id==="estante"){ abrirAba("trilha"); scrollTo({top:0}); }
  else if(o.id==="portal"){ abrirAba("sprint"); scrollTo({top:0}); toast("Portal", "Você entrou na masmorra do <b>Sprint de 30 dias</b>."); }
  else if(o.id==="mesa"){ abrirAba("status"); scrollTo({top:0}); }
  else if(o.id==="quadro"){ $("painelMissao").scrollIntoView({behavior:"smooth", block:"center"}); piscar("painelMissao"); }
  else if(o.id==="bau"){ $("painelInv").scrollIntoView({behavior:"smooth", block:"start"}); piscar("painelInv"); }
  else if(o.id==="cama"){ toast("Descanso", "Dormir bem consolida a memória. Amanhã tem masmorra. 💤"); }
  else if(o.id==="janela"){ alternarChuva(); }
  else if(o.id==="porta" && window.irPara){ window.irPara("cidade"); }
}
function piscar(id){ const e=$(id); e.classList.remove("piscar"); void e.offsetWidth; e.classList.add("piscar"); }

/* chuva com Web Audio (ruído marrom filtrado) */
let audio = null;
function alternarChuva(){
  LOBBY.chuva = !LOBBY.chuva;
  $("btChuva").textContent = `🌧️ Chuva: ${LOBBY.chuva ? "on" : "off"}`;
  try{
    if(LOBBY.chuva){
      if(!audio){
        const ac = new (window.AudioContext||window.webkitAudioContext)();
        const buf = ac.createBuffer(1, ac.sampleRate*3, ac.sampleRate), d = buf.getChannelData(0);
        let ultimoV = 0; for(let i=0;i<d.length;i++){ const b = Math.random()*2-1; ultimoV = (ultimoV + 0.02*b)/1.02; d[i] = ultimoV*3.2; }
        const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
        const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1100;
        const g = ac.createGain(); g.gain.value = 0.5;
        src.connect(f).connect(g).connect(ac.destination); src.start();
        audio = {ac, g};
      }
      audio.ac.resume(); audio.g.gain.value = 0.5;
    } else if(audio){ audio.g.gain.value = 0; }
  }catch(e){}
}

/* entrada */
const visivel = () => document.body.dataset.aba === "lobby" && (window.CENA || "quarto") === "quarto";
window.addEventListener("keydown", e=>{
  if(!visivel() || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const k = e.key.toLowerCase();
  if(["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(k)){ teclas.add(k); alvo = null; e.preventDefault(); }
  if(k==="e" || k===" " || k==="enter"){ interagir(maisPerto()); e.preventDefault(); }
});
window.addEventListener("keyup", e=>teclas.delete(e.key.toLowerCase()));
window.addEventListener("blur", ()=>teclas.clear());
if(cv) cv.addEventListener("click", e=>{
  const b = cv.getBoundingClientRect();
  const x = (e.clientX-b.left)/b.width*LW, y = (e.clientY-b.top)/b.height*LH;
  const o = OBJ.find(o=>x>=o.r.x && x<=o.r.x+o.r.w && y>=o.r.y && y<=o.r.y+o.r.h);
  if(o){
    acaoPendente = o;
    const fx = Math.max(16, Math.min(LW-16, o.r.x+o.r.w/2));
    alvo = o.r.y+o.r.h < 60 ? {x:fx, y:62} : {x: o.r.x > 160 ? o.r.x-8 : o.r.x+o.r.w+8, y: Math.max(60, Math.min(LH-8, o.r.y+o.r.h/2+6))};
  } else { acaoPendente = null; alvo = {x, y}; }
});
$("btChuva") && ($("btChuva").onclick = alternarChuva);

function mover(dt){
  let vx = 0, vy = 0;
  if(teclas.has("arrowleft")||teclas.has("a")) vx--;
  if(teclas.has("arrowright")||teclas.has("d")) vx++;
  if(teclas.has("arrowup")||teclas.has("w")) vy--;
  if(teclas.has("arrowdown")||teclas.has("s")) vy++;
  if(!vx && !vy && alvo){
    const dx = alvo.x-heroi.x, dy = alvo.y-heroi.y, dist = Math.hypot(dx,dy);
    if(dist < 2 || (acaoPendente && perto(acaoPendente))){ alvo = null; if(acaoPendente){ const o=acaoPendente; acaoPendente=null; interagir(o); } }
    else { vx = dx/dist; vy = dy/dist; }
  }
  heroi.andando = !!(vx||vy);
  if(heroi.andando){
    const n = Math.hypot(vx,vy), v = 72*dt;
    const nx = heroi.x + vx/n*v, ny = heroi.y + vy/n*v;
    let moveu = false;
    if(livre(nx, ny)){ heroi.x = nx; heroi.y = ny; moveu = true; }
    else if(livre(nx, heroi.y)){ heroi.x = nx; moveu = true; }
    else if(livre(heroi.x, ny)){ heroi.y = ny; moveu = true; }
    if(!moveu && alvo){ alvo = null; acaoPendente = null; }
    heroi.dir = Math.abs(vx) > Math.abs(vy) ? (vx<0?"esq":"dir") : (vy<0?"cima":"baixo");
    heroi.passo += dt*8;
  }
  const atrasX = heroi.x + (heroi.dir==="esq" ? 14 : heroi.dir==="dir" ? -14 : 12);
  const atrasY = heroi.y + (heroi.dir==="cima" ? 10 : heroi.dir==="baixo" ? -4 : 2);
  pet.x += (atrasX-pet.x)*Math.min(1, dt*3); pet.y += (atrasY-pet.y)*Math.min(1, dt*3);
}

function desenharQuarto(c, t, st){
  const pen = st && st.pen;
  /* parede */
  px(c, 0, 0, LW, 52, "#2b2448");
  for(let x=0;x<LW;x+=20) px(c, x, 0, 1, 46, "#251f40");
  px(c, 0, 46, LW, 3, "#1f1a36"); px(c, 0, 49, LW, 3, "#3a2f5c");
  /* piso de madeira */
  for(let y=52, l=0; y<LH; y+=8, l++){
    px(c, 0, y, LW, 8, l%2 ? "#3b2f4a" : "#41344f");
    px(c, 0, y+7, LW, 1, "#2e2439");
    for(let x=(l%2)*24; x<LW; x+=48) px(c, x, y, 1, 7, "#2e2439");
  }
  /* tapete */
  px(c, 104, 92, 112, 52, "#3a2350"); px(c, 108, 96, 104, 44, "#4a2d66");
  c.strokeStyle = "#a0527a"; c.lineWidth = 1; c.strokeRect(111.5, 99.5, 97, 37);
  for(let i=0;i<6;i++) px(c, 120+i*16, 116, 4, 4, "#a0527a");
  /* janela */
  px(c, 126, 4, 62, 32, "#1a1530");
  const g = c.createLinearGradient(0, 6, 0, 34); g.addColorStop(0, "#0b1030"); g.addColorStop(1, "#2a1d5a");
  c.fillStyle = g; c.fillRect(128, 6, 58, 28);
  estrelas.forEach(s=>{ c.globalAlpha = .4+.6*Math.abs(Math.sin(t*1.5+s.f)); px(c, s.x, s.y, 1, 1, "#fff"); });
  c.globalAlpha = 1;
  c.fillStyle = "#f5f0c8"; c.beginPath(); c.arc(174, 13, 4, 0, Math.PI*2); c.fill();
  c.fillStyle = "#2a1d5a"; c.beginPath(); c.arc(176, 12, 3.4, 0, Math.PI*2); c.fill();
  if(LOBBY.chuva){ c.fillStyle = "rgba(160,200,255,.55)"; for(let i=0;i<26;i++){ const rx = 128+((i*13 + t*40)%58), ry = 6+((i*29 + t*90)%26); c.fillRect(rx, ry, .6, 3); } }
  px(c, 156, 6, 2, 28, "#1a1530"); px(c, 128, 19, 58, 2, "#1a1530");
  px(c, 124, 35, 66, 3, "#4a3d6b");
  /* quadro de missões */
  px(c, 80, 12, 36, 20, "#5a3a26"); px(c, 82, 14, 32, 16, "#8a5a3c");
  px(c, 85, 16, 9, 7, "#f1f5f9"); px(c, 97, 15, 8, 9, "#fde68a"); px(c, 106, 17, 6, 6, "#f1f5f9"); px(c, 88, 24, 10, 5, "#fecaca");
  if(st && (!st.diaria || pen)){
    const b = Math.sin(t*5)*1.2;
    px(c, 95, -1+b, 6, 9, pen ? "#ef4444" : "#facc15"); c.fillStyle = "#0b1030"; c.fillRect(97.4, 0.5+b, 1.4, 4); c.fillRect(97.4, 5.3+b, 1.4, 1.4);
  }
  /* estante */
  px(c, 16, 14, 48, 34, "#4a3226"); px(c, 18, 16, 44, 30, "#2a1c16");
  [16, 26, 36].forEach((sy, si)=>{ px(c, 18, sy+9, 44, 1, "#5a3d2e"); for(let i=0;i<7;i++) px(c, 20+i*6, sy+1+(i%3), 4, 8-(i%3), livros[si*7+i]); });
  const rel = st ? st.inv.filter(i=>i.slot==="reliquia").slice(0,6) : [];
  c.font = "6px 'Segoe UI Emoji', sans-serif"; c.textAlign = "center";
  rel.forEach((r,i)=>c.fillText(r.ic, 21+i*7.4, 12));
  /* mesa e computador */
  px(c, 200, 30, 56, 6, "#6b4a36"); px(c, 202, 36, 3, 14, "#4a3226"); px(c, 251, 36, 3, 14, "#4a3226");
  px(c, 214, 12, 28, 18, "#111"); px(c, 216, 14, 24, 13, "#0d2a3a"); px(c, 226, 30, 4, 1, "#111");
  for(let i=0;i<5;i++){ const w = 4+((i*7 + Math.floor(t*2))%14); px(c, 218+(i%2)*2, 15.5+i*2.3, w, 1, ["#38bdf8","#a78bfa","#4ade80","#f472b6","#facc15"][i]); }
  px(c, 244, 22, 6, 8, "#d9d2c5"); px(c, 245, 21, 4, 1, "#a3a3a3");
  px(c, 222, 44, 14, 8, "#312a4f"); px(c, 224, 40, 10, 4, "#312a4f");
  /* portal (gate) */
  const pc = pen ? ["#ff3355","#7f1d2d"] : ["#2fa8ff","#1e3a8a"], pul = 1+Math.sin(t*2.5)*0.06;
  px(c, 272, 46, 32, 5, "#3f3a52");
  for(let i=4;i>=0;i--){
    c.globalAlpha = 0.15 + i*0.03;
    c.fillStyle = pc[0]; c.beginPath(); c.ellipse(288, 28, (11+i*2.2)*pul, (18+i*2)*pul, 0, 0, Math.PI*2); c.fill();
  }
  c.globalAlpha = 1;
  c.fillStyle = pc[1]; c.beginPath(); c.ellipse(288, 28, 10*pul, 17*pul, 0, 0, Math.PI*2); c.fill();
  for(let i=0;i<3;i++){ c.strokeStyle = pc[0]; c.globalAlpha = .7; c.lineWidth = .8; c.beginPath(); c.ellipse(288, 28, (3+i*3)*(1+Math.sin(t*3+i)*.15), (6+i*4)*(1+Math.sin(t*3+i)*.1), 0, 0, Math.PI*2); c.stroke(); }
  c.globalAlpha = 1;
  /* cama */
  px(c, 14, 130, 38, 56, "#4a3226"); px(c, 17, 133, 32, 50, "#e8e4f0"); px(c, 17, 150, 32, 33, "#4b3b8f");
  px(c, 17, 150, 32, 2, "#6d5bc4"); px(c, 21, 136, 24, 10, "#ffffff");
  /* baú */
  if(st && st.novos){ c.globalAlpha = .35+.25*Math.sin(t*4); c.fillStyle = "#facc15"; c.beginPath(); c.ellipse(284, 162, 20, 13, 0, 0, Math.PI*2); c.fill(); c.globalAlpha = 1; }
  px(c, 271, 152, 26, 20, "#7a4b2a"); px(c, 271, 152, 26, 6, "#8f5a33"); px(c, 271, 158, 26, 1, "#3a2414");
  px(c, 276, 152, 2, 20, "#f5b82e"); px(c, 290, 152, 2, 20, "#f5b82e"); px(c, 282, 157, 4, 4, "#f5b82e");
  /* porta para a cidade */
  px(c, 148, 186, 24, 6, "#1a1430"); px(c, 150, 187, 20, 5, "#2a1f45"); px(c, 152, 188, 16, 1, "rgba(253,230,138,.5)");
  /* planta */
  px(c, 96, 40, 10, 10, "#7c4a2a"); px(c, 97, 30, 2, 10, "#22c55e"); px(c, 101, 28, 2, 12, "#16a34a"); px(c, 104, 32, 2, 8, "#22c55e");
}

function desenharLuz(c, t, st){
  const luz = (x, y, r, cor) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x-r, y-r, r*2, r*2); };
  c.globalCompositeOperation = "lighter";
  luz(228, 22, 46, "rgba(56,189,248,.12)");
  luz(288, 30, 60, st && st.pen ? "rgba(255,51,85,.18)" : "rgba(47,168,255,.16)");
  luz(157, 20, 50, "rgba(167,139,250,.08)");
  c.globalCompositeOperation = "source-over";
  const v = c.createRadialGradient(LW/2, LH/2, LH*0.35, LW/2, LH/2, LH*0.85);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(5,3,15,.55)");
  c.fillStyle = v; c.fillRect(0, 0, LW, LH);
  if(st && st.pen){ c.fillStyle = `rgba(255,0,40,${.06+.04*Math.sin(t*3)})`; c.fillRect(0, 0, LW, LH); }
}

function desenharDica(c, o){
  if(!o) return;
  const txt = `[E] ${o.nome} · ${o.acao}`;
  c.font = "bold 6.5px 'Segoe UI', sans-serif"; c.textAlign = "center";
  const w = c.measureText(txt).width + 10, x = Math.max(w/2+2, Math.min(LW-w/2-2, o.r.x+o.r.w/2)), y = Math.min(LH-8, o.r.y+o.r.h+12);
  c.fillStyle = "rgba(6,11,26,.9)"; c.fillRect(x-w/2, y-7.5, w, 11);
  c.strokeStyle = "#2fa8ff"; c.lineWidth = .5; c.strokeRect(x-w/2+.25, y-7.25, w-.5, 10.5);
  c.fillStyle = "#d6ecff"; c.fillText(txt, x, y+.4);
}

function quadroLobby(agora){
  requestAnimationFrame(quadroLobby);
  if(!ctx || !visivel()){ ultimo = agora; return; }
  const dt = Math.min(0.05, (agora-ultimo)/1000); ultimo = agora;
  const t = agora/1000, st = LOBBY.estado;
  mover(dt);
  ctx.setTransform(ESC, 0, 0, ESC, 0, 0); ctx.imageSmoothingEnabled = false;
  desenharQuarto(ctx, t, st);
  const ents = [
    {y: pet.y, f: ()=>desenharPet(ctx, pet.x, pet.y, st ? st.j.nivel : 1, t)},
    {y: heroi.y, f: ()=>desenharHeroi(ctx, heroi.x, heroi.y, heroi.dir, heroi.andando ? Math.floor(heroi.passo)%2 : 0, st ? st.eq : {}, st ? st.j.rank : "E", ($("stNome").value || "Caçador"), st ? st.j.nivel : 1, t)}
  ].sort((a,b)=>a.y-b.y);
  ents.forEach(e=>e.f());
  desenharLuz(ctx, t, st);
  if(st && st.pen){
    ctx.font = "bold 8px 'Segoe UI', sans-serif"; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(40,0,8,.88)"; ctx.fillRect(70, 56, 180, 14);
    ctx.fillStyle = "#ff5c7a"; ctx.fillText("⚠ ZONA DE PENALIDADE ATIVA", 160, 66);
  }
  desenharDica(ctx, maisPerto());
}

/* ---------- painel de aparência ---------- */
function salvarVisual(){ gravar("-visual", VISUAL); atualizarVisual(); renderJogo(); }
function renderVisual(){
  const el = $("visual"); if(!el) return;
  el.innerHTML = `<div class="presets">${PRESETS.map((p,i)=>`<button class="preset" data-preset="${i}" title="${p.nome}"><canvas width="90" height="126"></canvas><span>${p.nome}</span></button>`).join("")}</div>
    <div class="vis-ctrl">
      <label>Cabelo <input type="color" data-vis="cabelo"></label>
      <label>Casaco <input type="color" data-vis="casaco"></label>
      <label>Camisa <input type="color" data-vis="camisa"></label>
      <label>Calça <input type="color" data-vis="calca"></label>
      <label>Olhos <input type="color" data-vis="olhos"></label>
      <label>Penteado <select data-vis="estilo"><option value="espetado">Espetado</option><option value="longo">Longo</option><option value="rabo">Rabo de cavalo</option><option value="capuz">Capuz</option></select></label>
      <label>Roupa <select data-vis="roupa"><option value="longo">Sobretudo longo</option><option value="jaqueta">Jaqueta</option></select></label>
      <div class="peles"><span>Pele</span>${PELES.map(p=>`<button data-pele="${p}" style="background:${p}" aria-label="Tom de pele ${p}"></button>`).join("")}</div>
    </div>`;
  atualizarVisual();
}
function atualizarVisual(){
  document.querySelectorAll("[data-vis]").forEach(i=>i.value = VISUAL[i.dataset.vis]);
  document.querySelectorAll("[data-pele]").forEach(b=>b.classList.toggle("on", b.dataset.pele===VISUAL.pele));
  const st = LOBBY.estado, t = performance.now()/1000;
  document.querySelectorAll("[data-preset]").forEach(b=>{
    const p = PRESETS[+b.dataset.preset], c = b.querySelector("canvas").getContext("2d");
    c.setTransform(3,0,0,3,0,0); c.imageSmoothingEnabled = false; c.clearRect(0,0,30,42);
    desenharHeroi(c, 15, 40, "baixo", 0, st ? st.eq : {}, "E", null, null, t, p);
    b.classList.toggle("on", ["cabelo","estilo","casaco","roupa","camisa","calca","pele","olhos"].every(k=>p[k]===VISUAL[k]));
  });
}
document.addEventListener("click", e=>{
  const p = e.target.closest("[data-preset]"), pe = e.target.closest("[data-pele]");
  if(p){ VISUAL = Object.assign({}, PRESETS[+p.dataset.preset]); salvarVisual(); toast("Aparência", `Visual <b>${VISUAL.nome}</b> aplicado.`); }
  if(pe){ VISUAL.pele = pe.dataset.pele; salvarVisual(); }
});
document.addEventListener("input", e=>{ const k = e.target.dataset && e.target.dataset.vis; if(k){ VISUAL[k] = e.target.value; salvarVisual(); } });

/* exporta para a página e desenha */
renderVisual();
window.LOBBY_API = {estoque, inventario, equipados, drops, LOOT, desenharHeroi, desenharPet, estado: () => LOBBY.estado, moedas, abrirLoja, visual: () => VISUAL};
renderJogo();
requestAnimationFrame(quadroLobby);
})();
