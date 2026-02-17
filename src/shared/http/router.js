import { sendJson } from "./response.js";

export class Router {
  constructor() {
    this.routes = []; // { method, path, handler, match?: "exact"|"prefix" }
  }

  register(method, path, handler, { match = "exact" } = {}) {
    this.routes.push({ method, path, handler, match });
  }

  async handle(req, res) {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    const pathname = url.pathname;

    const route = this.routes.find(r => {
      if (r.method !== req.method) return false;
      if (r.match === "exact") return r.path === pathname;
      if (r.match === "prefix") return pathname.startsWith(r.path);
      return false;
    });

    if (!route) return sendJson(res, 404, { ok: false, message: "Not found" });

    try {
      await route.handler(req, res);
    } catch (err) {
      console.error("❌ Route error:", req.method, pathname);
      console.error(err?.stack || err);
      return sendJson(res, 500, {
        ok: false,
        message: "Internal error",
        // em DEV ajuda muito:
        error: err?.message || String(err)
      });
    }
  }
}
