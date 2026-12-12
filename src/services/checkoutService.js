import { API_URL } from "../config/api.js";

export async function buscarConfiguracaoPagamento() {
  const resposta = await fetch(`${API_URL}/configuracoes/pagamento`);

  if (!resposta.ok) {
    throw new Error("Não foi possível carregar as configurações de pagamento.");
  }

  return await resposta.json();
}

async function criarErroPedido(resposta) {
  let dadosErro;

  try {
    dadosErro = await resposta.json();
  } catch {
    dadosErro = null;
  }

  if (resposta.status === 400 && dadosErro?.errors?.fieldErrors) {
    const mensagensCampos = Object.values(dadosErro.errors.fieldErrors)
      .flat()
      .filter((mensagem) => typeof mensagem === "string");

    if (mensagensCampos.length > 0) {
      return new Error(mensagensCampos.join(" "));
    }
  }

  return new Error(dadosErro?.message || "Não foi possível criar o pedido.");
}

export async function criarPedido(pedido) {
  const payload = {
    nomeCliente: pedido.nomeCliente,
    telefone: pedido.telefone,
    tipoEntrega: pedido.tipoEntrega,
    cep: pedido.cep,
    rua: pedido.rua,
    numero: pedido.numero,
    complemento: pedido.complemento,
    bairro: pedido.bairro,
    cidade: pedido.cidade,
    estado: pedido.estado,
    pagamento: pedido.pagamento,
    itens: pedido.itens.map((item) => ({
      produtoId: item.produtoId,
      quantidade: item.quantidade,
      tamanho: item.tamanho,
      cor: item.cor,
    })),
  };

  let resposta;

  try {
    resposta = await fetch(`${API_URL}/pedidos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Não foi possível conectar à loja. Verifique sua conexão e tente novamente.");
  }

  if (!resposta.ok) {
    throw await criarErroPedido(resposta);
  }

  if (resposta.status !== 201) {
    throw new Error("A API não confirmou a criação do pedido.");
  }

  return await resposta.json();
}
