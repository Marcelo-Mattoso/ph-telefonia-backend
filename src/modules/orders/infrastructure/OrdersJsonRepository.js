import path from "node:path";
import { JsonFileStore } from "../../../shared/db/JsonFileStore.js";

export class OrdersJsonRepository {
  constructor({ dbDir = path.join(process.cwd(), "JSONDatabase") } = {}) {
    this.store = new JsonFileStore({ dirPath: dbDir, fileName: "orders.json" });
  }

  async list() {
    const db = await this.store.readOrDefault({ items: [] });
    return db.items;
  }

  async create(order) {
    const db = await this.store.readOrDefault({ items: [] });
    db.items.unshift(order); // mais recente primeiro
    await this.store.writeAtomic(db);
    return order;
  }

  async updateById(id, patch) {
    const db = await this.store.readOrDefault({ items: [] });
    const idx = db.items.findIndex((x) => x.id === id);
    if (idx === -1) return null;

    db.items[idx] = {
      ...db.items[idx],
      ...patch,
      updatedAt: new Date().toISOString()
    };

    await this.store.writeAtomic(db);
    return db.items[idx];
  }

  async findById(id) {
    const items = await this.list();
    return items.find((x) => x.id === id) || null;
  }

async patchById(id, patch) {
  return this.updateById(id, patch);
}

async softDeleteById(id) {
  return this.updateById(id, {
    deleted: true,
    deletedAt: new Date().toISOString()
  });
}

}
