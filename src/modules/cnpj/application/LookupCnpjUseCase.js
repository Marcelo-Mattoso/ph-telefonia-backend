export class LookupCnpjUseCase {
  constructor({ cnpjGateway }) {
    this.cnpjGateway = cnpjGateway;
  }

  async execute({ cnpj }) {
    return this.cnpjGateway.fetchByCnpj(cnpj);
  }
}
