import fs from "node:fs/promises";
import path from "node:path";

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

export class JsonFileStore {
  constructor({ dirPath, fileName }) {
    this.dirPath = dirPath;
    this.filePath = path.join(dirPath, fileName);
  }

  async readOrDefault(defaultValue) {
    await ensureDir(this.dirPath);

    try {
      const raw = await fs.readFile(this.filePath, "utf-8");

      // arquivo existe mas está vazio/whitespace
      if (!raw || raw.trim().length === 0) {
        await this.writeAtomic(defaultValue);
        return defaultValue;
      }

      try {
        return JSON.parse(raw);
      } catch (parseErr) {
        // arquivo corrompido/incompleto -> faz backup e reseta
        const corruptedPath = `${this.filePath}.corrupted.${Date.now()}`;
        await fs.writeFile(corruptedPath, raw, "utf-8").catch(() => {});
        await this.writeAtomic(defaultValue);
        return defaultValue;
      }
    } catch (err) {
      if (err.code === "ENOENT") {
        await this.writeAtomic(defaultValue);
        return defaultValue;
      }
      throw err;
    }
  }

  async writeAtomic(data) {
    await ensureDir(this.dirPath);
    const tmp = `${this.filePath}.tmp`;
    const payload = JSON.stringify(data, null, 2);

    await fs.writeFile(tmp, payload, "utf-8");
    await fs.rename(tmp, this.filePath);
  }
}
