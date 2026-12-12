import { API_URL } from "../config/api.js";
import { requisicaoAdmin } from "./adminRequest.js";

export async function buscarProdutos() {
  const resposta = await fetch(`${API_URL}/produtos`);

  if (!resposta.ok) {
    throw new Error("Não foi possível buscar os produtos.");
  }

  return await resposta.json();
}

export async function buscarProdutoPorId(id) {
  const resposta = await fetch(`${API_URL}/produtos/${id}`);

  if (!resposta.ok) {
    throw new Error("Não foi possível buscar o produto.");
  }

  return await resposta.json();
}

export async function buscarTodosProdutos() {
    const resposta = await requisicaoAdmin(`${API_URL}/admin/produtos`);

    if (!resposta.ok) {
        throw new Error("Não foi possível buscar os produtos.");
    }

    return await resposta.json();
}
