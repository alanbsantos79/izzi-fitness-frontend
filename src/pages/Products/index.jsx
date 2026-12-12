import { useEffect, useState } from "react";

import ProductCard from "../../components/ProductCard";
import StoreLayout from "../../components/StoreLayout/index";
import { buscarCategorias } from "../../services/categoryService.js";
import { buscarProdutos } from "../../services/productService";

function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaSelecionada, setCategoriaSelecionada] = useState("Todas");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [erroCategorias, setErroCategorias] = useState("");

  useEffect(() => {
    async function carregarProdutos() {
      try {
        const [resultadoProdutos, resultadoCategorias] = await Promise.allSettled([
          buscarProdutos(),
          buscarCategorias(),
        ]);

        if (resultadoProdutos.status === "fulfilled") {
          setProdutos(resultadoProdutos.value);
        } else {
          setErro(resultadoProdutos.reason.message);
        }

        if (resultadoCategorias.status === "fulfilled") {
          setCategorias(resultadoCategorias.value);
        } else {
          setErroCategorias(
            resultadoCategorias.reason.message ||
              "Não foi possível carregar as categorias.",
          );
        }
      } finally {
        setCarregando(false);
      }
    }

    carregarProdutos();
  }, []);

  const produtosFiltrados =
    categoriaSelecionada === "Todas"
      ? produtos
      : produtos.filter((produto) => produto.categoria === categoriaSelecionada);

  const categoriasDisponiveis = [
    ...new Set(categorias.map((categoria) => categoria.nome.trim())),
  ];

  return (
    <StoreLayout>
      <section className="bg-izzi-background px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <header className="mb-8 border-b border-gray-200 pb-6 sm:mb-10 sm:pb-8">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-izzi">
              IZZI Fitness
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-izzi-text sm:text-4xl lg:text-5xl">
              Catálogo de Produtos
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base">
              Encontre produtos para acompanhar sua rotina de treino.
            </p>
          </header>

          {carregando && <p>Carregando produtos...</p>}
          {erro && <p>{erro}</p>}
          {erroCategorias && <p>{erroCategorias}</p>}

          {!carregando && !erro && !erroCategorias && (
            <>
              <nav
                aria-label="Filtrar produtos por categoria"
                className="mb-6 flex flex-wrap gap-2 sm:mb-8"
              >
                {["Todas", ...categoriasDisponiveis].map((categoria) => {
                  const selecionada = categoriaSelecionada === categoria;

                  return (
                    <button
                      key={categoria}
                      type="button"
                      aria-pressed={selecionada}
                      onClick={() => setCategoriaSelecionada(categoria)}
                      className={`min-h-10 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2 ${
                        selecionada
                          ? "border-izzi bg-izzi text-white"
                          : "border-gray-300 bg-white text-izzi-text hover:border-izzi hover:text-izzi"
                      }`}
                    >
                      {categoria}
                    </button>
                  );
                })}
              </nav>

              {produtosFiltrados.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
                  {produtosFiltrados.map((produto) => (
                    <ProductCard key={produto.id} produto={produto} />
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-gray-600">
                  {categoriaSelecionada === "Todas"
                    ? "Nenhum produto disponível no momento."
                    : `Nenhum produto encontrado na categoria ${categoriaSelecionada}.`}
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </StoreLayout>
  );
}

export default Produtos;
