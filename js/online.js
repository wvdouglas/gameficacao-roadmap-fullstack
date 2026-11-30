/* =====================================================================
   MODO ONLINE — outros caçadores na cidade + chat (WebSocket)
   Servido pelo Cloudflare Worker (worker/index.js). Sem servidor = modo solo.
   ===================================================================== */
(function(){
const $ = id => document.getElementById(id);
/* Endereço do servidor quando o site estiver em outro domínio (ex.: GitHub Pages) */
const SERVIDOR = "wss://cidade-dos-cacadores.cidade-dos-cacadores.workers.dev/ws";

function enderecoWS(){
  const h = location.hostname;
  if(location.protocol === "file:" || location.port === "5540") return null;          /* teste local sem servidor */
  if(h.endsWith("github.io")) return SERVIDOR;
  return `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`;     /* mesmo domínio do Worker */
}

const jogadores = new Map();
let ws = null, meuId = null, conectado = false, espera = 2000, ultimoMov = "", ultimoPerfil = "", duplicado = false;
/* ID fixo deste navegador: o servidor usa para não deixar o mesmo jogador entrar duas vezes */
let MEU_UID = ls.get(CHAVE + "-uid");
if(!MEU_UID){ MEU_UID = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)); ls.set(CHAVE + "-uid", MEU_UID); }

