/* =====================================================================
   ITENS, LOOT E APARÊNCIAS — para adicionar conteúdo novo, edite SÓ este arquivo.
   Raridades válidas: comum, raro, epico, lendario, mitico
   Slots válidos: arma, elmo, armadura, luvas, botas, acessorio, titulo, reliquia
   Tipos de arma (desenho na mão): espada, adaga, katana, cajado, martelo, grimorio, lanca, foice, arco
   Atributos: INT, AGI, FOR, VIT, PER, MAG, CAR
   ===================================================================== */

/* [emoji, nome, raridade, descrição] — o item cai ao concluir o grupo */
const ITENS_JOGO = {
  f0a:["🧿","Amuleto do Protocolo","comum","Você passa a ouvir os pacotes viajando pela rede."],
  f0b:["📕","Grimório dos Algoritmos","raro","Problemas O(n²) tremem na sua presença."],
  f0:["🗡️","Lâmina do JavaScript","raro","Corta closures, promises e o this sem hesitar."],
  f1:["🗝️","Chave da Masmorra SQL","comum","Abre qualquer JOIN, por mais escondido que esteja."],
  f2:["🛡️","Armadura Tipada","raro","Bugs de tipo ricocheteiam antes de chegar em produção."],
  f3:["🔮","Cristal de Mana Neural","raro","Primeiro contato com a energia dos modelos de linguagem."],
  f4:["👢","Botas do Componente Veloz","raro","+AGI. Suas interfaces renderizam na velocidade do pensamento."],
  f5:["🧤","Manopla do Servidor","epico","+FOR. Aguenta milhares de requisições sem suar."],
  f5b:["📐","Planta do Arquiteto","epico","Você enxerga as camadas por trás de qualquer sistema."],
  f6:["🔰","Escudo da JVM","epico","+VIT. Forjado no fogo do Spring, resiste a qualquer exceção."],
  f7:["📦","Contêiner Selado","raro","Funciona na sua máquina e em todas as outras."],
  f8:["🪄","Cajado do RAG","epico","Invoca conhecimento externo para responder qualquer pergunta."],
  f9:["👑","Coroa do Agente","lendario","Comanda agentes que trabalham enquanto você dorme."],
  f10:["🎖️","Insígnia de Caçador Contratado","epico","As guildas (empresas) começam a notar você."],
  f11:["👁️","Olho do Modelo Treinado","lendario","Você vê os gradientes descendo."],
  p0a:["🪨","Pedra das Estruturas","comum","Pilha, fila e hash map, forjados à mão."],
  p0b:["🔣","Runa do HTTP Cru","comum","Você sabe o que o framework esconde."],
  p1:["🚩","Estandarte do Portfólio","comum","Sua bandeira está fincada na internet."],
  p2:["🪙","Moeda dos Juros Compostos","comum","Rende mais a cada mês que passa."],
  p3:["💍","Anel do Console Java","comum","O primeiro poder vindo da JVM."],
  ia1:["📜","Pergaminho do Primeiro Prompt","comum","Sua primeira conversa com a máquina."],
  p4:["🔭","Lente do Cinéfilo","raro","Revela qualquer filme em milissegundos."],
  p5:["💰","Cofre do Tesoureiro","raro","Guarda as finanças com JWT e guards."],
  p6:["🔨","Martelo do Estoque","raro","Cada pedido é forjado numa transação atômica."],
  ia2:["⚖️","Balança da Categorização","raro","Classifica qualquer gasto num piscar de olhos."],
  p7:["🌀","Portal de Pagamento","epico","Abre passagem para transações reais (em sandbox)."],
  p8:["🐦‍⬛","Mensageiro das Sombras","epico","Entrega eventos pela fila sem nunca ser visto."],
  p9:["🔱","Oráculo Vetorial","epico","Responde com base no que realmente sabe."],
  ia3:["🪑","Trono do Protocolo de Contexto","lendario","Conecta a IA a todo o seu reino de dados."],
  "sprint-s1":["🧪","Poção de Foco I","raro","Semana 1 do sprint concluída."],
  "sprint-s2":["⚗️","Poção de Foco II","raro","Semana 2 do sprint concluída."],
  "sprint-s3":["🧬","Elixir da Persistência","epico","Semana 3 do sprint concluída."],
  "sprint-s4":["🌅","Selo do Despertar","lendario","Sprint completo. O Sistema reconhece o seu despertar."],
  livros:["📚","Biblioteca Arcana","lendario","Todos os clássicos lidos. Sabedoria máxima."],
  "trilha-semanas":["⚜️","Título: Monarca do Código","mitico","Trilha completa. Não existe masmorra que você não limpe."]
};
const RARIDADE = {comum:"Comum",raro:"Raro",epico:"Épico",lendario:"Lendário",mitico:"Mítico"};

