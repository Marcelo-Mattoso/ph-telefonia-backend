import { randomUUID } from "node:crypto";

export class CreateOrderUseCase {
  constructor({ ordersRepo, cnpjValidator }) {
    this.ordersRepo = ordersRepo;
    this.cnpjValidator = cnpjValidator; // serviço assíncrono
  }

  async execute(input) {
    const now = new Date().toISOString();

    const order = {
      id: `ord-${randomUUID()}`,
      createdAt: now,
      updatedAt: now,

      // campos da planilha
      data: input.data || now.slice(0, 10),
      mes: input.mes || now.slice(0, 7),
      consultor: input.consultor || "",
      cpf: input.cpf || "",
      razaoSocial: input.razaoSocial || "",
      cnpj: input.cnpj || "",
      novoOuBase: input.novoOuBase || "",
      produtoVendendo: input.produtoVendendo || "",
      operadora: input.operadora || "",
      portabilidade: Boolean(input.portabilidade),
      numeroPortado: input.numeroPortado || "",
      numeroAPortar: input.numeroAPortar || "",
      statusProcesso: input.statusProcesso || "Pendente",
      planoUtilizado: input.planoUtilizado || "",

      // validações
      cnpjValido: null, // null enquanto pendente
      validacoes: {
        receita: "pending",
        estadual: "pending" // depois a gente pluga Sintegra
      },

      openCnpj: null
    };

    // 1) salva primeiro
    await this.ordersRepo.create(order);

    // 2) valida assíncrono (não await)
    this.cnpjValidator.validateLater(order.id, order.cnpj);

    return { ok: true, status: 201, data: { item: order } };
  }
}
