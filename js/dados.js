/* Conteúdo do roadmap: fases, projetos, sprint, livros. Editar aqui para mudar o estudo. */
/* ===================== DADOS ===================== */
const STACK = [
  ["Linguagem principal","TypeScript"],
  ["Front-end","React + Next.js (App Router)"],
  ["Estilo / UI","Tailwind CSS + shadcn/ui"],
  ["Back-end JS","Node.js + NestJS"],
  ["Back-end Java","Java 21/25 LTS + Spring Boot"],
  ["Banco","PostgreSQL (+ pgvector p/ IA)"],
  ["ORM","Prisma ou Drizzle / JPA + Hibernate"],
  ["Validação","Zod / Bean Validation"],
  ["Testes","Vitest, Playwright, JUnit 5, Testcontainers"],
  ["Infra","Docker, Compose, GitHub Actions"],
  ["Mensageria / cache","RabbitMQ + Redis"],
  ["IA","API de LLM, RAG, agentes, MCP, Spring AI"]
];

/* Modo intensivo: 8 h/dia, 6 dias por semana (1 dia leve de revisão) */
const TEMPO = [
  ["Semana 1","Fase 0A (3d) + início da 0B (3d)"],
  ["Semana 2","Fim da 0B (3d) + P0A (2d) + revisão (1d)"],
  ["Semana 3","Fase 0C — web pura (6d)"],
  ["Semana 4","P0B (1d) + P1 (2d) + Fase 1 SQL (3d)"],
  ["Semana 5","Fase 2 TS (3d) + P2 (2d) + Fase 3 IA (1d)"],
  ["Semana 6","Fase 3 IA (1d) + IA1 (1d) + Fase 4 Front (4d)"],
  ["Semana 7","Fase 4 Front (3d) + P4 (3d)"],
  ["Semana 8","Fase 5 NestJS (6d)"],
  ["Semana 9","Fase 5 (1d) + Fase 5B Arquitetura (4d) + revisão (1d)"],
  ["Semana 10","P5 (5d) + IA2 (1d)"],
  ["Semana 11","IA2 (1d) + Fase 6 Java (5d)"],
  ["Semana 12","Fase 6 Java/Spring (5d) + P3 (1d)"],
  ["Semana 13","P3 (1d) + P6 (5d)"],
  ["Semana 14","Fase 7 Testes/Docker/CI (5d) aplicada em P5 e P6 + revisão (1d)"],
  ["Semana 15","Fase 8 IA em produto (5d) + início do P7 (1d)"],
  ["Semana 16–17","P7 plataforma com Asaas (9d) + revisão (1d)"],
  ["Semana 18","P8 microsserviço Java (5d) + revisão (1d)"],
  ["Semana 19","P9 assistente RAG (5d) + revisão (1d)"],
  ["Semana 20","Fase 9 agentes/MCP (3d) + P10 (3d)"],
  ["Semana 21","P10 (1d) + polimento dos READMEs, deploys e vídeos (5d)"],
  ["Semana 22","Fase 10 carreira: currículo, LinkedIn, simulações de entrevista, candidaturas"],
  ["Semana 23–24 (opcional)","Fase 11 Machine Learning com Python (10d)"]
];

const ROTINA = [
  ["08:00 – 08:30","Revisão ativa","Flashcards (Anki) do que viu ontem + reler as anotações. Sem olhar a resposta antes."],
  ["08:30 – 10:30","Teoria nova","Documentação oficial primeiro, vídeo só para destravar. Anote com as suas palavras."],
  ["10:45 – 12:30","Prática guiada","Exercícios do tópico do dia. Digite tudo, nada de copiar e colar."],
  ["13:30 – 16:30","Projeto","Aplicar no projeto da vez o que estudou de manhã. Commits pequenos e frequentes."],
  ["16:30 – 17:15","Algoritmos","2 a 3 exercícios (Beecrowd/LeetCode/NeetCode). Cronometre."],
  ["17:15 – 17:45","Inglês técnico","Ler documentação ou artigo em inglês, sem tradutor sempre que possível."],
  ["17:45 – 18:00","Fechamento","Diário: o que aprendi, o que travou, o plano de amanhã. Criar os flashcards do dia."]
];

