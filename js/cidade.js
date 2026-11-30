/* =====================================================================
   CIDADE DOS CAÇADORES — lobby público (ruas, casas, praça e NPCs)
   Depende de: LOBBY_API (lobby.js), PRESETS (itens.js), abrirAba/toast/popup/rankDe
   Quando o multiplayer existir, os NPCs dão lugar aos jogadores reais.
   ===================================================================== */
(function(){
const $ = id => document.getElementById(id);
const CW = 480, CH = 288, ESC = 3;
const cv = $("cidade"); if(!cv) return;
const ctx = cv.getContext("2d");
cv.width = CW*ESC; cv.height = CH*ESC;
window.CENA = window.CENA || "quarto";

/* ---------- prédios ---------- */
const PREDIOS = [
  {id:"casa",   nome:"Sua casa",               acao:"Entrar no quarto",       x:40,  y:36,  w:72,  h:58, telhado:"#7c3aed"},
  {id:"deco1",  nome:"Casa",                   acao:null,                     x:140, y:30,  w:56,  h:48, telhado:"#9f1239"},
  {id:"guilda", nome:"Guilda dos Caçadores",   acao:"Ver o ranking",          x:298, y:18,  w:124, h:84, telhado:"#1e3a8a", grande:true},
  {id:"loja",   nome:"Loja do Ferreiro",       acao:"Abrir o inventário",     x:52,  y:186, w:84,  h:62, telhado:"#b45309"},
  {id:"cafe",   nome:"Café Byte",              acao:"Tomar um café",          x:150, y:196, w:62,  h:48, telhado:"#78350f"},
  {id:"biblio", nome:"Biblioteca",             acao:"Trilha completa",        x:318, y:186, w:96,  h:66, telhado:"#065f46"}
];
PREDIOS.forEach(p=>{ p.porta = {x:p.x+p.w/2-6, y:p.y+p.h-14, w:12, h:14}; });
const PORTAL = {id:"portal", nome:"Portal da Masmorra", acao:"Sprint de 30 dias", x:448, y:118, w:28, h:52};
const FONTE = {x:240, y:144, r:16};
const ARVORES = [[18,120],[20,170],[124,110],[130,172],[204,104],[280,112],[282,178],[206,184],[440,40],[456,250],[16,268],[272,262],[120,268],[430,214]];
const FLORES = [[30,104,"#f472b6"],[118,96,"#fbbf24"],[150,86,"#a78bfa"],[300,108,"#f472b6"],[420,108,"#60a5fa"],[40,176,"#fbbf24"],[140,252,"#f472b6"],[312,176,"#a78bfa"],[420,262,"#fbbf24"],[200,276,"#60a5fa"],[460,190,"#f472b6"],[10,240,"#a78bfa"]];
const POSTES = [[214,124],[266,124],[214,166],[266,166],[100,124],[380,124],[100,166],[380,166]];
/* Mercador Gorim: fica parado na barraca em frente à loja */
const MERCADOR = {nome:"Mercador Gorim", x:98, y:270, nivel:40,
  vis:{cabelo:"#9a3412", estilo:"capuz", casaco:"#365314", roupa:"longo", camisa:"#fef3c7", calca:"#422006", pele:"#d6a47c", olhos:"#1c1917"}};
const BARRACA = {x:108, y:254, w:34, h:18};
/* Ada, a Sábia: entrega os desafios de código (perto da Biblioteca) */
const ADA = {nome:"Ada, a Sábia", x:300, y:268,
  vis:{cabelo:"#e9d5ff", estilo:"longo", casaco:"#3b0764", roupa:"longo", camisa:"#f5f3ff", calca:"#1e1b4b", pele:"#f6d5bd", olhos:"#7c3aed"}};
const BANCOS = [[176,124],[304,124],[176,178],[304,178],[420,124]];
const SORTES = [
  "A moeda brilha... Um drop Lendário está mais perto do que você imagina.",
  "As águas dizem: o bug que te persegue está na linha que você jurou estar certa.",
  "Sorte do dia: seu próximo commit vai passar no CI de primeira.",
  "A fonte sussurra: revise a fase anterior. A base forte sustenta o rank S.",
  "Sorte do dia: hoje é um ótimo dia para resolver aquele exercício de recursão.",
  "A moeda afunda devagar. Paciência também é uma habilidade de programador.",
  "Os espíritos da fonte aprovaram seu Pull Request.",
  "Sorte do dia: você vai entender closures de verdade esta semana."
];

/* ---------- NPCs (caçadores da cidade) ---------- */
const NPCS = [
  {nome:"Kaito_dev",  nivel:24, p:0, eq:{arma:{r:"lendario",tipo:"katana",nome:""}, armadura:{r:"epico",nome:""}}},
  {nome:"Luna.ts",    nivel:17, p:1, eq:{arma:{r:"epico",tipo:"cajado",nome:""}, armadura:{r:"raro",nome:""}}},
  {nome:"ByteRonin",  nivel:12, p:2, eq:{arma:{r:"raro",tipo:"espada",nome:""}}},
  {nome:"Neon Null",  nivel:8,  p:3, eq:{arma:{r:"raro",tipo:"arco",nome:""}, botas:{r:"raro",nome:""}}},
  {nome:"Mika Spring",nivel:30, p:4, eq:{arma:{r:"mitico",tipo:"lanca",nome:""}, armadura:{r:"lendario",nome:""}, elmo:{r:"lendario",nome:"Coroa"}}},
  {nome:"Ravena",     nivel:5,  p:5, eq:{arma:{r:"comum",tipo:"adaga",nome:""}}},
  {nome:"Theo Async", nivel:2,  p:6, eq:{}}
];
const FALAS = [
  "Já fez sua missão diária hoje? A penalidade não perdoa...",
  "Dica: leia a mensagem de erro inteira antes de pesquisar.",
  "Dropei uma Katana da Refatoração ontem! Sorte pura.",
  "Commits pequenos salvam vidas. E projetos.",
  "Estou na Fase 0B. Recursão está fritando meu cérebro.",
  "Se travar mais de 1 hora, pede ajuda. Não é fraqueza.",
  "A Guilda diz que rank S só vem com constância, não com pressa.",
  "Hoje é dia de Spring Boot. A JVM que me aguarde.",
  "Explique o código pro pato de borracha. Funciona!",
  "Docker na sua máquina = Docker em qualquer máquina.",
  "Testes primeiro, refatoração depois. Ordem importa.",
  "Alguém viu um drop Mítico por aí? Lenda urbana?"
];
const CAMINHOS = [[60,144],[160,144],[240,118],[320,144],[420,144],[240,60],[240,250],[240,170],[150,150],[340,140],[88,110],[360,112],[100,262],[370,266]];
NPCS.forEach((n,i)=>{
  const [x,y] = CAMINHOS[(i*3)%CAMINHOS.length];
  Object.assign(n, {x, y, dir:"baixo", passo:0, alvo:null, espera:1+i*0.7, fala:null, falaAte:0, proxFala: 3+i*6});
});

/* ---------- jogador ---------- */
const eu = {x:76, y:108, dir:"baixo", passo:0, andando:false, sentado:null, xicaraAte:0, moeda:null};
const CAFE_KEY = (typeof CHAVE!=="undefined" ? CHAVE : "roadmap") + "-cafe";
window.CIDADE_API = {eu, NPCS, PREDIOS, PORTAL, FONTE, CW, CH};
const ev = tipo => window.dispatchEvent(new CustomEvent("missao", {detail:{tipo}}));
const cafeinado = () => { const v = +(ls.get(CAFE_KEY)||0); return Math.max(0, Math.ceil((v + 3600e3 - Date.now())/60000)); };
const pet = {x:60, y:112};
const teclas = new Set();
let alvo = null, acaoPend = null, ultimo = performance.now();

const solidos = () => [
  ...PREDIOS.map(p=>({x:p.x, y:p.y, w:p.w, h:p.h-2})),
  {x:FONTE.x-FONTE.r, y:FONTE.y-FONTE.r+4, w:FONTE.r*2, h:FONTE.r*2-8},
  {x:PORTAL.x, y:PORTAL.y+8, w:PORTAL.w, h:PORTAL.h-14},
  ...ARVORES.map(([x,y])=>({x:x-4, y:y-4, w:8, h:6})),
  ...BANCOS.map(([x,y])=>({x:x-10, y:y-6, w:20, h:6})),
  {x:BARRACA.x, y:BARRACA.y+6, w:BARRACA.w, h:BARRACA.h-6},
  {x:MERCADOR.x-4, y:MERCADOR.y-3, w:8, h:4},
  {x:ADA.x-4, y:ADA.y-3, w:8, h:4}
];
function livre(x, y){
  if(x < 6 || x > CW-6 || y < 20 || y > CH-4) return false;
  const hb = {x:x-4, y:y-3, w:8, h:4};
  return !solidos().some(o=>hb.x < o.x+o.w && hb.x+hb.w > o.x && hb.y < o.y+o.h && hb.y+hb.h > o.y);
}
function alvos(){
  return [
    ...PREDIOS.filter(p=>p.acao).map(p=>({tipo:"predio", ref:p, nome:p.nome, acao:p.acao, x:p.porta.x+6, y:p.y+p.h+6})),
    {tipo:"portal", ref:PORTAL, nome:PORTAL.nome, acao:PORTAL.acao, x:PORTAL.x-6, y:PORTAL.y+PORTAL.h/2+8},
    ...BANCOS.map(b=>({tipo:"banco", ref:b, nome:"Banco", acao: eu.sentado===b ? "Levantar" : "Sentar", x:b[0], y:b[1]+(eu.sentado===b ? 0 : 8)})),
    {tipo:"ada", ref:ADA, nome:ADA.nome, acao:"Desafios de código 💻", x:ADA.x, y:ADA.y-6},
    {tipo:"mercador", ref:MERCADOR, nome:MERCADOR.nome, acao:"Comprar (🪙)", x:MERCADOR.x, y:MERCADOR.y-6},
    {tipo:"fonte", ref:FONTE, nome:"Fonte", acao:"Jogar uma moeda", x:FONTE.x, y:FONTE.y+FONTE.r+6},
    ...NPCS.map(n=>({tipo:"npc", ref:n, nome:n.nome, acao:"Conversar", x:n.x, y:n.y}))
  ];
}
function maisPerto(){
  let m = null, d = 22;
  alvos().forEach(a=>{ const dd = Math.hypot(a.x-eu.x, a.y-eu.y); if(dd < d){ d = dd; m = a; } });
  return m;
}

/* ---------- troca de cena ---------- */
function irPara(cena){
  window.CENA = cena;
  $("lobby").hidden = cena==="cidade"; cv.hidden = cena!=="cidade";
  document.querySelectorAll("[data-cena]").forEach(b=>b.classList.toggle("on", b.dataset.cena===cena));
  const tit = $("tituloCena"); if(tit) tit.textContent = cena==="cidade" ? "[ Sistema ] Cidade dos Caçadores" : "[ Sistema ] Quarto do Caçador";
  if(cena==="cidade"){ eu.x = 76; eu.y = 108; eu.dir = "baixo"; alvo = null; }
  teclas.clear();
}
window.irPara = irPara;
document.addEventListener("click", e=>{ const b = e.target.closest("[data-cena]"); if(b) irPara(b.dataset.cena); });

function ranking(){
  const j = LOBBY_API.estado().j;
  const lista = [...NPCS.map(n=>({nome:n.nome, nivel:n.nivel})), {nome:($("stNome").value||"Você")+" (você)", nivel:j.nivel, eu:true}]
    .sort((a,b)=>b.nivel-a.nivel);
  popup(`<small>[ GUILDA DOS CAÇADORES ]</small><h5 style="font-size:22px">Ranking da cidade</h5>
    <ol style="text-align:left;margin:10px auto 14px;padding-left:22px;font-size:14px;line-height:1.8">${lista.map(l=>`<li style="${l.eu?"color:#facc15;font-weight:700":""}">${l.nome} — Lv ${l.nivel} · Rank ${rankDe(l.nivel)}</li>`).join("")}</ol>
    <p style="margin-top:0">Quando o modo online chegar, este ranking vai mostrar os caçadores reais.</p>`, "raro");
}
function interagir(a){
  if(!a) return;
  if(a.tipo==="npc"){
    ev("conversar"); const n = a.ref; n.fala = FALAS[Math.floor(Math.random()*FALAS.length)]; n.falaAte = performance.now()/1000 + 5;
    n.dir = Math.abs(eu.x-n.x) > Math.abs(eu.y-n.y) ? (eu.x<n.x?"esq":"dir") : (eu.y<n.y?"cima":"baixo");
    return;
  }
  if(a.tipo==="banco"){
    if(eu.sentado){ levantar(); return; }
    eu.sentado = a.ref; eu.x = a.ref[0]; eu.y = a.ref[1] - 1; eu.dir = "baixo"; alvo = null;
    toast("Banco", "Você sentou no banco. Respire fundo, caçador. 🍃"); return;
  }
  if(a.tipo==="mercador"){ LOBBY_API.abrirLoja(); return; }
  if(a.tipo==="ada"){ if(window.MISSOES_JOGO) MISSOES_JOGO.abrirLista(); return; }
  if(a.tipo==="fonte"){
    eu.moeda = {t: performance.now()/1000}; ev("fonte");
    setTimeout(()=>popup(`<small>[ FONTE DA PRAÇA ]</small><span class="ic">🪙</span><p>${SORTES[Math.floor(Math.random()*SORTES.length)]}</p>`, "lendario"), 900);
    return;
  }
  if(a.tipo==="portal"){ ev("portal"); abrirAba("sprint"); scrollTo({top:0}); toast("Portal", "Você entrou na masmorra do <b>Sprint de 30 dias</b>."); return; }
  const p = a.ref;
  if(p.id==="casa") irPara("quarto");
  else if(p.id==="guilda"){ ranking(); ev("guilda"); }
  else if(p.id==="loja"){ irPara("quarto"); $("painelInv").scrollIntoView({behavior:"smooth"}); }
  else if(p.id==="biblio"){ ev("biblioteca"); abrirAba("trilha"); scrollTo({top:0}); }
  else if(p.id==="cafe"){
    ls.set(CAFE_KEY, String(Date.now())); ev("cafe"); eu.xicaraAte = performance.now()/1000 + 12;
    toast("Café Byte", "☕ Um espresso duplo, por favor!<br>Buff <b>Cafeinado</b> ativo por 1 hora.");
  }
}
function levantar(){
  if(!eu.sentado) return;
  eu.y = eu.sentado[1] + 9; eu.sentado = null;
}

/* ---------- entrada ---------- */
const ativa = () => document.body.dataset.aba === "lobby" && window.CENA === "cidade";
window.addEventListener("keydown", e=>{
  if(!ativa() || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const k = e.key.toLowerCase();
  if(["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(k)){ teclas.add(k); alvo = null; e.preventDefault(); }
  if(k==="e" || k===" " || k==="enter"){ interagir(maisPerto()); e.preventDefault(); }
});
window.addEventListener("keyup", e=>teclas.delete(e.key.toLowerCase()));
cv.addEventListener("click", e=>{
  const b = cv.getBoundingClientRect();
  const x = (e.clientX-b.left)/b.width*CW, y = (e.clientY-b.top)/b.height*CH;
  const npc = NPCS.find(n=>Math.abs(n.x-x)<8 && y>n.y-34 && y<n.y+2);
  const pr = PREDIOS.find(p=>p.acao && x>=p.x && x<=p.x+p.w && y>=p.y && y<=p.y+p.h);
  const po = x>=PORTAL.x && x<=PORTAL.x+PORTAL.w && y>=PORTAL.y && y<=PORTAL.y+PORTAL.h;
  const merc = (Math.abs(MERCADOR.x-x)<10 && y>MERCADOR.y-34 && y<MERCADOR.y+2) || (x>=BARRACA.x && x<=BARRACA.x+BARRACA.w && y>=BARRACA.y-14 && y<=BARRACA.y+BARRACA.h);
  const ada = Math.abs(ADA.x-x)<10 && y>ADA.y-36 && y<ADA.y+2;
  if(ada){ acaoPend = {tipo:"ada", ref:ADA}; alvo = {x:ADA.x-14, y:ADA.y}; }
  else if(merc){ acaoPend = {tipo:"mercador", ref:MERCADOR}; alvo = {x:MERCADOR.x-14, y:MERCADOR.y}; }
  else if(npc){ acaoPend = {tipo:"npc", ref:npc}; alvo = {x:npc.x + (eu.x<npc.x?-12:12), y:npc.y}; }
  else if(pr){ acaoPend = alvos().find(a=>a.ref===pr); alvo = {x:acaoPend.x, y:acaoPend.y}; }
  else if(po){ acaoPend = alvos().find(a=>a.tipo==="portal"); alvo = {x:acaoPend.x, y:acaoPend.y}; }
  else { acaoPend = null; alvo = {x, y}; }
});

/* ---------- movimento ---------- */
function andar(ent, vx, vy, v){
  const n = Math.hypot(vx,vy); if(!n) return false;
  const nx = ent.x + vx/n*v, ny = ent.y + vy/n*v;
  let ok = false;
  if(livre(nx, ny)){ ent.x = nx; ent.y = ny; ok = true; }
  else if(livre(nx, ent.y)){ ent.x = nx; ok = true; }
  else if(livre(ent.x, ny)){ ent.y = ny; ok = true; }
  ent.dir = Math.abs(vx) > Math.abs(vy) ? (vx<0?"esq":"dir") : (vy<0?"cima":"baixo");
  return ok;
}
function atualizar(dt, t){
  let vx = 0, vy = 0;
  if(teclas.has("arrowleft")||teclas.has("a")) vx--;
  if(teclas.has("arrowright")||teclas.has("d")) vx++;
  if(teclas.has("arrowup")||teclas.has("w")) vy--;
  if(teclas.has("arrowdown")||teclas.has("s")) vy++;
  if(!vx && !vy && alvo){
    const dx = alvo.x-eu.x, dy = alvo.y-eu.y, d = Math.hypot(dx,dy);
    if(d < 3){ alvo = null; if(acaoPend){ const a = acaoPend; acaoPend = null; interagir(a); } }
    else { vx = dx; vy = dy; }
  }
  if(eu.sentado){ eu.tSent = (eu.tSent||0) + dt; if(eu.tSent >= 1){ eu.tSent -= 1; ev("sentado"); } }
  if(eu.sentado && (vx||vy)){ levantar(); }
  eu.andando = !!(vx||vy) && !eu.sentado;
  if(eu.andando){ if(!andar(eu, vx, vy, 74*dt) && alvo){ alvo = null; acaoPend = null; } eu.passo += dt*8; eu.dist = (eu.dist||0) + 74*dt; while(eu.dist >= 8){ eu.dist -= 8; ev("passear"); } }
  pet.x += (eu.x+(eu.dir==="esq"?14:-14)-pet.x)*Math.min(1,dt*3); pet.y += (eu.y+2-pet.y)*Math.min(1,dt*3);

  NPCS.forEach(n=>{
    if(n.falaAte > t){ n.andando = false; return; }
    if(t > n.proxFala){ n.fala = FALAS[Math.floor(Math.random()*FALAS.length)]; n.falaAte = t + 4; n.proxFala = t + 20 + Math.random()*30; }
    if(!n.alvo){
      n.andando = false; n.espera -= dt;
      if(n.espera <= 0){ const c = CAMINHOS[Math.floor(Math.random()*CAMINHOS.length)]; n.alvo = {x:c[0]+(Math.random()*16-8), y:c[1]+(Math.random()*10-5)}; }
      return;
    }
    const dx = n.alvo.x-n.x, dy = n.alvo.y-n.y, d = Math.hypot(dx,dy);
    if(d < 3 || !andar(n, dx, dy, 34*dt)){ n.alvo = null; n.espera = 2 + Math.random()*4; n.andando = false; }
    else { n.andando = true; n.passo += dt*6; }
  });
}

/* ---------- desenho ---------- */
function px(c, x, y, w, h, cor){ c.fillStyle = cor; c.fillRect(x, y, w, h); }
const grama = Array.from({length:180}, (_,i)=>[(i*97)%CW, (i*53)%CH, i%3]);
function desenharMapa(c, t){
  px(c, 0, 0, CW, CH, "#3f7d4a");
  grama.forEach(([x,y,k])=>px(c, x, y, 1, k?2:1, k===2 ? "#4f9a5a" : "#356b40"));
  FLORES.forEach(([x,y,cor])=>{ px(c,x,y,2,2,cor); px(c,x+3,y+1,2,2,cor); px(c,x+1,y+3,2,2,cor); px(c,x+2,y+1.5,1,1,"#fff7"); });
  /* ruas de paralelepípedo */
  const rua = (x,y,w,h)=>{ px(c,x,y,w,h,"#6b6276"); for(let yy=y; yy<y+h; yy+=6) for(let xx=x+((yy/6)%2)*5; xx<x+w; xx+=10) px(c,xx,yy,8,5,"#756b81"); };
  rua(0, 132, CW, 24); rua(228, 0, 24, CH); rua(76, 94, 12, 40); rua(354, 102, 12, 32); rua(88, 156, 12, 32); rua(360, 156, 12, 32);
  /* praça e fonte */
  c.fillStyle = "#7a7088"; c.beginPath(); c.arc(FONTE.x, FONTE.y, 40, 0, Math.PI*2); c.fill();
  c.strokeStyle = "#5e566b"; c.lineWidth = 1; c.beginPath(); c.arc(FONTE.x, FONTE.y, 34, 0, Math.PI*2); c.stroke();
  c.fillStyle = "#4b4458"; c.beginPath(); c.arc(FONTE.x, FONTE.y, FONTE.r+2, 0, Math.PI*2); c.fill();
  c.fillStyle = "#3d9be9"; c.beginPath(); c.arc(FONTE.x, FONTE.y, FONTE.r-1, 0, Math.PI*2); c.fill();
  for(let i=0;i<3;i++){ c.strokeStyle = `rgba(255,255,255,${.35-i*.1})`; c.beginPath(); c.arc(FONTE.x, FONTE.y, ((t*6+i*5)%14)+1, 0, Math.PI*2); c.stroke(); }
  px(c, FONTE.x-2, FONTE.y-10, 4, 10, "#9b93a8"); px(c, FONTE.x-1, FONTE.y-14 + Math.sin(t*6), 2, 4, "#bfe3ff");
}
function desenharPredio(c, p, noite){
  const tx = p.x, ty = p.y, alt = p.grande ? 26 : 18;
  c.fillStyle = "rgba(8,20,12,.3)"; c.fillRect(tx+5, ty+p.h-3, p.w, 6); c.fillRect(tx+p.w, ty+alt+4, 6, p.h-alt-1);
  px(c, tx, ty+alt, p.w, p.h-alt, p.grande ? "#d8d4e6" : "#e8dcc8");
  px(c, tx, ty+alt, p.w, 2, "rgba(0,0,0,.15)");
  for(let i=0;i<alt;i+=3){ const rec = Math.max(0, (alt-i)*0.5 - 2); px(c, tx-3+rec, ty+i, p.w+6-rec*2, 3, i%6 ? p.telhado : escurecerHex(p.telhado)); }
  /* janelas */
  const jan = noite ? "#fde68a" : "#9cc9e8";
  const nj = Math.max(2, Math.floor(p.w/26));
  for(let i=0;i<nj;i++){ const jx = tx + 8 + i*((p.w-24)/(nj-1||1)); if(Math.abs(jx+4 - (p.porta.x+6)) < 10) continue; px(c, jx, ty+alt+8, 8, 8, "#4a3a2a"); px(c, jx+1, ty+alt+9, 6, 6, jan); px(c, jx+4, ty+alt+9, 1, 6, "#4a3a2a"); }
  /* porta */
  px(c, p.porta.x, p.porta.y, p.porta.w, p.porta.h, "#5a3a26"); px(c, p.porta.x+1, p.porta.y+1, p.porta.w-2, p.porta.h-1, "#7a4b2a");
  px(c, p.porta.x+p.porta.w-4, p.porta.y+7, 1, 1, "#f5b82e");
  if(p.id!=="deco1" && p.id!=="deco2"){
    const txt = p.grande ? "GUILDA" : p.nome;
    c.font = "bold 7px 'Segoe UI', sans-serif"; c.textAlign = "center";
    const w = c.measureText(txt).width + 6;
    px(c, tx+p.w/2-w/2, ty+alt+1, w, 9.5, p.grande ? "#1e3a8a" : "rgba(20,14,30,.8)");
    c.fillStyle = p.grande ? "#facc15" : "#fde68a"; c.fillText(txt, tx+p.w/2, ty+alt+8.4);
  }
}
function escurecerHex(h){ const n = parseInt(h.slice(1),16); const f = v=>Math.round(v*0.7); return "#"+((1<<24)+(f(n>>16&255)<<16)+(f(n>>8&255)<<8)+f(n&255)).toString(16).slice(1); }
function desenharArvore(c, x, y, t){
  c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x, y, 8, 2.5, 0, 0, Math.PI*2); c.fill();
  px(c, x-2, y-8, 4, 8, "#5a3d2e");
  const b = Math.sin(t*1.5 + x)*0.5;
  c.fillStyle = "#2f6b3a"; c.beginPath(); c.arc(x+b, y-14, 9, 0, Math.PI*2); c.fill();
  c.fillStyle = "#3f8a4a"; c.beginPath(); c.arc(x-3+b, y-17, 5, 0, Math.PI*2); c.fill();
}
function desenharPortal(c, t){
  const cx = PORTAL.x+PORTAL.w/2, cy = PORTAL.y+PORTAL.h/2, p = 1+Math.sin(t*2.5)*.06;
  px(c, PORTAL.x-2, PORTAL.y+PORTAL.h-6, PORTAL.w+4, 6, "#3f3a52");
  for(let i=4;i>=0;i--){ c.globalAlpha = .15+i*.03; c.fillStyle = "#2fa8ff"; c.beginPath(); c.ellipse(cx, cy, (10+i*2)*p, (22+i*2)*p, 0, 0, Math.PI*2); c.fill(); }
  c.globalAlpha = 1; c.fillStyle = "#1e3a8a"; c.beginPath(); c.ellipse(cx, cy, 9*p, 20*p, 0, 0, Math.PI*2); c.fill();
  for(let i=0;i<3;i++){ c.strokeStyle = "#2fa8ff"; c.globalAlpha = .7; c.lineWidth = .8; c.beginPath(); c.ellipse(cx, cy, (3+i*2.5)*(1+Math.sin(t*3+i)*.15), (7+i*4.5), 0, 0, Math.PI*2); c.stroke(); }
  c.globalAlpha = 1;
}
function desenharPoste(c, x, y, noite){
  px(c, x, y-16, 1.5, 16, "#2a2438"); px(c, x-2, y-19, 5.5, 3, "#2a2438"); px(c, x-1, y-18, 3.5, 2, noite ? "#fde68a" : "#c8c2d6");
}
function desenharBanco(c, x, y){
  c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x-10, y-1, 20, 2);
  px(c, x-9, y-13, 2, 9, "#4a3226"); px(c, x+7, y-13, 2, 9, "#4a3226");
  px(c, x-10, y-13, 20, 2, "#8f5a33"); px(c, x-10, y-10, 20, 2, "#7a4b2a");
}
function desenharAssento(c, x, y){
  px(c, x-11, y-6, 22, 3, "#a26a3e"); px(c, x-11, y-4, 22, 1, "#6b4a36");
  px(c, x-9, y-3, 2, 3, "#3a2a20"); px(c, x+7, y-3, 2, 3, "#3a2a20");
}
function desenharSentado(c, st, t){
  const [bx, by] = eu.sentado;
  desenharBanco(c, bx, by);
  c.save(); c.beginPath(); c.rect(0, 0, CW, by-5); c.clip();
  LOBBY_API.desenharHeroi(c, bx, by+5, "baixo", 0, st ? st.eq : {}, st ? st.j.rank : "E", ($("stNome").value||"Caçador"), st ? st.j.nivel : 1, t);
  c.restore();
  desenharAssento(c, bx, by);
  const bota = st && st.eq.botas ? {comum:"#9aa6b2",raro:"#3d8bff",epico:"#a855f7",lendario:"#f5b82e",mitico:"#ef4444"}[st.eq.botas.r] : "#3a3a46";
  px(c, bx-4, by-3, 3, 3, "#1c1c26"); px(c, bx+1, by-3, 3, 3, "#1c1c26");
  px(c, bx-5, by, 4, 2, bota); px(c, bx+1, by, 4, 2, bota);
}
function desenharXicara(c, x, y, t){
  px(c, x, y, 4, 4, "#f5f5f4"); px(c, x, y, 4, 1, "#78350f"); px(c, x+4, y+1, 1, 2, "#f5f5f4");
  for(let i=0;i<3;i++){ const f = (t*1.5 + i/3) % 1; c.globalAlpha = 1-f; px(c, x+1+Math.sin(t*4+i)*1, y-1-f*6, 1, 1, "#e5e7eb"); }
  c.globalAlpha = 1;
}
function desenharBarraca(c, t){
  const {x, y, w, h} = BARRACA;
  px(c, x+1, y-14, 2, h+14, "#4a3226"); px(c, x+w-3, y-14, 2, h+14, "#4a3226");
  for(let i=0;i<w;i+=6) px(c, x+i, y-17, 6, 5, (i/6)%2 ? "#fef3c7" : "#b91c1c");
  for(let i=0;i<w;i+=6) px(c, x+i+1, y-12, 4, 2, (i/6)%2 ? "#fef3c7" : "#b91c1c");
  px(c, x, y+6, w, h-6, "#8f5a33"); px(c, x, y+6, w, 2, "#a26a3e");
  c.font = "6px 'Segoe UI Emoji', sans-serif"; c.textAlign = "center";
  ["🧣","🏮","🎁","⚔️"].forEach((e,i)=>c.fillText(e, x+5+i*8, y+6 + Math.sin(t*2+i)*.4));
}
/* etiqueta do HUD (canto da tela); devolve onde ela termina */
function chip(c, txt, x, cor, lado){
  c.font = "bold 7.5px 'Segoe UI', sans-serif"; c.textAlign = "left";
  const w = c.measureText(txt).width + 10, x0 = lado==="direita" ? x - w : x;
  px(c, x0, 4, w, 12, "rgba(6,11,26,.85)"); c.fillStyle = cor; c.fillText(txt, x0+5, 12.6);
  return x0 + w;
}
function balao(c, x, y, txt){
  c.font = "7px 'Segoe UI', sans-serif"; c.textAlign = "center";
  const max = 140, palavras = txt.split(" "), linhas = []; let l = "";
  palavras.forEach(p=>{ const tst = l ? l+" "+p : p; if(c.measureText(tst).width > max){ linhas.push(l); l = p; } else l = tst; }); linhas.push(l);
  const w = Math.min(max, Math.max(...linhas.map(s=>c.measureText(s).width))) + 10, h = linhas.length*8.5 + 5;
  const bx = Math.max(2, Math.min(CW-w-2, x-w/2)), by = Math.max(2, y-h);
  px(c, bx, by, w, h, "rgba(250,250,255,.96)"); px(c, x-2, by+h, 4, 3, "rgba(250,250,255,.96)");
  c.fillStyle = "#1b1830"; linhas.forEach((s,i)=>c.fillText(s, bx+w/2, by+8.5+i*8.5));
}
function dica(c, a){
  if(!a) return;
  const txt = `[E] ${a.nome} · ${a.acao}`;
  c.font = "bold 8px 'Segoe UI', sans-serif"; c.textAlign = "center";
  const w = c.measureText(txt).width + 12, x = Math.max(w/2+2, Math.min(CW-w/2-2, eu.x)), y = Math.min(CH-8, eu.y+15);
  px(c, x-w/2, y-9, w, 13, "rgba(6,11,26,.9)"); c.strokeStyle = "#2fa8ff"; c.lineWidth = .6; c.strokeRect(x-w/2+.3, y-8.7, w-.6, 12.4);
  c.fillStyle = "#d6ecff"; c.fillText(txt, x, y);
}

function quadro(agora){
  requestAnimationFrame(quadro);
  if(!ativa()){ ultimo = agora; return; }
  const dt = Math.min(.05, (agora-ultimo)/1000); ultimo = agora;
  const t = agora/1000, h = new Date().getHours(), noite = h >= 18 || h < 6;
  atualizar(dt, t);
  const st = LOBBY_API.estado();
  ctx.setTransform(ESC,0,0,ESC,0,0); ctx.imageSmoothingEnabled = false;
  desenharMapa(ctx, t);
  /* tudo que tem "pé" é desenhado em ordem de profundidade */
  const cena = [
    ...PREDIOS.map(p=>({y:p.y+p.h, f:()=>desenharPredio(ctx, p, noite)})),
    ...ARVORES.map(([x,y])=>({y, f:()=>desenharArvore(ctx, x, y, t)})),
    ...POSTES.map(([x,y])=>({y, f:()=>desenharPoste(ctx, x, y, noite)})),
    {y:PORTAL.y+PORTAL.h, f:()=>desenharPortal(ctx, t)},
    {y:BARRACA.y+BARRACA.h, f:()=>desenharBarraca(ctx, t)},
    {y:ADA.y, f:()=>{ LOBBY_API.desenharHeroi(ctx, ADA.x, ADA.y, "baixo", 0, {arma:{r:"lendario", tipo:"grimorio", nome:""}}, "S", ADA.nome, null, t, ADA.vis); ctx.font = "bold 9px 'Segoe UI', sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#facc15"; ctx.fillText("!", ADA.x, ADA.y - 52 + Math.sin(t*4)*1.5); }},
    {y:MERCADOR.y, f:()=>LOBBY_API.desenharHeroi(ctx, MERCADOR.x, MERCADOR.y, "dir", 0, {}, "S", MERCADOR.nome, null, t, MERCADOR.vis)},
    ...NPCS.map(n=>({y:n.y, f:()=>LOBBY_API.desenharHeroi(ctx, n.x, n.y, n.dir, n.andando?Math.floor(n.passo)%2:0, n.eq, rankDe(n.nivel), n.nome, null, t, PRESETS[n.p])})),
    ...BANCOS.filter(b=>b!==eu.sentado).map(([x,y])=>({y, f:()=>{ desenharBanco(ctx, x, y); desenharAssento(ctx, x, y); }})),
    ...(window.ONLINE ? ONLINE.entidades(ctx, t) : []),
    {y:pet.y, f:()=>LOBBY_API.desenharPet(ctx, pet.x, pet.y, st ? st.j.nivel : 1, t)},
    eu.sentado
      ? {y:eu.sentado[1], f:()=>desenharSentado(ctx, st, t)}
      : {y:eu.y, f:()=>LOBBY_API.desenharHeroi(ctx, eu.x, eu.y, eu.dir, eu.andando?Math.floor(eu.passo)%2:0, st ? st.eq : {}, st ? st.j.rank : "E", ($("stNome").value||"Caçador"), st ? st.j.nivel : 1, t)}
  ].sort((a,b)=>a.y-b.y);
  cena.forEach(e=>e.f());
  /* iluminação: noite pelo relógio real */
  if(noite){
    ctx.fillStyle = "rgba(12,16,48,.42)"; ctx.fillRect(0,0,CW,CH);
    ctx.globalCompositeOperation = "lighter";
    const luz = (x,y,r,cor)=>{ const g = ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,cor); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(x-r,y-r,r*2,r*2); };
    POSTES.forEach(([x,y])=>luz(x, y-17, 30, "rgba(253,230,138,.22)"));
    luz(PORTAL.x+14, PORTAL.y+26, 50, "rgba(47,168,255,.22)");
    ctx.globalCompositeOperation = "source-over";
  }
  /* xícara na mão e moeda voando para a fonte */
  if(eu.xicaraAte > t){ const hx = eu.sentado ? eu.sentado[0]+5 : eu.x+(eu.dir==="esq"?-9:6), hy = eu.sentado ? eu.sentado[1]-14 : eu.y-16; desenharXicara(ctx, hx, hy, t); }
  if(eu.moeda){
    const f = (t - eu.moeda.t)/0.9;
    if(f >= 1){ eu.moeda = null; }
    else { const mx = eu.x + (FONTE.x-eu.x)*f, my = eu.y-20 + (FONTE.y-eu.y+20)*f - Math.sin(f*Math.PI)*24; px(ctx, mx-1, my-1, 2.5, 2.5, "#facc15"); }
  }
  NPCS.forEach(n=>{ if(n.falaAte > t && n.fala) balao(ctx, n.x, n.y-50, n.fala); });
  if(window.ONLINE) ONLINE.baloes(ctx, t, balao);
  if(Math.floor(t/7)%3===0 && !eu.sentado) balao(ctx, MERCADOR.x, MERCADOR.y-50, "Itens raros! Baú misterioso! Aceito moedas!");
  const cm = cafeinado();
  /* vinheta nas bordas */
  const vg = ctx.createRadialGradient(CW/2, CH/2, CH*0.45, CW/2, CH/2, CH*0.95); vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(4,6,18,.45)"); ctx.fillStyle = vg; ctx.fillRect(0,0,CW,CH);
  dica(ctx, maisPerto());
}
requestAnimationFrame(quadro);
})();
