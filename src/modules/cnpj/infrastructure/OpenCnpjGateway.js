function onlyDigits(value) {
  return String(value || "").replace(/\D/g, "");
}

export class OpenCnpjGateway {
  constructor({ baseUrl = "https://api.opencnpj.org", timeoutMs = 8000 } = {}) {
    this.baseUrl = baseUrl;
    this.timeoutMs = timeoutMs;
  }

  async fetchByCnpj(cnpj) {
    const clean = onlyDigits(cnpj);

    if (clean.length !== 14) {
      return { ok: false, status: 400, message: "CNPJ inválido (14 dígitos)" };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      // ✅ endpoint correto da OpenCNPJ: /{CNPJ}
      const response = await fetch(`${this.baseUrl}/${clean}`, {
        method: "GET",
        headers: { "Accept": "application/json" },
        signal: controller.signal
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        return {
          ok: false,
          status: response.status,
          message: `OpenCNPJ retornou ${response.status}`,
          details: text?.slice(0, 300) || null
        };
      }

      const data = await response.json();
      return { ok: true, status: 200, data };
    } catch (error) {
      if (error?.name === "AbortError") {
        return { ok: false, status: 504, message: "Timeout ao consultar OpenCNPJ" };
      }
      return { ok: false, status: 500, message: "Erro ao consultar OpenCNPJ" };
    } finally {
      clearTimeout(timeout);
    }
  }
}