/* t = tópico, p = o que pesquisar */
const FASES = [
 {id:"f0a", nome:"Fase 0A — Base: como o computador e a internet funcionam", tempo:"2–3 semanas", ia:false,
  porque:"É a base da base. Saber o que acontece entre digitar uma URL e a página aparecer explica metade dos bugs que você vai enfrentar.",
  itens:[
   {t:"Como o computador funciona: CPU, memória RAM, disco, processos e threads", p:"como funciona um computador, processo vs thread, memória stack vs heap"},
   {t:"Sistema de arquivos, caminhos absolutos/relativos e permissões", p:"caminho absoluto vs relativo, permissões de arquivo linux"},
   {t:"Terminal no dia a dia: navegar, criar, mover, buscar arquivos, variáveis de ambiente, PATH", p:"comandos básicos terminal bash, o que é PATH, PowerShell vs Bash"},
   {t:"Representação de dados: binário, bytes, encoding (ASCII, UTF-8)", p:"binário explicado, utf-8 vs ascii, por que aparece caractere estranho"},
   {t:"Como a internet funciona: IP, portas, TCP vs UDP, roteadores", p:"como funciona a internet, tcp vs udp, o que é porta de rede"},
   {t:"DNS: do domínio ao IP", p:"como funciona o DNS, registros A CNAME"},
   {t:"O que acontece quando você digita uma URL e aperta Enter", p:"what happens when you type a url in the browser"},
   {t:"HTTP em profundidade: requisição/resposta, métodos, status codes, headers, cookies, cache", p:"http status codes, cookies vs localStorage, cache-control header"},
   {t:"HTTPS e TLS: certificado, criptografia em nível conceitual", p:"como funciona https tls handshake"},
   {t:"Cliente-servidor, APIs e formatos (JSON); o que é REST de verdade", p:"arquitetura cliente servidor, o que é API REST, restful constraints"},
   {t:"Como o navegador renderiza uma página: DOM, CSSOM, render, repaint", p:"critical rendering path, como o navegador renderiza"},
   {t:"Linux básico (WSL no Windows): servidores rodam Linux", p:"instalar wsl ubuntu, comandos linux essenciais"}
  ],
  links:[["CS50 (Harvard, grátis)","https://cs50.harvard.edu/x/"],["MDN — Como a web funciona","https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works"],["MDN — HTTP","https://developer.mozilla.org/pt-BR/docs/Web/HTTP"],["What happens when… (GitHub)","https://github.com/alex/what-happens-when"],["How DNS works (quadrinho)","https://howdns.works/"],["Linux Journey","https://linuxjourney.com/"],["WSL — Microsoft","https://learn.microsoft.com/pt-br/windows/wsl/install"]]
 },
 {id:"f0b", nome:"Fase 0B — Base: lógica, algoritmos e estruturas de dados", tempo:"4–5 semanas", ia:false,
  porque:"É o que separa quem copia código de quem resolve problemas. Também é o que cai em teste técnico e entrevista.",
  itens:[
   {t:"Lógica de programação: variáveis, condicionais, laços, funções (em JS)", p:"lógica de programação exercícios, algoritmos para iniciantes"},
   {t:"Decompor problemas: entrada → processamento → saída; pseudocódigo", p:"como resolver problemas de programação, pseudocódigo"},
   {t:"Recursão", p:"recursão explicada, recursão vs iteração"},
   {t:"Complexidade de algoritmos (Big O): O(1), O(n), O(n²), O(log n)", p:"big O notation explicado"},
   {t:"Arrays e strings: técnicas de dois ponteiros e janela deslizante", p:"two pointers technique, sliding window"},
   {t:"Hash map / Set: quando usar e por que são rápidos", p:"hash table como funciona"},
   {t:"Pilha, fila e lista ligada (implementar cada uma na mão)", p:"implementar pilha fila lista ligada javascript"},
   {t:"Busca binária e ordenação (bubble, merge, quick)", p:"binary search, merge sort explicado visual"},
   {t:"Árvores e grafos: conceito, BFS e DFS", p:"árvore binária de busca, bfs vs dfs"},
   {t:"Resolver 40+ exercícios fáceis (Beecrowd/LeetCode/Exercism) ao longo do ano", p:"beecrowd iniciante, exercism javascript"}
  ],
  links:[["CS50 (Harvard, grátis)","https://cs50.harvard.edu/x/"],["VisuAlgo (visualizar algoritmos)","https://visualgo.net/"],["NeetCode Roadmap","https://neetcode.io/roadmap"],["Exercism","https://exercism.org/"],["Beecrowd","https://judge.beecrowd.com/"],["roadmap.sh — Data Structures","https://roadmap.sh/datastructures-and-algorithms"]]
 },
 {id:"f0", nome:"Fase 0C — Base: fundamentos da web (Git, HTML, CSS, JavaScript)", tempo:"5–7 semanas", ia:false,
  porque:"Quem domina JavaScript puro, sem framework, aprende React, Next e Nest muito mais rápido.",
  itens:[
   {t:"Git: init, add, commit, branch, merge, rebase, resolver conflito", p:"git branch merge tutorial, resolver conflito git, git rebase vs merge"},
   {t:"GitHub: pull request, issues, fluxo de trabalho, conventional commits", p:"como abrir pull request, github flow, conventional commits"},
   {t:"HTML semântico, formulários e acessibilidade", p:"html semântico, formulários html validação, atributo alt acessibilidade"},
   {t:"CSS: seletores, especificidade, box model, posicionamento", p:"especificidade css, box model css, position relative absolute"},
   {t:"CSS: Flexbox, Grid, responsivo mobile first, variáveis CSS", p:"flexbox froggy, css grid garden, media queries mobile first, css custom properties"},
   {t:"JS: tipos, coerção, == vs ===, escopo, hoisting", p:"javascript coerção de tipos, escopo e hoisting"},
   {t:"JS: funções, closures e o this", p:"closures javascript explicado, this javascript"},
   {t:"JS: objetos, protótipos, classes e módulos (import/export)", p:"prototype javascript, classes javascript, es modules"},
   {t:"JS: arrays (map, filter, reduce, find), desestruturação, spread", p:"javascript array methods, destructuring spread"},
   {t:"JS: DOM e eventos (delegação, bubbling)", p:"manipulação do DOM, event delegation bubbling"},
   {t:"JS assíncrono: event loop, callbacks, Promises, async/await, fetch", p:"event loop javascript, async await fetch api, promise all"},
   {t:"Tratamento de erros e debug com DevTools (breakpoints)", p:"chrome devtools debugging breakpoints, try catch javascript"}
  ],
  links:[["MDN — Aprender","https://developer.mozilla.org/pt-BR/docs/Learn"],["javascript.info","https://javascript.info/"],["You Don't Know JS (livro grátis)","https://github.com/getify/You-Dont-Know-JS"],["Learn Git Branching","https://learngitbranching.js.org/?locale=pt_BR"],["Pro Git (PT-BR)","https://git-scm.com/book/pt-br/v2"],["Flexbox Froggy","https://flexboxfroggy.com/#pt-br"],["CSS Grid Garden","https://cssgridgarden.com/#pt-br"],["The Odin Project","https://www.theodinproject.com/"],["roadmap.sh Full Stack","https://roadmap.sh/full-stack"]]
 },
 {id:"f1", nome:"Fase 1 — SQL e PostgreSQL", tempo:"2–3 semanas", ia:false,
  porque:"Todo back-end conversa com banco. Saber SQL de verdade, sem depender do ORM, é diferencial em entrevista.",
  itens:[
   {t:"Instalar PostgreSQL (local) e um cliente visual (DBeaver ou pgAdmin)", p:"instalar postgresql windows, dbeaver conectar postgres"},
   {t:"Modelagem: tabelas, chave primária e estrangeira, relações 1:N e N:N", p:"modelagem de dados relacional, diagrama entidade relacionamento"},
   {t:"SELECT, WHERE, ORDER BY, LIMIT, GROUP BY, HAVING", p:"sql group by having exemplos"},
   {t:"JOINs (INNER, LEFT) e subqueries", p:"sql joins explicado visual"},
   {t:"INSERT, UPDATE, DELETE e transações (BEGIN/COMMIT/ROLLBACK)", p:"transações ACID postgres"},
   {t:"Normalização e índices", p:"normalização 1FN 2FN 3FN, índice postgres quando usar, EXPLAIN ANALYZE"}
  ],
  links:[["SQLBolt","https://sqlbolt.com/"],["PostgreSQL Tutorial (oficial)","https://www.postgresql.org/docs/current/tutorial.html"],["PG Exercises","https://pgexercises.com/"],["DBeaver","https://dbeaver.io/"]]
 },
 {id:"f2", nome:"Fase 2 — TypeScript", tempo:"2–3 semanas", ia:false,
  porque:"É a linguagem do front e do back na stack principal. Os tipos pegam bugs antes de rodar o código.",
  itens:[
   {t:"Instalar Node.js LTS e entender npm/pnpm e package.json", p:"node lts instalar, npm vs pnpm, package.json scripts"},
   {t:"Tipos primitivos, type vs interface, union e literal types", p:"typescript type vs interface, union types"},
   {t:"Funções tipadas, objetos opcionais e readonly", p:"typescript optional properties readonly"},
   {t:"Generics", p:"typescript generics explicado"},
   {t:"Narrowing e type guards", p:"typescript narrowing, type guard"},
   {t:"Utility types: Partial, Pick, Omit, Record", p:"typescript utility types"},
   {t:"tsconfig com strict e módulos ESM (import/export)", p:"tsconfig strict mode, ESM vs CommonJS"}
  ],
  links:[["TypeScript Handbook","https://www.typescriptlang.org/docs/handbook/intro.html"],["TS Playground","https://www.typescriptlang.org/play"],["Total TypeScript","https://www.totaltypescript.com/"],["Node.js — Learn","https://nodejs.org/en/learn"]]
 },
 {id:"f3", nome:"Fase 3 — IA: fundamentos e uso como dev", tempo:"2–3 semanas (em paralelo)", ia:true,
  porque:"Em 2027 todo dev trabalha com IA. Entender como um LLM funciona evita usar errado e ajuda a revisar o código que ele gera.",
  itens:[
   {t:"O que é um LLM: tokens, janela de contexto, temperatura, alucinação", p:"como funciona um LLM, o que são tokens, context window, alucinação IA"},
   {t:"Redes neurais e transformers em nível conceitual (sem matemática pesada)", p:"transformer attention explicado, 3blue1brown neural networks"},
   {t:"Engenharia de prompt: papel, contexto, exemplos (few-shot), formato de saída", p:"prompt engineering guide, few-shot prompting, chain of thought"},
   {t:"IA como par de programação: Claude Code, Copilot, Cursor. Peça explicação e revisão, não só código", p:"claude code tutorial, boas práticas programar com IA"},
   {t:"Revisar código gerado: ler linha a linha, testar, desconfiar de libs inventadas", p:"riscos código gerado por IA, package hallucination"},
   {t:"Modelos locais com Ollama (rodar um LLM no seu PC)", p:"ollama instalar, modelos open source llama qwen"},
   {t:"Ética e limites: privacidade de dados, viés, direitos autorais", p:"ética em IA, LGPD e IA"}
  ],
  links:[["Anthropic Academy (cursos grátis)","https://anthropic.skilljar.com/"],["Anthropic Courses (GitHub)","https://github.com/anthropics/courses"],["Guia de Prompt Engineering (Claude)","https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview"],["3Blue1Brown — Redes Neurais","https://www.3blue1brown.com/topics/neural-networks"],["Claude Code — docs","https://docs.claude.com/en/docs/claude-code/overview"],["Ollama","https://ollama.com/"]]
 },
 {id:"f4", nome:"Fase 4 — Front-end: React + Next.js + Tailwind", tempo:"5–7 semanas", ia:false,
  porque:"React/Next continua dominando as vagas de front. O Next ainda resolve rotas, SSR e deploy.",
  itens:[
   {t:"React: componentes, props, estado (useState) e eventos", p:"react useState tutorial, props vs state"},
   {t:"useEffect: quando usar e quando NÃO usar", p:"you might not need an effect react"},
   {t:"Listas, keys e formulários (React Hook Form + Zod)", p:"react hook form zod resolver"},
   {t:"Next.js App Router: rotas, layouts, páginas dinâmicas", p:"next.js app router dynamic routes, layout.tsx"},
   {t:"Server Components vs Client Components; Server Actions", p:"react server components explicado, next server actions"},
   {t:"Buscar dados e cache no Next; loading.tsx e error.tsx", p:"next.js data fetching caching, loading ui"},
   {t:"Tailwind: utilitários, responsivo, dark mode", p:"tailwind responsive design, tailwind dark mode"},
   {t:"shadcn/ui: instalar e compor componentes", p:"shadcn ui instalar next"},
   {t:"Estado vindo do servidor com TanStack Query (quando faz sentido)", p:"tanstack query vs server components"},
   {t:"Acessibilidade e performance (Lighthouse)", p:"lighthouse score, acessibilidade react aria"}
  ],
  links:[["React (PT-BR)","https://pt-br.react.dev/learn"],["Next.js Learn","https://nextjs.org/learn"],["Next.js Docs","https://nextjs.org/docs"],["Tailwind CSS","https://tailwindcss.com/docs"],["shadcn/ui","https://ui.shadcn.com/docs"],["React Hook Form","https://react-hook-form.com/"],["Zod","https://zod.dev/"],["TanStack Query","https://tanstack.com/query/latest"]]
 },
 {id:"f5", nome:"Fase 5 — Back-end: Node.js + NestJS + Prisma", tempo:"5–7 semanas", ia:false,
  porque:"O NestJS ensina arquitetura (módulos, injeção de dependência, camadas), que é o que mais se avalia em teste técnico.",
  itens:[
   {t:"Node: módulos, scripts e variáveis de ambiente (.env)", p:"node dotenv, variáveis de ambiente boas práticas"},
   {t:"NestJS: módulos, controllers, providers e injeção de dependência", p:"nestjs modules controllers providers, injeção de dependência"},
   {t:"DTOs e validação (class-validator ou Zod com pipe)", p:"nestjs validation pipe, nestjs zod"},
   {t:"Prisma: schema, migrations, relações e seed", p:"prisma migrate dev, prisma relations, prisma seed"},
   {t:"Arquitetura em camadas: controller → service → repository", p:"clean architecture nestjs, separação de responsabilidades"},
   {t:"Autenticação: hash de senha (argon2/bcrypt), JWT access + refresh, guards", p:"nestjs jwt auth guard, refresh token rotation"},
   {t:"Erros e logs: exception filters, logger", p:"nestjs exception filter, structured logging"},
   {t:"Documentar a API com Swagger (@nestjs/swagger)", p:"nestjs swagger setup"},
   {t:"Segurança: CORS, rate limit, helmet, OWASP Top 10", p:"owasp top 10 explicado, nestjs throttler"},
   {t:"Redis para cache (básico)", p:"redis cache aside pattern, nestjs cache manager redis"}
  ],
  links:[["NestJS Docs","https://docs.nestjs.com/"],["Prisma Docs","https://www.prisma.io/docs"],["Drizzle ORM","https://orm.drizzle.team/docs/overview"],["JWT — introdução","https://jwt.io/introduction"],["OWASP Top 10","https://owasp.org/www-project-top-ten/"],["Redis Docs","https://redis.io/docs/latest/"]]
 },
 {id:"f5b", nome:"Fase 5B — Base de engenharia: arquitetura, design e boas práticas", tempo:"3–4 semanas (e revisitar sempre)", ia:false,
  porque:"É a estrutura que sustenta qualquer stack. Frameworks mudam, mas camadas, SOLID, padrões e design de API valem para Nest, Spring ou o que vier.",
  itens:[
   {t:"POO de verdade: encapsulamento, abstração, herança, polimorfismo; composição em vez de herança", p:"4 pilares orientação a objetos, composition over inheritance"},
   {t:"Clean Code: nomes, funções pequenas, comentários úteis, DRY, KISS, YAGNI", p:"clean code resumo, dry kiss yagni"},
   {t:"SOLID com exemplos práticos", p:"solid explicado com exemplos typescript java"},
   {t:"Padrões de projeto essenciais: Strategy, Factory, Adapter, Observer, Repository, Decorator", p:"design patterns refactoring guru"},
   {t:"Injeção de dependência e inversão de controle: por que os frameworks usam", p:"dependency injection explicado sem framework"},
   {t:"Arquiteturas: MVC, em camadas, Clean Architecture e Hexagonal (ports & adapters)", p:"clean architecture explicado, arquitetura hexagonal"},
   {t:"Organizar por funcionalidade (feature/módulo) vs por tipo de arquivo", p:"package by feature vs package by layer"},
   {t:"DDD básico: entidades, value objects, agregados, linguagem ubíqua", p:"ddd para iniciantes, value object"},
   {t:"Design de API REST: recursos, verbos, status, paginação, versionamento, idempotência, erros padronizados", p:"rest api design best practices, problem details rfc 9457"},
   {t:"Modelagem de dados para o domínio: integridade, transações, concorrência (locks)", p:"optimistic vs pessimistic locking, race condition banco"},
   {t:"Monólito modular vs microsserviços: quando cada um faz sentido", p:"modular monolith vs microservices"},
   {t:"System design introdutório: cache, filas, escala horizontal, load balancer, CAP", p:"system design primer, teorema CAP"},
   {t:"Segurança por design: autenticação vs autorização, princípio do menor privilégio, validação de entrada", p:"authentication vs authorization, least privilege"},
   {t:"Documentar decisões: README técnico, diagramas C4 e ADRs", p:"modelo c4 diagrama, architecture decision record"},
   {t:"Refatoração com segurança: testes antes, passos pequenos", p:"refactoring techniques, code smells"}
  ],
  links:[["Refactoring Guru (padrões e refatoração)","https://refactoring.guru/pt-br"],["System Design Primer","https://github.com/donnemartin/system-design-primer"],["Modelo C4","https://c4model.com/"],["Martin Fowler — artigos","https://martinfowler.com/"],["Microsoft — boas práticas de API REST","https://learn.microsoft.com/pt-br/azure/architecture/best-practices/api-design"],["ADR (GitHub)","https://adr.github.io/"],["roadmap.sh Software Design","https://roadmap.sh/software-design-architecture"]]
 },
 {id:"f6", nome:"Fase 6 — Java + Spring Boot (a cartada extra)", tempo:"6–8 semanas", ia:false,
  porque:"No Brasil, bancos, fintechs e empresas grandes rodam Java/Spring. Ter Java no portfólio abre um segundo mercado inteiro.",
  itens:[
   {t:"Instalar o JDK LTS (21 ou 25) e o IntelliJ IDEA Community", p:"instalar jdk 21 windows, intellij community"},
   {t:"Java base: tipos, classes, objetos, encapsulamento, herança, interfaces", p:"orientação a objetos java, interface vs classe abstrata"},
   {t:"Collections (List, Map, Set), Generics, Streams e lambdas", p:"java streams api exemplos, java collections"},
   {t:"Exceções, Optional e records", p:"java records, java optional boas práticas, checked vs unchecked exceptions"},
   {t:"Maven (ou Gradle): dependências e build", p:"maven pom.xml explicado, maven lifecycle"},
   {t:"Spring Boot: start.spring.io, estrutura e application.yml", p:"spring initializr, spring boot application properties"},
   {t:"Spring Web: @RestController, mapeamentos e ResponseEntity", p:"spring boot rest controller, ResponseEntity"},
   {t:"IoC e injeção de dependência (@Service, @Component, beans)", p:"spring ioc container, injeção por construtor"},
   {t:"Spring Data JPA + Hibernate: entidades, repositórios, relacionamentos", p:"spring data jpa relationships, problema N+1 hibernate"},
   {t:"Migrations com Flyway", p:"flyway spring boot migrations"},
   {t:"Bean Validation (@Valid) e erros globais com @RestControllerAdvice", p:"spring validation, RestControllerAdvice"},
   {t:"Spring Security com JWT e perfis (roles)", p:"spring security jwt 6, SecurityFilterChain"},
   {t:"Testes: JUnit 5, Mockito e Testcontainers", p:"junit 5 mockito spring boot test, testcontainers postgres"},
   {t:"Documentar com springdoc-openapi (Swagger)", p:"springdoc openapi spring boot 3"}
  ],
  links:[["dev.java — Learn","https://dev.java/learn/"],["Spring Guides","https://spring.io/guides"],["Spring Initializr","https://start.spring.io/"],["Spring Boot Docs","https://docs.spring.io/spring-boot/index.html"],["Spring Security","https://docs.spring.io/spring-security/reference/index.html"],["Baeldung","https://www.baeldung.com/"],["Flyway","https://documentation.red-gate.com/flyway"],["JUnit 5","https://junit.org/junit5/docs/current/user-guide/"],["Mockito","https://site.mockito.org/"],["Testcontainers","https://testcontainers.com/"],["springdoc","https://springdoc.org/"],["roadmap.sh Java","https://roadmap.sh/java"],["roadmap.sh Spring Boot","https://roadmap.sh/spring-boot"]]
 },
 {id:"f7", nome:"Fase 7 — Testes, Docker, CI/CD e Deploy", tempo:"3–4 semanas", ia:false,
  porque:"Projeto com teste, Docker e pipeline passa a impressão de quem já trabalha no mercado.",
  itens:[
   {t:"Pirâmide de testes: unitário, integração, e2e", p:"pirâmide de testes, test doubles mock stub"},
   {t:"Vitest no TypeScript e Supertest para testar a API Nest", p:"vitest guide, nestjs e2e supertest"},
   {t:"Playwright: testes e2e do front", p:"playwright tutorial"},
   {t:"Docker: imagem, container, Dockerfile, volumes, multi-stage", p:"dockerfile multi stage node, docker volumes"},
   {t:"Docker Compose: app + postgres + redis + rabbitmq", p:"docker compose postgres redis"},
   {t:"GitHub Actions: lint + testes + build a cada PR", p:"github actions node ci, github actions maven"},
   {t:"Deploy: front na Vercel, APIs no Railway/Render/Fly.io, banco gerenciado (Neon/Supabase)", p:"deploy nestjs railway, deploy spring boot render"},
   {t:"Segredos e variáveis de ambiente em produção", p:"github secrets, 12 factor app config"},
   {t:"Observabilidade básica: logs, health check, métricas", p:"spring boot actuator, health check endpoint"}
  ],
  links:[["Vitest","https://vitest.dev/guide/"],["Playwright","https://playwright.dev/docs/intro"],["Docker — Get Started","https://docs.docker.com/get-started/"],["Docker Compose","https://docs.docker.com/compose/"],["GitHub Actions (PT)","https://docs.github.com/pt/actions"],["Vercel","https://vercel.com/docs"],["Railway","https://docs.railway.com/"],["Render","https://render.com/docs"],["Neon","https://neon.com/docs"],["Supabase","https://supabase.com/docs"]]
 },
 {id:"f8", nome:"Fase 8 — IA em produto: APIs de LLM, RAG e embeddings", tempo:"3–4 semanas", ia:true,
  porque:"Saber colocar IA dentro de um sistema real (com custo, segurança e testes) já está virando requisito de vaga.",
  itens:[
   {t:"Chamar uma API de LLM pelo back-end; a chave nunca vai para o front", p:"anthropic api quickstart, por que não expor api key no frontend"},
   {t:"Mensagens, system prompt e parâmetros (max tokens, temperatura)", p:"messages api system prompt"},
   {t:"Streaming da resposta até o front (SSE)", p:"server sent events streaming llm, vercel ai sdk useChat"},
   {t:"Saída estruturada em JSON validada com Zod / records", p:"structured output llm json schema, validar resposta llm zod"},
   {t:"Tool use (function calling): o modelo chama funções do seu sistema", p:"tool use llm function calling exemplo"},
   {t:"Embeddings e busca semântica com pgvector", p:"o que são embeddings, pgvector cosine similarity"},
   {t:"RAG: chunking, indexação, recuperação e citação da fonte", p:"retrieval augmented generation tutorial, chunking strategies"},
   {t:"Spring AI: o mesmo conceito no ecossistema Java", p:"spring ai chat client, spring ai vector store pgvector"},
   {t:"Custos e limites: contar tokens, cache de prompt, rate limit", p:"prompt caching, llm cost optimization"},
   {t:"Segurança em LLM: prompt injection, vazamento de dados, OWASP LLM Top 10", p:"prompt injection exemplos, owasp top 10 llm"}
  ],
  links:[["Claude API — docs","https://docs.claude.com/en/docs/get-started"],["Vercel AI SDK","https://ai-sdk.dev/docs"],["Spring AI","https://docs.spring.io/spring-ai/reference/"],["pgvector","https://github.com/pgvector/pgvector"],["OWASP GenAI / LLM Top 10","https://genai.owasp.org/"]]
 },
 {id:"f9", nome:"Fase 9 — IA avançada: agentes, MCP e avaliação (evals)", tempo:"2–3 semanas", ia:true,
  porque:"Agentes e MCP são a fronteira em 2026/2027. Quem sabe construir e, principalmente, medir a qualidade disso se destaca.",
  itens:[
   {t:"O que é um agente: loop de raciocínio, ferramentas e memória", p:"ai agent loop explicado, building effective agents anthropic"},
   {t:"Padrões: workflow fixo vs agente autônomo (quando usar cada um)", p:"agentic workflows patterns, prompt chaining routing"},
   {t:"MCP (Model Context Protocol): criar um servidor MCP que expõe dados do seu sistema", p:"model context protocol server typescript, mcp tools resources"},
   {t:"Evals: montar um conjunto de testes para as respostas da IA e medir a taxa de acerto", p:"llm evals tutorial, llm as a judge"},
   {t:"Observabilidade de IA: log de prompts, latência, custo por requisição", p:"llm observability, tracing llm calls"},
   {t:"Guardrails: validação de entrada e saída, humano no loop para ações sensíveis", p:"llm guardrails, human in the loop agents"}
  ],
  links:[["Building effective agents (Anthropic)","https://www.anthropic.com/engineering/building-effective-agents"],["Model Context Protocol","https://modelcontextprotocol.io/"],["Claude Agent SDK","https://docs.claude.com/en/docs/agent-sdk/overview"],["Anthropic Courses (GitHub)","https://github.com/anthropics/courses"]]
 },
 {id:"f10", nome:"Fase 10 — Carreira e portfólio", tempo:"contínuo", ia:false,
  porque:"Código bom que ninguém vê não gera entrevista. Apresentação também é parte do trabalho.",
  itens:[
   {t:"README de cada projeto: objetivo, stack, prints/GIF, como rodar, decisões técnicas", p:"readme profissional github exemplo"},
   {t:"GitHub organizado: repositórios fixados e README de perfil", p:"github profile readme"},
   {t:"LinkedIn com os projetos e posts curtos sobre o que aprendeu", p:"linkedin para desenvolvedor júnior"},
   {t:"Saber explicar a arquitetura do projeto principal em 5 minutos", p:"como apresentar projeto em entrevista técnica"},
   {t:"Algoritmos leves: 2 exercícios fáceis por semana", p:"beecrowd iniciante, leetcode easy"},
   {t:"Inglês técnico: ler as documentações em inglês", p:"inglês para programadores"}
  ],
  links:[["Beecrowd","https://judge.beecrowd.com/"],["LeetCode","https://leetcode.com/"],["Choose a License","https://choosealicense.com/"]]
 },
 {id:"f11", nome:"Fase 11 (opcional) — Machine Learning com Python", tempo:"6–8 semanas", ia:true,
  porque:"Não é obrigatório para fullstack, mas entender como os modelos são treinados te dá uma visão que pouca gente da web tem.",
  itens:[
   {t:"Python básico + ambiente virtual (venv/uv) + Jupyter", p:"python para iniciantes, uv python, jupyter notebook"},
   {t:"NumPy e Pandas: manipular dados", p:"pandas tutorial dataframe"},
   {t:"Matemática essencial: vetores, matrizes, derivada (intuição), probabilidade", p:"álgebra linear para machine learning, khan academy"},
   {t:"ML clássico com scikit-learn: regressão, classificação, treino/teste, métricas", p:"scikit-learn tutorial, overfitting, precision recall"},
   {t:"Redes neurais com PyTorch: treinar um modelo pequeno", p:"pytorch beginner tutorial"},
   {t:"Hugging Face: usar e ajustar modelos prontos", p:"hugging face transformers pipeline, fine tuning"}
  ],
  links:[["Google ML Crash Course","https://developers.google.com/machine-learning/crash-course"],["fast.ai","https://course.fast.ai/"],["Hugging Face Learn","https://huggingface.co/learn"],["Karpathy — Zero to Hero","https://karpathy.ai/zero-to-hero.html"],["scikit-learn","https://scikit-learn.org/stable/getting_started.html"],["PyTorch Tutorials","https://pytorch.org/tutorials/"]]
 }
];

