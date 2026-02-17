import { sendJson } from "../../../shared/http/response.js";

export class CnpjController {
  constructor({ lookupCnpjUseCase }) {
    this.lookupCnpjUseCase = lookupCnpjUseCase;
  }

  lookup = async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    const parts = url.pathname.split("/").filter(Boolean);
    const cnpj = parts[2]; // /api/cnpj/:cnpj  => parts = ["api","cnpj",":cnpj"]

    const result = await this.lookupCnpjUseCase.execute({ cnpj });

    if (!result.ok) {
      return sendJson(res, result.status, { ok: false, message: result.message, details: result.details ?? null });
    }

    return sendJson(res, 200, { ok: true, data: result.data });
  };
}
