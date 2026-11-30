/* =====================================================================
   SERVIDOR DA CIDADE (Cloudflare Worker + Durable Object)
   - "/ws"  → WebSocket da cidade (posições, perfis e chat)
   - resto  → arquivos do site (index.html, css, js)
   ===================================================================== */
import { DurableObject } from "cloudflare:workers";

const MAX_JOGADORES = 60;
const COR = /^#[0-9a-fA-F]{6}$/;
const ESTILOS = ["espetado", "longo", "rabo", "capuz"];
const ROUPAS = ["longo", "jaqueta"];
const RARIDADES = ["comum", "raro", "epico", "lendario", "mitico"];
const TIPOS = ["espada", "adaga", "katana", "cajado", "martelo", "grimorio", "lanca", "foice", "arco", null];
const SLOTS = ["arma", "elmo", "armadura", "luvas", "botas", "acessorio", "titulo"];

const texto = (v, max) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max);
const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min; };

function limparVisual(v = {}) {
  const out = {};
  for (const k of ["cabelo", "casaco", "camisa", "calca", "pele", "olhos"]) out[k] = COR.test(v[k]) ? v[k] : "#444444";
  out.estilo = ESTILOS.includes(v.estilo) ? v.estilo : "espetado";
  out.roupa = ROUPAS.includes(v.roupa) ? v.roupa : "longo";
  return out;
}
function limparEquip(eq = {}) {
  const out = {};
  for (const s of SLOTS) {
    const i = eq[s];
    if (i && RARIDADES.includes(i.r)) out[s] = { r: i.r, tipo: TIPOS.includes(i.tipo) ? i.tipo : null, nome: texto(i.nome, 40) };
  }
  return out;
}
function limparPerfil(m) {
  return {
    nome: texto(m.nome, 18) || "Caçador",
    nivel: Math.round(num(m.nivel, 1, 999)),
    rank: ["E", "D", "C", "B", "A", "S"].includes(m.rank) ? m.rank : "E",
    vis: limparVisual(m.vis),
    eq: limparEquip(m.eq),
  };
}
function limparPos(m) {
  return {
    x: num(m.x, 0, 960), y: num(m.y, 0, 576),
    dir: ["baixo", "cima", "esq", "dir"].includes(m.dir) ? m.dir : "baixo",
    andando: !!m.andando, sentado: !!m.sentado,
  };
}

export class Cidade extends DurableObject {
  async fetch(req) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Use WebSocket", { status: 426 });
    if (this.ctx.getWebSockets().length >= MAX_JOGADORES) return new Response("Cidade lotada", { status: 503 });
    const [cliente, servidor] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(servidor);
    servidor.serializeAttachment({ id: crypto.randomUUID().slice(0, 8), pronto: false, ultChat: 0, visto: Date.now() });
    return new Response(null, { status: 101, webSocket: cliente });
  }

  enviarTodos(msg, exceto) {
    const s = JSON.stringify(msg);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === exceto) continue;
      const a = ws.deserializeAttachment();
      if (a && a.pronto) { try { ws.send(s); } catch {} }
    }
  }

  async webSocketMessage(ws, bruto) {
    if (typeof bruto !== "string" || bruto.length > 4000) return;
    let m; try { m = JSON.parse(bruto); } catch { return; }
    const a = ws.deserializeAttachment() || {};
    a.visto = Date.now();

    if (m.t === "ola") {
      a.uid = texto(m.uid, 40);
      /* mesmo jogador entrou de novo (recarregou ou abriu outra aba): derruba a conexão antiga */
      if (a.uid) for (const o of this.ctx.getWebSockets()) {
        if (o === ws) continue;
        const oa = o.deserializeAttachment();
        if (oa && oa.uid === a.uid) { try { o.send(JSON.stringify({ t: "duplicado" })); } catch {} this.sair(o, 4000); }
      }
      Object.assign(a, limparPerfil(m), limparPos(m), { pronto: true });
      ws.serializeAttachment(a);
      const outros = this.ctx.getWebSockets().filter(o => o !== ws).map(o => o.deserializeAttachment()).filter(o => o && o.pronto)
        .map(({ ultChat, pronto, uid, visto, ...pub }) => pub);
      ws.send(JSON.stringify({ t: "bemvindo", id: a.id, jogadores: outros }));
      const { ultChat, pronto, uid, visto, ...pub } = a;
      this.enviarTodos({ t: "entrou", j: pub }, ws);
      return;
    }
    if (!a.pronto) return;
    if (m.t === "ping") { ws.serializeAttachment(a); return; }

    if (m.t === "mov") {
      Object.assign(a, limparPos(m)); ws.serializeAttachment(a);
      this.enviarTodos({ t: "mov", id: a.id, x: a.x, y: a.y, dir: a.dir, andando: a.andando, sentado: a.sentado }, ws);
    } else if (m.t === "perfil") {
      Object.assign(a, limparPerfil(m)); ws.serializeAttachment(a);
      this.enviarTodos({ t: "perfil", id: a.id, nome: a.nome, nivel: a.nivel, rank: a.rank, vis: a.vis, eq: a.eq }, ws);
    } else if (m.t === "chat") {
      const agora = Date.now();
      if (agora - (a.ultChat || 0) < 1200) return;          /* anti-spam */
      const txt = texto(m.txt, 120); if (!txt) return;
      a.ultChat = agora; ws.serializeAttachment(a);
      this.enviarTodos({ t: "chat", id: a.id, nome: a.nome, txt });
    }
  }

  async webSocketClose(ws) { this.sair(ws); }
  async webSocketError(ws) { this.sair(ws); }
  sair(ws, codigo = 1000) {
    const a = ws.deserializeAttachment();
    if (a && a.pronto) { a.pronto = false; ws.serializeAttachment(a); this.enviarTodos({ t: "saiu", id: a.id }, ws); }
    try { ws.close(codigo, "tchau"); } catch {}
  }

}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/ws") {
      const id = env.CIDADE.idFromName("cidade-principal");
      return env.CIDADE.get(id).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
};