const NIVEIS = [
 {n:1, cls:"n1", nome:"Nível 1 — Iniciante", quando:"Depois das Fases 0A, 0B, 0C, 1, 2 e 3. Os projetos P0A e P0B são de base: não pule."},
 {n:2, cls:"n2", nome:"Nível 2 — Intermediário", quando:"Depois das Fases 4, 5, 5B e 6"},
 {n:3, cls:"n3", nome:"Nível 3 — Avançado (projeto principal)", quando:"Depois das Fases 7, 8 e 9"}
];

const PROJETOS = [
 /* ---------- NÍVEL 1 ---------- */
 {id:"p0a", nivel:1, nome:"P0A — Biblioteca de estruturas de dados", stack:"JavaScript (depois TypeScript) · Node · testes",
  objetivo:"Implementar na mão as estruturas que os frameworks usam por baixo. É o melhor treino de lógica e de base que existe.",
  passos:[
   {t:"Criar o repositório e um projeto Node com um runner de testes", p:"node test runner, npm init"},
   {t:"Implementar uma Pilha (push, pop, peek) e testar", p:"stack data structure implementation"},
   {t:"Implementar uma Fila e uma Lista ligada", p:"queue linked list implementation javascript"},
   {t:"Implementar um Hash Map simples (com tratamento de colisão)", p:"hash map implementation collision chaining"},
   {t:"Implementar busca binária e merge sort", p:"binary search implementation, merge sort implementation"},
   {t:"Implementar uma árvore binária de busca (inserir, buscar, percorrer)", p:"binary search tree insert traversal"},
   {t:"Anotar o Big O de cada operação no README", p:"big o cheat sheet"},
   {t:"Reescrever tudo em TypeScript com generics (depois da Fase 2)", p:"typescript generic class"}
  ],
  entrega:"Repositório com testes e uma tabela de complexidade no README."},
 {id:"p0b", nivel:1, nome:"P0B — Servidor HTTP do zero (sem framework)", stack:"Node.js puro (módulo http) · JSON em arquivo",
  objetivo:"Entender o que o Express, o Nest e o Spring fazem por você: rotas, parse do corpo, status, headers.",
  passos:[
   {t:"Subir um servidor com o módulo nativo http do Node e responder \"ok\"", p:"node http createServer"},
   {t:"Inspecionar a requisição: método, URL, headers (logar no terminal)", p:"node http request object"},
   {t:"Criar um roteador próprio (GET/POST/PUT/DELETE em /tarefas)", p:"node http routing without express"},
   {t:"Ler o corpo JSON da requisição (streams)", p:"node read request body stream"},
   {t:"Responder com os status corretos (200, 201, 400, 404, 500) e Content-Type", p:"http status codes rest api"},
   {t:"Persistir em arquivo JSON (fs/promises)", p:"node fs promises writeFile"},
   {t:"Separar em camadas: rotas → controller → service → repositório", p:"layered architecture node"},
   {t:"Testar com curl, Insomnia ou Bruno e comparar com o mesmo CRUD em Express", p:"curl post json, bruno api client"}
  ],
  entrega:"Repositório + README explicando o que um framework abstrai."},
 {id:"p1", nivel:1, nome:"P1 — Portfólio pessoal", stack:"HTML · CSS · JS · Git · GitHub Pages",
  objetivo:"Seu cartão de visitas. É onde os outros projetos vão aparecer.",
  passos:[
   {t:"Criar o repositório \"portfolio\" no GitHub e clonar na máquina", p:"criar repositório github, git clone"},
   {t:"Rascunhar as seções no papel ou no Figma: início, sobre, projetos, contato", p:"wireframe portfolio desenvolvedor"},
   {t:"Montar a estrutura com HTML semântico", p:"estrutura html5 semântica"},
   {t:"Estilizar com Flexbox/Grid, começando pelo celular", p:"mobile first css, css grid cards"},
   {t:"Modo escuro com JS, salvando a escolha no localStorage", p:"toggle dark mode localStorage"},
   {t:"Formulário de contato funcionando via Formspree", p:"formspree html form"},
   {t:"Publicar no GitHub Pages", p:"github pages deploy"},
   {t:"Rodar o Lighthouse e chegar a 90+ em tudo", p:"lighthouse chrome devtools"}
  ],
  entrega:"Link público + README com print."},
 {id:"p2", nivel:1, nome:"P2 — Simulador de juros compostos", stack:"TypeScript · Vite · Vitest · Chart.js",
  objetivo:"Treinar TypeScript com regra de negócio real e escrever o primeiro teste automatizado.",
  passos:[
   {t:"Criar o projeto com Vite no template vanilla-ts", p:"vite vanilla-ts"},
   {t:"Modelar o tipo da simulação: aporte inicial, aporte mensal, taxa, meses", p:"typescript type objeto"},
   {t:"Escrever a função de cálculo pura, separada da tela", p:"funções puras javascript, fórmula juros compostos aporte mensal"},
   {t:"Testar a função com Vitest (casos normais e extremos)", p:"vitest primeiros passos"},
   {t:"Tela: formulário + tabela mês a mês", p:"gerar tabela dinâmica DOM"},
   {t:"Gráfico de evolução com Chart.js", p:"chart.js line chart"},
   {t:"Salvar as simulações no localStorage", p:"localStorage JSON.stringify"},
   {t:"Deploy na Vercel ou na Netlify", p:"deploy vite vercel"}
  ],
  entrega:"App online + testes passando + README."},
 {id:"p3", nivel:1, nome:"P3 — Gerenciador de tarefas em Java (console)", stack:"Java · Maven · JUnit 5",
  objetivo:"Primeiro contato com Java e orientação a objetos. Faça depois dos 5 primeiros tópicos da Fase 6.",
  passos:[
   {t:"Criar um projeto Maven no IntelliJ", p:"intellij novo projeto maven"},
   {t:"Criar a Tarefa como record ou classe (título, prioridade, concluída)", p:"java record vs class"},
   {t:"Menu no console com Scanner (adicionar, listar, concluir, remover)", p:"java scanner menu console"},
   {t:"Guardar em List e filtrar/ordenar com Streams", p:"java stream filter sorted"},
   {t:"Salvar e ler em arquivo JSON com Jackson", p:"jackson objectmapper ler escrever arquivo"},
   {t:"Tratar entradas inválidas com exceções", p:"java try catch exceção personalizada"},
   {t:"Testes JUnit 5 para as regras de negócio", p:"junit 5 assertions"},
   {t:"README explicando como rodar (mvn package e java -jar)", p:"maven gerar jar executável"}
  ],
  entrega:"Repositório com testes e instruções."},
 {id:"ia1", nivel:1, ia:true, nome:"IA1 — Chat no terminal com API de LLM", stack:"TypeScript · Node · API de LLM (ou Ollama local)",
  objetivo:"Entender na prática mensagens, contexto, tokens e custo.",
  passos:[
   {t:"Criar a conta na plataforma da API e gerar uma chave; guardar no .env (nunca commitar)", p:"anthropic console api key, gitignore .env"},
   {t:"Projeto Node + TS que lê o que você digita no terminal", p:"node readline typescript"},
   {t:"Enviar a mensagem para a API e mostrar a resposta", p:"anthropic typescript sdk messages create"},
   {t:"Guardar o histórico para a conversa ter contexto", p:"llm conversation history messages array"},
   {t:"Adicionar um system prompt com personalidade (ex.: tutor de programação)", p:"system prompt exemplos"},
   {t:"Mostrar a resposta em streaming, letra por letra", p:"anthropic sdk streaming typescript"},
   {t:"Mostrar os tokens usados e o custo estimado de cada mensagem", p:"usage input_tokens output_tokens, preço por milhão de tokens"},
   {t:"Variante: trocar para um modelo local com Ollama e comparar", p:"ollama api node"}
  ],
  entrega:"Repositório + GIF do chat funcionando no README."},

 /* ---------- NÍVEL 2 ---------- */
 {id:"p4", nivel:2, nome:"P4 — Catálogo de filmes", stack:"Next.js · TypeScript · Tailwind · shadcn/ui",
  objetivo:"Dominar o App Router, os Server Components e o consumo de API externa.",
  passos:[
   {t:"Criar o app com create-next-app (TS + Tailwind + App Router)", p:"create-next-app"},
   {t:"Criar a conta na TMDB, gerar a chave e guardar no .env.local", p:"tmdb api key, next.js environment variables"},
   {t:"Home com os filmes populares (Server Component)", p:"next fetch server component"},
   {t:"Rota dinâmica /filme/[id] com os detalhes", p:"next dynamic route params"},
   {t:"Busca com debounce (Client Component)", p:"debounce react hook"},
   {t:"Estados de carregamento e erro (loading.tsx, error.tsx)", p:"next loading error ui"},
   {t:"Favoritos salvos no localStorage", p:"useEffect localStorage next hydration"},
   {t:"Refatorar a interface usando shadcn/ui", p:"shadcn card dialog"},
   {t:"Deploy na Vercel + Lighthouse", p:"deploy next vercel"}
  ],
  entrega:"App online + README com prints."},
 {id:"p5", nivel:2, nome:"P5 — API de finanças pessoais", stack:"NestJS · Prisma · PostgreSQL · JWT · Swagger",
  objetivo:"Uma API REST completa, com autenticação e regras de negócio, do jeito que se faz em empresa.",
  passos:[
   {t:"Criar o projeto com nest new e subir o Postgres", p:"nest cli new project"},
   {t:"Desenhar o diagrama ER: Usuário, Conta, Categoria, Transação", p:"dbdiagram.io"},
   {t:"Schema do Prisma + migrations + seed", p:"prisma schema relations, prisma seed"},
   {t:"Módulo users: cadastro com senha em hash", p:"argon2 node"},
   {t:"Módulo auth: login com JWT + guard nas rotas", p:"nestjs passport jwt"},
   {t:"CRUD de transações, onde cada usuário só vê as próprias", p:"autorização por dono do recurso, IDOR"},
   {t:"Validação de DTOs + filtro global de erros", p:"nestjs global pipes filters"},
   {t:"Endpoint de resumo mensal (totais por categoria)", p:"prisma groupBy aggregate"},
   {t:"Paginação e filtro por período", p:"paginação cursor vs offset"},
   {t:"Swagger em /docs", p:"nestjs swagger decorators"},
   {t:"Testes unitários dos services + e2e com Supertest", p:"nestjs testing module"},
   {t:"(Opcional) Front em Next consumindo a API", p:"next fetch com bearer token"}
  ],
  entrega:"API documentada, testada, com README e collection de requisições."},
 {id:"p6", nivel:2, nome:"P6 — API de estoque e pedidos", stack:"Java · Spring Boot · JPA · Flyway · Security · Testcontainers",
  objetivo:"Mostrar que você entrega um back-end Java profissional. É a vitrine do Spring no portfólio.",
  passos:[
   {t:"Gerar no start.spring.io: Web, JPA, Validation, PostgreSQL, Flyway, Security", p:"spring initializr dependências"},
   {t:"Configurar o application.yml com o Postgres", p:"spring datasource postgres yml"},
   {t:"Entidades Produto, Pedido e ItemPedido com relacionamentos", p:"jpa onetomany manytoone"},
   {t:"Migrations no Flyway (V1__criar_tabelas.sql...)", p:"flyway naming convention"},
   {t:"Camadas: Repository → Service → Controller", p:"spring boot layered architecture"},
   {t:"DTOs com records (não expor as entidades)", p:"spring boot dto record, mapstruct"},
   {t:"Bean Validation + @RestControllerAdvice com erros padronizados", p:"problem details rfc 7807 spring"},
   {t:"Regra: baixar o estoque ao confirmar o pedido, com @Transactional", p:"spring transactional rollback, optimistic locking jpa"},
   {t:"Spring Security + JWT com perfis ADMIN e USER", p:"spring security jwt roles"},
   {t:"Swagger com springdoc", p:"springdoc swagger-ui"},
   {t:"Testes: JUnit + Mockito nos services; Testcontainers na integração", p:"testcontainers spring boot postgres"},
   {t:"Dockerfile multi-stage", p:"dockerfile spring boot multi stage"}
  ],
  entrega:"API Java completa, com testes, Docker e README explicando as decisões."},
 {id:"ia2", nivel:2, ia:true, nome:"IA2 — Categorização automática de transações", stack:"NestJS (P5) + API de LLM · saída estruturada",
  objetivo:"Colocar IA dentro de uma API real: o usuário escreve \"ifood 45,90\" e o sistema categoriza sozinho.",
  passos:[
   {t:"Criar um módulo ai no NestJS que encapsula as chamadas ao LLM", p:"nestjs custom provider service"},
   {t:"Prompt que recebe a descrição + a lista de categorias do usuário", p:"prompt classificação few-shot"},
   {t:"Exigir resposta em JSON (categoria, confiança) e validar com Zod", p:"structured output json schema llm"},
   {t:"Fallback: se a confiança for baixa ou der erro, deixar como \"A revisar\"", p:"fallback llm erro timeout"},
   {t:"Cache das descrições repetidas (Redis) para não pagar duas vezes", p:"cache respostas llm redis"},
   {t:"Montar 30 exemplos com a resposta certa e medir a taxa de acerto (primeiro eval)", p:"avaliação classificador accuracy"},
   {t:"Testes com o LLM mockado (sem chamar a API de verdade)", p:"mock api externa testes"},
   {t:"Documentar no README o custo médio por transação", p:"calcular custo tokens"}
  ],
  entrega:"Feature integrada ao P5 + relatório de acerto no README."},

 /* ---------- NÍVEL 3 ---------- */
 {id:"p7", nivel:3, nome:"P7 — Plataforma de vendas com pagamentos (Asaas sandbox)", stack:"Next.js · NestJS · PostgreSQL · Prisma · Asaas · Docker · GitHub Actions",
  objetivo:"O projeto principal do portfólio: pagamento de verdade em ambiente de testes, com webhooks e deploy.",
  passos:[
   {t:"Escrever o escopo do MVP no README: catálogo, checkout, PIX/boleto/cartão, área do cliente", p:"como definir mvp"},
   {t:"Monorepo com pnpm workspaces ou Turborepo (web + api)", p:"turborepo next nest"},
   {t:"Criar a conta no sandbox do Asaas e gerar a chave (guardada só no .env)", p:"asaas sandbox api key"},
   {t:"API: módulo de clientes integrado ao endpoint de clientes do Asaas", p:"asaas api criar cliente"},
   {t:"Módulo de cobranças: criar a cobrança e salvar o status no seu banco", p:"asaas api criar cobrança pix"},
   {t:"Webhook: receber os eventos, validar o token e garantir idempotência", p:"asaas webhook, idempotência webhook"},
   {t:"Testar o webhook no localhost com um túnel (ngrok ou cloudflared)", p:"ngrok expor localhost, cloudflare tunnel"},
   {t:"Front: checkout, página de status do pagamento e área do cliente", p:"next checkout flow ux"},
   {t:"Autenticação completa (Auth.js / Better Auth ou JWT do Nest)", p:"authjs next, better auth"},
   {t:"docker compose subindo tudo com um comando", p:"docker compose monorepo"},
   {t:"GitHub Actions: lint, testes e build", p:"github actions monorepo pnpm"},
   {t:"Deploy + README com diagrama de arquitetura", p:"excalidraw diagrama arquitetura, mermaid diagram github"}
  ],
  entrega:"Sistema online em sandbox, com diagrama, vídeo curto de demo e README completo."},
 {id:"p8", nivel:3, nome:"P8 — Microsserviço Java de notificações e relatórios", stack:"Spring Boot · RabbitMQ · Spring Mail · Testcontainers",
  objetivo:"Encaixar o Java no projeto principal: arquitetura orientada a eventos com duas linguagens conversando.",
  passos:[
   {t:"Desenhar o fluxo: o Nest publica \"pagamento.confirmado\" na fila e o Spring consome", p:"event driven architecture explicado"},
   {t:"Adicionar o RabbitMQ ao docker compose do P7", p:"rabbitmq docker compose management"},
   {t:"No Nest: publicar os eventos na fila", p:"nestjs rabbitmq microservices"},
   {t:"No Spring Boot: consumir com Spring AMQP", p:"spring amqp RabbitListener"},
   {t:"Enviar o e-mail de confirmação (Spring Mail + Mailpit para testar)", p:"spring boot mail, mailpit docker"},
   {t:"Relatório mensal de vendas em PDF, agendado com @Scheduled", p:"spring scheduled cron, openpdf java"},
   {t:"Retry e dead-letter queue para mensagens com erro", p:"rabbitmq dead letter exchange spring"},
   {t:"Testes com Testcontainers (RabbitMQ + Postgres)", p:"testcontainers rabbitmq"},
   {t:"Atualizar o diagrama e explicar no README por que usar Java aqui", p:"quando usar microsserviços"}
  ],
  entrega:"Serviço Java integrado, com testes e explicação da arquitetura."},
 {id:"p9", nivel:3, ia:true, nome:"P9 — Assistente com IA (RAG) na plataforma", stack:"NestJS ou Spring AI · pgvector · streaming · tool use",
  objetivo:"Um assistente que responde dúvidas da loja e consulta pedidos do usuário logado, com segurança.",
  passos:[
   {t:"Definir o caso de uso e o que o assistente PODE e NÃO PODE fazer", p:"escopo assistente ia guardrails"},
   {t:"Habilitar o pgvector no Postgres", p:"pgvector docker install"},
   {t:"Gerar embeddings do FAQ e dos produtos e salvar no banco", p:"gerar embeddings api, chunking texto"},
   {t:"Endpoint de busca semântica", p:"pgvector similarity search query"},
   {t:"Endpoint de chat: recupera o contexto (RAG) e chama o LLM pelo back", p:"rag pipeline nestjs, spring ai rag"},
   {t:"Streaming da resposta no front", p:"vercel ai sdk useChat"},
   {t:"Tool use: consultar o status do pedido, só do próprio usuário (checar autorização!)", p:"tool use autorização usuário, confused deputy"},
   {t:"Proteções: rate limit, limite de custo, defesa contra prompt injection", p:"prompt injection defesa"},
   {t:"Evals: 20 perguntas com a resposta esperada, rodando no CI", p:"llm evals ci, llm as a judge"}
  ],
  entrega:"Assistente funcionando na plataforma + relatório de evals no README."},
 {id:"ia3", nivel:3, ia:true, nome:"P10 — Servidor MCP + agente administrativo", stack:"TypeScript · MCP SDK · Agent SDK",
  objetivo:"Expor os dados da plataforma via MCP para que um agente (ex.: Claude) gere relatórios e responda o lojista.",
  passos:[
   {t:"Ler a especificação do MCP: tools, resources e prompts", p:"model context protocol concepts"},
   {t:"Criar um servidor MCP em TypeScript com 3 tools só de leitura (vendas do dia, top produtos, cobranças pendentes)", p:"mcp typescript sdk server"},
   {t:"Autenticação do servidor MCP (só o admin acessa)", p:"mcp authorization"},
   {t:"Conectar no Claude Desktop/Claude Code e testar as perguntas", p:"conectar mcp server claude desktop"},
   {t:"Criar um agente com o Agent SDK que gera o relatório semanal usando essas tools", p:"claude agent sdk typescript"},
   {t:"Para ações que alteram dados (ex.: reenviar cobrança), exigir confirmação humana", p:"human in the loop agent"},
   {t:"Log de cada chamada de tool: quem pediu, o que fez, quanto custou", p:"agent observability tracing"},
   {t:"Documentar com um vídeo curto mostrando o agente em ação", p:"gravar demo tela obs"}
  ],
  entrega:"Servidor MCP + agente + vídeo. Fecha o portfólio com chave de ouro."}
];

