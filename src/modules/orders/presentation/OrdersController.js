import { readJson } from "../../../shared/http/request.js";
import { sendJson } from "../../../shared/http/response.js";

export class OrdersController {
  constructor({ listOrdersUseCase, createOrderUseCase, patchOrderUseCase, deleteOrderUseCase }) {
    this.listOrdersUseCase = listOrdersUseCase;
    this.createOrderUseCase = createOrderUseCase;
    this.patchOrderUseCase = patchOrderUseCase;
    this.deleteOrderUseCase = deleteOrderUseCase;
  }

  list = async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    const includeDeleted = url.searchParams.get("includeDeleted") === "true";

    const result = await this.listOrdersUseCase.execute({ includeDeleted });
    return sendJson(res, result.status, { ok: true, ...result.data });
  };

  create = async (req, res) => {
    const body = await readJson(req);
    const result = await this.createOrderUseCase.execute(body);
    return sendJson(res, result.status, { ok: result.ok, ...(result.data || {}), message: result.message });
  };

  patch = async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    const parts = url.pathname.split("/").filter(Boolean);
    const id = parts[2]; // /api/orders/:id

    const patch = await readJson(req);
    const result = await this.patchOrderUseCase.execute({ id, patch });

    if (!result.ok) return sendJson(res, result.status, { ok: false, message: result.message });
    return sendJson(res, result.status, { ok: true, ...result.data });
  };

  remove = async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host}`);
    const parts = url.pathname.split("/").filter(Boolean);
    const id = parts[2]; // /api/orders/:id

    const result = await this.deleteOrderUseCase.execute({ id });

    if (!result.ok) return sendJson(res, result.status, { ok: false, message: result.message });
    return sendJson(res, result.status, { ok: true, ...result.data });
  };
}
