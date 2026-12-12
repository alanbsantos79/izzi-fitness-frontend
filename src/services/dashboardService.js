import { API_URL } from "../config/api.js";
import { requisicaoAdmin } from "./adminRequest.js";

export async function buscarProdutosAdmin() {
  const resposta = await requisicaoAdmin(`${API_URL}/admin/produtos`);

  if (!resposta.ok) {
    throw new Error("Não foi possível buscar os produtos.");
  }

  return await resposta.json();
}

export async function buscarPedidosAdmin() {
  const resposta = await requisicaoAdmin(`${API_URL}/admin/pedidos`);

  if (!resposta.ok) {
    throw new Error("Não foi possível buscar os pedidos.");
  }

  return await resposta.json();
}
