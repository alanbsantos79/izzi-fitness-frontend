import { API_URL } from "../config/api.js";

export async function buscarConfiguracaoLoja() {
  const resposta = await fetch(`${API_URL}/configuracoes/loja`);

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar os canais de contato.");
  }

  return resposta.json();
}
