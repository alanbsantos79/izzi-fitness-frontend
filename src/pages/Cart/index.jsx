import { useContext } from "react";
import { Link } from "react-router-dom";

import StoreLayout from "../../components/StoreLayout";
import { CartContext } from "../../context/CartContext.js";
import { getProductImageUrl } from "../../config/api.js";

function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function mesmaVariante(item, produto) {
  return (
    item.id === produto.id &&
    (item.tamanho || "") === (produto.tamanho || "") &&
    (item.cor || "") === (produto.cor || "")
  );
}

function Cart() {
  const { carrinho, setCarrinho, adicionarAoCarrinho } = useContext(CartContext);

  const subtotal = carrinho.reduce(
    (total, produto) => total + Number(produto.preco) * produto.quantidade,
    0,
  );

  function diminuirQuantidade(produtoId) {
    setCarrinho((carrinhoAnterior) =>
      carrinhoAnterior.map((produto) =>
        mesmaVariante(produto, produtoId)
          ? { ...produto, quantidade: Math.max(1, produto.quantidade - 1) }
          : produto,
      ),
    );
  }

  function removerProduto(produtoId) {
    setCarrinho((carrinhoAnterior) =>
      carrinhoAnterior.filter((produto) => !mesmaVariante(produto, produtoId)),
    );
  }

  return (
    <StoreLayout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold text-izzi-text">Meu carrinho</h1>

        {carrinho.length === 0 ? (
          <section className="rounded-xl bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-izzi-text">
              Seu carrinho está esperando por você.
            </p>
            <p className="mt-2 text-gray-600">Explore nossos produtos e escolha seus favoritos.</p>
            <Link
              to="/produtos"
              className="mt-6 inline-block rounded-lg bg-izzi px-5 py-3 font-semibold text-white hover:bg-izzi-hover"
            >
              Ver produtos
            </Link>
          </section>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
            <section aria-label="Produtos no carrinho" className="space-y-4">
              {carrinho.map((produto) => (
                <article
                  key={JSON.stringify([produto.id, produto.tamanho || "", produto.cor || ""])}
                  className="flex items-start gap-3 rounded-xl bg-white p-3 shadow-sm sm:gap-4 sm:p-4"
                >
                  <img
                    src={getProductImageUrl(produto.imagem)}
                    alt={produto.alt || produto.nome}
                    className="aspect-square w-24 shrink-0 rounded-lg bg-gray-50 object-contain"
                  />

                  <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
                    <div className="min-w-0 flex-1">
                      <h2 className="break-words font-bold text-izzi-text">{produto.nome}</h2>
                      <p className="mt-1 text-gray-600">{formatarMoeda(produto.preco)}</p>
                      {(produto.tamanho || produto.cor) && (
                        <p className="mt-1 text-sm text-gray-600">
                          {produto.tamanho && <span>Tamanho: {produto.tamanho}</span>}
                          {produto.tamanho && produto.cor && <span> · </span>}
                          {produto.cor && <span>Cor: {produto.cor}</span>}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => removerProduto(produto)}
                        className="mt-2 text-sm font-medium text-red-600 hover:underline"
                      >
                        Remover
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3 sm:mt-0 sm:flex-col sm:items-end">
                      <div className="flex shrink-0 items-center rounded-lg border border-gray-300">
                        <button
                          type="button"
                          onClick={() => diminuirQuantidade(produto)}
                          aria-label={`Diminuir quantidade de ${produto.nome}`}
                          className="min-h-11 min-w-11 rounded-l-lg text-izzi-text hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2"
                        >
                          −
                        </button>
                        <span className="min-w-10 text-center" aria-live="polite">
                          {produto.quantidade}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            adicionarAoCarrinho(produto, {
                              tamanho: produto.tamanho,
                              cor: produto.cor,
                            })
                          }
                          aria-label={`Aumentar quantidade de ${produto.nome}`}
                          className="min-h-11 min-w-11 rounded-r-lg text-izzi-text hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2"
                        >
                          +
                        </button>
                      </div>
                      <p className="shrink-0 font-semibold text-izzi-text">
                        {formatarMoeda(Number(produto.preco) * produto.quantidade)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <aside className="h-fit rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-izzi-text">Resumo do pedido</h2>
              <div className="mt-5 flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatarMoeda(subtotal)}</span>
              </div>
              <div className="mt-4 flex justify-between border-t pt-4 text-lg font-bold text-izzi-text">
                <span>Total</span>
                <span>{formatarMoeda(subtotal)}</span>
              </div>
              <p className="mt-3 text-sm text-gray-500">Frete e pagamento serão definidos na finalização do pedido.</p>
              <Link
                to="/checkout"
                className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-izzi px-5 py-3 text-center font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2"
              >
                Continuar para checkout
              </Link>
            </aside>
          </div>
        )}
      </div>
    </StoreLayout>
  );
}

export default Cart;
