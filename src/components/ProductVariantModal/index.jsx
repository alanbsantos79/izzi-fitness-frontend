import { useEffect, useState } from "react";

import { getProductImageUrl } from "../../config/api.js";
import ProductVariantSelector from "../ProductVariantSelector/index";

function ProductVariantModal({ produto, onClose, onConfirm, onSelectionChange }) {
  const [selecao, setSelecao] = useState({ tamanho: "", cor: "", valido: false });
  const precoFormatado = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(produto.preco));

  useEffect(() => {
    function fecharComEscape(evento) {
      if (evento.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", fecharComEscape);
    return () => window.removeEventListener("keydown", fecharComEscape);
  }, [onClose]);

  function atualizarSelecao(novaSelecao) {
    setSelecao(novaSelecao);
    onSelectionChange?.(novaSelecao);
  }

  function confirmarAdicao() {
    if (!selecao.valido) {
      return;
    }

    onConfirm(produto, {
      tamanho: selecao.tamanho,
      cor: selecao.cor,
    });
  }

  function fecharAoClicarNoFundo(evento) {
    if (evento.target === evento.currentTarget) {
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 sm:p-6"
      onMouseDown={fecharAoClicarNoFundo}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="variant-modal-title"
        className="my-auto max-h-[calc(100vh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl sm:max-h-[calc(100vh-3rem)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-izzi">
              IZZI Fitness
            </p>
            <h2 id="variant-modal-title" className="mt-1 text-xl font-bold text-izzi-text sm:text-2xl">
              Escolha as opções do produto
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar seleção de produto"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-2xl text-gray-600 transition hover:bg-gray-100 hover:text-izzi-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi"
          >
            ×
          </button>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,12rem)_1fr] sm:gap-7 sm:p-7">
          <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-4">
            {produto.imagem ? (
              <img
                src={getProductImageUrl(produto.imagem)}
                alt={produto.alt || produto.nome}
                className="h-full w-full object-contain"
              />
            ) : (
              <p className="text-sm text-gray-500">Imagem indisponível</p>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <h3 className="text-lg font-bold text-izzi-text sm:text-xl">{produto.nome}</h3>
            <p className="mt-2 text-xl font-bold text-izzi-text">{precoFormatado}</p>
            <div className="mt-6">
              <ProductVariantSelector
                produto={produto}
                onSelectionChange={atualizarSelecao}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-lg border border-gray-300 px-5 py-2 font-semibold text-izzi-text transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmarAdicao}
            disabled={!selecao.valido}
            className="min-h-11 rounded-lg bg-izzi px-5 py-2 font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Adicionar ao carrinho
          </button>
        </div>
      </section>
    </div>
  );
}

export default ProductVariantModal;
