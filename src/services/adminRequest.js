import {
  limparCsrfToken,
  obterCsrfToken,
} from "./csrfTokenStore.js";

const METODOS_COM_PROTECAO_CSRF = new Set([
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
]);

export async function requisicaoAdmin(url, options = {}) {
  const metodo = (options.method ?? "GET").toUpperCase();
  const headers = new Headers(options.headers);

  headers.delete("X-CSRF-Token");

  if (METODOS_COM_PROTECAO_CSRF.has(metodo)) {
    const csrfToken = obterCsrfToken();

    if (csrfToken) {
      headers.set("X-CSRF-Token", csrfToken);
    }
  }

  const resposta = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
  });

  if (resposta.status === 401 || resposta.status === 403) {
    limparCsrfToken();
  }

  return resposta;
}
