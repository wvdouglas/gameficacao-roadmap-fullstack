/* =====================================================================
   HUD estilo MMO — retrato do personagem, barras, buffs, menu de ícones,
   rastreador de missões e minimapa (por cima da tela do jogo)
   ===================================================================== */
(function(){
const $ = id => document.getElementById(id);
const tela = document.querySelector(".tela-jogo"); if(!tela) return;
const RANK_COR = {E:"#94a3b8", D:"#22c55e", C:"#3b82f6", B:"#a855f7", A:"#f97316", S:"#ef4444"};

const hud = document.createElement("div");
hud.className = "hud-mmo";
hud.innerHTML = `
  <div class="hud-esq">
  <div class="hud-perfil">
    <div class="hud-retrato"><canvas id="hudRetrato" width="128" height="128"></canvas><span id="hudNivel" class="hud-nivel">1</span></div>
    <div class="hud-info">
      <div class="hud-nome"><b id="hudNome">Caçador</b><span id="hudRankTag" class="hud-rank">E</span></div>
      <div class="hud-barra xp" title="Experiência até o próximo nível"><i id="hudBarXp"></i><span id="hudTxtXp"></span></div>
      <div class="hud-barra dia" title="Missão diária de estudo"><i id="hudBarDia"></i><span id="hudTxtDia"></span></div>
      <div class="hud-barra sprint" title="Sprint de 30 dias"><i id="hudBarSprint"></i><span id="hudTxtSprint"></span></div>
      <div class="hud-buffs" id="hudBuffs"></div>
    </div>
  </div>
  <div class="hud-rastreador" id="hudRastreador"></div>
  </div>
  <div class="hud-menu">
    <button data-hud="inv" title="Inventário (baú)">🎒</button>
    <button data-hud="equip" title="Equipamento">🛡️</button>
    <button data-hud="missoes" title="Quadro de missões">📜</button>
    <button data-desafio="lista" title="Desafios de código">💻</button>
    <button data-hud="status" title="Status do Jogador">⚔️</button>
    <button data-hud="sprint" title="Sprint de 30 dias">🌀</button>
    <button data-hud="trilha" title="Trilha completa">🏛️</button>
  </div>
  <div class="hud-mapa" id="hudMapa"><canvas id="hudMinimapa" width="240" height="144"></canvas><span id="hudOnline"></span></div>`;
tela.appendChild(hud);

hud.addEventListener("click", e=>{
  const b = e.target.closest("[data-hud]"); if(!b) return;
  const a = b.dataset.hud;
  const ir = id => { const el = $(id); el.scrollIntoView({behavior:"smooth", block:"start"}); el.classList.remove("piscar"); void el.offsetWidth; el.classList.add("piscar"); };
  if(a==="inv") ir("painelInv"); else if(a==="equip") ir("painelEquip"); else if(a==="missoes") ir("painelMissao");
  else { abrirAba(a); scrollTo({top:0}); }
});

/* retrato: busto do personagem num círculo */
function retrato(){
  const c = $("hudRetrato").getContext("2d"), st = LOBBY_API.estado();
  c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,128,128);
  const g = c.createRadialGradient(64,50,10,64,64,70); g.addColorStop(0,"#2a3b6b"); g.addColorStop(1,"#0a1022");
  c.fillStyle = g; c.fillRect(0,0,128,128);
  c.setTransform(6,0,0,6,0,0); c.imageSmoothingEnabled = false;
  LOBBY_API.desenharHeroi(c, 10.6, 37.5, "baixo", 0, st ? st.eq : {}, st ? st.j.rank : "E", null, null, performance.now()/1000);
}

function minimapa(){
  const caixa = $("hudMapa"); const cid = window.CIDADE_API;
  caixa.hidden = window.CENA !== "cidade" || !cid;
  if(caixa.hidden) return;
  const c = $("hudMinimapa").getContext("2d"), s = 240/cid.CW;
  c.setTransform(1,0,0,1,0,0);
  c.fillStyle = "#2f5e3a"; c.fillRect(0,0,240,144);
  c.fillStyle = "#6b6276"; (cid.RUAS||[]).forEach(([x,y,w,h])=>c.fillRect(x*s, y*s, Math.max(1,w*s), Math.max(1,h*s)));
  c.fillStyle = "#7a7088"; c.beginPath(); c.arc(cid.FONTE.x*s, cid.FONTE.y*s, 46*s, 0, Math.PI*2); c.fill();
  c.fillStyle = "#3d9be9"; c.beginPath(); c.arc(cid.FONTE.x*s, cid.FONTE.y*s, 8*s, 0, Math.PI*2); c.fill();
  cid.PREDIOS.forEach(p=>{ c.fillStyle = p.telhado; c.fillRect(p.x*s, p.y*s, p.w*s, p.h*s); });
  c.fillStyle = "#2fa8ff"; c.fillRect(cid.PORTAL.x*s, cid.PORTAL.y*s, cid.PORTAL.w*s, cid.PORTAL.h*s);
  if(cid.cam){ c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1; c.strokeRect(cid.cam.x*s+.5, cid.cam.y*s+.5, cid.VW*s, cid.VH*s); }
  const ponto = (x, y, cor, r) => { c.fillStyle = cor; c.beginPath(); c.arc(x*s, y*s, r, 0, Math.PI*2); c.fill(); };
  cid.NPCS.forEach(n=>ponto(n.x, n.y, "#e5e7eb", 2.2));
  if(window.ONLINE && ONLINE.posicoes) ONLINE.posicoes().forEach(p=>ponto(p.x, p.y, "#4ade80", 2.8));
  const t = performance.now()/400;
  ponto(cid.eu.x, cid.eu.y, "#facc15", 3.4 + Math.sin(t)*0.6);
  c.strokeStyle = "#facc15"; c.lineWidth = 1; c.beginPath(); c.arc(cid.eu.x*s, cid.eu.y*s, 6 + Math.sin(t)*1.2, 0, Math.PI*2); c.stroke();
  $("hudOnline").textContent = window.ONLINE && ONLINE.conectado ? `● ${ONLINE.total()} online` : "● modo solo";
  $("hudOnline").className = window.ONLINE && ONLINE.conectado ? "on" : "";
}

function atualizar(){
  const st = LOBBY_API.estado(); if(!st) return;
  const j = st.j, base = xpBase(j.nivel), prox = xpBase(j.nivel+1);
  $("hudNome").textContent = $("stNome").value || "Caçador";
  $("hudNivel").textContent = j.nivel; $("hudNivel").style.background = RANK_COR[j.rank];
  $("hudRankTag").textContent = "Rank " + j.rank; $("hudRankTag").style.color = RANK_COR[j.rank];
  $("hudBarXp").style.width = ((j.xp-base)/(prox-base)*100) + "%";
  $("hudTxtXp").textContent = `XP ${j.xp-base}/${prox-base}`;
  const n = (j.pd[hoje()]||{n:0}).n;
  const tarefas = Math.min(n,5)/5 + (JSON.parse(ls.get(CHAVE+"-diarias")||"{}")[hoje()]||[]).filter(Boolean).length;
  $("hudBarDia").style.width = (tarefas/4*100) + "%";
  $("hudTxtDia").textContent = `Missão diária ${Math.floor(tarefas)}/4`;
  const dias = SPRINT.flatMap(s=>s.dias).filter(x=>estado["s30-"+x.d]).length;
  $("hudBarSprint").style.width = (dias/30*100) + "%";
  $("hudTxtSprint").textContent = `Sprint ${dias}/30`;
  /* buffs e moedas */
  const buffs = [`<span class="moedas" title="Moedas">🪙 ${LOBBY_API.moedas()}</span>`];
  const cafe = +(ls.get(CHAVE+"-cafe")||0), min = Math.ceil((cafe + 3600e3 - Date.now())/60000);
  if(min > 0) buffs.push(`<span title="Cafeinado">☕ ${min}m</span>`);
  if(st.pen) buffs.push(`<span class="debuff" title="Zona de Penalidade: −50% XP">☠️ −50% XP</span>`);
  $("hudBuffs").innerHTML = buffs.join("");
  /* rastreador de missões do jogo */
  if(window.MISSOES_JOGO){
    const lista = MISSOES_JOGO.hojeLista();
    $("hudRastreador").innerHTML = `<b data-desafio="lista" title="Abrir desafios">DESAFIOS DO DIA ›</b>` + lista.map(m=>`<div class="${m.feita?"ok":""}" data-desafio="${m.id}" title="Abrir desafio"><span>${m.ic}</span><span class="t">${m.txt}</span><em>${m.feita ? "✔" : m.revelado ? "👁️" : "+"+MISSOES_JOGO.RECOMPENSA.xp+" XP"}</em></div>`).join("");
  }
}
window.HUD = {atualizar};

const _render = window.renderJogo;
window.renderJogo = function(){ _render(); atualizar(); };
setInterval(atualizar, 1000);
setInterval(retrato, 250);
(function loop(){ if(document.body.dataset.aba === "lobby") minimapa(); requestAnimationFrame(loop); })();
atualizar(); retrato();
})();
