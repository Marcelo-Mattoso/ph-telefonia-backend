import { SessionRepository } from "../../domain/ports/SessionRepository.js";

export class InMemorySessionRepository extends SessionRepository {
  constructor() {
    super();
    this.sessions = new Map(); // token -> { user, createdAt }
  }

  async save(token, session) {
    this.sessions.set(token, session);
  }

  async findByToken(token) {
    return this.sessions.get(token) || null;
  }
}
