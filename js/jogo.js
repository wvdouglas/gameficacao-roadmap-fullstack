/* Motor do jogo: XP, níveis, ranks, atributos, gráficos e popups. */
/* ===================== GAMIFICAÇÃO: O SISTEMA ===================== */
const GRUPOS = [
  ...FASES.map(f=>({id:f.id, nome:f.nome.replace(/^Fase [^—]+— /,""), n:f.itens.length, bonus:300, tipo:"fase"})),
  ...PROJETOS.map(p=>({id:p.id, nome:p.nome, n:p.passos.length, bonus:500, tipo:"proj"})),
  {id:"livros", nome:"Leituras clássicas", n:LIVROS.length, bonus:500, tipo:"livros"}
];

const XPK = {};
FASES.forEach(f=>f.itens.forEach((it,i)=>XPK[f.id+"-"+i] = it.extra?15:10));
PROJETOS.forEach(p=>p.passos.forEach((_,i)=>XPK[p.id+"-"+i] = 20));
LIVROS.forEach((_,i)=>XPK["livros-"+i] = 200);
SPRINT.forEach(s=>s.dias.forEach(x=>XPK["s30-"+x.d] = /Descanso|Folga/.test(x.tema)?50:100));
TEMPO.forEach((_,i)=>XPK["sem-"+i] = 150);

/* atributos: grupos da trilha + dias do sprint que treinam cada um */
const ATRIB = [
  {k:"INT", nome:"Inteligência", desc:"fundamentos e algoritmos", g:["f0a","f0b","f0","f1","p0a","p0b","livros"], s:[1,2,3,4,5,6]},
  {k:"AGI", nome:"Agilidade", desc:"front-end e TypeScript", g:["f2","f4","p1","p2","p4"], s:[8,9,10]},
  {k:"FOR", nome:"Força", desc:"back-end e arquitetura", g:["f5","f5b","p5"], s:[11,12,13,22,23]},
  {k:"VIT", nome:"Vitalidade", desc:"Java e Spring", g:["f6","p3","p6","p8"], s:[15,16,17,24]},
  {k:"PER", nome:"Percepção", desc:"testes, Docker, CI/CD", g:["f7","p7"], s:[18,20,27]},
  {k:"MAG", nome:"Mana", desc:"inteligência artificial", g:["f3","f8","f9","f11","ia1","ia2","p9","ia3"], s:[19,25,26]},
  {k:"CAR", nome:"Carisma", desc:"carreira e portfólio", g:["f10"], s:[28,29]}
];

const diaDe = ts => new Date(ts).toLocaleDateString("sv");
const hoje = () => diaDe(Date.now());
function porDia(){
  const m = {};
  for(const [k,v] of Object.entries(estado)) if(typeof v==="number" && v>1000){ const d=diaDe(v); (m[d] ||= {n:0,xp:0}); m[d].n++; m[d].xp += XPK[k]||0; }
  return m;
}
const nivelDe = xp => { let L=1; while(25*L*(L+1) <= xp) L++; return L; };
const xpBase = L => 25*(L-1)*L;
const rankDe = L => L<=5?"E":L<=10?"D":L<=15?"C":L<=20?"B":L<=25?"A":"S";
const TITULOS = {E:"Caçador Desperto",D:"Aprendiz de Masmorra",C:"Construtor de Sistemas",B:"Arquiteto em Ascensão",A:"Engenheiro de Elite",S:"Monarca do Código"};

function calcJogo(){
  let xp = 0; const itens = [];
  for(const k of Object.keys(estado)) xp += XPK[k]||0;
  GRUPOS.forEach(g=>{
    let c=0; for(let i=0;i<g.n;i++) if(estado[g.id+"-"+i]) c++;
    g.c = c;
    if(g.n && c===g.n){ xp += g.bonus; itens.push(g.id); }
  });
  SPRINT.forEach((s,si)=>{ if(s.dias.every(x=>estado["s30-"+x.d])){ xp += 300; itens.push("sprint-s"+(si+1)); } });
  if(TEMPO.every((_,i)=>estado["sem-"+i])){ xp += 1000; itens.push("trilha-semanas"); }
  const pd = porDia();
  xp += Object.keys(pd).filter(d=> typeof diariaCompleta==="function" ? diariaCompleta(d, pd) : false).length * 100;
  const nivel = nivelDe(xp);
  return {xp, itens, nivel, rank:rankDe(nivel), pd, hojeN:(pd[hoje()]||{n:0}).n};
}

