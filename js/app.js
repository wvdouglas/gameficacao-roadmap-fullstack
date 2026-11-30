/* Lógica da página: abas, checkboxes, progresso, tema, backup. */
/* ===================== LÓGICA ===================== */
const CHAVE = "roadmap-fs-2027-v1";
const mem = {};
const ls = {
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return mem[k] ?? null; } },
  set(k,v){ try{ localStorage.setItem(k,v); }catch(e){ mem[k]=v; } }
};
let estado = {};
try{ estado = JSON.parse(ls.get(CHAVE)) || {}; }catch(e){ estado = {}; }
const salvar = () => ls.set(CHAVE, JSON.stringify(estado));

const esc = s => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* cada termo do "Pesquise" vira busca pronta no YouTube e no Google (sempre atual, sem link quebrado) */
function buscas(txt){
  const termos = txt.split(",").map(t=>t.trim()).filter(Boolean);
  return `<span class="pesq">${termos.map(t=>{
    const q = encodeURIComponent(t);
    return `<span class="termo">${esc(t)}<a class="bt-yt" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener" title="Vídeos sobre: ${esc(t)}">▶ YouTube</a><a class="bt-gg" href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener" title="Artigos sobre: ${esc(t)}">🔎</a></span>`;
  }).join("")}</span>`;
}
function lista(grupo, itens, numerar){
  return `<ul class="itens">${itens.map((it,i)=>{
    const k = grupo+"-"+i, ok = !!estado[k];
    return `<li class="${ok?"feito":""}"><label><input type="checkbox" data-k="${k}" data-g="${grupo}" ${ok?"checked":""}>
      <span class="txt"><span>${numerar?`<span class="n">${i+1}.</span>`:""}${it.extra?`<span class="tag mais">+ fundo</span> `:""}${esc(it.t)}</span>
      ${it.p ? (grupo === "livros" ? `<span class="pesq">${esc(it.p)}</span>` : buscas(it.p)) : ""}</span></label></li>`;
  }).join("")}</ul>`;
}
function links(ls){
  return `<div class="links">${ls.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join("")}</div>`;
}

document.getElementById("stack").innerHTML = STACK.map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join("");
document.getElementById("tempo").innerHTML = TEMPO.map(([a,b],i)=>{
  const k="sem-"+i, ok=!!estado[k];
  return `<label class="mes ${ok?"feito":""}"><b><input type="checkbox" data-k="${k}" ${ok?"checked":""}> ${a}</b><span>${b}</span></label>`;
}).join("");
/* "Onde estudar" vira link: Fase 0A, Fases 3 e 8, P4, P10, IA1… → abre a fase/projeto na aba Trilha */
const idFase = f => ({"0A":"f0a","0B":"f0b","0C":"f0","5B":"f5b"})[f] || "f" + f;
const idProj = n => ({"0A":"p0a","0B":"p0b","10":"ia3"})[n] || "p" + n;
const linkEstudo = (id, txt) => `<a href="#trilha" class="ir-estudo" data-estudo="${id}">${txt}</a>`;
function linksEstudo(txt){
  if(!txt || txt === "—") return esc(txt || "");
  return esc(txt).replace(/Fases? (\d+[ABC]?)(?: e (\d+[ABC]?))?|\bP(10|\d[AB]?)\b|\bIA([12])\b/g, (m, f1, f2, p, ia) => {
    if(f1 && f2) return `Fases ${linkEstudo(idFase(f1), f1)} e ${linkEstudo(idFase(f2), f2)}`;
    if(f1) return linkEstudo(idFase(f1), m);
    if(p) return linkEstudo(idProj(p), m);
    return linkEstudo("ia" + ia, m);
  });
}
document.addEventListener("click", e=>{
  const a = e.target.closest("[data-estudo]"); if(!a) return;
  e.preventDefault();                       /* não marca o checkbox do dia (o link fica dentro do label) */
  abrirAba("trilha");
  const d = document.querySelector(`details.bloco[data-g="${a.dataset.estudo}"]`); if(!d) return;
  d.open = true;
  setTimeout(()=>{ d.scrollIntoView({behavior:"smooth", block:"start"}); d.classList.remove("piscar"); void d.offsetWidth; d.classList.add("piscar"); }, 60);
});
document.getElementById("sprint").innerHTML = SPRINT.map((s,si)=>`
  <details class="bloco" ${si===0?"open":""}>
    <summary><span class="titulo">${esc(s.sem)}<small>Dias ${s.dias[0].d}–${s.dias[s.dias.length-1].d}</small></span>
      <span class="tag n${Math.min(si+1,3)}">S${si+1}</span><span class="mini" data-mini-s="${si}"></span></summary>
    <div class="corpo"><ul class="itens dias">${s.dias.map(x=>{
      const k="s30-"+x.d, ok=!!estado[k];
      return `<li class="${ok?"feito":""}"><label><input type="checkbox" data-k="${k}" ${ok?"checked":""}>
        <span class="txt"><span><span class="n">Dia ${x.d}</span> ${esc(x.tema)}</span>
        <span class="dia-grid"><span><b>☀️ Manhã</b>${esc(x.m)}</span><span><b>🛠️ Tarde</b>${esc(x.t)}</span>
        <span><b>📦 Entrega</b>${esc(x.e)}</span><span><b>📚 Onde estudar</b>${linksEstudo(x.r)}</span></span></span></label></li>`;
    }).join("")}</ul></div>
  </details>`).join("");

