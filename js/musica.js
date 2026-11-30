/* =====================================================================
   MÚSICA — trilhas ORIGINAIS geradas em tempo real (Web Audio API).
   Sem arquivos e sem direitos autorais de terceiros.
   Modos: "lofi" (estudar) · "vila" (cidade de RPG) · "off"
   ===================================================================== */
(function(){
const $ = id => document.getElementById(id);
const K = CHAVE + "-musica";
let pref = {modo:"off", vol:0.35, vinil:false}; try{ pref = Object.assign(pref, JSON.parse(ls.get(K))||{}); }catch(e){}
const salvarPref = () => ls.set(K, JSON.stringify(pref));

let ac = null, mestre = null, filtro = null, ruidoBuf = null, chiado = null;
let timer = null, passo = 0, proximo = 0, ciclo = 0;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

function iniciarAudio(){
  if(ac) return;
  ac = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
  filtro = ac.createBiquadFilter(); filtro.type = "lowpass"; filtro.frequency.value = 5000;
  mestre = ac.createGain(); mestre.gain.value = pref.vol;
  filtro.connect(comp).connect(mestre).connect(ac.destination);
  ruidoBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = ruidoBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2 - 1;
}

/* ---------- instrumentos ---------- */
function env(g, t, ataque, pico, dur, rel){
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(pico, t + ataque);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0001, pico*0.35), t + Math.max(ataque+0.01, dur));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel);
}
function osc(tipo, f, t, fim, destino, detune=0){
  const o = ac.createOscillator(); o.type = tipo; o.frequency.value = f; o.detune.value = detune;
  o.connect(destino); o.start(t); o.stop(fim); return o;
}
function piano(m, t, dur, vel=0.12){            /* piano elétrico (lo-fi) */
  const g = ac.createGain(); g.connect(filtro); env(g, t, 0.012, vel, dur, 0.5);
  osc("sine", hz(m), t, t+dur+0.6, g);
  const g2 = ac.createGain(); g2.gain.value = 0.25; g2.connect(g); osc("sine", hz(m)*2, t, t+dur+0.6, g2, 4);
}
function dedilhado(m, t, vel=0.09){              /* harpa/violão (vila) */
  const g = ac.createGain(); g.connect(filtro); env(g, t, 0.005, vel, 0.12, 0.45);
  osc("triangle", hz(m), t, t+0.7, g);
}
function flauta(m, t, dur, vel=0.075){           /* melodia (vila) com vibrato */
  const g = ac.createGain(); g.connect(filtro); env(g, t, 0.04, vel, dur*0.9, 0.18);
  const o = osc("triangle", hz(m), t, t+dur+0.3, g);
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5.2; lg.gain.value = hz(m)*0.006;
  lfo.connect(lg).connect(o.frequency); lfo.start(t+0.12); lfo.stop(t+dur+0.3);
  const g2 = ac.createGain(); g2.gain.value = 0.18; g2.connect(g); osc("square", hz(m), t, t+dur+0.3, g2);
}
function baixo(m, t, dur, vel=0.22){
  const g = ac.createGain(); g.connect(filtro); env(g, t, 0.01, vel, dur, 0.12);
  osc("sine", hz(m), t, t+dur+0.2, g);
  const g2 = ac.createGain(); g2.gain.value = 0.3; g2.connect(g); osc("triangle", hz(m), t, t+dur+0.2, g2);
}
function bumbo(t, vel=0.55){
  const o = ac.createOscillator(), g = ac.createGain(); o.connect(g).connect(filtro);
  o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t+0.13);
  g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t+0.28);
  o.start(t); o.stop(t+0.3);
}
function ruido(t, dur, freq, tipo, vel){
  const s = ac.createBufferSource(); s.buffer = ruidoBuf;
  const f = ac.createBiquadFilter(); f.type = tipo; f.frequency.value = freq;
  const g = ac.createGain(); g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  s.connect(f).connect(g).connect(filtro); s.start(t, Math.random()*0.5); s.stop(t+dur+0.02);
}
const caixa = (t, vel=0.18) => ruido(t, 0.16, 1700, "bandpass", vel);
const chimbal = (t, vel=0.05) => ruido(t, 0.045, 7500, "highpass", vel);
function vinil(on){
  if(on && !chiado){
    const len = ac.sampleRate*2, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
    for(let i=0;i<len;i++) d[i] = Math.random() < 0.00012 ? (Math.random()*2-1) * 0.6 : 0;   /* só estalinhos raros */
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2200;
    const g = ac.createGain(); g.gain.value = 0.12;
    s.connect(f).connect(g).connect(mestre); s.start(); chiado = s;
  } else if(!on && chiado){ try{ chiado.stop(); }catch(e){} chiado = null; }
}

