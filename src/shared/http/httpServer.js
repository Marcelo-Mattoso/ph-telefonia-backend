import http from "node:http";
import { applyCors } from "./cors.js";
import { sendJson } from "./response.js";

export function createHttpServer({ router, port, allowedOrigin }) {
  const server = http.createServer(async (req, res) => {
    applyCors(req, res, allowedOrigin);

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      return res.end();
    }

    if (req.method === "GET" && req.url?.startsWith("/health")) {
      return sendJson(res, 200, { ok: true });
    }

    return router.handle(req, res);
  });

  server.listen(port, () => {
    console.log(`✅ API rodando em http://localhost:${port}`);
  });

  return server;
}
