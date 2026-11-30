/* =====================================================================
   DESAFIOS DO DIA — 3 desafios de código por dia, conforme o rank.
   Passou nos testes: +40 XP e +30 🪙 · os 3 sem ver a solução: +30 XP e +50 🪙.
   "Mostrar solução" libera o código, mas aquele desafio não dá recompensa.
   O código roda num Web Worker isolado, com limite de tempo.
   ===================================================================== */
(function(){
const $ = id => document.getElementById(id);
const RECOMPENSA = {moedas:30, xp:40}, BONUS = {moedas:50, xp:30};
const K = CHAVE + "-desafios";
let DADOS = {}; try{ DADOS = JSON.parse(ls.get(K)) || {}; }catch(e){}
const salvar = () => ls.set(K, JSON.stringify(DADOS));
const rascunhos = {};

const rankTier = r => r==="E" ? "E" : r==="D" ? "D" : r==="C" ? "C" : "B";
function hash(str){ let h = 2166136261; for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h>>>0)/4294967296; }

/* o rank do dia fica fixo no 1º acesso (subir de nível no meio do dia não troca os desafios) */
function registro(d){
  if(!DADOS[d]){
    const st = LOBBY_API.estado();
    DADOS[d] = {tier: rankTier(st ? st.j.rank : "E"), feitos:[], revelados:[], bonus:false};
    salvar();
  }
  return DADOS[d];
}
function doDia(d){
  const r = registro(d), pool = DESAFIOS.filter(x=>x.rank===r.tier), lista = [];
  for(let i=0; lista.length<Math.min(3,pool.length) && i<60; i++){ const x = pool[Math.floor(hash("desafio-"+d+"-"+i)*pool.length)]; if(!lista.includes(x)) lista.push(x); }
  return lista;
}
function recompensas(){
  let moedas = 0, xp = 0;
  for(const r of Object.values(DADOS)){
    const validos = r.feitos.filter(id=>!r.revelados.includes(id)).length;
    moedas += validos*RECOMPENSA.moedas + (r.bonus ? BONUS.moedas : 0);
    xp += validos*RECOMPENSA.xp + (r.bonus ? BONUS.xp : 0);
  }
  return {moedas, xp};
}
const ICONE = {E:"🟢", D:"🔵", C:"🟣", B:"🔴"};
function hojeLista(){
  const d = hoje(), r = registro(d);
  return doDia(d).map(x=>({id:x.id, ic: r.revelados.includes(x.id) ? "👁️" : "💻", txt:x.titulo,
    prog: r.feitos.includes(x.id) ? 1 : 0, meta:1, feita: r.feitos.includes(x.id), revelado: r.revelados.includes(x.id)}));
}

/* ---------- executar testes num Worker isolado ---------- */
function rodar(desafio, codigo){
  return new Promise(resolve=>{
    const src = `${codigo}
;self.onmessage = () => {
  const testes = ${JSON.stringify(desafio.testes)}, out = [];
  const ordenar = v => (v && typeof v === "object" && !Array.isArray(v)) ? Object.keys(v).sort().reduce((o,k)=>(o[k]=ordenar(v[k]),o),{}) : Array.isArray(v) ? v.map(ordenar) : v;
  for (const [args, esp] of testes) {
    try {
      if (typeof ${desafio.fn} !== "function") { out.push({erro:"A função ${desafio.fn} não foi encontrada."}); break; }
      const r = ${desafio.fn}(...structuredClone(args));
      out.push({ok: JSON.stringify(ordenar(r)) === JSON.stringify(ordenar(esp)), args, esp, r: r === undefined ? "undefined" : JSON.stringify(r)});
    } catch (e) { out.push({ok:false, args, esp, erro: String(e && e.message || e)}); }
  }
  postMessage(out);
};`;
    let w;
    try{ w = new Worker(URL.createObjectURL(new Blob([src], {type:"text/javascript"}))); }
    catch(e){ return resolve([{erro:"Não foi possível rodar o código neste navegador."}]); }
    const timer = setTimeout(()=>{ w.terminate(); resolve([{erro:"Tempo esgotado (2 s). Será que tem um loop infinito?"}]); }, 2000);
    w.onmessage = ev=>{ clearTimeout(timer); w.terminate(); resolve(ev.data); };
    w.onerror = ev=>{ clearTimeout(timer); w.terminate(); ev.preventDefault(); resolve([{erro:"Erro de sintaxe: " + (ev.message || "verifique o código")}]); };
    w.postMessage(1);
  });
}

/* ---------- janela do desafio ---------- */
const modal = document.createElement("div");
modal.id = "desafioModal"; modal.hidden = true;
document.body.appendChild(modal);
const esc = s => String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function abrirLista(){
  const d = hoje(), r = registro(d), lista = doDia(d);
  modal.hidden = false;
  modal.innerHTML = `<div class="dz-caixa">
    <div class="dz-topo"><div><small>[ ADA, A SÁBIA ]</small><h3>Desafios de hoje · Rank ${r.tier}</h3></div><button class="dz-fechar" data-dz="fechar" aria-label="Fechar">✕</button></div>
    <p class="dz-sub">"Resolva com suas próprias mãos, caçador. Se travar, a solução está aqui, mas o XP fica comigo." Cada desafio resolvido vale <b>+${RECOMPENSA.xp} XP</b> e <b>+${RECOMPENSA.moedas} 🪙</b>. Os 3 sem ver a solução valem bônus de <b>+${BONUS.xp} XP</b> e <b>+${BONUS.moedas} 🪙</b>.</p>
    <div class="dz-lista">${lista.map(x=>{
      const feito = r.feitos.includes(x.id), rev = r.revelados.includes(x.id);
      return `<button data-dz-abrir="${x.id}" class="${feito?"ok":""}"><span>${ICONE[x.rank]}</span><b>${x.titulo}</b><em>${feito ? (rev ? "✔ (sem XP)" : "✔ resolvido") : rev ? "👁️ solução vista" : "+"+RECOMPENSA.xp+" XP"}</em></button>`;
    }).join("")}</div>
    <p class="dz-sub" style="margin-top:12px">Os desafios mudam todo dia e acompanham o seu rank: E → D → C → B.</p>
  </div>`;
}
function abrir(id){
  const x = DESAFIOS.find(d=>d.id===id); if(!x) return;
  const r = registro(hoje()), feito = r.feitos.includes(id), rev = r.revelados.includes(id);
  modal.hidden = false;
  modal.innerHTML = `<div class="dz-caixa grande">
    <div class="dz-topo"><div><small>[ DESAFIO · RANK ${x.rank} ]</small><h3>${x.titulo}</h3></div><button class="dz-fechar" data-dz="fechar" aria-label="Fechar">✕</button></div>
    <p class="dz-enun">${x.enunciado}</p>
    <div class="dz-exemplos"><b>Testes:</b> ${x.testes.slice(0,3).map(([a,e])=>`<code>${esc(x.fn)}(${esc(a.map(v=>JSON.stringify(v)).join(", "))}) → ${esc(JSON.stringify(e))}</code>`).join(" ")}</div>
    <textarea id="dzCodigo" spellcheck="false" aria-label="Seu código">${esc(rascunhos[id] ?? x.inicio)}</textarea>
    <div class="dz-acoes">
      <button class="dz-rodar" data-dz="rodar" data-id="${id}">▶ Rodar testes</button>
      <button data-dz="solucao" data-id="${id}" ${rev?"disabled":""}>👁️ Mostrar solução</button>
      <button data-dz="voltar">← Outros desafios</button>
      ${feito ? `<span class="dz-feito">✔ Resolvido${rev?" (sem XP)":""}</span>` : ""}
    </div>
    <div id="dzResultado" class="dz-resultado"></div>
    <div id="dzSolucao">${rev ? solucaoHTML(x) : ""}</div>
  </div>`;
  const ta = $("dzCodigo");
  ta.addEventListener("keydown", e=>{
    if(e.key === "Tab"){ e.preventDefault(); const s = ta.selectionStart; ta.value = ta.value.slice(0,s) + "  " + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s+2; }
    if(e.key === "Enter" && (e.ctrlKey || e.metaKey)){ e.preventDefault(); modal.querySelector(".dz-rodar").click(); }
    e.stopPropagation();
  });
  ta.addEventListener("input", ()=>{ rascunhos[id] = ta.value; });
  ta.focus();
}
const solucaoHTML = x => `<div class="dz-sol"><b>💡 Solução</b><pre>${esc(x.solucao)}</pre><p>${x.explica}</p></div>`;

modal.addEventListener("click", async e=>{
  const b = e.target.closest("[data-dz],[data-dz-abrir]");
  if(e.target === modal || (b && b.dataset.dz === "fechar")){ modal.hidden = true; return; }
  if(!b) return;
  if(b.dataset.dzAbrir) return abrir(b.dataset.dzAbrir);
  if(b.dataset.dz === "voltar") return abrirLista();
  const id = b.dataset.id, x = DESAFIOS.find(d=>d.id===id), r = registro(hoje());
  if(b.dataset.dz === "solucao"){
    if(!confirm("Ver a solução? Este desafio deixa de dar XP e moedas hoje.")) return;
    if(!r.revelados.includes(id)) r.revelados.push(id);
    salvar(); $("dzSolucao").innerHTML = solucaoHTML(x); b.disabled = true; renderJogo(); return;
  }
  if(b.dataset.dz === "rodar"){
    b.disabled = true; b.textContent = "⏳ Rodando…";
    const res = await rodar(x, $("dzCodigo").value);
    b.disabled = false; b.textContent = "▶ Rodar testes";
    const ok = res.length === x.testes.length && res.every(t=>t.ok);
    $("dzResultado").innerHTML = res.map((t,i)=> t.erro && !t.args ? `<div class="erro">⚠️ ${esc(t.erro)}</div>`
      : `<div class="${t.ok?"ok":"falha"}">${t.ok?"✔":"✘"} Teste ${i+1}: <code>${esc(x.fn)}(${esc(t.args.map(v=>JSON.stringify(v)).join(", "))})</code> ${t.ok ? "" : `→ esperado <code>${esc(JSON.stringify(t.esp))}</code>, veio <code>${esc(t.erro ? "erro: "+t.erro : t.r)}</code>`}</div>`).join("")
      + (ok ? `<div class="ok forte">🎉 Todos os testes passaram!</div>` : "");
    if(ok && !r.feitos.includes(id)){
      const antes = calcJogo();
      r.feitos.push(id);
      const validos = doDia(hoje()).every(d=>r.feitos.includes(d.id) && !r.revelados.includes(d.id));
      if(validos && !r.bonus) r.bonus = true;
      salvar(); renderJogo();
      const dep = calcJogo();
      if(r.revelados.includes(id)) toast("Desafio", "Resolvido! Como você viu a solução, este não dá XP. Mas valeu o treino 💪");
      else popup(`<small>[ SISTEMA ] DESAFIO CONCLUÍDO</small><span class="ic">💻</span><h5 style="font-size:24px">${x.titulo}</h5><p><b style="color:#fff">+${RECOMPENSA.xp} XP</b> · <b style="color:#facc15">+${RECOMPENSA.moedas} 🪙</b>${r.bonus && validos ? `<br><br>🏆 Os 3 desafios do dia sem ajuda! Bônus <b style="color:#fff">+${BONUS.xp} XP</b> · <b style="color:#facc15">+${BONUS.moedas} 🪙</b>` : ""}</p>`, "epico");
      if(dep.nivel > antes.nivel) popup(`<small>[ SISTEMA ]</small><h5>LEVEL UP!</h5><p>Nível ${antes.nivel} → <b style="color:#fff">${dep.nivel}</b></p>`);
    }
  }
});
document.addEventListener("keydown", e=>{ if(e.key === "Escape" && !modal.hidden) modal.hidden = true; });
document.addEventListener("click", e=>{ const t = e.target.closest("[data-desafio]"); if(t){ t.dataset.desafio === "lista" ? abrirLista() : abrir(t.dataset.desafio); } });

window.MISSOES_JOGO = {recompensas, hojeLista, abrirLista, abrir, RECOMPENSA, BONUS};
renderJogo();
})();
