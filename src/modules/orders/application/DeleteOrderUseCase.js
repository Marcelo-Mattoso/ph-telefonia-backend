export class DeleteOrderUseCase {
  constructor({ ordersRepo }) {
    this.ordersRepo = ordersRepo;
  }

  async execute({ id }) {
    const updated = await this.ordersRepo.softDeleteById(id);
    if (!updated) return { ok: false, status: 404, message: "Order não encontrada" };

    return { ok: true, status: 200, data: { item: updated } };
  }
}