function sequencia(pd){
  let n=0; const d=new Date();
  if(!pd[diaDe(d)]) d.setDate(d.getDate()-1);
  while(pd[diaDe(d)]){ n++; d.setDate(d.getDate()-1); }
  return n;
}

/* ---------- notificações ---------- */
function toast(titulo, msg){
  const t=document.createElement("div"); t.className="toast";
  t.innerHTML=`<small>[ SISTEMA ] ${titulo}</small>${msg}`;
  const caixa = document.getElementById("toasts");
  caixa.appendChild(t);
  while(caixa.children.length > 4) caixa.firstElementChild.remove();
  setTimeout(()=>t.remove(), 3800);
}
const fila=[];
function popup(html, r){ fila.push([html,r]); if(fila.length===1) mostrarPop(); }
function mostrarPop(){
  const ov=document.getElementById("overlay"); if(!fila.length){ ov.classList.remove("on"); return; }
  const [html,r]=fila[0];
  ov.innerHTML=`<div class="pop ${r?"r-"+r:""}">${html}<button id="popOk">Continuar</button></div>`;
  ov.classList.add("on");
  document.getElementById("popOk").onclick=()=>{ fila.shift(); mostrarPop(); };
}

function reagirJogo(antes, marcou, k){
  const dep = calcJogo();
  if(marcou) toast("Missão concluída", `<b>+${XPK[k]||0} XP</b>`);
  if(marcou && antes.hojeN===4 && dep.hojeN===5) toast("Missão diária", "5 tópicos hoje! Complete as outras tarefas no quadro de missões.");
  dep.itens.filter(i=>!antes.itens.includes(i)).forEach(id=>{
    const it = ITENS_JOGO[id]; if(!it) return;
    const g = GRUPOS.find(x=>x.id===id);
    popup(`<small>[ SISTEMA ] ${g?"MASMORRA CONCLUÍDA":"CONQUISTA"}</small>
      <span class="ic">${it[0]}</span><h5 style="font-size:22px">${it[1]}</h5>
      <small style="color:var(--r)">${RARIDADE[it[2]]}</small><p>${it[3]}${g?`<br><br>+${g.bonus} XP de bônus`:""}</p>`, it[2]);
  });
  if(dep.nivel > antes.nivel){
    const subiuRank = dep.rank!==antes.rank;
    popup(`<small>[ SISTEMA ]</small><h5>LEVEL UP!</h5>
      <p>Nível ${antes.nivel} → <b style="color:#fff">${dep.nivel}</b>${subiuRank?`<br><br>🏅 Você subiu para o <b style="color:#ffc542">Rank ${dep.rank}</b><br>Título: ${TITULOS[dep.rank]}`:""}</p>`, subiuRank?"lendario":null);
  }
}