/* ---------- itens de chefe: em qual slot cada um encaixa ---------- */
const BOSS = { f0a:["acessorio"], f0b:["arma","grimorio"], f0:["arma","espada"], f1:["acessorio"], f2:["armadura"],
  f3:["acessorio"], f4:["botas"], f5:["luvas"], f5b:["acessorio"], f6:["armadura"], f7:["reliquia"], f8:["arma","cajado"],
  f9:["elmo"], f10:["titulo"], f11:["acessorio"], p0a:["reliquia"], p0b:["acessorio"], p1:["reliquia"], p2:["acessorio"],
  p3:["acessorio"], ia1:["reliquia"], p4:["elmo"], p5:["reliquia"], p6:["arma","martelo"], ia2:["reliquia"], p7:["reliquia"],
  p8:["acessorio"], p9:["arma","cajado"], ia3:["reliquia"], "sprint-s1":["reliquia"], "sprint-s2":["reliquia"],
  "sprint-s3":["reliquia"], "sprint-s4":["titulo"], livros:["reliquia"], "trilha-semanas":["titulo"] };

/* ---------- tabela de loot aleatório (drops) ---------- */
/* [id, ícone, nome, slot, raridade, atributos, tipo de arma, descrição] */
const LOOT = [
 ["l01","🗡️","Adaga do Iniciante","arma","comum",{INT:2,AGI:1},"adaga","Todo caçador começa por algum lugar."],
 ["l02","🧢","Capuz de Pano Surrado","elmo","comum",{INT:2},null,"Esconde as olheiras das madrugadas de estudo."],
 ["l03","👕","Túnica do Estudante","armadura","comum",{VIT:2},null,"Cheira a café e a commits atrasados."],
 ["l04","🧤","Luvas sem Dedo","luvas","comum",{AGI:2},null,"Perfeitas para digitar no frio."],
 ["l05","🩴","Chinelos do Home Office","botas","comum",{AGI:1,CAR:1},null,"Velocidade de movimento: questionável."],
 ["l06","☕","Caneca de Café Infinito","acessorio","comum",{PER:2},null,"Nunca esfria. Nunca acaba."],
 ["l07","🦆","Pato de Borracha do Debug","acessorio","comum",{INT:1,PER:1},null,"Explique o bug para ele e o bug some."],
 ["l10","🗡️","Espada Curta do Debug","arma","raro",{PER:4,INT:2},"espada","Corta bugs pela raiz."],
 ["l11","🎧","Fones do Foco Profundo","elmo","raro",{INT:4,PER:2},null,"Ativa o modo flow ao equipar."],
 ["l12","🥋","Cota de Malha Assíncrona","armadura","raro",{VIT:4,FOR:2},null,"Absorve exceções sem travar a thread."],
 ["l13","⌨️","Luvas do Teclado Mecânico","luvas","raro",{AGI:4,FOR:2},null,"Clack clack clack. +10% de autoestima."],
 ["l14","👟","Botas do Hot Reload","botas","raro",{AGI:5},null,"Muda de lugar sem recarregar a página."],
 ["l15","📿","Amuleto do Commit Atômico","acessorio","raro",{PER:3,CAR:2},null,"Cada mudança no seu devido lugar."],
 ["l16","🪄","Varinha do Regex","arma","raro",{INT:5},"cajado","Encontra padrões onde ninguém vê."],
 ["l20","⚔️","Katana da Refatoração","arma","epico",{FOR:6,INT:4},"katana","Um corte limpo, zero efeitos colaterais."],
 ["l21","👑","Coroa de Fones Lofi","elmo","epico",{INT:6,CAR:3},null,"Beats relaxantes para estudar e evoluir."],
 ["l22","🧥","Manto do Deploy Silencioso","armadura","epico",{VIT:6,PER:4},null,"Sobe para produção sem ninguém perceber."],
 ["l23","🦾","Garras do Garbage Collector","luvas","epico",{FOR:7,VIT:3},null,"Recolhe tudo que não é mais referenciado."],
 ["l24","🥾","Grevas do Load Balancer","botas","epico",{AGI:6,FOR:4},null,"Distribui o peso igualmente entre as pernas."],
 ["l25","💍","Anel da Recursão","acessorio","epico",{INT:6,MAG:4},null,"Para entender este anel, entenda este anel."],
 ["l26","🔮","Orbe do Prompt Perfeito","acessorio","epico",{MAG:8,CAR:2},null,"A IA entende exatamente o que você quis dizer."],
 ["l30","🗡️","Lâmina Sombria do Kernel","arma","lendario",{FOR:9,INT:7},"katana","Forjada no ring 0. Corta qualquer processo."],
 ["l31","⛑️","Elmo do Arquiteto Ancestral","elmo","lendario",{INT:10,PER:6},null,"Enxerga o sistema inteiro de uma vez."],
 ["l32","🐉","Armadura do Dragão de Produção","armadura","lendario",{VIT:10,FOR:6},null,"Sobreviveu a mil deploys de sexta-feira."],
 ["l33","🥊","Manoplas do Compilador","luvas","lendario",{FOR:10,AGI:6},null,"Transforma ideias em binário com um soco."],
 ["l34","⚡","Botas do Zero Downtime","botas","lendario",{AGI:10,VIT:6},null,"Nunca param. Nem durante a migração."],
 ["l35","🧿","Olho do Oráculo Vetorial","acessorio","lendario",{MAG:10,PER:6},null,"Encontra o vizinho mais próximo em qualquer dimensão."],
 ["l17","🏹","Arco do Ping","arma","raro",{PER:4,AGI:2},"arco","Acerta o servidor do outro lado do mundo em 20 ms."],
 ["l18","🔱","Lança do Load Test","arma","raro",{FOR:4,VIT:2},"lanca","Perfura qualquer gargalo de performance."],
 ["l27","🌙","Foice do Deadline","arma","epico",{FOR:5,PER:5},"foice","Ceifa tarefas atrasadas antes da meia-noite."],
 ["l36","☄️","Arco Celeste do Streaming","arma","lendario",{PER:10,MAG:6},"arco","Cada flecha chega em tempo real, token por token."],
 ["l40","🌑","Espada do Monarca dos Bits","arma","mitico",{FOR:14,INT:11,MAG:5},"espada","Quem a empunha nunca mais vê um bug em produção."],
 ["l41","👤","Sombra Companheira","acessorio","mitico",{MAG:12,CAR:8,PER:5},null,"Uma sombra que revisa seu código enquanto você dorme."],
 ["l42","🏷️","Título: Aquele que Não Desiste","titulo","mitico",{INT:5,AGI:5,FOR:5,VIT:5,PER:5,MAG:5,CAR:5},null,"Para quem continua mesmo quando ninguém está olhando."]
];

