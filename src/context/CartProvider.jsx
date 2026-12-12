import { useEffect, useState } from "react";

import { CartContext } from "./CartContext.js";

const CHAVE_CARRINHO = "izzi-fitness:carrinho";

function recuperarCarrinho() {
  try {
    const carrinhoSalvo = window.localStorage.getItem(CHAVE_CARRINHO);

    if (!carrinhoSalvo) {
      return [];
    }

    const dados = JSON.parse(carrinhoSalvo);

    if (!Array.isArray(dados)) {
      return [];
    }

    return dados.filter(
      (item) =>
        item &&
        typeof item === "object" &&
        !Array.isArray(item) &&
        typeof item.id === "string" &&
        item.id.trim().length > 0 &&
        Number.isInteger(item.quantidade) &&
        item.quantidade > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [carrinho, setCarrinho] = useState(recuperarCarrinho);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
    } catch {
      // O carrinho continua disponível em memória se o armazenamento falhar.
    }
  }, [carrinho]);

  function adicionarAoCarrinho(produto, opcoes = {}) {
    const tamanho = opcoes.tamanho || "";
    const cor = opcoes.cor || "";

    setCarrinho((carrinhoAnterior) => {
      const produtoExistente = carrinhoAnterior.find(
        (item) =>
          item.id === produto.id &&
          (item.tamanho || "") === tamanho &&
          (item.cor || "") === cor,
      );

      if (produtoExistente) {
        return carrinhoAnterior.map((item) =>
          item.id === produto.id &&
            (item.tamanho || "") === tamanho &&
            (item.cor || "") === cor
            ? { ...item, quantidade: item.quantidade + 1 }
            : item,
        );
      }

      return [
        ...carrinhoAnterior,
        {
          ...produto,
          ...(tamanho ? { tamanho } : {}),
          ...(cor ? { cor } : {}),
          quantidade: 1,
        },
      ];
    });
  }

  return (
    <CartContext.Provider value={{ carrinho, setCarrinho, adicionarAoCarrinho }}>
      {children}
    </CartContext.Provider>
  );
}