/* ===================== SPRINT DE 30 DIAS =====================
   m = manhã (teoria, 08:30–12:30) · t = tarde (prática/projeto, 13:30–17:45) · e = entrega do dia · r = onde estudar no roadmap */
const SPRINT = [
 {sem:"Semana 1 — Base forte + TypeScript + SQL", dias:[
  {d:1, tema:"Computador, internet e Git", m:"Fase 0A: CPU/memória, processos, terminal, IP/portas, DNS, HTTP (métodos, status, headers), HTTPS, o que acontece ao digitar uma URL", t:"Git e GitHub (commit, branch, merge, PR). Explorar APIs públicas com curl e com a aba Network", e:"Repositório de estudos criado + anotações do dia + 1 PR aberto em você mesmo", r:"Fase 0A, Fase 0C (Git)"},
  {d:2, tema:"HTML + CSS", m:"HTML semântico, formulários, acessibilidade; box model, especificidade, Flexbox, Grid, mobile first", t:"P1 portfólio: estrutura + layout responsivo (Flexbox Froggy e Grid Garden no aquecimento)", e:"P1 com layout pronto", r:"Fase 0C"},
  {d:3, tema:"JavaScript essencial", m:"Tipos, coerção, escopo, closures, this, objetos, classes, módulos, métodos de array, DOM e eventos", t:"P1: modo escuro, menu e formulário (Formspree) + deploy no GitHub Pages", e:"P1 publicado", r:"Fase 0C, projeto P1"},
  {d:4, tema:"JS assíncrono + algoritmos", m:"Event loop, Promises, async/await, fetch, tratamento de erros; Big O, arrays, hash map, pilha, fila, recursão", t:"P0A: pilha, fila, lista ligada, hash map e busca binária com testes + 5 exercícios fáceis", e:"P0A com 5 estruturas testadas", r:"Fase 0B, projeto P0A"},
  {d:5, tema:"TypeScript", m:"Tipos, interface, union, generics, narrowing, utility types, discriminated unions, tsconfig strict, Zod", t:"P2 simulador de juros em TS + testes com Vitest + gráfico; P0B servidor HTTP puro (versão curta)", e:"P2 publicado + P0B no GitHub", r:"Fase 2, P2, P0B"},
  {d:6, tema:"SQL e PostgreSQL", m:"Modelagem, PK/FK, 1:N e N:N, JOINs, GROUP BY, subqueries, transações, índices, constraints", t:"Modelar o banco do projeto final (diagrama ER) + 25 queries no PG Exercises", e:"Diagrama ER + arquivo .sql de exercícios", r:"Fase 1"},
  {d:7, tema:"Descanso + revisão leve", m:"Flashcards da semana", t:"Livre. Dormir bem é parte do estudo.", e:"—", r:"—"}
 ]},
 {sem:"Semana 2 — Front-end + Back-end JS + Arquitetura", dias:[
  {d:8, tema:"React", m:"Componentes, props, estado, efeitos (e quando não usar), custom hooks, listas, formulários com React Hook Form + Zod", t:"Mini-app React com Vite para fixar (lista com filtro e formulário validado)", e:"Mini-app no GitHub", r:"Fase 4"},
  {d:9, tema:"Next.js + Tailwind + shadcn", m:"App Router, layouts, rotas dinâmicas, Server vs Client Components, Server Actions, cache, loading/error", t:"P4 catálogo de filmes: home, detalhe, busca com debounce", e:"P4 navegável no localhost", r:"Fase 4, P4"},
  {d:10, tema:"Fechar o front", m:"Middleware/rotas protegidas, SEO (metadata), performance, Testing Library básico", t:"P4: favoritos, shadcn, estados de erro, deploy na Vercel + Lighthouse", e:"P4 publicado", r:"Fase 4, P4"},
  {d:11, tema:"Node + NestJS + Prisma", m:"Módulos, controllers, providers, injeção de dependência, DTOs/validação, Prisma (schema, migrations, relações)", t:"P5 API de finanças: users, contas, categorias, transações (CRUD)", e:"P5 com CRUD funcionando", r:"Fase 5, P5"},
  {d:12, tema:"Auth e segurança", m:"Hash de senha, JWT access + refresh, guards, autorização por dono, exception filters, CORS, rate limit, OWASP Top 10", t:"P5: login, rotas protegidas, resumo mensal, paginação, Swagger", e:"P5 com auth + Swagger", r:"Fase 5, P5"},
  {d:13, tema:"Arquitetura e testes", m:"SOLID, padrões (Strategy, Factory, Repository, Adapter), camadas, Clean/Hexagonal, design de API REST, pirâmide de testes", t:"Refatorar o P5 em camadas + testes unitários (Vitest/Jest) e e2e (Supertest)", e:"P5 refatorado e testado", r:"Fase 5B, Fase 7"},
  {d:14, tema:"Descanso + revisão leve", m:"Flashcards + refazer exercícios que errou", t:"Livre", e:"—", r:"—"}
 ]},
 {sem:"Semana 3 — Java/Spring + Docker/CI + IA", dias:[
  {d:15, tema:"Java", m:"POO, interfaces, collections, generics, streams/lambdas, records, Optional, exceções, Maven, noções de JVM", t:"P3 gerenciador de tarefas no console com JSON e testes JUnit", e:"P3 no GitHub", r:"Fase 6 (itens 1–5), P3"},
  {d:16, tema:"Spring Boot", m:"Initializr, IoC/DI, @RestController, Spring Data JPA, relacionamentos, Flyway, Bean Validation, @RestControllerAdvice", t:"P6 API de estoque: entidades, migrations, camadas, DTOs com records", e:"P6 com CRUD + validação", r:"Fase 6, P6"},
  {d:17, tema:"Spring avançado", m:"Spring Security + JWT, @Transactional, perfis, paginação, JUnit 5 + Mockito + Testcontainers, springdoc", t:"P6: regra de baixa de estoque, segurança por perfil, testes de integração", e:"P6 completo e testado", r:"Fase 6, P6"},
  {d:18, tema:"Docker + CI/CD", m:"Imagem, container, Dockerfile multi-stage, volumes, Compose, GitHub Actions", t:"Dockerizar P5 e P6 + Compose com Postgres/Redis + pipeline lint/teste/build", e:"P5 e P6 com Docker + CI verde", r:"Fase 7"},
  {d:19, tema:"IA: fundamentos e integração", m:"Tokens, contexto, alucinação, prompt engineering, API de LLM, streaming, saída estruturada, tool use, prompt injection", t:"IA1 chat no terminal + IA2 categorização automática no P5 (com fallback e mini-eval)", e:"IA1 + IA2 no GitHub", r:"Fases 3 e 8, IA1, IA2"},
  {d:20, tema:"Deploy + revisão", m:"Variáveis/segredos em produção, health check, logs, Sentry", t:"Deploy do P5 e do P6 (Railway/Render + Neon) + revisão da semana", e:"P5 e P6 no ar", r:"Fase 7"},
  {d:21, tema:"Descanso", m:"Flashcards", t:"Livre", e:"—", r:"—"}
 ]},
 {sem:"Semana 4 — Projeto final integrado (versão MVP)", dias:[
  {d:22, tema:"P7: base e pagamentos", m:"Escopo do MVP, monorepo, API do Asaas sandbox (clientes e cobranças)", t:"Estrutura web + api, autenticação, criação de cobrança PIX/boleto", e:"Cobrança criada no sandbox", r:"P7"},
  {d:23, tema:"P7: webhooks e front", m:"Webhooks, validação de token, idempotência, túnel (ngrok/cloudflared)", t:"Receber a confirmação, atualizar o status, telas de checkout e área do cliente", e:"Fluxo de pagamento ponta a ponta em sandbox", r:"P7"},
  {d:24, tema:"P8: microsserviço Java", m:"Arquitetura orientada a eventos, RabbitMQ, Spring AMQP, dead-letter", t:"Nest publica \"pagamento.confirmado\" → Spring consome e manda e-mail (Mailpit)", e:"E-mail disparado pelo evento", r:"P8"},
  {d:25, tema:"P9: assistente com RAG", m:"Embeddings, pgvector, chunking, RAG, streaming no front, autorização em tool use", t:"Assistente que responde o FAQ e consulta pedidos do usuário logado", e:"Assistente funcionando no P7", r:"Fase 8, P9"},
  {d:26, tema:"P10: MCP + evals", m:"Agentes, MCP (tools/resources), evals, human-in-the-loop", t:"Servidor MCP com 3 tools só de leitura + 15 perguntas de eval no CI", e:"MCP conectado no Claude + evals rodando", r:"Fase 9, P10"},
  {d:27, tema:"Qualidade e deploy final", m:"Revisar segurança (OWASP + LLM Top 10), testes faltando", t:"docker compose completo, CI de tudo, deploy do P7 + P8", e:"Projeto final no ar", r:"Fase 7"},
  {d:28, tema:"Portfólio", m:"README técnico, diagrama C4, ADRs", t:"READMEs de todos os projetos, vídeo de demo, atualizar o P1 com os projetos, LinkedIn", e:"Portfólio apresentável", r:"Fase 10"},
  {d:29, tema:"Revisão + entrevista", m:"Revisão geral pelos flashcards", t:"Simular entrevista: explicar a arquitetura em 5 min + 3 exercícios cronometrados", e:"Gravação da simulação", r:"Fase 10"},
  {d:30, tema:"Folga + próximos 30 dias", m:"Descanso", t:"Montar o plano do mês 2: itens \"+ fundo\", projetos pela metade, Fase 11 (ML) se quiser", e:"Plano do mês 2", r:"—"}
 ]}
];

