/* =====================================================================
   INTERIORES DAS CASAS — cada morador tem a sua sala temática.
   Entre pela porta na cidade, converse com o morador (E) e saia pela porta de baixo.
   Depende de: CIDADE_API (cidade.js), LOBBY_API (lobby.js), PRESETS (itens.js)
   ===================================================================== */
(function(){
const $ = id => document.getElementById(id);
const LW = 320, LH = 192, ESC = 3;
const cv = $("interior"); if(!cv) return;
const ctx = cv.getContext("2d");
cv.width = LW*ESC; cv.height = LH*ESC;
const px = (c, x, y, w, h, cor) => { c.fillStyle = cor; c.fillRect(x, y, w, h); };
const PORTA = {x:146, y:182, w:28, h:10};

/* moradores que não estão no MORADORES da cidade */
const EXTRAS = {
  emporio:  {nome:"Mercador Gorim", vis:{cabelo:"#9a3412", estilo:"capuz", casaco:"#365314", roupa:"longo", camisa:"#fef3c7", calca:"#422006", pele:"#d6a47c", olhos:"#1c1917"}, eq:{}},
  santuario:{nome:"Ada, a Sábia",   vis:{cabelo:"#e9d5ff", estilo:"longo", casaco:"#3b0764", roupa:"longo", camisa:"#f5f3ff", calca:"#1e1b4b", pele:"#f6d5bd", olhos:"#7c3aed"}, eq:{arma:{r:"lendario", tipo:"grimorio", nome:""}}}
};

/* ---------- salas: piso, parede, móveis (sólidos) e lugar do morador ---------- */
const SALAS = {
  kaito:    {npc:[160,98],  solidos:[[52,98,16,18],[262,46,22,16]]},
  luna:     {npc:[214,104], solidos:[[232,88,34,16],[18,48,54,12]]},
  ronin:    {npc:[156,112], solidos:[[108,104,30,14],[16,48,66,14],[284,120,20,22]]},
  neon:     {npc:[180,100], solidos:[[26,56,28,10],[66,56,28,10],[106,56,28,10],[218,116,66,18]]},
  mika:     {npc:[196,104], solidos:[[128,96,44,16],[14,138,20,18],[286,138,20,18]]},
  ravena:   {npc:[160,92],  solidos:[[96,52,128,18],[32,64,16,10]]},
  theo:     {npc:[236,90],  solidos:[[198,96,76,18],[16,40,26,26]]},
  emporio:  {npc:[160,78],  solidos:[[106,82,108,20],[14,128,20,26],[286,128,20,26]]},
  santuario:{npc:[160,90],  solidos:[[28,90,22,20],[270,90,22,20]]}
};

let atual = null, entrouEm = 0;                                   /* id da casa em que o jogador está */
const eu = {x:160, y:170, dir:"cima", passo:0, andando:false};
const teclas = new Set();
let alvo = null, acaoPend = null, ultimo = performance.now();

function morador(id){
  const m = window.CIDADE_API && CIDADE_API.MORADORES ? CIDADE_API.MORADORES[id] : null;
  if(m) return {nome:m.nome, vis:PRESETS[m.p], eq:m.eq, nivel:m.nivel};
  return EXTRAS[id];
}

/* ---------- entrar e sair ---------- */
function entrar(id){
  if(!SALAS[id]) return;
  atual = id; window.CENA = "interior";
  $("cidade").hidden = true; $("lobby").hidden = true; cv.hidden = false;
  const p = CIDADE_API.PREDIOS.find(x=>x.id===id);
  const tit = $("tituloCena"); if(tit) tit.textContent = "[ Sistema ] " + (p ? p.nome : "Casa");
  eu.x = 160; eu.y = 160; eu.dir = "cima"; alvo = null; acaoPend = null; teclas.clear(); entrouEm = performance.now();
}
function sair(){
  atual = null; window.CENA = "cidade";
  cv.hidden = true; $("cidade").hidden = false;
  const tit = $("tituloCena"); if(tit) tit.textContent = "[ Sistema ] Cidade dos Caçadores";
  teclas.clear();
}
window.INTERIOR = {entrar, sair, get eu(){ return eu; }, get atual(){ return atual; }};
/* os botões Quarto/Cidade também tiram o jogador do interior */
document.addEventListener("click", e=>{ if(e.target.closest("[data-cena]")){ atual = null; cv.hidden = true; } });

function conversar(){
  if(atual === "emporio") return LOBBY_API.abrirLoja();
  if(atual === "santuario") return window.MISSOES_JOGO && MISSOES_JOGO.abrirLista();
  const p = CIDADE_API.PREDIOS.find(x=>x.id===atual);
  if(p && CIDADE_API.bater) CIDADE_API.bater(p);
}
function pertoNpc(){ const [nx, ny] = SALAS[atual].npc; return Math.hypot(eu.x-nx, eu.y-ny) < 30; }
function pertoPorta(){ return eu.y > 168 && Math.abs(eu.x-160) < 22; }
function acaoPerto(){
  if(!atual) return null;
  if(pertoNpc()){ const m = morador(atual); return {tipo:"npc", txt:`[E] ${m.nome} · ${atual==="emporio" ? "Comprar (🪙)" : atual==="santuario" ? "Desafios de código" : "Conversar"}`}; }
  if(pertoPorta()) return {tipo:"porta", txt:"[E] Porta · Voltar para a cidade"};
  return null;
}
function interagir(){ const a = acaoPerto(); if(!a) return; a.tipo === "npc" ? conversar() : sair(); }

/* ---------- entrada ---------- */
const ativa = () => document.body.dataset.aba === "lobby" && window.CENA === "interior" && atual;
window.addEventListener("keydown", e=>{
  if(!ativa() || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  const k = e.key.toLowerCase();
  if(["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(k)){ teclas.add(k); alvo = null; e.preventDefault(); }
  if(k==="e" || k===" " || k==="enter"){ if(performance.now() - entrouEm > 350) interagir(); e.preventDefault(); }
});
window.addEventListener("keyup", e=>teclas.delete(e.key.toLowerCase()));
cv.addEventListener("click", e=>{
  const b = cv.getBoundingClientRect();
  const x = (e.clientX-b.left)/b.width*LW, y = (e.clientY-b.top)/b.height*LH;
  const [nx, ny] = SALAS[atual].npc;
  if(Math.abs(x-nx) < 12 && y > ny-36 && y < ny+4){ acaoPend = "npc"; alvo = {x:nx, y:ny+22}; }
  else if(y > 176 && Math.abs(x-160) < 20){ acaoPend = "porta"; alvo = {x:160, y:178}; }
  else { acaoPend = null; alvo = {x, y}; }
});

function livre(x, y){
  if(x < 12 || x > LW-12 || y < 62 || y > LH-4) return false;
  if(y > 184 && Math.abs(x-160) > 14) return false;
  const hb = {x:x-4, y:y-3, w:8, h:4};
  const [nx, ny] = SALAS[atual].npc;
  const sol = [...SALAS[atual].solidos, [nx-5, ny-4, 10, 5]];
  return !sol.some(([sx,sy,sw,sh])=>hb.x < sx+sw && hb.x+hb.w > sx && hb.y < sy+sh && hb.y+hb.h > sy);
}
function mover(dt){
  let vx = 0, vy = 0;
  if(teclas.has("arrowleft")||teclas.has("a")) vx--;
  if(teclas.has("arrowright")||teclas.has("d")) vx++;
  if(teclas.has("arrowup")||teclas.has("w")) vy--;
  if(teclas.has("arrowdown")||teclas.has("s")) vy++;
  if(!vx && !vy && alvo){
    const dx = alvo.x-eu.x, dy = alvo.y-eu.y, d = Math.hypot(dx,dy);
    const chegou = d < 3 || (acaoPend==="npc" && pertoNpc()) || (acaoPend==="porta" && pertoPorta());
    if(chegou){ alvo = null; const a = acaoPend; acaoPend = null; if(a==="npc") conversar(); if(a==="porta") sair(); }
    else { vx = dx; vy = dy; }
  }
  /* andar até a beirada de baixo da porta também sai */
  if(vy > 0 && eu.y >= LH-6 && Math.abs(eu.x-160) < 14){ sair(); return; }
  eu.andando = !!(vx||vy);
  if(!eu.andando) return;
  const n = Math.hypot(vx,vy), v = 70*dt, nx = eu.x + vx/n*v, ny = eu.y + vy/n*v;
  let ok = false;
  if(livre(nx, ny)){ eu.x = nx; eu.y = ny; ok = true; }
  else if(livre(nx, eu.y)){ eu.x = nx; ok = true; }
  else if(livre(eu.x, ny)){ eu.y = ny; ok = true; }
  if(!ok && alvo){ alvo = null; acaoPend = null; }
  eu.dir = Math.abs(vx) > Math.abs(vy) ? (vx<0?"esq":"dir") : (vy<0?"cima":"baixo");
  eu.passo += dt*8;
}

/* ---------- desenho: pisos e paredes ---------- */
function piso(c, cor, linha, tipo){
  px(c, 0, 56, LW, LH-56, cor);
  if(tipo==="tabuas") for(let y=56, l=0; y<LH; y+=8, l++){ px(c, 0, y+7, LW, 1, linha); for(let x=(l%2)*24; x<LW; x+=48) px(c, x, y, 1, 7, linha); }
  if(tipo==="pedra") for(let y=56, l=0; y<LH; y+=14, l++){ px(c, 0, y, LW, 1, linha); for(let x=(l%2)*16; x<LW; x+=32) px(c, x, y, 1, 14, linha); }
  if(tipo==="tatame") for(let y=56; y<LH; y+=34) for(let x=0; x<LW; x+=64){ c.strokeStyle = linha; c.lineWidth = 1.5; c.strokeRect(x+.75, y+.75, 63, 33); px(c, x, y, 64, 2, "#3f6212"); }
  if(tipo==="xadrez") for(let y=56; y<LH; y+=16) for(let x=0; x<LW; x+=16) if(((x+y)/16)%2) px(c, x, y, 16, 16, linha);
}
function parede(c, cor, rodape){ px(c, 0, 0, LW, 56, cor); px(c, 0, 52, LW, 4, rodape); }
function portaSaida(c){
  px(c, PORTA.x, PORTA.y+2, PORTA.w, PORTA.h, "#1a1430"); px(c, PORTA.x+2, PORTA.y+3, PORTA.w-4, PORTA.h-3, "#2a1f45");
  px(c, PORTA.x+4, PORTA.y+4, PORTA.w-8, 1, "rgba(253,230,138,.6)");
}
function relogio(c, cx, cy, r, borda){
  const agora = new Date();
  c.fillStyle = "#fffbeb"; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI*2); c.fill();
  c.strokeStyle = borda; c.lineWidth = 1.2; c.stroke();
  const ang = (v, max) => v/max*Math.PI*2 - Math.PI/2;
  const p = (a, l, cor, w) => { c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx+Math.cos(a)*l, cy+Math.sin(a)*l); c.stroke(); };
  p(ang(agora.getHours()%12 + agora.getMinutes()/60, 12), r*.55, "#1c1917", 1);
  p(ang(agora.getMinutes(), 60), r*.8, "#1c1917", .7);
  p(ang(agora.getSeconds() + (Date.now()%1000)/1000, 60), r*.85, "#dc2626", .35);
}
function emoji(c, e, x, y, tam=8){ c.font = `${tam}px 'Segoe UI Emoji', sans-serif`; c.textAlign = "center"; c.fillText(e, x, y); }

/* ---------- desenho: cada sala ---------- */
const DECOR = {
  kaito(c, t){
    parede(c, "#f3e9d2", "#7c2d12");
    for(let x=0; x<LW; x+=40) px(c, x, 0, 3, 56, "#7c2d12");
    px(c, 0, 6, LW, 3, "#7c2d12");
    piso(c, "#cdbd8c", "#a8976a", "tatame");
    /* pergaminho */
    px(c, 138, 12, 44, 34, "#fffbeb"); px(c, 136, 10, 48, 3, "#7c2d12"); px(c, 136, 45, 48, 3, "#7c2d12");
    for(let i=0;i<3;i++) px(c, 150+i*8, 18+(i%2)*3, 3, 20-(i%2)*4, "#1c1917");
    /* suporte de katanas */
    px(c, 24, 24, 52, 4, "#451a03"); px(c, 24, 36, 52, 4, "#451a03");
    [20, 32].forEach((ky,i)=>{ px(c, 28, ky, 44, 2, "#e5e7eb"); px(c, 64, ky, 10, 2, i ? "#7f1d1d" : "#1e1b4b"); });
    /* bonsai */
    px(c, 264, 50, 18, 10, "#78350f"); px(c, 271, 40, 3, 10, "#57534e");
    c.fillStyle = "#15803d"; [[266,38,7],[276,36,8],[272,32,6]].forEach(([x,y,r])=>{ c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); c.fill(); });
    /* boneco de treino */
    px(c, 58, 84, 4, 30, "#78350f"); px(c, 50, 92, 20, 4, "#78350f"); c.fillStyle = "#a16207"; c.beginPath(); c.arc(60, 82, 5, 0, Math.PI*2); c.fill();
    /* lanternas */
    [100, 220].forEach((lx,i)=>{ const b = Math.sin(t*2+i)*.6; px(c, lx, 10+b, 8, 12, "#ef4444"); px(c, lx+2, 8+b, 4, 2, "#1c1917"); px(c, lx+1, 13+b, 6, 1, "#fecaca"); });
  },
  luna(c, t){
    parede(c, "#312e81", "#1e1b4b");
    for(let y=0; y<52; y+=10) for(let x=((y/10)%2)*14; x<LW; x+=28) px(c, x, y, 26, 9, "#3730a3");
    piso(c, "#1e1b4b", "#312e81", "pedra");
    /* janela redonda estrelada */
    c.fillStyle = "#0b1030"; c.beginPath(); c.arc(160, 26, 22, 0, Math.PI*2); c.fill();
    for(let i=0;i<10;i++){ c.globalAlpha = .4+.6*Math.abs(Math.sin(t*1.5+i)); px(c, 145+((i*13)%30), 12+((i*7)%26), 1, 1, "#fff"); }
    c.globalAlpha = 1; c.strokeStyle = "#a5b4fc"; c.lineWidth = 2; c.beginPath(); c.arc(160, 26, 22, 0, Math.PI*2); c.stroke();
    /* estante com livros brilhantes */
    px(c, 18, 10, 54, 46, "#1e1b4b"); [18, 32, 46].forEach(y=>px(c, 18, y, 54, 2, "#4338ca"));
    for(let i=0;i<8;i++){ const brilho = .6+.4*Math.sin(t*2+i); c.globalAlpha = brilho; px(c, 22+i*6, 20-(i%3), 4, 10+(i%3), ["#a78bfa","#60a5fa","#f472b6","#facc15"][i%4]); px(c, 22+i*6, 36-(i%2), 4, 8+(i%2), ["#60a5fa","#a78bfa","#facc15","#f472b6"][i%4]); }
    c.globalAlpha = 1;
    /* mesa com bola de cristal */
    px(c, 232, 88, 34, 6, "#4c1d95"); px(c, 236, 94, 3, 12, "#2e1065"); px(c, 259, 94, 3, 12, "#2e1065");
    c.save(); c.shadowColor = "#c4b5fd"; c.shadowBlur = 10; c.fillStyle = "#c4b5fd"; c.beginPath(); c.arc(249, 82, 6, 0, Math.PI*2); c.fill(); c.restore();
    /* runas flutuando */
    c.font = "bold 7px serif"; c.textAlign = "center"; ["ᚠ","ᛟ","ᚱ","ᛉ"].forEach((r,i)=>{ c.globalAlpha = .35+.35*Math.sin(t*2+i); c.fillStyle = "#e0e7ff"; c.fillText(r, 100+i*40, 80+Math.sin(t+i)*6); });
    c.globalAlpha = 1;
  },
  ronin(c, t){
    parede(c, "#7c2d12", "#431407");
    for(let y=0; y<52; y+=8) for(let x=((y/8)%2)*10; x<LW; x+=20) px(c, x, y, 18, 7, "#9a3412");
    piso(c, "#57534e", "#44403c", "pedra");
    /* fornalha com fogo */
    px(c, 16, 6, 66, 50, "#292524"); px(c, 28, 24, 42, 28, "#0c0a09");
    for(let i=0;i<7;i++){ const h = 8 + Math.abs(Math.sin(t*8+i*1.7))*12; px(c, 30+i*6, 52-h, 5, h, i%2 ? "#f97316" : "#facc15"); }
    /* bigorna e faíscas */
    px(c, 108, 104, 30, 6, "#44403c"); px(c, 114, 110, 18, 8, "#292524"); px(c, 104, 104, 6, 3, "#44403c");
    for(let i=0;i<5;i++){ const f = (t*2 + i/5) % 1; c.globalAlpha = 1-f; px(c, 122+Math.cos(i*1.3)*f*18, 102-f*14, 1, 1, "#fde047"); }
    c.globalAlpha = 1;
    /* parede de armas */
    px(c, 226, 12, 70, 36, "#451a03");
    [[234,"#e5e7eb"],[250,"#cbd5e1"],[266,"#e5e7eb"],[282,"#94a3b8"]].forEach(([x,cor])=>{ px(c, x, 16, 2, 26, cor); px(c, x-2, 38, 6, 2, "#78350f"); });
    /* barril de água */
    px(c, 284, 120, 20, 22, "#78350f"); px(c, 284, 126, 20, 1, "#451a03"); px(c, 286, 120, 16, 3, "#38bdf8");
  },
  neon(c, t){
    parede(c, "#0f0a1f", "#000");
    piso(c, "#111827", "#1f1535", "xadrez");
    const on = Math.sin(t*4) > -0.7;
    c.save(); c.shadowBlur = 8;
    c.shadowColor = "#f472b6"; px(c, 0, 44, LW, 2, on ? "#f472b6" : "#831843");
    c.shadowColor = "#22d3ee"; px(c, 0, 48, LW, 2, "#22d3ee");
    c.font = "bold 10px 'Segoe UI', sans-serif"; c.textAlign = "center"; c.fillStyle = on ? "#facc15" : "#713f12"; c.shadowColor = "#facc15"; c.fillText("GAME ON", 250, 26);
    c.restore();
    /* máquinas de fliperama */
    [26, 66, 106].forEach((ax,i)=>{
      px(c, ax, 16, 28, 50, ["#7c3aed","#db2777","#0891b2"][i]); px(c, ax+2, 18, 24, 6, "#000");
      const tela = ["#22c55e","#f97316","#38bdf8"][i];
      px(c, ax+4, 26, 20, 16, Math.sin(t*6+i*2) > -0.8 ? tela : "#052e16");
      for(let k=0;k<3;k++) px(c, ax+6+((k*7 + Math.floor(t*6))%16), 30+k*4, 2, 2, "#fff");
      px(c, ax+6, 48, 4, 4, "#ef4444"); px(c, ax+14, 48, 3, 3, "#facc15"); px(c, ax+19, 48, 3, 3, "#22d3ee");
    });
    /* sofá */
    px(c, 218, 116, 66, 18, "#be185d"); px(c, 218, 110, 66, 8, "#9d174d"); px(c, 214, 112, 6, 20, "#9d174d"); px(c, 282, 112, 6, 20, "#9d174d");
  },
  mika(c, t){
    parede(c, "#d9f99d", "#4d7c0f");
    for(let x=0; x<LW; x+=32) px(c, x, 0, 2, 56, "#4d7c0f");
    px(c, 0, 26, LW, 2, "#4d7c0f");
    piso(c, "#a16207", "#854d0e", "tabuas");
    /* plantas penduradas e vasos */
    for(let i=0;i<8;i++){ const x = 16+i*40, b = Math.sin(t*1.5+i)*1; px(c, x, 0, 1, 8, "#4d7c0f"); c.fillStyle = "#16a34a"; c.beginPath(); c.arc(x+b, 12, 5, 0, Math.PI*2); c.fill(); }
    [[16,138],[286,138],[60,62],[250,62]].forEach(([x,y])=>{ px(c, x, y+8, 18, 10, "#9a3412"); c.fillStyle = "#22c55e"; c.beginPath(); c.arc(x+9, y+4, 9, 0, Math.PI*2); c.fill(); c.fillStyle = "#15803d"; c.beginPath(); c.arc(x+5, y+2, 5, 0, Math.PI*2); c.fill(); });
    /* mesa com a xícara de Java */
    px(c, 128, 96, 44, 6, "#78350f"); px(c, 132, 102, 3, 10, "#451a03"); px(c, 165, 102, 3, 10, "#451a03");
    px(c, 146, 89, 7, 7, "#f5f5f4"); px(c, 153, 91, 2, 3, "#f5f5f4"); px(c, 146, 89, 7, 1, "#78350f");
    for(let i=0;i<3;i++){ const f = (t*1.2+i/3)%1; c.globalAlpha = 1-f; px(c, 148+Math.sin(t*4+i)*1.5, 87-f*8, 1, 1, "#e5e7eb"); }
    c.globalAlpha = 1;
    c.font = "bold 5px 'Segoe UI', sans-serif"; c.textAlign = "center"; c.fillStyle = "#b45309"; c.fillText("JAVA", 149.5, 95);
  },
  ravena(c, t){
    parede(c, "#2e1065", "#1e1b2e");
    piso(c, "#1e1b2e", "#2a2540", "tabuas");
    /* mesa com três monitores rolando código */
    px(c, 96, 52, 128, 8, "#3f3a52"); px(c, 100, 60, 4, 10, "#2a2540"); px(c, 216, 60, 4, 10, "#2a2540");
    [100, 142, 184].forEach((mx,i)=>{
      px(c, mx, 22, 36, 26, "#0b0a12"); px(c, mx+2, 24, 32, 21, "#022c22");
      for(let k=0;k<5;k++){ const w = 6 + ((k*11 + Math.floor(t*4) + i*3) % 20); px(c, mx+4, 26+k*4, w, 1.5, "#22c55e"); }
      px(c, mx+16, 48, 4, 4, "#0b0a12");
    });
    /* poleiro com corvo */
    px(c, 34, 40, 2, 26, "#57534e"); px(c, 28, 40, 16, 2, "#57534e");
    const pisca = Math.sin(t*3) > .85;
    px(c, 32, 33, 9, 7, "#0b0a12"); px(c, 39, 32, 4, 4, "#0b0a12"); px(c, 43, 34, 2, 1, "#f59e0b"); px(c, 41, 33, 1, 1, pisca ? "#0b0a12" : "#ef4444");
    /* velas */
    [250, 270, 290].forEach((vx,i)=>{ px(c, vx, 40, 4, 12, "#e5e7eb"); const h = 3+Math.abs(Math.sin(t*9+i))*2; px(c, vx+1, 40-h, 2, h, "#fbbf24"); });
    /* pôster */
    px(c, 252, 8, 40, 24, "#4c1d95"); c.font = "bold 5px 'Segoe UI', sans-serif"; c.textAlign = "center"; c.fillStyle = "#e9d5ff"; c.fillText("NÃO COMMITE", 272, 18); c.fillText("O .ENV", 272, 25);
  },
  theo(c, t){
    parede(c, "#fde7c7", "#92400e");
    piso(c, "#92400e", "#78350f", "tabuas");
    /* parede de relógios (todos com a hora real) */
    [[80,18,9],[110,28,6],[140,16,7],[170,30,8],[200,18,6],[232,26,9],[264,16,6],[290,30,7]].forEach(([x,y,r])=>relogio(c, x, y, r, "#92400e"));
    /* relógio de pêndulo */
    px(c, 16, 6, 26, 60, "#78350f"); px(c, 19, 9, 20, 18, "#451a03"); relogio(c, 29, 18, 7, "#fbbf24");
    px(c, 20, 30, 18, 32, "#451a03");
    const a = Math.sin(t*2.6)*0.35; c.strokeStyle = "#fbbf24"; c.lineWidth = 1; c.beginPath(); c.moveTo(29, 31); c.lineTo(29+Math.sin(a)*22, 31+Math.cos(a)*22); c.stroke();
    c.fillStyle = "#fbbf24"; c.beginPath(); c.arc(29+Math.sin(a)*24, 31+Math.cos(a)*24, 3, 0, Math.PI*2); c.fill();
    /* bancada com engrenagens girando */
    px(c, 198, 96, 76, 8, "#78350f"); px(c, 202, 104, 4, 10, "#451a03"); px(c, 266, 104, 4, 10, "#451a03");
    [[212,90,5,1],[226,88,7,-1],[244,91,4,1],[258,89,6,-1]].forEach(([x,y,r,s])=>{
      c.save(); c.translate(x, y); c.rotate(t*s*1.2); c.fillStyle = "#a8a29e";
      for(let i=0;i<8;i++){ c.rotate(Math.PI/4); c.fillRect(-1, -r-1.5, 2, 3); }
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI*2); c.fill(); c.fillStyle = "#57534e"; c.beginPath(); c.arc(0, 0, r*.35, 0, Math.PI*2); c.fill(); c.restore();
    });
  },
  emporio(c, t){
    parede(c, "#f5e1c0", "#7c2d12");
    piso(c, "#8f5a33", "#78350f", "tabuas");
    /* prateleiras cheias */
    [14, 34].forEach(y=>px(c, 10, y+12, 300, 3, "#78350f"));
    ["⚔️","🛡️","🧪","🏹","💍","🎁","🧣","🏮","📜","🔮","🪓","👢"].forEach((e,i)=>emoji(c, e, 22+(i%6)*52, 24 + Math.floor(i/6)*20 + Math.sin(t*2+i)*.3, 9));
    /* balcão */
    px(c, 106, 82, 108, 20, "#a26a3e"); px(c, 106, 82, 108, 4, "#c48a55"); px(c, 106, 100, 108, 2, "#5a3d2e");
    /* pilha de moedas e balança */
    [[196,78],[200,76],[204,78]].forEach(([x,y])=>{ c.fillStyle = "#facc15"; c.beginPath(); c.arc(x, y, 3, 0, Math.PI*2); c.fill(); });
    px(c, 118, 72, 2, 10, "#57534e"); px(c, 112, 72, 14, 1.5, "#57534e");
    /* barris e baú */
    [[14,128],[286,128]].forEach(([x,y])=>{ px(c, x, y, 20, 26, "#8f5a33"); px(c, x, y+7, 20, 1, "#3a2414"); px(c, x, y+18, 20, 1, "#3a2414"); });
    px(c, 40, 140, 26, 16, "#7a4b2a"); px(c, 40, 140, 26, 5, "#8f5a33"); px(c, 51, 144, 4, 4, "#f5b82e");
  },
  santuario(c, t){
    parede(c, "#2a2140", "#160f24");
    for(let y=0; y<52; y+=9) for(let x=((y/9)%2)*12; x<LW; x+=24) px(c, x, y, 22, 8, "#332a4d");
    piso(c, "#1c1528", "#2a2140", "pedra");
    /* vitral */
    c.fillStyle = "#4c1d95"; c.beginPath(); c.arc(160, 26, 18, Math.PI, 0); c.fill(); px(c, 142, 26, 36, 22, "#4c1d95");
    for(let i=0;i<4;i++) px(c, 146+i*9, 16, 2, 32, "#a855f7");
    /* círculo mágico girando */
    const pulso = .5+.5*Math.abs(Math.sin(t*1.5));
    c.save(); c.translate(160, 132); c.scale(1, .45);
    c.shadowColor = "#c084fc"; c.shadowBlur = 10; c.globalAlpha = .55+.4*pulso;
    c.strokeStyle = "#c084fc"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 44, 0, Math.PI*2); c.stroke();
    c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 34, 0, Math.PI*2); c.stroke();
    c.rotate(t*.6); c.font = "bold 9px serif"; c.textAlign = "center"; c.fillStyle = "#e9d5ff";
    ["ᚠ","ᚱ","ᛟ","ᛉ","ᚨ","ᛞ","ᛗ","ᛃ"].forEach((r,i)=>{ c.save(); c.rotate(i*Math.PI/4); c.fillText(r, 0, -36); c.restore(); });
    c.beginPath(); for(let i=0;i<6;i++){ const a = i/6*Math.PI*2; c.lineTo(Math.cos(a)*30, Math.sin(a)*30); } c.closePath(); c.stroke();
    c.restore(); c.globalAlpha = 1;
    /* cristais flutuantes */
    [[60,70],[260,70],[110,40],[210,40]].forEach(([x,y],i)=>{
      const cy = y + Math.sin(t*2+i)*3;
      c.save(); c.shadowColor = "#a855f7"; c.shadowBlur = 8; c.fillStyle = "#d8b4fe";
      c.beginPath(); c.moveTo(x, cy-6); c.lineTo(x+3, cy); c.lineTo(x, cy+6); c.lineTo(x-3, cy); c.closePath(); c.fill(); c.restore();
    });
    /* estantes com livros antigos e velas */
    [[28,90],[270,90]].forEach(([x,y])=>{ px(c, x, y, 22, 20, "#3b2a1e"); px(c, x+2, y+2, 18, 6, "#7c2d12"); px(c, x+2, y+11, 18, 6, "#4c1d95"); const h = 3+Math.abs(Math.sin(t*8+x))*2; px(c, x+10, y-4, 2, 4, "#e5e7eb"); px(c, x+10, y-4-h, 2, h, "#fbbf24"); });
  }
};

