import { API_URL } from "../config/api.js";
import { requisicaoAdmin } from "./adminRequest.js";
import {
  atualizarCsrfToken,
  limparCsrfToken,
} from "./csrfTokenStore.js";

/**
 * fazerLogin(email, senha): envia as credenciais para autenticação.
 * verificarSessao(): consulta o backend para recuperar a sessão existente.
 */

export async function fazerLogin(email, senha) {
  const resposta = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      senha,
    }),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.message || "Erro ao realizar login.");
  }

  atualizarCsrfToken(dados.csrfToken);

  return dados;
}

export async function verificarSessao() {
  const resposta = await fetch(`${API_URL}/auth/me`, {
    credentials: "include",
  });

  if (!resposta.ok) {
    limparCsrfToken();
    throw new Error("Sessão inválida ou expirada.");
  }

  const dados = await resposta.json();
  atualizarCsrfToken(dados.csrfToken);

  return dados;
}

/**
 *Solicitar ao backend o encerramento da sessão.
 *Atualizar o estado global com setUsuario(null)
 */
export async function fazerLogout() {
  const resposta = await requisicaoAdmin(`${API_URL}/auth/logout`, {
    method: "POST",
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    throw new Error(dados.message || "Erro ao encerrar sessão.");
  }

  limparCsrfToken();

  return dados;
}
