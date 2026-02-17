import { randomUUID } from "node:crypto";

export class TokenService {
  generate() {
    return randomUUID();
  }
}
