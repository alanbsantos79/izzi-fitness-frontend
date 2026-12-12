
import { useContext, useState } from "react";
import { Link } from "react-router-dom";

import { CartContext } from "../../context/CartContext.js";
import { getProductImageUrl } from "../../config/api.js";
import ProductVariantModal from "../ProductVariantModal/index";

function ProductCard({ produto }) {
  const { adicionarAoCarrinho } = useContext(CartContext);
  const [modalAberto, setModalAberto] = useState(false);
  const [adicionado, setAdicionado] = useState(false);

  const possuiVariantes =
    (Array.isArray(produto.tamanhos) && produto.tamanhos.length > 0) ||
    (Array.isArray(produto.cores) && produto.cores.length > 0);

  function iniciarAdicao() {
    setAdicionado(false);

    if (possuiVariantes) {
      setModalAberto(true);
      return;
    }

    adicionarAoCarrinho(produto);
    setAdicionado(true);
  }

  function confirmarAdicao(produtoSelecionado, opcoes) {
    adicionarAoCarrinho(produtoSelecionado, opcoes);
    setModalAberto(false);
    setAdicionado(true);
  }

  return (
    <article className="flex h-full flex-col rounded-xl bg-white p-3 shadow-sm transition-shadow hover:shadow-md">
      <Link to={`/produtos/${produto.id}`} aria-label={`Ver detalhes de ${produto.nome}`}>
        <img
          src={getProductImageUrl(produto.imagem)}
          alt={produto.nome}
          loading="lazy"
          className="aspect-square w-full rounded-lg bg-gray-50 object-contain"
        />
      </Link>

      <h2 className="mt-3 text-sm font-bold leading-snug text-izzi-text sm:text-base">
        <Link
          to={`/produtos/${produto.id}`}
          className="rounded-sm hover:text-izzi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi"
        >
          {produto.nome}
        </Link>
      </h2>

      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-600 sm:text-sm">
        {produto.descricao}
      </p>

      <p className="mt-2 text-sm font-bold text-izzi-text sm:text-base">
        {Number(produto.preco).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        })}
      </p>

      <button
        type="button"
        onClick={iniciarAdicao}
        className="mt-auto min-h-10 w-full rounded-lg bg-izzi px-2 py-2 text-xs font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2 sm:text-sm"
      >
        Adicionar ao carrinho
      </button>

      {adicionado && (
        <p className="mt-2 text-center text-xs font-semibold text-izzi" role="status">
          Produto adicionado ao carrinho.
        </p>
      )}

      {modalAberto && (
        <ProductVariantModal
          produto={produto}
          onClose={() => setModalAberto(false)}
          onConfirm={confirmarAdicao}
        />
      )}
    </article>
  );
}

export default ProductCard;
