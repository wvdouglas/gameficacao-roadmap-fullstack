/* =====================================================================
   BOAS-VINDAS — na 1ª visita pede o nick e o personagem.
   Fica salvo no navegador: nas próximas visitas entra direto.
   ===================================================================== */
(function(){
const K = CHAVE;
if(ls.get(K+"-nome")) return;                       /* já tem nick: entra direto */

let escolhido = 0;
const tela = document.createElement("div");
tela.id = "boasvindas";
tela.innerHTML = `<div class="bv-caixa">
  <small>[ SISTEMA ]</small>
  <h2>Você foi escolhido para despertar.</h2>
  <p>Aqui, cada tópico estudado vira XP, drops e níveis. Como devemos chamar você, caçador?</p>
  <input id="bvNome" maxlength="18" placeholder="Seu nick" autocomplete="nickname">
  <p class="bv-sub">Escolha seu personagem (dá para mudar cores e estilo depois)</p>
  <div class="bv-grade">${PRESETS.map((p,i)=>`<button data-bv="${i}" class="${i===0?"on":""}"><canvas width="90" height="126"></canvas><span>${p.nome}</span></button>`).join("")}</div>
  <button id="bvEntrar" class="bv-entrar" disabled>Entrar na cidade ▶</button>
  <p class="bv-sub">Seu nick e seu progresso ficam salvos neste navegador.</p>
</div>`;
document.body.appendChild(tela);

function desenhar(){
  const t = performance.now()/1000;
  tela.querySelectorAll("[data-bv]").forEach(b=>{
    const c = b.querySelector("canvas").getContext("2d");
    c.setTransform(3,0,0,3,0,0); c.imageSmoothingEnabled = false; c.clearRect(0,0,30,42);
    LOBBY_API.desenharHeroi(c, 15, 40, "baixo", 0, {}, "E", null, null, t, PRESETS[+b.dataset.bv]);
  });
  if(document.body.contains(tela)) requestAnimationFrame(desenhar);
}
requestAnimationFrame(desenhar);

const nome = tela.querySelector("#bvNome"), entrar = tela.querySelector("#bvEntrar");
nome.addEventListener("input", ()=>{ entrar.disabled = nome.value.trim().length < 2; });
nome.addEventListener("keydown", e=>{ if(e.key==="Enter" && !entrar.disabled) entrar.click(); });
tela.addEventListener("click", e=>{
  const b = e.target.closest("[data-bv]"); if(!b) return;
  escolhido = +b.dataset.bv;
  tela.querySelectorAll("[data-bv]").forEach(x=>x.classList.toggle("on", x===b));
});
entrar.addEventListener("click", ()=>{
  const nick = nome.value.trim().slice(0,18);
  ls.set(K+"-nome", nick);
  ls.set(K+"-visual", JSON.stringify(PRESETS[escolhido]));
  Object.assign(LOBBY_API.visual(), PRESETS[escolhido]);
  const st = document.getElementById("stNome"); if(st) st.value = nick;
  tela.remove();
  abrirAba("lobby");
  if(window.irPara) window.irPara("cidade");
  renderJogo();
  toast("Bem-vindo", `Caçador <b>${nick}</b> despertou! Explore a cidade e entre no portal para começar o Sprint.`);
});
setTimeout(()=>nome.focus(), 50);
})();
