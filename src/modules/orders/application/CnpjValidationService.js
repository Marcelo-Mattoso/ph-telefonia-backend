function onlyDigits(v) {
  return String(v || "").replace(/\D/g, "");
}

export class CnpjValidationService {
  constructor({ ordersRepo, openCnpjGateway }) {
    this.ordersRepo = ordersRepo;
    this.openCnpjGateway = openCnpjGateway;
    this.inFlight = new Set(); // evita validar o mesmo id 10x
  }

  validateLater(orderId, cnpj) {
    // fire-and-forget
    void this.#run(orderId, cnpj);
  }

  async #run(orderId, cnpj) {
    if (this.inFlight.has(orderId)) return;
    this.inFlight.add(orderId);

    try {
      const clean = onlyDigits(cnpj);
      if (clean.length !== 14) {
        await this.ordersRepo.updateById(orderId, {
          cnpjValido: false,
          validacoes: { receita: "problem", estadual: "pending" },
          openCnpj: null
        });
        return;
      }

      const result = await this.openCnpjGateway.fetchByCnpj(clean);

      if (!result.ok) {
        await this.ordersRepo.updateById(orderId, {
          cnpjValido: false,
          validacoes: { receita: "problem", estadual: "pending" },
          openCnpj: null,
          cnpjErro: { status: result.status, message: result.message }
        });
        return;
      }

      // regra simples: se veio da API, consideramos válido; depois refinamos por “situacao_cadastral”
      const situacao = String(result.data?.situacao_cadastral || "").toUpperCase();
      const ativo = situacao.includes("ATIVA") || situacao.includes("ATIVO");

      await this.ordersRepo.updateById(orderId, {
        cnpjValido: ativo,
        validacoes: { receita: ativo ? "ok" : "problem", estadual: "pending" },
        openCnpj: result.data,
        cnpjErro: null
      });
    } finally {
      this.inFlight.delete(orderId);
    }
  }
}
