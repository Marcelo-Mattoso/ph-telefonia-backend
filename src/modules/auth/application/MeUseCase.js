export class MeUseCase {
  constructor({ sessionRepo }) {
    this.sessionRepo = sessionRepo;
  }

  async execute({ token }) {
    if (!token) return { ok: false, status: 401, message: "Sem token" };

    const session = await this.sessionRepo.findByToken(token);
    if (!session) return { ok: false, status: 401, message: "Token inválido" };

    return { ok: true, status: 200, data: { user: session.user } };
  }
}