/* ---------- composição: LO-FI (72 BPM, Fá maior jazzístico) ---------- */
const LOFI = {bpm:72, compassos:4,
  acordes:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],   /* Fmaj7 · Em7 · Dm7 · Cmaj7 */
  baixos:[41,40,38,36],
  melodia:[[0,6,72,4],[0,10,69,6],[1,4,71,4],[1,8,67,8],[2,2,69,3],[2,6,72,4],[2,12,74,4],[3,8,71,6],[3,14,72,2]]};
function lofi(p, t){
  const s = p % 16, c = Math.floor(p/16) % LOFI.compassos, d16 = 60/LOFI.bpm/4;
  if(s % 2 === 1) t += d16*0.18;                                 /* swing */
  if(s === 0){ LOFI.acordes[c].forEach((m,i)=>piano(m, t + i*0.012, d16*14, 0.07)); baixo(LOFI.baixos[c], t, d16*6, 0.2); }
  if(s === 8) baixo(LOFI.baixos[c] + 7, t, d16*4, 0.14);
  if(s === 0 || s === 10 || (s === 7 && c % 2)) bumbo(t, 0.45);
  if(s === 4 || s === 12) caixa(t, 0.12);
  if(s % 2 === 0) ruido(t, 0.04, 6000, "highpass", s % 4 ? 0.012 : 0.02);
  if(ciclo % 2 === 1) LOFI.melodia.forEach(([cc, ss, m, dur])=>{ if(cc===c && ss===s) piano(m, t, d16*dur, 0.09); });
}

/* ---------- composição: VILA RPG (100 BPM, Dó maior, melodia original) ---------- */
const VILA = {bpm:100, compassos:8,
  acordes:[[60,64,67],[55,59,62],[57,60,64],[53,57,60],[53,57,60],[55,59,62],[60,64,67],[60,64,67]],   /* C G Am F F G C C */
  baixos:[48,43,45,41,41,43,48,48],
  /* [compasso, tempo (em 1/16), nota MIDI, duração em 1/16] */
  melodia:[[0,0,76,4],[0,4,79,4],[0,8,84,8],[1,0,83,4],[1,4,81,2],[1,6,79,2],[1,8,74,8],
           [2,0,84,4],[2,4,83,2],[2,6,81,2],[2,8,76,4],[2,12,81,4],[3,0,79,4],[3,4,77,2],[3,6,76,2],[3,8,77,8],
           [4,0,81,4],[4,4,84,4],[4,8,77,4],[4,12,81,4],[5,0,79,4],[5,4,83,4],[5,8,86,8],
           [6,0,88,4],[6,4,86,2],[6,6,84,2],[6,8,79,4],[6,12,76,4],[7,0,72,8]]};
function vila(p, t){
  const s = p % 16, c = Math.floor(p/16) % VILA.compassos, d16 = 60/VILA.bpm/4, ac_ = VILA.acordes[c];
  if(s === 0) baixo(VILA.baixos[c], t, d16*6, 0.2);
  if(s === 8) baixo(VILA.baixos[c] + 7, t, d16*6, 0.16);
  if(s % 2 === 0){ const ordem = [0,1,2,1]; dedilhado(ac_[ordem[(s/2)%4]] + 12, t, 0.06); }
  if(s === 0 || s === 8) bumbo(t, 0.25);
  if(s === 4 || s === 12) chimbal(t, 0.06);
  if(s === 14 && c % 2) chimbal(t, 0.04);
  const tocarMelodia = ciclo % 3 !== 2;                         /* a cada 3 voltas, uma só de acompanhamento */
  if(tocarMelodia) VILA.melodia.forEach(([cc, ss, m, dur])=>{ if(cc===c && ss===s) flauta(m, t, d16*dur); });
}