function dica(c, txt){
  c.font = "bold 6.5px 'Segoe UI', sans-serif"; c.textAlign = "center";
  const w = c.measureText(txt).width + 10, x = Math.max(w/2+2, Math.min(LW-w/2-2, eu.x)), y = Math.min(LH-8, eu.y+14);
  c.fillStyle = "rgba(6,11,26,.9)"; c.fillRect(x-w/2, y-7.5, w, 11);
  c.strokeStyle = "#2fa8ff"; c.lineWidth = .5; c.strokeRect(x-w/2+.25, y-7.25, w-.5, 10.5);
  c.fillStyle = "#d6ecff"; c.fillText(txt, x, y+.4);
}

function quadro(agora){
  requestAnimationFrame(quadro);
  if(!ativa()){ ultimo = agora; return; }
  const dt = Math.min(.05, (agora-ultimo)/1000); ultimo = agora;
  const t = agora/1000, st = LOBBY_API.estado();
  mover(dt);
  if(!atual) return;
  ctx.setTransform(ESC,0,0,ESC,0,0); ctx.imageSmoothingEnabled = false;
  DECOR[atual](ctx, t);
  portaSaida(ctx);
  const m = morador(atual), [nx, ny] = SALAS[atual].npc;
  const ents = [
    {y:ny, f:()=>{ LOBBY_API.desenharHeroi(ctx, nx, ny, "baixo", 0, m.eq || {}, m.nivel ? rankDe(m.nivel) : "S", m.nome, null, t, m.vis); }},
    {y:eu.y, f:()=>LOBBY_API.desenharHeroi(ctx, eu.x, eu.y, eu.dir, eu.andando ? Math.floor(eu.passo)%2 : 0, st ? st.eq : {}, st ? st.j.rank : "E", ($("stNome").value || "Caçador"), st ? st.j.nivel : 1, t)}
  ].sort((a,b)=>a.y-b.y);
  /* o balcão do Empório fica na frente do Gorim */
  ents.forEach(e=>e.f());
  if(atual === "emporio" && eu.y > 100){ px(ctx, 106, 82, 108, 20, "#a26a3e"); px(ctx, 106, 82, 108, 4, "#c48a55"); px(ctx, 106, 100, 108, 2, "#5a3d2e"); }
  /* vinheta */
  const v = ctx.createRadialGradient(LW/2, LH/2, LH*.35, LW/2, LH/2, LH*.9); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(5,3,15,.5)");
  ctx.fillStyle = v; ctx.fillRect(0, 0, LW, LH);
  const a = acaoPerto(); if(a) dica(ctx, a.txt);
}
requestAnimationFrame(quadro);
})();
