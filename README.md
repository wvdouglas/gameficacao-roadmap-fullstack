# 🧭 Roadmap Full Stack 2027 — o jogo

#LINK : https://cidade-dos-cacadores.cidade-dos-cacadores.workers.dev/#lobby

Roadmap de estudos **TypeScript + Java/Spring + IA** transformado em RPG: cada tópico concluído dá XP, os drops têm raridade (Comum → Mítico), os itens podem ser equipados no personagem e, se a missão diária não for cumprida, você vai para a **Zona de Penalidade**.

Site 100% estático (HTML, CSS e JS puro), sem build e sem dependências. O progresso fica salvo no `localStorage` do navegador, e o botão **Backup** gera um arquivo para levar a outro PC.

## Abas

| Aba | O que tem |
|---|---|
| 🏠 **Lobby** | Quarto do caçador em pixel art (WASD/setas + E), quadro de missões, equipamento, aparência do personagem e inventário |
| 🚀 **Sprint de 30 dias** | Plano dia a dia: teoria pela manhã, prática à tarde, entrega |
| 🏛️ **Trilha completa** | Fases de base forte, projetos por nível, livros clássicos |
| ⚔️ **Status do Jogador** | Nível, rank E→S, atributos (radar), curva de aprendizado, conclusão, coleção |

## Estrutura (cada arquivo tem uma responsabilidade)

```
index.html        → só o esqueleto das abas (HTML)
css/estilo.css    → todo o visual
js/dados.js       → CONTEÚDO DO ESTUDO: fases, projetos, sprint, livros, rotina
js/itens.js       → CONTEÚDO DO JOGO: itens de chefe, tabela de loot, presets de aparência
js/app.js         → lógica da página (abas, checkboxes, progresso, backup)
js/jogo.js        → motor do jogo (XP, nível, rank, atributos, gráficos, popups)
js/lobby.js       → quarto em pixel art, personagem, equipamento, drops, loja, missões e penalidade
js/cidade.js      → cidade dos caçadores (NPCs, Ada, mercador, bancos, café, fonte)
js/desafios-dados.js → banco de desafios de código por rank (E, D, C, B)
js/missoes.js     → desafios do dia: editor, testes isolados (Web Worker) e recompensas
js/hud.js         → HUD estilo MMO (retrato, barras, ícones, minimapa)
js/online.js      → multiplayer e chat (WebSocket)
worker/index.js   → servidor no Cloudflare (Durable Object da cidade)
```

## Como atualizar sem mexer no resto

| Quero… | Arquivo |
|---|---|
| Adicionar itens/drops novos | `js/itens.js` → incluir uma linha em `LOOT` |
| Criar desafios de código | `js/desafios-dados.js` → um objeto com `rank`, `fn`, `testes` e `solucao` |
| Criar um novo visual de personagem | `js/itens.js` → incluir um objeto em `PRESETS` |
| Adicionar fase, tópico ou projeto | `js/dados.js` |
| Mudar cores ou layout | `css/estilo.css` |
| Mudar regras de XP, níveis ou ranks | `js/jogo.js` |
| Mudar missões, penalidade ou o quarto | `js/lobby.js` |

**Formato de um item de loot** (`js/itens.js`):

```js
["l50", "🗡️", "Nome do Item", "arma", "lendario", {FOR:9, INT:7}, "katana", "Descrição divertida."],
// id único | ícone | nome | slot | raridade | atributos | tipo de arma (ou null) | descrição
```

> ⚠️ Nunca reaproveite nem apague um `id` já existente: os drops são calculados a partir dele, e mudar a lista de uma raridade pode trocar itens que já caíram. Para itens novos, **acrescente no fim** da raridade.

## Rodar localmente

Abra o `index.html` no navegador, ou sirva a pasta:

```bash
python -m http.server 5540
```

## Publicar (GitHub Pages)

Repositório → **Settings → Pages → Branch: `main` / root → Save**. Em ~1 minuto o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.
