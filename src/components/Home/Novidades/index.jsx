import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProductCard from "../../ProductCard";
import { buscarProdutos } from "../../../services/productService.js";

function Novidades() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarProdutos() {
      try {
        const dados = await buscarProdutos();
        setProdutos(dados.slice(0, 4));
      } catch (error) {
        setErro(error.message);
      } finally {
        setCarregando(false);
      }
    }

    carregarProdutos();
  }, []);

  return (
    <section id="novidades" className="bg-izzi-background px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-center text-3xl font-bold text-izzi-text sm:mb-12 sm:text-4xl">
          Novidades
        </h2>

        {carregando && (
          <p className="text-center text-gray-600" role="status">
            Carregando novidades...
          </p>
        )}

        {!carregando && erro && (
          <p className="text-center text-red-600" role="alert">
            {erro}
          </p>
        )}

        {!carregando && !erro && produtos.length === 0 && (
          <p className="text-center text-gray-600">Ainda não há produtos disponíveis. Volte em breve!</p>
        )}

        {!carregando && !erro && produtos.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {produtos.map((produto) => (
              <ProductCard key={produto.id} produto={produto} />
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            to="/produtos"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-izzi px-6 py-3 font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2"
          >
            Ver todos os produtos
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Novidades;
