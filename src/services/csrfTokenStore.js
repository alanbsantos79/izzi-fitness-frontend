let csrfTokenEmMemoria = null;

export function atualizarCsrfToken(token) {
  csrfTokenEmMemoria = typeof token === "string" && token.length > 0
    ? token
    : null;
}

export function obterCsrfToken() {
  return csrfTokenEmMemoria;
}

export function limparCsrfToken() {
  csrfTokenEmMemoria = null;
}
