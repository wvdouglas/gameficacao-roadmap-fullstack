/* =====================================================================
   CIDADE DOS CAÇADORES — mapa grande com câmera, casas temáticas.
   Na rua só andam os JOGADORES. Os NPCs moram nas casas: bata na porta.
   Depende de: LOBBY_API (lobby.js), PRESETS (itens.js), abrirAba/toast/popup/rankDe
   ===================================================================== */
(function(){
const $ = id => document.getElementById(id);
const VW = 480, VH = 288, ESC = 3;          /* tamanho da tela (visão) */
const W = 960, H = 576;                     /* tamanho do mundo */
const cv = $("cidade"); if(!cv) return;
const ctx = cv.getContext("2d");
cv.width = VW*ESC; cv.height = VH*ESC;
window.CENA = window.CENA || "quarto";

/* ---------- moradores (ficam dentro das casas) ---------- */
const MORADORES = {
  kaito: {nome:"Kaito_dev",   nivel:24, p:0, eq:{arma:{r:"lendario",tipo:"katana",nome:""}, armadura:{r:"epico",nome:""}},
    falas:["Código limpo é como uma lâmina afiada: corta sem esforço.","Refatore em passos pequenos, com os testes passando a cada passo.","Nomes bons valem mais que comentários longos.","Um mestre não escreve código esperto. Escreve código óbvio."]},
  luna:  {nome:"Luna.ts",     nivel:17, p:1, eq:{arma:{r:"epico",tipo:"cajado",nome:""}, armadura:{r:"raro",nome:""}},
    falas:["Os tipos são feitiços de proteção contra bugs.","Union types e narrowing: a magia de aceitar só o que faz sentido.","Ative o strict no tsconfig. O sofrimento de hoje evita o caos de amanhã.","Generics são runas reutilizáveis. Escreva uma vez, use com qualquer tipo."]},
  ronin: {nome:"ByteRonin",   nivel:12, p:2, eq:{arma:{r:"raro",tipo:"espada",nome:""}},
    falas:["Uma boa API é forjada com contratos claros: entrada, saída e erros.","Valide tudo que chega no servidor. Nunca confie no cliente.","Controller fino, service com a regra de negócio, repository com o banco.","Índice no banco é como afiar a lâmina: a busca corta muito mais rápido."]},
  neon:  {nome:"Neon Null",   nivel:8,  p:3, eq:{arma:{r:"raro",tipo:"arco",nome:""}, botas:{r:"raro",nome:""}},
    falas:["Flexbox para uma direção, Grid para duas. Simples assim.","Mobile first: comece pela tela pequena e cresça.","useEffect não é para tudo. Às vezes é só calcular na renderização.","Acessibilidade também é jogabilidade: todo mundo tem que conseguir jogar."]},
  mika:  {nome:"Mika Spring", nivel:30, p:4, eq:{arma:{r:"mitico",tipo:"lanca",nome:""}, armadura:{r:"lendario",nome:""}, elmo:{r:"lendario",nome:"Coroa"}},
    falas:["Injeção de dependência é como regar as plantas certas: cada uma recebe o que precisa.","@Transactional protege seus dados quando algo dá errado no meio do caminho.","Records do Java deixam DTOs limpos como folhas novas.","Testcontainers: teste com um banco de verdade, não com imaginação."]},
  ravena:{nome:"Ravena",      nivel:5,  p:5, eq:{arma:{r:"comum",tipo:"adaga",nome:""}},
    falas:["Os corvos veem tudo... inclusive a senha que você deixou no código.","Hash de senha com bcrypt ou argon2. Nunca guarde senha pura.","Variáveis de ambiente existem por um motivo. O .env não vai para o Git.","Prompt injection é real: trate o que a IA lê como dado, não como ordem."]},
  theo:  {nome:"Theo Async",  nivel:2,  p:6, eq:{},
    falas:["Tic-tac... o event loop nunca para, mas também nunca espera.","async/await é só Promise com roupa bonita.","Promise.all roda em paralelo; await em loop roda em fila.","Se travou a tela, alguém bloqueou a thread principal."]}
};
const NPC_LISTA = Object.values(MORADORES);

/* ---------- prédios (porta embaixo, no centro) ---------- */
const PREDIOS = [
  {id:"casa",     nome:"Sua casa",              acao:"Entrar no quarto",        tema:"casa",      x:40,  y:72,  w:74,  h:60, telhado:"#7c3aed", parede:"#e8dcc8"},
  {id:"kaito",    nome:"Dojo do Código",        acao:"Entrar",          tema:"dojo",      x:168, y:78,  w:76,  h:56, telhado:"#b91c1c", parede:"#f3e9d2"},
  {id:"luna",     nome:"Torre do TypeScript",   acao:"Entrar",          tema:"torre",     x:300, y:34,  w:56,  h:102,telhado:"#3730a3", parede:"#c7d2fe"},
  {id:"guilda",   nome:"Guilda dos Caçadores",  acao:"Ver o ranking",           tema:"guilda",    x:540, y:24,  w:150, h:108,telhado:"#1e3a8a", parede:"#d8d4e6"},
  {id:"biblio",   nome:"Biblioteca",            acao:"Trilha completa",         tema:"biblio",    x:762, y:60,  w:104, h:74, telhado:"#065f46", parede:"#e7e2d3"},
  {id:"ronin",    nome:"Forja do Back-end",     acao:"Entrar",          tema:"forja",     x:56,  y:200, w:82,  h:62, telhado:"#57534e", parede:"#d6c7b0"},
  {id:"neon",     nome:"Arcade Neon",           acao:"Entrar",          tema:"arcade",    x:180, y:198, w:80,  h:64, telhado:"#111827", parede:"#1f2937"},
  {id:"cafe",     nome:"Café Byte",             acao:"Tomar um café",           tema:"cafe",      x:330, y:204, w:68,  h:58, telhado:"#78350f", parede:"#f1e3cf"},
  {id:"mika",     nome:"Estufa Spring",         acao:"Entrar",          tema:"estufa",    x:596, y:200, w:88,  h:62, telhado:"#4d7c0f", parede:"#ecfccb"},
  {id:"theo",     nome:"Relojoaria Async",      acao:"Entrar",          tema:"relogio",   x:770, y:198, w:74,  h:64, telhado:"#92400e", parede:"#fde7c7"},
  {id:"emporio",  nome:"Empório do Gorim",      acao:"Entrar na loja",           tema:"emporio",   x:60,  y:344, w:118, h:80, telhado:"#9a3412", parede:"#f5e1c0"},
  {id:"ravena",   nome:"Ninho da Ravena",       acao:"Entrar",          tema:"ninho",     x:250, y:362, w:70,  h:62, telhado:"#1e1b2e", parede:"#4b4563"},
  {id:"santuario",nome:"Santuário da Sábia",    acao:"Entrar no santuário",     tema:"santuario", x:560, y:316, w:92,  h:108,telhado:"#3b0764", parede:"#2a2140"}
];
PREDIOS.forEach(p=>{ p.porta = {x:p.x+p.w/2-6, y:p.y+p.h-14, w:12, h:14}; p.alt = p.tema==="torre"||p.tema==="santuario" ? 34 : p.tema==="guilda" ? 30 : 20; });
const PORTAL = {id:"portal", nome:"Portal da Masmorra", acao:"Sprint de 30 dias", x:924, y:262, w:28, h:52};
const FONTE = {x:480, y:288, r:18};
/* ruas: [x, y, largura, altura] */
const RUAS = [[0,142,W,16],[0,276,W,24],[0,432,W,16],[468,0,24,H]];
const ARVORES = [[18,170],[150,176],[270,170],[420,120],[420,180],[520,180],[720,120],[720,178],[890,120],[910,190],
  [18,330],[200,330],[380,330],[430,400],[700,330],[740,420],[880,350],[900,420],[60,500],[180,520],[330,500],[560,510],[700,500],[840,520],[930,560],[420,540]];
const FLORES = [[30,138,"#f472b6"],[124,140,"#fbbf24"],[260,138,"#a78bfa"],[520,140,"#f472b6"],[880,140,"#60a5fa"],
  [40,268,"#fbbf24"],[300,270,"#f472b6"],[560,268,"#a78bfa"],[700,268,"#fbbf24"],[880,268,"#60a5fa"],
  [200,428,"#f472b6"],[340,428,"#fbbf24"],[680,428,"#a78bfa"],[820,428,"#f472b6"],[120,470,"#60a5fa"],[620,470,"#fbbf24"],[780,470,"#f472b6"]];
const POSTES = [[456,268],[504,268],[456,312],[504,312],[150,268],[300,268],[650,268],[820,268],[150,312],[820,312],[456,140],[504,140],[456,448],[504,448]];
const BANCOS = [[430,268],[530,268],[430,322],[530,322],[150,268],[720,268],[330,456],[640,456]];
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

/* ---------- jogador e câmera ---------- */
const casa = PREDIOS[0];
const eu = {x: casa.porta.x+6, y: casa.y+casa.h+10, dir:"baixo", passo:0, andando:false, sentado:null, xicaraAte:0, moeda:null};
const pet = {x: eu.x-14, y: eu.y+2};
const cam = {x:0, y:0};
const teclas = new Set();
let alvo = null, acaoPend = null, ultimo = performance.now();
const CAFE_KEY = CHAVE + "-cafe";
const ev = tipo => window.dispatchEvent(new CustomEvent("missao", {detail:{tipo}}));
window.CIDADE_API = {eu, NPCS:[], PREDIOS, PORTAL, FONTE, CW:W, CH:H, RUAS, cam, VW, VH, MORADORES};

const solidos = () => [
  ...PREDIOS.map(p=>({x:p.x, y:p.y, w:p.w, h:p.h-2})),
  {x:FONTE.x-FONTE.r, y:FONTE.y-FONTE.r+4, w:FONTE.r*2, h:FONTE.r*2-8},
  {x:PORTAL.x, y:PORTAL.y+8, w:PORTAL.w, h:PORTAL.h-14},
  ...ARVORES.map(([x,y])=>({x:x-4, y:y-4, w:8, h:6})),
  ...BANCOS.map(([x,y])=>({x:x-10, y:y-6, w:20, h:6}))
];
function livre(x, y){
  if(x < 6 || x > W-6 || y < 16 || y > H-4) return false;
  const hb = {x:x-4, y:y-3, w:8, h:4};
  return !solidos().some(o=>hb.x < o.x+o.w && hb.x+hb.w > o.x && hb.y < o.y+o.h && hb.y+hb.h > o.y);
}
function alvos(){
  return [
    ...PREDIOS.map(p=>({tipo:"predio", ref:p, nome:p.nome, acao:p.acao, x:p.porta.x+6, y:p.y+p.h+6})),
    {tipo:"portal", ref:PORTAL, nome:PORTAL.nome, acao:PORTAL.acao, x:PORTAL.x-6, y:PORTAL.y+PORTAL.h/2+8},
    ...BANCOS.map(b=>({tipo:"banco", ref:b, nome:"Banco", acao: eu.sentado===b ? "Levantar" : "Sentar", x:b[0], y:b[1]+(eu.sentado===b ? 0 : 8)})),
    {tipo:"fonte", ref:FONTE, nome:"Fonte", acao:"Jogar uma moeda", x:FONTE.x, y:FONTE.y+FONTE.r+6}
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
  if(cena==="cidade"){ eu.x = casa.porta.x+6; eu.y = casa.y+casa.h+10; eu.dir = "baixo"; eu.sentado = null; alvo = null; }
  teclas.clear();
}
window.irPara = irPara;
document.addEventListener("click", e=>{ const b = e.target.closest("[data-cena]"); if(b) irPara(b.dataset.cena); });

/* ---------- retrato do morador para o diálogo ---------- */
function retrato(m){
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(64,50,10,64,64,72); gr.addColorStop(0,"#2a3b6b"); gr.addColorStop(1,"#0a1022");
  g.fillStyle = gr; g.fillRect(0,0,128,128);
  g.setTransform(6,0,0,6,0,0); g.imageSmoothingEnabled = false;
  LOBBY_API.desenharHeroi(g, 10.6, 37.5, "baixo", 0, m.eq, rankDe(m.nivel), null, null, 0, PRESETS[m.p]);
  return c.toDataURL();
}
function bater(p){
  const m = MORADORES[p.id]; if(!m) return;
  ev("conversar");
  const fala = m.falas[Math.floor(Math.random()*m.falas.length)];
  popup(`<small>[ ${p.nome.toUpperCase()} ]</small>
    <img src="${retrato(m)}" alt="" style="width:96px;height:96px;border-radius:50%;border:3px solid #c9a24a;image-rendering:pixelated;display:block;margin:10px auto 6px">
    <h5 style="font-size:20px;margin:4px 0">${m.nome}</h5>
    <p style="font-style:italic">"${fala}"</p>`, "raro");
}
function ranking(){
  const j = LOBBY_API.estado().j;
  const lista = [...NPC_LISTA.map(n=>({nome:n.nome, nivel:n.nivel})), {nome:($("stNome").value||"Você")+" (você)", nivel:j.nivel, eu:true}]
    .sort((a,b)=>b.nivel-a.nivel);
  popup(`<small>[ GUILDA DOS CAÇADORES ]</small><h5 style="font-size:22px">Ranking da cidade</h5>
    <ol style="text-align:left;margin:10px auto 14px;padding-left:22px;font-size:14px;line-height:1.8">${lista.map(l=>`<li style="${l.eu?"color:#facc15;font-weight:700":""}">${l.nome} — Lv ${l.nivel} · Rank ${rankDe(l.nivel)}</li>`).join("")}</ol>`, "raro");
}
function interagir(a){
  if(!a) return;
  if(a.tipo==="banco"){
    if(eu.sentado){ levantar(); return; }
    eu.sentado = a.ref; eu.x = a.ref[0]; eu.y = a.ref[1] - 1; eu.dir = "baixo"; alvo = null;
    toast("Banco", "Você sentou no banco. Respire fundo, caçador. 🍃"); return;
  }
  if(a.tipo==="fonte"){
    eu.moeda = {t: performance.now()/1000}; ev("fonte");
    setTimeout(()=>popup(`<small>[ FONTE DA PRAÇA ]</small><span class="ic">🪙</span><p>${SORTES[Math.floor(Math.random()*SORTES.length)]}</p>`, "lendario"), 900);
    return;
  }
  if(a.tipo==="portal"){ ev("portal"); abrirAba("sprint"); scrollTo({top:0}); toast("Portal", "Você entrou na masmorra do <b>Sprint de 30 dias</b>."); return; }
  const p = a.ref;
  if(p.id==="casa") irPara("quarto");
  else if(p.id==="guilda"){ ranking(); ev("guilda"); }
  else if((p.id==="emporio" || p.id==="santuario" || MORADORES[p.id]) && window.INTERIOR) INTERIOR.entrar(p.id);
  else if(p.id==="emporio") LOBBY_API.abrirLoja();
  else if(p.id==="santuario"){ if(window.MISSOES_JOGO) MISSOES_JOGO.abrirLista(); }
  else if(p.id==="biblio"){ ev("biblioteca"); abrirAba("trilha"); scrollTo({top:0}); }
  else if(p.id==="cafe"){
    ls.set(CAFE_KEY, String(Date.now())); ev("cafe"); eu.xicaraAte = performance.now()/1000 + 12;
    toast("Café Byte", "☕ Um espresso duplo, por favor!<br>Buff <b>Cafeinado</b> ativo por 1 hora.");
  }
  else if(MORADORES[p.id]) bater(p);
}
window.CIDADE_API.bater = bater;
function levantar(){ if(!eu.sentado) return; eu.y = eu.sentado[1] + 9; eu.sentado = null; }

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
  const x = (e.clientX-b.left)/b.width*VW + cam.x, y = (e.clientY-b.top)/b.height*VH + cam.y;
  const pr = PREDIOS.find(p=>x>=p.x && x<=p.x+p.w && y>=p.y-12 && y<=p.y+p.h);
  const po = x>=PORTAL.x && x<=PORTAL.x+PORTAL.w && y>=PORTAL.y && y<=PORTAL.y+PORTAL.h;
  if(pr){ acaoPend = alvos().find(a=>a.ref===pr); alvo = {x:acaoPend.x, y:acaoPend.y}; }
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
function atualizar(dt){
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
  if(eu.sentado && (vx||vy)) levantar();
  eu.andando = !!(vx||vy) && !eu.sentado;
  if(eu.andando){
    if(!andar(eu, vx, vy, 80*dt) && alvo){ alvo = null; acaoPend = null; }
    eu.passo += dt*8; eu.dist = (eu.dist||0) + 80*dt;
    while(eu.dist >= 8){ eu.dist -= 8; ev("passear"); }
  }
  pet.x += (eu.x+(eu.dir==="esq"?14:-14)-pet.x)*Math.min(1,dt*3); pet.y += (eu.y+2-pet.y)*Math.min(1,dt*3);
  /* câmera segue o jogador, sem sair do mapa */
  cam.x += (Math.max(0, Math.min(W-VW, eu.x - VW/2)) - cam.x) * Math.min(1, dt*6);
  cam.y += (Math.max(0, Math.min(H-VH, eu.y - VH/2 - 10)) - cam.y) * Math.min(1, dt*6);
}

/* ---------- desenho: base ---------- */
function px(c, x, y, w, h, cor){ c.fillStyle = cor; c.fillRect(x, y, w, h); }
const grama = Array.from({length:520}, (_,i)=>[(i*97)%W, (i*53+i*i)%H, i%3]);
function escurecerHex(h, f=0.7){ const n = parseInt(h.slice(1),16); const g = v=>Math.round(v*f); return "#"+((1<<24)+(g(n>>16&255)<<16)+(g(n>>8&255)<<8)+g(n&255)).toString(16).slice(1); }
function desenharMapa(c, t){
  px(c, 0, 0, W, H, "#3f7d4a");
  grama.forEach(([x,y,k])=>px(c, x, y, 1, k?2:1, k===2 ? "#4f9a5a" : "#356b40"));
  FLORES.forEach(([x,y,cor])=>{ px(c,x,y,2,2,cor); px(c,x+3,y+1,2,2,cor); px(c,x+1,y+3,2,2,cor); px(c,x+2,y+1.5,1,1,"#fff7"); });
  const rua = (x,y,w,h)=>{ px(c,x,y,w,h,"#6b6276"); for(let yy=y; yy<y+h; yy+=6) for(let xx=x+((yy/6)%2)*5; xx<x+w; xx+=10) px(c,xx,yy,8,5,"#756b81"); };
  RUAS.forEach(r=>rua(...r));
  /* caminhos das portas até a rua mais próxima abaixo */
  PREDIOS.forEach(p=>{
    const base = p.y+p.h, ruaY = [142,276,432].find(y=>y>=base-2) ?? base;
    if(ruaY > base) rua(p.porta.x-2, base, 16, ruaY-base);
  });
  /* praça e fonte */
  c.fillStyle = "#7a7088"; c.beginPath(); c.arc(FONTE.x, FONTE.y, 46, 0, Math.PI*2); c.fill();
  c.strokeStyle = "#5e566b"; c.lineWidth = 1; c.beginPath(); c.arc(FONTE.x, FONTE.y, 40, 0, Math.PI*2); c.stroke();
  c.fillStyle = "#4b4458"; c.beginPath(); c.arc(FONTE.x, FONTE.y, FONTE.r+2, 0, Math.PI*2); c.fill();
  c.fillStyle = "#3d9be9"; c.beginPath(); c.arc(FONTE.x, FONTE.y, FONTE.r-1, 0, Math.PI*2); c.fill();
  for(let i=0;i<3;i++){ c.strokeStyle = `rgba(255,255,255,${.35-i*.1})`; c.beginPath(); c.arc(FONTE.x, FONTE.y, ((t*6+i*5)%15)+1, 0, Math.PI*2); c.stroke(); }
  px(c, FONTE.x-2, FONTE.y-10, 4, 10, "#9b93a8"); px(c, FONTE.x-1, FONTE.y-14 + Math.sin(t*6), 2, 4, "#bfe3ff");
}

/* ---------- desenho: prédios temáticos ---------- */
function janela(c, x, y, noite, cor){ px(c, x, y, 8, 8, "#4a3a2a"); px(c, x+1, y+1, 6, 6, noite ? (cor||"#fde68a") : "#9cc9e8"); px(c, x+4, y+1, 1, 6, "#4a3a2a"); }
function telhadoPadrao(c, p){
  for(let i=0;i<p.alt;i+=3){ const rec = Math.max(0, (p.alt-i)*0.5 - 2); px(c, p.x-3+rec, p.y+i, p.w+6-rec*2, 3, i%6 ? p.telhado : escurecerHex(p.telhado)); }
}
function placa(c, p, cor="#fde68a", fundo="rgba(20,14,30,.82)"){
  c.font = "bold 7px 'Segoe UI', sans-serif"; c.textAlign = "center";
  const w = c.measureText(p.nome).width + 6;
  px(c, p.x+p.w/2-w/2, p.y+p.alt+1, w, 9.5, fundo); c.fillStyle = cor; c.fillText(p.nome, p.x+p.w/2, p.y+p.alt+8.4);
}
function porta(c, p, cor="#7a4b2a", brilho){
  const d = p.porta;
  if(brilho){ c.save(); c.shadowColor = brilho; c.shadowBlur = 8; }
  px(c, d.x-1, d.y-1, d.w+2, d.h+1, "#3a2414"); px(c, d.x, d.y, d.w, d.h, cor);
  if(brilho) c.restore();
  px(c, d.x+d.w-4, d.y+7, 1, 1, "#f5b82e");
}
function desenharPredio(c, p, noite, t){
  const {x, y, w, h, alt} = p;
  c.fillStyle = "rgba(8,20,12,.3)"; c.fillRect(x+5, y+h-3, w, 6); c.fillRect(x+w, y+alt+4, 6, h-alt-1);
  px(c, x, y+alt, w, h-alt, p.parede); px(c, x, y+alt, w, 2, "rgba(0,0,0,.15)");
  const jan = (n, cor) => { for(let i=0;i<n;i++){ const jx = x + 8 + i*((w-24)/(n-1||1)); if(Math.abs(jx+4-(p.porta.x+6)) < 11) continue; janela(c, jx, y+alt+12, noite, cor); } };
  switch(p.tema){
    case "dojo": {   /* telhado de pagode em dois andares, lanternas de papel */
      px(c, x-8, y+alt-4, w+16, 4, p.telhado); px(c, x-10, y+alt-6, 4, 3, p.telhado); px(c, x+w+6, y+alt-6, 4, 3, p.telhado);
      px(c, x+6, y+6, w-12, alt-10, escurecerHex(p.telhado)); px(c, x+2, y+4, w-4, 3, p.telhado); px(c, x, y+2, 4, 3, p.telhado); px(c, x+w-4, y+2, 4, 3, p.telhado);
      px(c, x+8, y+alt+2, 2, h-alt-2, "#7f1d1d"); px(c, x+w-10, y+alt+2, 2, h-alt-2, "#7f1d1d");
      [x+14, x+w-18].forEach((lx,i)=>{ const b = Math.sin(t*2+i)*.6; px(c, lx, y+alt+3+b, 4, 6, noite ? "#fca5a5" : "#ef4444"); px(c, lx+1, y+alt+2+b, 2, 1, "#1c1917"); });
      jan(2, "#fecaca"); break;
    }
    case "torre": {   /* torre fina com telhado cônico e estrelas */
      for(let i=0;i<alt;i++){ const ww = (i/alt)*(w+8); px(c, x+w/2-ww/2, y+i, ww, 1, i%5 ? p.telhado : escurecerHex(p.telhado)); }
      for(let i=0;i<4;i++){ const f = Math.abs(Math.sin(t*2+i)); c.globalAlpha = .4+.6*f; px(c, x+8+i*12, y+alt+6+(i%2)*14, 2, 2, "#fde68a"); }
      c.globalAlpha = 1; px(c, x+w/2-1, y-4, 2, 5, "#fde68a");
      janela(c, x+w/2-4, y+alt+16, noite, "#c4b5fd"); janela(c, x+w/2-4, y+alt+36, noite, "#c4b5fd"); break;
    }
    case "guilda": {
      telhadoPadrao(c, p);
      [x+10, x+w-16].forEach((fx,i)=>{ px(c, fx, y-10, 1.5, 16, "#4a3226"); const o = Math.sin(t*3+i)*1.2; px(c, fx+1.5, y-10, 8, 6+o*.3, i ? "#facc15" : "#2563eb"); });
      jan(4); placa(c, p, "#facc15", "#1e3a8a"); break;
    }
    case "biblio": {
      telhadoPadrao(c, p);
      for(let i=0;i<4;i++) px(c, x+8+i*((w-20)/3), y+alt+2, 4, h-alt-2, "#cfc8b4");
      c.font = "8px 'Segoe UI Emoji', sans-serif"; c.textAlign = "center"; c.fillText("📚", x+w/2, y+alt-4);
      jan(3); break;
    }
    case "forja": {   /* chaminé com fumaça, bigorna, brilho alaranjado */
      telhadoPadrao(c, p);
      px(c, x+w-20, y-12, 10, 22, "#44403c"); px(c, x+w-21, y-14, 12, 3, "#292524");
      for(let i=0;i<4;i++){ const f = (t*.5 + i/4) % 1; c.globalAlpha = (1-f)*.5; c.fillStyle = "#a8a29e"; c.beginPath(); c.arc(x+w-15+Math.sin(f*6+i)*3, y-16-f*24, 3+f*5, 0, Math.PI*2); c.fill(); }
      c.globalAlpha = 1;
      px(c, x-12, y+h-8, 10, 4, "#44403c"); px(c, x-10, y+h-4, 6, 4, "#292524");
      jan(2, "#fb923c"); break;
    }
    case "arcade": {   /* paredes escuras e letreiro neon piscando */
      telhadoPadrao(c, p);
      const on = Math.sin(t*5) > -0.6;
      c.save(); c.shadowColor = on ? "#22d3ee" : "transparent"; c.shadowBlur = 8;
      c.strokeStyle = on ? "#22d3ee" : "#155e75"; c.lineWidth = 1; c.strokeRect(x+3.5, y+alt+3.5, w-7, h-alt-7);
      c.font = "bold 9px 'Segoe UI', sans-serif"; c.textAlign = "center"; c.fillStyle = on ? "#f472b6" : "#831843"; c.fillText("ARCADE", x+w/2, y+alt-5);
      c.restore();
      jan(2, "#a78bfa"); break;
    }
    case "cafe": {
      telhadoPadrao(c, p);
      c.font = "8px 'Segoe UI Emoji', sans-serif"; c.textAlign = "center"; c.fillText("☕", x+w/2, y+alt-4);
      px(c, x+w+4, y+h-10, 10, 2, "#7a4b2a"); px(c, x+w+8, y+h-8, 2, 6, "#4a3226");
      jan(2); break;
    }
    case "estufa": {   /* telhado de vidro com plantas */
      for(let i=0;i<alt;i+=3){ const rec = Math.max(0,(alt-i)*0.5-2); c.globalAlpha = .75; px(c, x-3+rec, y+i, w+6-rec*2, 3, i%6 ? "#bef264" : "#a3e635"); }
      c.globalAlpha = 1;
      for(let i=0;i<5;i++) px(c, x+6+i*((w-16)/4), y+alt-8, 3, 7, "#15803d");
      [x+4, x+w-10].forEach(vx=>{ px(c, vx, y+h-6, 6, 6, "#9a3412"); px(c, vx+1, y+h-12, 4, 6, "#22c55e"); });
      jan(2, "#bbf7d0"); break;
    }
    case "relogio": {   /* relógio na fachada com ponteiros de verdade */
      telhadoPadrao(c, p);
      const cx = x+w/2, cy = y+alt+12, agora = new Date();
      c.fillStyle = "#fef3c7"; c.beginPath(); c.arc(cx, cy, 8, 0, Math.PI*2); c.fill();
      c.strokeStyle = "#92400e"; c.lineWidth = 1.2; c.stroke();
      const ang = (v, max) => v/max*Math.PI*2 - Math.PI/2;
      const ponteiro = (a, r, cor, lw) => { c.strokeStyle = cor; c.lineWidth = lw; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx+Math.cos(a)*r, cy+Math.sin(a)*r); c.stroke(); };
      ponteiro(ang(agora.getHours()%12 + agora.getMinutes()/60, 12), 4.5, "#1c1917", 1.2);
      ponteiro(ang(agora.getMinutes(), 60), 6.5, "#1c1917", .8);
      ponteiro(ang(agora.getSeconds(), 60), 7, "#dc2626", .4);
      jan(2); break;
    }
    case "emporio": {   /* LOJA: toldo listrado, vitrine com itens, barris, caixotes e placa de moeda */
      telhadoPadrao(c, p);
      const ty = y+alt+16;
      for(let i=0;i<w+8;i+=8) px(c, x-4+i, ty, 8, 6, (i/8)%2 ? "#fef3c7" : "#b91c1c");
      for(let i=0;i<w+8;i+=8){ px(c, x-4+i+1, ty+6, 6, 2, (i/8)%2 ? "#fef3c7" : "#b91c1c"); }
      /* vitrines */
      [x+8, x+w-38].forEach(vx=>{
        px(c, vx, ty+12, 30, 18, "#3a2414"); px(c, vx+1, ty+13, 28, 16, noite ? "#fde68a" : "#bfe1f2");
        c.font = "7px 'Segoe UI Emoji', sans-serif"; c.textAlign = "center";
        (vx===x+8 ? ["⚔️","🛡️","🧪"] : ["🎁","💍","🏹"]).forEach((e,i)=>c.fillText(e, vx+6+i*9, ty+25+Math.sin(t*2+i)*.4));
      });
      /* placa pendurada com moeda */
      px(c, x+w/2-1, y+alt+2, 2, 5, "#4a3226");
      c.save(); c.translate(x+w/2, y+alt+11); c.rotate(Math.sin(t*1.5)*.08);
      c.fillStyle = "#facc15"; c.beginPath(); c.arc(0, 0, 5, 0, Math.PI*2); c.fill();
      c.strokeStyle = "#a16207"; c.lineWidth = 1; c.stroke();
      c.fillStyle = "#a16207"; c.font = "bold 6px 'Segoe UI', sans-serif"; c.textAlign = "center"; c.fillText("$", 0, 2.2);
      c.restore();
      /* barris e caixotes do lado de fora */
      [[x-12, y+h-12],[x-6, y+h-20]].forEach(([bx,by])=>{ px(c, bx, by, 9, 12, "#8f5a33"); px(c, bx, by+3, 9, 1, "#3a2414"); px(c, bx, by+8, 9, 1, "#3a2414"); });
      [[x+w+3, y+h-10],[x+w+3, y+h-19],[x+w+12, y+h-10]].forEach(([bx,by])=>{ px(c, bx, by, 9, 9, "#a26a3e"); c.strokeStyle = "#5a3d2e"; c.lineWidth = .7; c.strokeRect(bx+.5, by+.5, 8, 8); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx+9, by+9); c.stroke(); });
      placa(c, p, "#facc15", "#7c2d12"); break;
    }
    case "ninho": {   /* casa escura com corvos no telhado */
      telhadoPadrao(c, p);
      for(let i=0;i<3;i++){ const b = Math.sin(t*3+i*2) > .7 ? -1 : 0; const cx = x+10+i*22; px(c, cx, y+2+b, 5, 3, "#0b0a12"); px(c, cx+4, y+1+b, 2, 2, "#0b0a12"); px(c, cx+5, y+1+b, 1, 1, "#ef4444"); }
      jan(2, "#c084fc"); break;
    }
    case "santuario": {   /* MISTERIOSO: pedra escura, runas pulsando, cristal flutuante, névoa */
      for(let i=0;i<alt;i++){ const ww = (i/alt)*(w+10); px(c, x+w/2-ww/2, y+i, ww, 1, i%4 ? p.telhado : "#2e0652"); }
      for(let yy=y+alt; yy<y+h; yy+=7) for(let xx=x+((yy/7)%2)*6; xx<x+w; xx+=12) px(c, xx, yy, 11, 6, "#332a4d");
      const pulso = .45 + .55*Math.abs(Math.sin(t*1.6));
      c.save(); c.shadowColor = "#c084fc"; c.shadowBlur = 6; c.globalAlpha = pulso;
      const runas = ["ᚠ","ᚱ","ᛟ","ᛉ","ᚨ","ᛞ"];
      c.font = "bold 8px serif"; c.textAlign = "center"; c.fillStyle = "#e9d5ff";
      runas.forEach((r,i)=>c.fillText(r, x+12+(i%3)*((w-24)/2), y+alt+16+Math.floor(i/3)*26));
      c.restore();
      /* cristal flutuando sobre a ponta */
      const cy = y-14 + Math.sin(t*2)*2.5;
      c.save(); c.shadowColor = "#a855f7"; c.shadowBlur = 10;
      c.fillStyle = "#d8b4fe"; c.beginPath(); c.moveTo(x+w/2, cy-7); c.lineTo(x+w/2+4, cy); c.lineTo(x+w/2, cy+7); c.lineTo(x+w/2-4, cy); c.closePath(); c.fill();
      c.restore();
      /* névoa roxa na base */
      for(let i=0;i<7;i++){ const f = (t*.25 + i/7) % 1; c.globalAlpha = .18*(1-Math.abs(f-.5)*2); c.fillStyle = "#a855f7"; c.beginPath(); c.ellipse(x-6+i*((w+12)/6)+Math.sin(t+i)*3, y+h-2, 10, 3.5, 0, 0, Math.PI*2); c.fill(); }
      c.globalAlpha = 1;
      porta(c, p, "#1e1033", "#c084fc");
      placa(c, p, "#e9d5ff", "#3b0764");
      return;
    }
    default: telhadoPadrao(c, p); jan(2);
  }
  porta(c, p, p.tema==="arcade" ? "#0f172a" : "#7a4b2a");
  if(!["guilda","emporio"].includes(p.tema)) placa(c, p);
}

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
function desenharPoste(c, x, y, noite){ px(c, x, y-16, 1.5, 16, "#2a2438"); px(c, x-2, y-19, 5.5, 3, "#2a2438"); px(c, x-1, y-18, 3.5, 2, noite ? "#fde68a" : "#c8c2d6"); }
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
  c.save(); c.beginPath(); c.rect(0, 0, W, by-5); c.clip();
  LOBBY_API.desenharHeroi(c, bx, by+5, "baixo", 0, st ? st.eq : {}, st ? st.j.rank : "E", ($("stNome").value||"Caçador"), st ? st.j.nivel : 1, t);
  c.restore();
  desenharAssento(c, bx, by);
  const bota = st && st.eq.botas ? {comum:"#9aa6b2",raro:"#3d8bff",epico:"#a855f7",lendario:"#f5b82e",mitico:"#ef4444"}[st.eq.botas.r] : "#3a3a46";
  px(c, bx-4, by-3, 3, 3, "#1c1c26"); px(c, bx+1, by-3, 3, 3, "#1c1c26");
  px(c, bx-5, by, 4, 2, bota); px(c, bx+1, by, 4, 2, bota);
}
function desenharXicara(c, x, y, t){
  px(c, x, y, 4, 4, "#f5f5f4"); px(c, x, y, 4, 1, "#78350f"); px(c, x+4, y+1, 1, 2, "#f5f5f4");
  for(let i=0;i<3;i++){ const f = (t*1.5 + i/3) % 1; c.globalAlpha = 1-f; px(c, x+1+Math.sin(t*4+i), y-1-f*6, 1, 1, "#e5e7eb"); }
  c.globalAlpha = 1;
}
function balao(c, x, y, txt){
  c.font = "7px 'Segoe UI', sans-serif"; c.textAlign = "center";
  const max = 140, palavras = txt.split(" "), linhas = []; let l = "";
  palavras.forEach(p=>{ const tst = l ? l+" "+p : p; if(c.measureText(tst).width > max){ linhas.push(l); l = p; } else l = tst; }); linhas.push(l);
  const w = Math.min(max, Math.max(...linhas.map(s=>c.measureText(s).width))) + 10, h = linhas.length*8.5 + 5;
  const bx = Math.max(cam.x+2, Math.min(cam.x+VW-w-2, x-w/2)), by = Math.max(cam.y+2, y-h);
  px(c, bx, by, w, h, "rgba(250,250,255,.96)"); px(c, x-2, by+h, 4, 3, "rgba(250,250,255,.96)");
  c.fillStyle = "#1b1830"; linhas.forEach((s,i)=>c.fillText(s, bx+w/2, by+8.5+i*8.5));
}
function dica(c, a){
  if(!a) return;
  const txt = `[E] ${a.nome} · ${a.acao}`;
  c.font = "bold 8px 'Segoe UI', sans-serif"; c.textAlign = "center";
  const w = c.measureText(txt).width + 12, x = Math.max(cam.x+w/2+2, Math.min(cam.x+VW-w/2-2, eu.x)), y = Math.min(cam.y+VH-8, eu.y+15);
  px(c, x-w/2, y-9, w, 13, "rgba(6,11,26,.9)"); c.strokeStyle = "#2fa8ff"; c.lineWidth = .6; c.strokeRect(x-w/2+.3, y-8.7, w-.6, 12.4);
  c.fillStyle = "#d6ecff"; c.fillText(txt, x, y);
}

/* ---------- laço principal ---------- */
function quadro(agora){
  requestAnimationFrame(quadro);
  if(!ativa()){ ultimo = agora; return; }
  const dt = Math.min(.05, (agora-ultimo)/1000); ultimo = agora;
  const t = agora/1000, hr = new Date().getHours(), noite = hr >= 18 || hr < 6;
  atualizar(dt);
  const st = LOBBY_API.estado();
  ctx.setTransform(ESC,0,0,ESC, -Math.round(cam.x*ESC), -Math.round(cam.y*ESC)); ctx.imageSmoothingEnabled = false;
  desenharMapa(ctx, t);
  const visivel = (x, y, m=80) => x > cam.x-m && x < cam.x+VW+m && y > cam.y-m && y < cam.y+VH+m*1.6;
  const cena = [
    ...PREDIOS.filter(p=>visivel(p.x+p.w/2, p.y+p.h, 120)).map(p=>({y:p.y+p.h, f:()=>desenharPredio(ctx, p, noite, t)})),
    ...ARVORES.filter(([x,y])=>visivel(x,y)).map(([x,y])=>({y, f:()=>desenharArvore(ctx, x, y, t)})),
    ...POSTES.filter(([x,y])=>visivel(x,y)).map(([x,y])=>({y, f:()=>desenharPoste(ctx, x, y, noite)})),
    {y:PORTAL.y+PORTAL.h, f:()=>desenharPortal(ctx, t)},
    ...BANCOS.filter(b=>b!==eu.sentado && visivel(b[0],b[1])).map(([x,y])=>({y, f:()=>{ desenharBanco(ctx, x, y); desenharAssento(ctx, x, y); }})),
    ...(window.ONLINE ? ONLINE.entidades(ctx, t) : []),
    {y:pet.y, f:()=>LOBBY_API.desenharPet(ctx, pet.x, pet.y, st ? st.j.nivel : 1, t)},
    eu.sentado
      ? {y:eu.sentado[1], f:()=>desenharSentado(ctx, st, t)}
      : {y:eu.y, f:()=>LOBBY_API.desenharHeroi(ctx, eu.x, eu.y, eu.dir, eu.andando?Math.floor(eu.passo)%2:0, st ? st.eq : {}, st ? st.j.rank : "E", ($("stNome").value||"Caçador"), st ? st.j.nivel : 1, t)}
  ].sort((a,b)=>a.y-b.y);
  cena.forEach(e=>e.f());
  if(noite){
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle = "rgba(12,16,48,.42)"; ctx.fillRect(0,0,cv.width,cv.height); ctx.restore();
    ctx.globalCompositeOperation = "lighter";
    const luz = (x,y,r,cor)=>{ const g = ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,cor); g.addColorStop(1,"rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(x-r,y-r,r*2,r*2); };
    POSTES.filter(([x,y])=>visivel(x,y)).forEach(([x,y])=>luz(x, y-17, 30, "rgba(253,230,138,.22)"));
    luz(PORTAL.x+14, PORTAL.y+26, 50, "rgba(47,168,255,.22)");
    const sant = PREDIOS.find(p=>p.id==="santuario"); luz(sant.x+sant.w/2, sant.y+sant.h-20, 60, "rgba(168,85,247,.2)");
    ctx.globalCompositeOperation = "source-over";
  }
  if(eu.xicaraAte > t){ const hx = eu.sentado ? eu.sentado[0]+5 : eu.x+(eu.dir==="esq"?-9:6), hy = eu.sentado ? eu.sentado[1]-14 : eu.y-16; desenharXicara(ctx, hx, hy, t); }
  if(eu.moeda){
    const f = (t - eu.moeda.t)/0.9;
    if(f >= 1) eu.moeda = null;
    else { const mx = eu.x + (FONTE.x-eu.x)*f, my = eu.y-20 + (FONTE.y-eu.y+20)*f - Math.sin(f*Math.PI)*24; px(ctx, mx-1, my-1, 2.5, 2.5, "#facc15"); }
  }
  if(window.ONLINE) ONLINE.baloes(ctx, t, balao);
  dica(ctx, maisPerto());
  /* vinheta nas bordas (em coordenadas de tela) */
  ctx.save(); ctx.setTransform(ESC,0,0,ESC,0,0);
  const vg = ctx.createRadialGradient(VW/2, VH/2, VH*0.45, VW/2, VH/2, VH*0.95); vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(4,6,18,.45)"); ctx.fillStyle = vg; ctx.fillRect(0,0,VW,VH);
  ctx.restore();
}
requestAnimationFrame(quadro);
})();