/* ---------- agendador (lookahead) ---------- */
function agendar(){
  const musica = pref.modo === "lofi" ? LOFI : VILA, d16 = 60/musica.bpm/4;
  while(proximo < ac.currentTime + 0.15){
    (pref.modo === "lofi" ? lofi : vila)(passo, proximo);
    passo++; proximo += d16;
    if(passo % (16*musica.compassos) === 0) ciclo++;
  }
}
function tocar(modo){
  pref.modo = modo; salvarPref(); atualizarUI();
  if(modo === "off"){ if(timer){ clearInterval(timer); timer = null; } if(ac){ vinil(false); mestre.gain.setTargetAtTime(0.0001, ac.currentTime, 0.2); } return; }
  iniciarAudio(); ac.resume();
  mestre.gain.cancelScheduledValues(ac.currentTime); mestre.gain.setTargetAtTime(pref.vol, ac.currentTime, 0.3);
  filtro.frequency.setTargetAtTime(modo === "lofi" ? 1600 : 6000, ac.currentTime, 0.1);
  vinil(modo === "lofi" && pref.vinil);
  passo = 0; ciclo = 0; proximo = ac.currentTime + 0.1;
  if(!timer) timer = setInterval(agendar, 25);
}

/* ---------- controle no HUD ---------- */
const menu = document.querySelector(".hud-menu");
const painel = document.createElement("div");
painel.className = "musica-painel"; painel.hidden = true;
painel.innerHTML = `<b>🎵 Música</b>
  <button data-mus="lofi">🎧 Lo-fi <small>para estudar</small></button>
  <button data-mus="vila">🏘️ Vila RPG <small>clima de cidade</small></button>
  <button data-mus="off">🔇 Desligada</button>
  <label>Volume <input type="range" id="musVol" min="0" max="1" step="0.05"></label>
  <label class="mus-vinil"><input type="checkbox" id="musVinil"> Estalos de vinil (lo-fi)</label>
  <p>Trilhas originais geradas pelo navegador.</p>`;
if(menu){
  const b = document.createElement("button"); b.id = "btMusica"; b.title = "Música"; b.textContent = "🎵";
  menu.prepend(b); menu.parentElement.appendChild(painel);
  b.addEventListener("click", e=>{ e.stopPropagation(); painel.hidden = !painel.hidden; });
}
painel.addEventListener("click", e=>{ const b = e.target.closest("[data-mus]"); if(b) tocar(b.dataset.mus); });
document.addEventListener("click", e=>{ if(!painel.hidden && !painel.contains(e.target) && e.target.id !== "btMusica") painel.hidden = true; });
const vol = $("musVol");
if(vol){ vol.value = pref.vol; vol.addEventListener("input", ()=>{ pref.vol = +vol.value; salvarPref(); if(mestre && pref.modo !== "off") mestre.gain.setTargetAtTime(pref.vol, ac.currentTime, 0.05); }); }
const cbVinil = $("musVinil");
if(cbVinil){ cbVinil.checked = !!pref.vinil; cbVinil.addEventListener("change", ()=>{ pref.vinil = cbVinil.checked; salvarPref(); if(ac && pref.modo === "lofi") vinil(pref.vinil); }); }
function atualizarUI(){
  painel.querySelectorAll("[data-mus]").forEach(b=>b.classList.toggle("on", b.dataset.mus === pref.modo));
  const b = $("btMusica"); if(b) b.classList.toggle("tocando", pref.modo !== "off");
}
atualizarUI();

/* navegadores só liberam áudio após um clique/tecla: retoma a música salva no primeiro gesto */
if(pref.modo !== "off"){
  const retomar = () => { tocar(pref.modo); window.removeEventListener("pointerdown", retomar); window.removeEventListener("keydown", retomar); };
  window.addEventListener("pointerdown", retomar); window.addEventListener("keydown", retomar);
}
window.MUSICA = {tocar, get modo(){ return pref.modo; }};
})();