/* ---------- presets de aparência (galeria do personagem) ---------- */
const PRESETS = [
  {nome:"Sombra",    cabelo:"#14121c", estilo:"espetado", casaco:"#1b1a24", roupa:"longo",   camisa:"#9aa0ad", calca:"#1c1c26", pele:"#f0c6a4", olhos:"#2a1f3a"},
  {nome:"Arcanista", cabelo:"#e5e7eb", estilo:"longo",    casaco:"#2e1065", roupa:"longo",   camisa:"#c4b5fd", calca:"#1e1b4b", pele:"#f6d5bd", olhos:"#7c3aed"},
  {nome:"Ronin",     cabelo:"#3b1d10", estilo:"rabo",     casaco:"#7f1d1d", roupa:"longo",   camisa:"#f5f5f4", calca:"#1c1917", pele:"#d6a47c", olhos:"#1c1917"},
  {nome:"Ciber",     cabelo:"#22d3ee", estilo:"espetado", casaco:"#0f172a", roupa:"jaqueta", camisa:"#f472b6", calca:"#111827", pele:"#c68863", olhos:"#22d3ee"},
  {nome:"Guardiã",   cabelo:"#f59e0b", estilo:"longo",    casaco:"#1e3a8a", roupa:"longo",   camisa:"#e2e8f0", calca:"#172554", pele:"#f0c6a4", olhos:"#1e40af"},
  {nome:"Caçadora",  cabelo:"#be123c", estilo:"rabo",     casaco:"#14532d", roupa:"jaqueta", camisa:"#a3a3a3", calca:"#1a2e05", pele:"#8d5a3b", olhos:"#14532d"},
  {nome:"Andarilho", cabelo:"#57534e", estilo:"capuz",    casaco:"#44403c", roupa:"longo",   camisa:"#a8a29e", calca:"#292524", pele:"#e0b48f", olhos:"#292524"}
];
const PELES = ["#f6d5bd","#f0c6a4","#e0b48f","#d6a47c","#c68863","#8d5a3b","#5c3a24"];

/* ---------- loja do Mercador Gorim (itens exclusivos, comprados com moedas) ---------- */
/* mesmo formato do LOOT + preço no fim. Estes itens NÃO caem como drop. */
const LOJA_ITENS = [
 ["s01","🧣","Cachecol do Mercador","acessorio","raro",{CAR:4,VIT:2},null,"Quentinho e com cheiro de especiarias.",150],
 ["s02","🎩","Chapéu do Explorador","elmo","raro",{PER:4,INT:2},null,"Para quem desbrava documentações desconhecidas.",180],
 ["s05","🏷️","Título: Freguês da Loja","titulo","raro",{CAR:6},null,"O mercador sabe seu nome e seu pedido.",250],
 ["s04","🥾","Botas de Viajante","botas","epico",{AGI:6,VIT:4},null,"Já andaram por todas as fases do roadmap.",380],
 ["s03","🏮","Lanterna Arcana","arma","epico",{MAG:6,INT:4},"cajado","Ilumina até o código legado mais escuro.",400],
 ["s06","⚔️","Montante do Mercenário","arma","lendario",{FOR:11,VIT:6},"espada","Uma lâmina enorme, paga com muito suor.",900]
];
const BAU_PRECO = 120;   /* Baú Misterioso: item aleatório do LOOT com sorte aumentada */
/* moedas ganhas: tópico 2 · "+ fundo" 3 · passo de projeto 5 · dia do sprint 20 · semana 30 · livro 40
   · item de chefe 50 · missão diária cumprida 25 */