function perfil(){
  const st = LOBBY_API.estado(), eq = {};
  if(st) for(const [s,i] of Object.entries(st.eq)) eq[s] = {r:i.r, tipo:i.tipo||null, nome:i.nome};
  return {nome: ($("stNome").value || "Caçador").slice(0,18), nivel: st ? st.j.nivel : 1, rank: st ? st.j.rank : "E", vis: LOBBY_API.visual(), eq};
}
function posicao(){
  const e = window.CIDADE_API.eu;
  return {x: Math.round(e.x), y: Math.round(e.y), dir: e.dir, andando: !!e.andando, sentado: !!e.sentado};
}
const enviar = m => { if(ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };

function status(){
  const el = $("onlineStatus"); if(!el) return;
  el.textContent = duplicado ? "🟠 Aberto em outra aba" : conectado ? `🟢 Online · ${jogadores.size+1} caçador${jogadores.size ? "es" : ""} conectado${jogadores.size ? "s" : ""}` : (enderecoWS() ? "🟡 Conectando à cidade…" : "⚪ Modo solo (sem servidor)");
}

function conectar(){
  const url = enderecoWS(); status(); if(!url) return;
  if(ws && ws.readyState <= 1){ try{ ws.onclose = null; ws.close(); }catch(e){} }
  try{ ws = new WebSocket(url); }catch(e){ return reconectar(); }
  ws.onopen = ()=>{ espera = 2000; enviar({t:"ola", uid: MEU_UID, ...perfil(), ...posicao()}); };
  ws.onmessage = ev=>{
    let m; try{ m = JSON.parse(ev.data); }catch(e){ return; }
    if(m.t === "duplicado"){
      duplicado = true; conectado = false; jogadores.clear();
      log(null, "Você entrou na cidade em outra aba ou janela. Esta aba ficou desconectada.");
      status(); return;
    }
    if(m.t === "bemvindo"){
      meuId = m.id; conectado = true; jogadores.clear();
      m.jogadores.forEach(j=>jogadores.set(j.id, {...j, tx:j.x, ty:j.y, passo:0}));
      log(null, "Você entrou na cidade.");
    } else if(m.t === "entrou"){
      jogadores.set(m.j.id, {...m.j, tx:m.j.x, ty:m.j.y, passo:0}); log(null, `${m.j.nome} entrou na cidade.`);
    } else if(m.t === "saiu"){
      const j = jogadores.get(m.id); if(j) log(null, `${j.nome} saiu.`); jogadores.delete(m.id);
    } else if(m.t === "mov"){
      const j = jogadores.get(m.id); if(j) Object.assign(j, {tx:m.x, ty:m.y, dir:m.dir, andando:m.andando, sentado:m.sentado});
    } else if(m.t === "perfil"){
      const j = jogadores.get(m.id); if(j) Object.assign(j, m);
    } else if(m.t === "chat"){
      const ate = performance.now()/1000 + 6;
      if(m.id === meuId){ window.CIDADE_API.eu.fala = m.txt; window.CIDADE_API.eu.falaAte = ate; }
      else { const j = jogadores.get(m.id); if(j){ j.fala = m.txt; j.falaAte = ate; } }
      log(m.nome, m.txt);
    }
    status();
  };
  ws.onclose = ()=>{ conectado = false; jogadores.clear(); status(); if(!duplicado) reconectar(); };
  ws.onerror = ()=>{ try{ ws.close(); }catch(e){} };
}
/* mantém a conexão aberta (não derruba ninguém por ficar parado) e sai limpo ao fechar/recarregar */
setInterval(()=>{ if(conectado) enviar({t:"ping"}); }, 20000);
window.addEventListener("pagehide", ()=>{ if(ws){ try{ ws.onclose = null; ws.close(1000); }catch(e){} } });
function reconectar(){ setTimeout(conectar, espera); espera = Math.min(30000, espera*1.7); }

/* envia posição (10x/s, só se mudou) e perfil (quando mudar) */
setInterval(()=>{
  if(!conectado || !window.CIDADE_API) return;
  const p = posicao(), s = JSON.stringify(p);
  if(s !== ultimoMov){ ultimoMov = s; enviar({t:"mov", ...p}); }
}, 100);
setInterval(()=>{
  if(!conectado) return;
  const p = perfil(), s = JSON.stringify(p);
  if(s !== ultimoPerfil){ ultimoPerfil = s; enviar({t:"perfil", ...p}); }
}, 2000);

/* ---------- chat ---------- */
function log(nome, txt){
  const box = $("chatLog"); if(!box) return;
  const d = document.createElement("div");
  if(nome){ const b = document.createElement("b"); b.textContent = nome + ": "; d.appendChild(b); d.appendChild(document.createTextNode(txt)); }
  else { d.className = "sis"; d.textContent = txt; }
  box.appendChild(d);
  while(box.children.length > 40) box.firstElementChild.remove();
  box.scrollTop = box.scrollHeight;
}
const form = $("chatForm");
if(form) form.addEventListener("submit", e=>{
  e.preventDefault();
  const i = $("chatTxt"), txt = i.value.trim();
  if(!txt) return;
  if(!conectado){ log(null, "Sem conexão com a cidade: o chat funciona quando o site estiver no ar."); return; }
  enviar({t:"chat", txt: txt.slice(0,120)}); i.value = "";
  window.dispatchEvent(new CustomEvent("missao", {detail:{tipo:"chat"}}));
});
setInterval(()=>{ const c = $("chatBox"); if(c) c.hidden = window.CENA !== "cidade"; }, 300);

/* minimizar o chat (a escolha fica salva) + contador de mensagens novas */
const MIN_KEY = CHAVE + "-chatmin";
let naoLidas = 0;
function aplicarMin(min){
  const c = $("chatBox"), b = $("chatMin"); if(!c || !b) return;
  c.classList.toggle("min", min); b.textContent = min ? (naoLidas ? `+ ${naoLidas}` : "+") : "–";
  b.title = min ? "Abrir o chat" : "Minimizar o chat";
  if(!min){ naoLidas = 0; const l = $("chatLog"); if(l) l.scrollTop = l.scrollHeight; }
}
$("chatMin") && ($("chatMin").onclick = ()=>{ const min = !$("chatBox").classList.contains("min"); ls.set(MIN_KEY, min ? "1" : ""); aplicarMin(min); });
aplicarMin(!!ls.get(MIN_KEY));
const _log = log;
log = function(nome, txt){ _log(nome, txt); if(nome && $("chatBox").classList.contains("min")){ naoLidas++; aplicarMin(true); } };

/* ---------- desenho dos outros jogadores (chamado pela cidade) ---------- */
window.ONLINE = {
  get conectado(){ return conectado; },
  total: () => jogadores.size + 1,
  posicoes: () => [...jogadores.values()].map(j=>({x:j.x, y:j.y})),
  entidades(ctx, t){
    const lista = [];
    jogadores.forEach(j=>{
      j.x += (j.tx - j.x) * 0.25; j.y += (j.ty - j.y) * 0.25;
      if(j.andando) j.passo += 0.15;
      lista.push({y:j.y, f:()=>LOBBY_API.desenharHeroi(ctx, j.x, j.y, j.dir, j.andando ? Math.floor(j.passo)%2 : 0, j.eq || {}, j.rank, j.nome, j.nivel, t, j.vis)});
    });
    return lista;
  },
  baloes(ctx, t, balao){
    jogadores.forEach(j=>{ if(j.falaAte > t) balao(ctx, j.x, j.y-50, j.fala); });
    const e = window.CIDADE_API.eu; if(e.falaAte > t) balao(ctx, e.x, e.y-50, e.fala);
  }
};
/* ---------- lista de jogadores online (ícone 👥 no HUD) ---------- */
const RANK_COR = {E:"#94a3b8", D:"#22c55e", C:"#3b82f6", B:"#a855f7", A:"#f97316", S:"#ef4444"};
const painelOn = document.createElement("div");
painelOn.className = "online-painel"; painelOn.hidden = true;
function montarBotao(){                     /* o HUD é criado depois deste arquivo: monta quando existir */
  if($("btOnline")) return;
  const menuHud = document.querySelector(".hud-menu"); if(!menuHud) return;
  const b = document.createElement("button"); b.id = "btOnline"; b.title = "Jogadores online"; b.innerHTML = `👥<span id="btOnlineN"></span>`;
  menuHud.prepend(b); menuHud.parentElement.appendChild(painelOn);
  b.addEventListener("click", e=>{ e.stopPropagation(); painelOn.hidden = !painelOn.hidden; listaOnline(); });
}
document.addEventListener("click", e=>{ if(!painelOn.hidden && !painelOn.contains(e.target) && !e.target.closest("#btOnline")) painelOn.hidden = true; });
const linhaJog = (nome, nivel, rank, voce) => {
  const li = document.createElement("li"); if(voce) li.className = "voce";
  const sel = document.createElement("span"); sel.className = "nv"; sel.style.background = RANK_COR[rank] || RANK_COR.E; sel.textContent = nivel;
  const n = document.createElement("span"); n.className = "nm"; n.textContent = nome + (voce ? " (você)" : "");
  const r = document.createElement("span"); r.className = "rk"; r.style.color = RANK_COR[rank] || RANK_COR.E; r.textContent = "Rank " + rank;
  li.append(sel, n, r); return li;
};
function listaOnline(){
  montarBotao();
  const nEl = $("btOnlineN"); if(nEl) nEl.textContent = conectado ? jogadores.size + 1 : "";
  if(painelOn.hidden) return;
  const p = perfil();
  painelOn.innerHTML = `<b>👥 Caçadores online</b><p class="sub"></p><ul></ul>`;
  painelOn.querySelector(".sub").textContent = conectado ? `${jogadores.size + 1} na cidade agora` : (enderecoWS() ? "Conectando à cidade…" : "Modo solo: sem servidor neste endereço.");
  const ul = painelOn.querySelector("ul");
  ul.appendChild(linhaJog(p.nome, p.nivel, p.rank, true));
  [...jogadores.values()].sort((a,b)=>b.nivel - a.nivel).forEach(j=>ul.appendChild(linhaJog(j.nome, j.nivel, j.rank, false)));
  if(conectado && !jogadores.size){ const v = document.createElement("li"); v.className = "vazio"; v.textContent = "Só você por enquanto. Chame alguém pelo link!"; ul.appendChild(v); }
}
setInterval(listaOnline, 1000);
window.addEventListener("load", listaOnline);

conectar();
})();