const PRINCIPIOS = [
  ["🔍 Entenda antes de usar","Para cada ferramenta, saiba qual problema ela resolve e o que tem por baixo. Framework é atalho, não fundamento."],
  ["📖 Documentação oficial primeiro","Vídeo e IA servem para destravar. A fonte da verdade é a doc, e ler doc em inglês é uma habilidade."],
  ["⌨️ Digite, não copie","Código colado não vira memória. Escreva, quebre de propósito, conserte."],
  ["🐞 Debug é método","Reproduza o erro, isole, crie uma hipótese, teste. Leia a mensagem de erro inteira antes de pesquisar."],
  ["🧪 Teste o que importa","Teste é como você prova que funciona e refatora sem medo."],
  ["✂️ Simples primeiro","Resolva o problema de hoje do jeito mais simples e legível. Abstração só quando o padrão se repetir."],
  ["🗣️ Explique para fixar","Se não consegue explicar em voz alta (ou num post), ainda não aprendeu. Ensinar é a melhor revisão."],
  ["🔁 Repetição espaçada","Flashcards diários e revisitar fases antigas. A segunda passada é que transforma em domínio."],
  ["🤖 IA como mentora, não muleta","Peça explicação, revisão e contraexemplos. Você é o responsável por cada linha que entra no projeto."],
  ["🚢 Entregue","Projeto no ar com README vale mais que dez tutoriais pela metade."]
];

