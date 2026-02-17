export class PatchOrderUseCase {
  constructor({ ordersRepo }) {
    this.ordersRepo = ordersRepo;
  }

  async execute({ id, patch }) {
    const updated = await this.ordersRepo.patchById(id, patch);
    if (!updated) return { ok: false, status: 404, message: "Order não encontrada" };

    return { ok: true, status: 200, data: { item: updated } };
  }
}
