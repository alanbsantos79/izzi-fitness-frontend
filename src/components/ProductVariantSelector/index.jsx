import { useEffect, useRef, useState } from "react";

const LISTA_VAZIA = [];

function ProductVariantSelector({ produto, onSelectionChange }) {
  const [selecao, setSelecao] = useState({
    produtoId: produto?.id,
    tamanho: "",
    cor: "",
  });
  const callbackRef = useRef(onSelectionChange);

  const tamanhos = Array.isArray(produto?.tamanhos) ? produto.tamanhos : LISTA_VAZIA;
  const cores = Array.isArray(produto?.cores) ? produto.cores : LISTA_VAZIA;
  const mesmoProduto = selecao.produtoId === produto?.id;
  const tamanhoSelecionado = mesmoProduto ? selecao.tamanho : "";
  const corSelecionada = mesmoProduto ? selecao.cor : "";
  const selecaoValida =
    (tamanhos.length === 0 || Boolean(tamanhoSelecionado)) &&
    (cores.length === 0 || Boolean(corSelecionada));

  useEffect(() => {
    callbackRef.current = onSelectionChange;
  }, [onSelectionChange]);

  useEffect(() => {
    callbackRef.current?.({
      tamanho: tamanhoSelecionado,
      cor: corSelecionada,
      valido: selecaoValida,
    });
  }, [produto?.id, produto?.tamanhos, produto?.cores, tamanhoSelecionado, corSelecionada, selecaoValida]);

  function selecionarTamanho(tamanho) {
    setSelecao({ produtoId: produto?.id, tamanho, cor: corSelecionada });
  }

  function selecionarCor(cor) {
    setSelecao({ produtoId: produto?.id, tamanho: tamanhoSelecionado, cor });
  }

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-izzi-text">Tamanho</legend>
        {tamanhos.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {tamanhos.map((tamanho) => {
              const selecionado = tamanhoSelecionado === tamanho;

              return (
                <button
                  key={tamanho}
                  type="button"
                  aria-pressed={selecionado}
                  onClick={() => selecionarTamanho(tamanho)}
                  className={`min-h-11 min-w-11 rounded-lg border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2 ${
                    selecionado
                      ? "border-izzi bg-izzi text-white"
                      : "border-gray-300 bg-white text-izzi-text hover:border-izzi hover:text-izzi"
                  }`}
                >
                  {tamanho}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-600">Este produto não possui tamanhos cadastrados.</p>
        )}
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-izzi-text">Cor</legend>
        {cores.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {cores.map((cor) => {
              const selecionada = corSelecionada === cor;

              return (
                <button
                  key={cor}
                  type="button"
                  aria-pressed={selecionada}
                  onClick={() => selecionarCor(cor)}
                  className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2 ${
                    selecionada
                      ? "border-izzi bg-izzi text-white"
                      : "border-gray-300 bg-white text-izzi-text hover:border-izzi hover:text-izzi"
                  }`}
                >
                  {cor}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-600">Este produto não possui cores cadastradas.</p>
        )}
      </fieldset>
    </div>
  );
}

export default ProductVariantSelector;
