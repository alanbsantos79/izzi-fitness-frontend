import { API_URL } from "../config/api.js";

export async function buscarCategorias() {
  const resposta = await fetch(`${API_URL}/categorias`);

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar as categorias.");
  }

  const categorias = await resposta.json();

  if (
    !Array.isArray(categorias) ||
    categorias.some(
      (categoria) => !categoria || typeof categoria.nome !== "string" || !categoria.nome.trim(),
    )
  ) {
    throw new Error("A lista de categorias recebida é inválida.");
  }

  return categorias;
}