document.getElementById("principios").innerHTML = PRINCIPIOS.map(([t,d])=>`<div><b>${t}</b><br>${d}</div>`).join("");
document.getElementById("livros").innerHTML = lista("livros", LIVROS, true).replace(/🔎 Pesquise: /g,"");

/* abas */
function abrirAba(nome){
  if(!["lobby","sprint","trilha","status"].includes(nome)) nome="lobby";
  document.body.dataset.aba = nome;
  document.querySelectorAll(".aba").forEach(b=>b.setAttribute("aria-selected", b.dataset.aba===nome));
  ls.set(CHAVE+"-aba", nome);
  if(location.hash !== "#"+nome) history.replaceState(null,"","#"+nome);
}
document.querySelectorAll(".aba").forEach(b=>b.onclick=()=>{ abrirAba(b.dataset.aba); scrollTo({top:0}); });
document.querySelectorAll("[data-ir]").forEach(a=>a.onclick=e=>{ e.preventDefault(); abrirAba(a.dataset.ir); scrollTo({top:0}); });
abrirAba(location.hash.slice(1) || ls.get(CHAVE+"-aba") || "lobby");

document.getElementById("rotina").innerHTML = ROTINA.map(([h,t,d])=>`<div class="hora"><b>${h}</b><strong>${t}</strong><span>${d}</span></div>`).join("");

document.getElementById("fases").innerHTML = FASES.map(f=>`
  <details class="bloco" data-g="${f.id}">
    <summary><span class="titulo">${esc(f.nome)}<small>⏱ ${f.tempo}</small></span>
      ${f.ia?`<span class="tag ia">IA</span>`:""}<span class="mini" data-mini="${f.id}"></span></summary>
    <div class="corpo">
      <p class="porque">🎯 ${esc(f.porque)}</p>
      ${lista(f.id, f.itens, false)}
      ${links(f.links)}
    </div>
  </details>`).join("");

document.getElementById("projetos").innerHTML = NIVEIS.map(nv=>`
  <div class="nivelcab"><span class="tag ${nv.cls}">Nível ${nv.n}</span><h4>${nv.nome}</h4></div>
  <p class="sub">${nv.quando}</p>
  ${PROJETOS.filter(p=>p.nivel===nv.n).map(p=>`
    <details class="bloco" data-g="${p.id}">
      <summary><span class="titulo">${esc(p.nome)}<small>${esc(p.stack)}${p.tempo?` · ⏱ ${p.tempo}`:""}</small></span>
        ${p.ia?`<span class="tag ia">IA</span>`:""}<span class="tag ${nv.cls}">N${nv.n}</span><span class="mini" data-mini="${p.id}"></span></summary>
      <div class="corpo">
        <p class="porque">🎯 ${esc(p.objetivo)}</p>
        ${lista(p.id, p.passos, true)}
        <div class="entrega">📦 <b>Entrega:</b> ${esc(p.entrega)}</div>
      </div>
    </details>`).join("")}
`).join("");