/* ---------- gráficos em SVG ---------- */
function svgRadar(vals){
  const S=250, c=S/2, R=88, n=vals.length;
  const pt=(i,r)=>{ const a=-Math.PI/2+i*2*Math.PI/n; return [c+r*Math.cos(a), c+r*Math.sin(a)]; };
  let g="";
  [.25,.5,.75,1].forEach(f=>{ g+=`<polygon points="${vals.map((_,i)=>pt(i,R*f).join(",")).join(" ")}" fill="none" stroke="#2fa8ff33"/>`; });
  vals.forEach((v,i)=>{ const [x,y]=pt(i,R); g+=`<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="#2fa8ff26"/>`;
    const [lx,ly]=pt(i,R+18); g+=`<text x="${lx}" y="${ly+4}" text-anchor="middle" font-size="11" fill="#8fd3ff" font-weight="700">${v.k}</text>`; });
  const poli = vals.map((v,i)=>pt(i,Math.max(4,R*v.p)).join(",")).join(" ");
  g+=`<polygon points="${poli}" fill="#2fa8ff40" stroke="#2fa8ff" stroke-width="2" style="filter:drop-shadow(0 0 6px #2fa8ff)"/>`;
  return `<svg viewBox="0 0 ${S} ${S}" width="250" height="250" role="img" aria-label="Gráfico radar dos atributos">${g}</svg>`;
}
function svgDonut(p, rotulo, cor){
  const r=38, C=2*Math.PI*r;
  return `<svg viewBox="0 0 110 120" width="120" height="130" role="img" aria-label="${rotulo}: ${Math.round(p*100)}%">
    <circle cx="55" cy="50" r="${r}" fill="none" stroke="#13213f" stroke-width="10"/>
    <circle cx="55" cy="50" r="${r}" fill="none" stroke="${cor}" stroke-width="10" stroke-linecap="round"
      stroke-dasharray="${C*p} ${C}" transform="rotate(-90 55 50)" style="filter:drop-shadow(0 0 5px ${cor})"/>
    <text x="55" y="56" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">${Math.round(p*100)}%</text>
    <text x="55" y="112" text-anchor="middle" font-size="11" fill="#8fd3ff">${rotulo}</text></svg>`;
}
function svgCurva(pd){
  const N=21, W=640, H=210, pl=44, pr=12, pt=14, pb=28;
  const dias=[]; const d=new Date(); d.setDate(d.getDate()-(N-1));
  for(let i=0;i<N;i++){ dias.push(diaDe(d)); d.setDate(d.getDate()+1); }
  /* XP acumulado antes da janela (inclui marcações sem data) */
  let acum = 0;
  for(const [k,v] of Object.entries(estado)){ if(!(typeof v==="number" && v>1000) || diaDe(v)<dias[0]) acum += XPK[k]||0; }
  const diario = dias.map(x=>(pd[x]||{xp:0}).xp);
  const cum = diario.map(v=>acum+=v);
  const maxD = Math.max(50,...diario), maxC = Math.max(100,...cum);
  const bw=(W-pl-pr)/N, y=(v,m)=>pt+(H-pt-pb)*(1-v/m);
  let g="";
  [0,.5,1].forEach(f=>{ const yy=y(maxC*f,maxC); g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="#2fa8ff22"/><text x="${pl-6}" y="${yy+4}" text-anchor="end" font-size="10" fill="#7fa3c7">${Math.round(maxC*f)}</text>`; });
  diario.forEach((v,i)=>{ const h=(H-pt-pb)*(v/maxD); g+=`<rect x="${pl+i*bw+3}" y="${H-pb-h}" width="${bw-6}" height="${h}" rx="2" fill="#8b5cff88"><title>${dias[i]}: +${v} XP</title></rect>`; });
  const pts = cum.map((v,i)=>`${pl+i*bw+bw/2},${y(v,maxC)}`).join(" ");
  g+=`<polyline points="${pl+bw/2},${H-pb} ${pts} ${pl+(N-1)*bw+bw/2},${H-pb}" fill="#2fa8ff18" stroke="none"/>`;
  g+=`<polyline points="${pts}" fill="none" stroke="#2fa8ff" stroke-width="2.5" style="filter:drop-shadow(0 0 4px #2fa8ff)"/>`;
  [0,7,14,20].forEach(i=>{ const [a,m,dd]=dias[i].split("-"); g+=`<text x="${pl+i*bw+bw/2}" y="${H-8}" text-anchor="middle" font-size="10" fill="#7fa3c7">${dd}/${m}</text>`; });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Curva de aprendizado">${g}</svg>`;
}

/* ---------- render ---------- */
const nomeEl = document.getElementById("stNome");
nomeEl.value = ls.get(CHAVE+"-nome") || "";
nomeEl.oninput = ()=>ls.set(CHAVE+"-nome", nomeEl.value);
document.getElementById("hud").onclick = ()=>{ abrirAba("status"); scrollTo({top:0}); };

function renderJogo(){
  const j = calcJogo();
  const base = xpBase(j.nivel), prox = xpBase(j.nivel+1), pctNv = (j.xp-base)/(prox-base);
  const $ = id=>document.getElementById(id);
  $("hudNv").textContent=j.nivel; $("hudRank").textContent=j.rank; $("hudXp").style.width=(pctNv*100)+"%";
  $("stNv").textContent=j.nivel; $("stRank").textContent=j.rank; $("stTitulo").textContent=TITULOS[j.rank];
  $("stXpBar").style.width=(pctNv*100)+"%";
  $("stXpTxt").textContent=`${j.xp.toLocaleString("pt-BR")} XP total`;
  $("stProx").textContent=`faltam ${(prox-j.xp).toLocaleString("pt-BR")} XP para o nível ${j.nivel+1}`;
  $("stStreak").textContent=sequencia(j.pd);
  $("stDiaria").textContent=`${Math.min(j.hojeN,5)}/5${j.hojeN>=5?" ✔":""}`;
  $("stMasm").textContent=j.itens.filter(i=>GRUPOS.some(g=>g.id===i&&g.tipo!=="livros")).length+"/"+GRUPOS.filter(g=>g.tipo!=="livros").length;
  $("stItens").textContent=j.itens.length+"/"+Object.keys(ITENS_JOGO).length;

  const vals = ATRIB.map(a=>{
    let tot=0, c=0;
    a.g.forEach(id=>{ const g=GRUPOS.find(x=>x.id===id); if(g){ tot+=g.n; c+=g.c; } });
    a.s.forEach(d=>{ tot+=3; if(estado["s30-"+d]) c+=3; });
    return {k:a.k, nome:a.nome, desc:a.desc, p: tot? c/tot : 0};
  });
  $("radar").innerHTML = svgRadar(vals);
  $("attrs").innerHTML = vals.map(v=>`<li title="${v.desc}"><span>${v.k} · ${v.nome}</span><b>${10+Math.round(v.p*90)}</b></li>`).join("");

  const sprintFeitos = SPRINT.flatMap(s=>s.dias).filter(x=>estado["s30-"+x.d]).length;
  const trilhaG = GRUPOS.filter(g=>g.tipo!=="livros"), trTot = trilhaG.reduce((a,g)=>a+g.n,0), trC = trilhaG.reduce((a,g)=>a+g.c,0);
  const semC = TEMPO.filter((_,i)=>estado["sem-"+i]).length;
  $("donuts").innerHTML = svgDonut(sprintFeitos/30,"Sprint","#2fa8ff") + svgDonut(trTot?trC/trTot:0,"Trilha","#8b5cff") + svgDonut(semC/TEMPO.length,"Semanas","#ffc542");
  $("heat").innerHTML = SPRINT.flatMap(s=>s.dias).map(x=>`<span class="${estado["s30-"+x.d]?"ok":""} ${/Descanso|Folga/.test(x.tema)?"desc":""}" title="Dia ${x.d}: ${x.tema}">${x.d}</span>`).join("");
  $("curva").innerHTML = svgCurva(j.pd);

  $("masmorras").innerHTML = GRUPOS.map(g=>{
    const ok = g.c===g.n, it = ITENS_JOGO[g.id];
    return `<div class="${ok?"ok":""}" title="${g.nome}"><span>${ok&&it?it[0]:"🔒"}</span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${g.nome}</span><em>${g.c}/${g.n}</em><span class="mb"><i style="width:${g.n?g.c/g.n*100:0}%"></i></span></div>`;
  }).join("");

  $("inv").innerHTML = Object.entries(ITENS_JOGO).map(([id,[ic,nome,r,desc]])=>{
    const tem = j.itens.includes(id);
    const g = GRUPOS.find(x=>x.id===id);
    const como = g ? `Conclua: ${g.nome}` : id.startsWith("sprint") ? `Conclua a semana ${id.slice(-1)} do sprint` : "Conclua todas as semanas da trilha";
    return `<div class="item r-${r} ${tem?"":"bloq"}"><span class="ic">${ic}</span><b>${tem?nome:"???"}</b><small>${RARIDADE[r]}</small><p>${tem?desc:como}</p></div>`;
  }).join("");
}
renderJogo();