const LIVROS = [
  {t:"Entendendo Algoritmos — Aditya Bhargava", p:"o jeito mais visual de começar em algoritmos (Fase 0B)"},
  {t:"Code: The Hidden Language of Computer Hardware and Software — Charles Petzold", p:"como o computador funciona do zero (Fase 0A)"},
  {t:"You Don't Know JS Yet — Kyle Simpson (grátis no GitHub)", p:"JavaScript a fundo: escopo, closures, this, objetos (Fase 0C)"},
  {t:"O Programador Pragmático — Hunt & Thomas", p:"a mentalidade e os hábitos de um profissional"},
  {t:"Código Limpo — Robert C. Martin", p:"nomes, funções, legibilidade. Leia com senso crítico (Fase 5B)"},
  {t:"Use a Cabeça! Padrões de Projetos — Freeman & Robson", p:"padrões de projeto de forma didática (Fase 5B)"},
  {t:"Refatoração — Martin Fowler", p:"como melhorar código existente com segurança"},
  {t:"Java Efetivo (Effective Java) — Joshua Bloch", p:"Java do jeito certo (Fase 6)"},
  {t:"Arquitetura Limpa — Robert C. Martin", p:"camadas, dependências e fronteiras (Fase 5B)"},
  {t:"Domain-Driven Design Distilled — Vaughn Vernon", p:"DDD em versão curta e prática"},
  {t:"Designing Data-Intensive Applications — Martin Kleppmann", p:"bancos, filas, consistência e escala. O livro de system design"},
  {t:"AI Engineering — Chip Huyen", p:"como construir produtos com LLM em produção (Fases 8 e 9)"}
];