function atualizar(){
  const grupos = [...FASES.map(f=>[f.id,f.itens.length]), ...PROJETOS.map(p=>[p.id,p.passos.length]), ["livros",LIVROS.length,true]];
  let tot=0, feitos=0;
  grupos.forEach(([g,n,fora])=>{
    let c=0; for(let i=0;i<n;i++) if(estado[g+"-"+i]) c++;
    if(!fora){ tot+=n; feitos+=c; }
    const el=document.querySelector(`[data-mini="${g}"]`);
    if(el){ el.textContent=`${c}/${n}`; el.classList.toggle("full", c===n); }
  });
  let sTot=0, sFeitos=0;
  SPRINT.forEach((s,si)=>{
    const c = s.dias.filter(x=>estado["s30-"+x.d]).length;
    sTot+=s.dias.length; sFeitos+=c;
    const el=document.querySelector(`[data-mini-s="${si}"]`);
    if(el){ el.textContent=`${c}/${s.dias.length}`; el.classList.toggle("full", c===s.dias.length); }
  });
  const sp=document.getElementById("pctSprint"); if(sp) sp.textContent=`Dia ${sFeitos}/${sTot}`;
  const pct = tot? Math.round(feitos/tot*100):0;
  document.getElementById("barraTotal").style.width=pct+"%";
  document.getElementById("pctTotal").textContent=pct+"%";
  if(typeof renderJogo==="function") renderJogo();
}

document.addEventListener("change", e=>{
  const cb=e.target; if(!cb.dataset || !cb.dataset.k) return;
  const antes = typeof calcJogo==="function" ? calcJogo() : null;
  if(cb.checked) estado[cb.dataset.k]=Date.now(); else delete estado[cb.dataset.k];
  cb.closest("li, .mes").classList.toggle("feito", cb.checked);
  salvar(); atualizar();
  if(antes) reagirJogo(antes, cb.checked, cb.dataset.k);
});

const todos = () => document.querySelectorAll("details.bloco");
document.getElementById("btAbrir").onclick = ()=>todos().forEach(d=>d.open=true);
document.getElementById("btFechar").onclick = ()=>todos().forEach(d=>d.open=false);
document.getElementById("btPdf").onclick = ()=>window.print();
window.addEventListener("beforeprint", ()=>todos().forEach(d=>d.open=true));

const temaSalvo = ls.get(CHAVE+"-tema");
if(temaSalvo) document.documentElement.dataset.tema = temaSalvo;
else if(matchMedia("(prefers-color-scheme: dark)").matches) document.documentElement.dataset.tema="escuro";
document.getElementById("btTema").onclick = ()=>{
  const t = document.documentElement.dataset.tema==="escuro" ? "claro" : "escuro";
  document.documentElement.dataset.tema=t; ls.set(CHAVE+"-tema", t);
};

document.getElementById("btZerar").onclick = ()=>{
  if(!confirm("Apagar todo o progresso marcado?")) return;
  estado={}; salvar(); document.querySelectorAll("input[data-k]").forEach(c=>{c.checked=false;c.closest("li, .mes").classList.remove("feito");}); atualizar();
};
document.getElementById("btExport").onclick = ()=>{
  const a=document.createElement("a");
  const extras = {};
  ["-nome","-equip","-vistos","-diarias","-pen","-seed","-inicio","-tema","-visual","-compras","-dropcache","-cafe","-desafios","-musica"].forEach(s=>{ const v = ls.get(CHAVE+s); if(v!=null) extras[s]=v; });
  a.href=URL.createObjectURL(new Blob([JSON.stringify({versao:2, estado, extras},null,1)],{type:"application/json"}));
  a.download="progresso-roadmap-2027.json"; a.click();
};
document.getElementById("btImport").onclick = ()=>document.getElementById("arqImport").click();
document.getElementById("arqImport").onchange = e=>{
  const f=e.target.files[0]; if(!f) return;
  f.text().then(t=>{ try{
    const d = JSON.parse(t)||{};
    if(d.versao===2){ estado = d.estado||{}; Object.entries(d.extras||{}).forEach(([s,v])=>ls.set(CHAVE+s, v)); }
    else estado = d;
    salvar(); location.reload();
  }catch(err){ alert("Arquivo inválido."); } });
};

atualizar();
