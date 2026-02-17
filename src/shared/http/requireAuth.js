import { sendJson } from "./response.js";
import { getBearerToken } from "./request.js";

export function requireAuth(sessionRepo, handler) {
  return async (req, res) => {
    const token = getBearerToken(req);
    if (!token) return sendJson(res, 401, { ok: false, message: "Sem token" });

    const session = await sessionRepo.findByToken(token);
    if (!session) return sendJson(res, 401, { ok: false, message: "Token inválido" });

    // injeta usuário no request (pra usar nos controllers/usecases depois)
    req.user = session.user;
    req.token = token;

    console.log("AUTH:", req.headers.authorization);

    return handler(req, res);
  };
}