/* ===================== MODO INTENSIVO (8 h/dia) =====================
   dias = dias de estudo de 8 h; extras = tópicos de aprofundamento (vão para o fim da fase) */
const INTENSIVO = {
 f0a:{dias:3, extras:[
   {t:"Sistema operacional: escalonamento, memória virtual, chamadas de sistema", p:"memória virtual explicada, system calls, escalonador de processos"},
   {t:"Modelo OSI vs TCP/IP: em que camada cada coisa vive", p:"modelo osi camadas, tcp/ip model"},
   {t:"CORS: o que é, por que existe e como resolver do jeito certo", p:"cors explicado, preflight request"},
   {t:"WebSockets e SSE vs HTTP comum", p:"websocket vs sse vs long polling"},
   {t:"Ferramentas de rede: curl, ping, traceroute, nslookup, aba Network do DevTools", p:"curl tutorial, devtools network tab"},
   {t:"Shell script básico: automatizar uma tarefa sua", p:"bash script iniciante, powershell script básico"}]},
 f0b:{dias:6, extras:[
   {t:"Heap / fila de prioridade", p:"heap data structure, priority queue"},
   {t:"Programação dinâmica introdutória (memoization e tabulação)", p:"programação dinâmica para iniciantes, fibonacci memoization"},
   {t:"Backtracking básico (permutações, subconjuntos)", p:"backtracking explicado"},
   {t:"Grafos: Dijkstra em nível conceitual", p:"dijkstra visual explicado"},
   {t:"Meta da fase: 5 exercícios por dia (30 no total)", p:"neetcode 150 easy"}]},
 f0:{dias:6, extras:[
   {t:"CSS: transições, animações e uma convenção de nomes (BEM)", p:"css transitions animations, bem css"},
   {t:"Web APIs: Storage, FormData, IntersectionObserver, History", p:"intersection observer tutorial, web apis mdn"},
   {t:"JS: Map/Set, iteradores e generators", p:"javascript map set, generators javascript"},
   {t:"Regex básico", p:"regex tutorial regexone"},
   {t:"npm, bundlers e o que o Vite faz por baixo", p:"o que é um bundler, como o vite funciona"},
   {t:"Git avançado: stash, cherry-pick, reset vs revert, bisect", p:"git reset vs revert, git bisect"}]},
 f1:{dias:3, extras:[
   {t:"Constraints: UNIQUE, CHECK, NOT NULL, FK com ON DELETE", p:"postgres constraints on delete cascade"},
   {t:"CTEs (WITH) e views", p:"postgres cte with, views"},
   {t:"Window functions (ROW_NUMBER, SUM OVER, LAG)", p:"window functions postgres explicado"},
   {t:"JSONB no Postgres: quando usar", p:"postgres jsonb quando usar"},
   {t:"Níveis de isolamento de transação", p:"transaction isolation levels explicado"},
   {t:"Backup e restore com pg_dump", p:"pg_dump pg_restore"}]},
 f2:{dias:3, extras:[
   {t:"Discriminated unions para modelar estados (loading/sucesso/erro)", p:"typescript discriminated union"},
   {t:"Mapped types e conditional types", p:"typescript mapped types conditional types"},
   {t:"Template literal types", p:"typescript template literal types"},
   {t:"Validar dados externos em runtime com Zod e inferir o tipo", p:"zod infer type"},
   {t:"Resolver os type-challenges fáceis", p:"type-challenges github easy"}]},
 f3:{dias:2, extras:[
   {t:"Comparar modelos: capacidade, custo, latência e janela de contexto", p:"comparação modelos llm custo latência"},
   {t:"Escrever instruções de projeto para a IA (CLAUDE.md, regras do repositório)", p:"claude.md boas práticas"},
   {t:"Usar a IA para gerar testes e revisar PR, sempre validando você mesmo", p:"ia para code review"}]},
 f4:{dias:7, extras:[
   {t:"Custom hooks", p:"react custom hooks"},
   {t:"Estado global: Context API e quando usar Zustand", p:"context api vs zustand"},
   {t:"Performance: memo, useMemo, useCallback e React DevTools Profiler", p:"react performance profiler, quando usar useMemo"},
   {t:"Middleware do Next e proteção de rotas autenticadas", p:"next.js middleware auth"},
   {t:"SEO: metadata, sitemap, Open Graph", p:"next.js metadata api seo"},
   {t:"Testes de componentes com Testing Library", p:"react testing library tutorial"},
   {t:"Formulários complexos: listas dinâmicas, uploads, máscaras", p:"react hook form useFieldArray"}]},
 f5:{dias:7, extras:[
   {t:"Config module com validação das variáveis de ambiente", p:"nestjs config validation zod"},
   {t:"Transações no Prisma", p:"prisma transactions interactive"},
   {t:"Soft delete e auditoria (createdAt, updatedAt, quem alterou)", p:"soft delete pattern, audit log"},
   {t:"Upload de arquivos com validação (local ou S3/R2)", p:"nestjs file upload multer s3"},
   {t:"Jobs em segundo plano com BullMQ", p:"nestjs bullmq queue"},
   {t:"WebSockets com Gateway do Nest", p:"nestjs websocket gateway"},
   {t:"GraphQL básico: conhecer as diferenças para REST", p:"graphql vs rest"}]},
 f5b:{dias:4, extras:[
   {t:"Eventos de domínio e outbox pattern", p:"outbox pattern explicado"},
   {t:"CQRS em nível conceitual", p:"cqrs explicado"},
   {t:"Code review: o que olhar num PR", p:"code review checklist"},
   {t:"Ler 1 h de código de um projeto open source grande (ex.: NestJS, Spring PetClinic)", p:"spring petclinic github, como ler código open source"}]},
 f6:{dias:10, extras:[
   {t:"JVM: heap, garbage collector e JIT em nível conceitual", p:"jvm architecture explicado, garbage collector java"},
   {t:"Concorrência: threads, ExecutorService, CompletableFuture, virtual threads", p:"java virtual threads, completablefuture"},
   {t:"Perfis (dev/test/prod) e @ConfigurationProperties", p:"spring profiles, ConfigurationProperties"},
   {t:"Paginação, ordenação e Specifications no JPA", p:"spring data jpa pageable specification"},
   {t:"Cache com @Cacheable + Redis", p:"spring cache redis"},
   {t:"Consumir APIs externas com RestClient/WebClient", p:"spring restclient"},
   {t:"Actuator + métricas com Micrometer", p:"spring actuator micrometer prometheus"},
   {t:"Lombok: prós e contras (e quando records bastam)", p:"lombok vs java records"}]},
 f7:{dias:5, extras:[
   {t:"Cobertura de testes e o que ela NÃO garante", p:"code coverage limitações, mutation testing"},
   {t:"Nginx como reverse proxy", p:"nginx reverse proxy docker"},
   {t:"Monitorar erros com Sentry", p:"sentry nestjs next"},
   {t:"Teste de carga com k6", p:"k6 load testing tutorial"},
   {t:"Kubernetes em nível conceitual: pod, deployment, service", p:"kubernetes explicado para iniciantes"}]},
 f8:{dias:5, extras:[
   {t:"Busca híbrida (texto + vetor) e reranking", p:"hybrid search rag, reranking"},
   {t:"Avaliar a qualidade do RAG (recuperou o trecho certo?)", p:"rag evaluation metrics"},
   {t:"Multimodal: enviar imagem e PDF para o modelo", p:"llm vision pdf input"},
   {t:"Batch API para processar volume com custo menor", p:"message batches api"}]},
 f9:{dias:3, extras:[
   {t:"Subagentes e orquestração multiagente", p:"multi agent orchestration patterns"},
   {t:"Memória de longo prazo para agentes", p:"agent memory long term"},
   {t:"Publicar o servidor MCP remoto via HTTP", p:"mcp remote server streamable http"}]},
 f10:{tempo:"contínuo · 1 h por semana + semana 22 inteira", extras:[
   {t:"Simular 1 entrevista técnica por semana (gravar e assistir)", p:"mock interview desenvolvedor"},
   {t:"Contribuir com 1 PR em projeto open source", p:"good first issue"},
   {t:"Currículo de 1 página focado em projetos e resultados", p:"currículo desenvolvedor júnior modelo"}]},
 f11:{dias:10, extras:[
   {t:"Validação cruzada e matriz de confusão", p:"cross validation, confusion matrix"},
   {t:"Participar de 1 competição iniciante no Kaggle", p:"kaggle titanic"}]}
};
const DIAS_PROJ = {p0a:2,p0b:1,p1:2,p2:2,p3:2,ia1:1,p4:3,p5:5,p6:5,ia2:2,p7:10,p8:5,p9:5,ia3:4};

FASES.forEach(f=>{
  const x = INTENSIVO[f.id]; if(!x) return;
  if(x.extras) f.itens.push(...x.extras.map(e=>({...e, extra:true})));
  f.tempo = x.dias ? `${x.dias} dias de 8 h · ~${Math.ceil(f.itens.length/x.dias)} tópicos por dia` : x.tempo;
});
PROJETOS.forEach(p=>{ if(DIAS_PROJ[p.id]) p.tempo = `${DIAS_PROJ[p.id]} dia${DIAS_PROJ[p.id]>1?"s":""}`; });
