import { readJson, getBearerToken } from "../../../shared/http/request.js";
import { sendJson } from "../../../shared/http/response.js";

export class AuthController {
  constructor({ loginUseCase, meUseCase }) {
    this.loginUseCase = loginUseCase;
    this.meUseCase = meUseCase;
  }

  login = async (req, res) => {
    const body = await readJson(req);
    const email = String(body.email || "");
    const password = String(body.password || "");

    const result = await this.loginUseCase.execute({ email, password });
    if (!result.ok) return sendJson(res, result.status, { ok: false, message: result.message });

    return sendJson(res, 200, { ok: true, ...result.data });
  };

  me = async (req, res) => {
    const token = getBearerToken(req);
    const result = await this.meUseCase.execute({ token });

    if (!result.ok) return sendJson(res, result.status, { ok: false, message: result.message });
    return sendJson(res, 200, { ok: true, ...result.data });
  };
}