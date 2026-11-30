/* =====================================================================
   MISSÕES DO JOGO — 3 por dia, sorteadas (iguais para todos no mesmo dia).
   Recompensa: 30 🪙 + 15 XP cada · completar as 3: +50 🪙 + 25 XP.
   Os eventos chegam por window.dispatchEvent(new CustomEvent("missao", {detail:{tipo, qtd}}))
   ===================================================================== */
(function(){
const POOL = [
  {id:"conversar",  ic:"💬", txt:"Converse com 3 caçadores da cidade", meta:3},
  {id:"sentado",    ic:"🪑", txt:"Descanse num banco por 30 segundos", meta:30},
  {id:"cafe",       ic:"☕", txt:"Tome um café no Café Byte",           meta:1},
  {id:"fonte",      ic:"⛲", txt:"Jogue uma moeda na fonte da praça",   meta:1},
  {id:"mercador",   ic:"🧺", txt:"Visite o Mercador Gorim",             meta:1},
  {id:"guilda",     ic:"🏰", txt:"Confira o ranking da Guilda",         meta:1},
  {id:"passear",    ic:"👣", txt:"Caminhe 200 passos pela cidade",      meta:200},
  {id:"portal",     ic:"🌀", txt:"Entre no portal da masmorra",         meta:1},
  {id:"biblioteca", ic:"📚", txt:"Visite a Biblioteca",                 meta:1},
  {id:"equipar",    ic:"🛡️", txt:"Equipe um item do baú",               meta:1},
  {id:"chat",       ic:"📣", txt:"Mande uma mensagem no chat",          meta:1},
  {id:"comprar",    ic:"🪙", txt:"Compre algo do mercador",             meta:1}
];
const RECOMPENSA = {moedas:30, xp:15}, BONUS = {moedas:50, xp:25};
const K = CHAVE + "-mjogo";
let DADOS = {}; try{ DADOS = JSON.parse(ls.get(K)) || {}; }catch(e){}
const salvar = () => ls.set(K, JSON.stringify(DADOS));

function hash(str){ let h = 2166136261; for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h>>>0)/4294967296; }
function doDia(d){
  const lista = [];
  for(let i=0; lista.length<3 && i<40; i++){ const m = POOL[Math.floor(hash("missoes-"+d+"-"+i)*POOL.length)]; if(!lista.includes(m)) lista.push(m); }
  return lista;
}
function registro(d){ return DADOS[d] || (DADOS[d] = {prog:{}, feitas:[], bonus:false}); }

function recompensas(){
  let moedas = 0, xp = 0;
  for(const r of Object.values(DADOS)){ moedas += r.feitas.length*RECOMPENSA.moedas + (r.bonus?BONUS.moedas:0); xp += r.feitas.length*RECOMPENSA.xp + (r.bonus?BONUS.xp:0); }
  return {moedas, xp};
}
function hojeLista(){
  const d = hoje(), r = registro(d);
  return doDia(d).map(m=>({...m, prog: Math.min(m.meta, r.prog[m.id]||0), feita: r.feitas.includes(m.id)}));
}

window.addEventListener("missao", e=>{
  const {tipo, qtd=1} = e.detail || {};
  const d = hoje(), lista = doDia(d), m = lista.find(x=>x.id===tipo); if(!m) return;
  const r = registro(d); if(r.feitas.includes(m.id)) return;
  const antes = calcJogo();
  r.prog[m.id] = (r.prog[m.id]||0) + qtd;
  if(r.prog[m.id] >= m.meta){
    r.feitas.push(m.id);
    toast("Missão concluída", `${m.ic} ${m.txt}<br><b>+${RECOMPENSA.moedas} 🪙 · +${RECOMPENSA.xp} XP</b>`);
    if(!r.bonus && lista.every(x=>r.feitas.includes(x.id))){
      r.bonus = true;
      popup(`<small>[ SISTEMA ]</small><h5 style="font-size:24px">MISSÕES DO DIA COMPLETAS</h5><p>Bônus: <b style="color:#facc15">+${BONUS.moedas} 🪙</b> · <b style="color:#fff">+${BONUS.xp} XP</b><br><br>Amanhã o Sistema traz novas missões.</p>`, "epico");
    }
    salvar(); renderJogo();
    const dep = calcJogo();
    if(dep.nivel > antes.nivel) popup(`<small>[ SISTEMA ]</small><h5>LEVEL UP!</h5><p>Nível ${antes.nivel} → <b style="color:#fff">${dep.nivel}</b></p>`);
  } else salvar();
  if(window.HUD) HUD.atualizar();
});

window.MISSOES_JOGO = {recompensas, hojeLista, RECOMPENSA, BONUS};
renderJogo();
})();
