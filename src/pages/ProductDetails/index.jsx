import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import StoreLayout from "../../components/StoreLayout/index";
import ProductVariantSelector from "../../components/ProductVariantSelector/index";
import { getProductImageUrl } from "../../config/api.js";
import { CartContext } from "../../context/CartContext.js";
import { buscarProdutoPorId } from "../../services/productService.js";

function ProductDetails() {
  const { id } = useParams();
  const { adicionarAoCarrinho } = useContext(CartContext);
  const [produto, setProduto] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [selecao, setSelecao] = useState({ tamanho: "", cor: "", valido: false });
  const [erroSelecao, setErroSelecao] = useState("");
  const [adicionado, setAdicionado] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function carregarProduto() {
      setCarregando(true);
      setErro("");
      setProduto(null);
      setSelecao({ tamanho: "", cor: "", valido: false });

      try {
        const dados = await buscarProdutoPorId(id);
        if (ativo) {
          setProduto(dados);
          setSelecao({ tamanho: "", cor: "", valido: false });
        }
      } catch (error) {
        if (ativo) {
          setErro(error.message || "Não foi possível carregar o produto.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarProduto();

    return () => {
      ativo = false;
    };
  }, [id]);

  const precoFormatado = produto
    ? new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(Number(produto.preco))
    : "";
  const tamanhos = Array.isArray(produto?.tamanhos) ? produto.tamanhos : [];
  const cores = Array.isArray(produto?.cores) ? produto.cores : [];

  function atualizarSelecao(novaSelecao) {
    setSelecao(novaSelecao);
    setErroSelecao("");
    setAdicionado(false);
  }

  function adicionarProduto() {
    if (!selecao.valido && tamanhos.length > 0 && !selecao.tamanho) {
      setErroSelecao("Selecione um tamanho para continuar.");
      setAdicionado(false);
      return;
    }

    if (!selecao.valido && cores.length > 0 && !selecao.cor) {
      setErroSelecao("Selecione uma cor para continuar.");
      setAdicionado(false);
      return;
    }

    if (!selecao.valido && (tamanhos.length > 0 || cores.length > 0)) {
      setErroSelecao("Selecione as opções do produto para continuar.");
      setAdicionado(false);
      return;
    }

    adicionarAoCarrinho(produto, {
      tamanho: selecao.tamanho,
      cor: selecao.cor,
    });
    setErroSelecao("");
    setAdicionado(true);
  }

  return (
    <StoreLayout>
      <div className="bg-izzi-background px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/produtos"
            className="mb-6 inline-flex min-h-10 items-center font-semibold text-izzi hover:text-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2"
          >
            <span aria-hidden="true" className="mr-2">←</span>
            Voltar ao catálogo
          </Link>

          {carregando && (
            <p className="py-16 text-center text-gray-600" role="status">
              Carregando produto...
            </p>
          )}

          {!carregando && erro && (
            <section className="rounded-xl bg-white p-8 text-center shadow-sm" role="alert">
              <h1 className="text-2xl font-bold text-izzi-text">Não foi possível carregar o produto</h1>
              <p className="mt-3 text-gray-600">{erro}</p>
            </section>
          )}

          {!carregando && !erro && !produto && (
            <section className="rounded-xl bg-white p-8 text-center shadow-sm">
              <h1 className="text-2xl font-bold text-izzi-text">Produto não encontrado</h1>
              <p className="mt-3 text-gray-600">
                Este produto não está disponível no catálogo.
              </p>
            </section>
          )}

          {!carregando && !erro && produto && (
            <article className="grid gap-8 rounded-2xl bg-white p-4 shadow-sm sm:gap-10 sm:p-6 lg:grid-cols-2 lg:gap-12 lg:p-10">
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gray-50 p-4 sm:p-8">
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

              <div className="flex flex-col justify-center py-2 sm:py-4">
                <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-izzi">
                  IZZI Fitness
                </p>
                <h1 className="text-3xl font-bold tracking-tight text-izzi-text sm:text-4xl">
                  {produto.nome}
                </h1>
                <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-gray-600">
                  {produto.descricao || "Descrição não disponível."}
                </p>
                <p className="mt-6 text-2xl font-bold text-izzi-text sm:text-3xl">
                  {precoFormatado}
                </p>

                <div className="mt-8">
                  <ProductVariantSelector
                    produto={produto}
                    onSelectionChange={atualizarSelecao}
                  />
                </div>

                {erroSelecao && (
                  <p className="mt-5 text-sm font-medium text-red-600" role="alert">
                    {erroSelecao}
                  </p>
                )}

                {adicionado && (
                  <p className="mt-5 text-sm font-semibold text-izzi" role="status">
                    Produto adicionado ao carrinho.
                  </p>
                )}

                <button
                  type="button"
                  onClick={adicionarProduto}
                  className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-izzi px-6 py-3 font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2 sm:w-auto"
                >
                  Adicionar ao carrinho
                </button>
              </div>
            </article>
          )}
        </div>
      </div>
    </StoreLayout>
  );
}

export default ProductDetails;
