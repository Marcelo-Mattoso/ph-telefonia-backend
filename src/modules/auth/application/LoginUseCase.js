import { User } from "../domain/User.js";

export class LoginUseCase {
  constructor({ sessionRepo, tokenService }) {
    this.sessionRepo = sessionRepo;
    this.tokenService = tokenService;

    // fake credentials por enquanto
    this.validEmail = "123";
    this.validPassword = "123";
  }

  async execute({ email, password }) {
    if (email !== this.validEmail || password !== this.validPassword) {
      return { ok: false, status: 401, message: "Credenciais inválidas" };
    }

    const user = new User({
      id: "u-001",
      name: "Marcelo (fake)",
      email,
      roles: ["admin"],
    });

    const token = this.tokenService.generate();
    await this.sessionRepo.save(token, { user, createdAt: Date.now() });

    console.log("LOGIN TOKEN:", token);

    return { ok: true, status: 200, data: { token, user } };
  }
}
