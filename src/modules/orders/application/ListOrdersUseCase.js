export class ListOrdersUseCase {
  constructor({ ordersRepo }) {
    this.ordersRepo = ordersRepo;
  }

  async execute({ includeDeleted = false } = {}) {
    const items = await this.ordersRepo.list();

    console.log(items)

    const filtered = includeDeleted
      ? items
      : items.filter((x) => x.deleted !== true);

    return { ok: true, status: 200, data: { items: filtered } };
  }
}
