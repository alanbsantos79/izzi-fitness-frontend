import { Link } from "react-router-dom";

import imagemLeggings from "../../../assets/images/legging.webp";
import imagemTops from "../../../assets/images/top.webp";
import imagemShorts from "../../../assets/images/short.webp";
import imagemConjunto from "../../../assets/images/conjunto.webp";
import imagemModaPraia from "../../../assets/images/modaPraia.webp";
import imagemBlusa from "../../../assets/images/blusa.webp";
import imagemMacacao from "../../../assets/images/macacão.webp";
import imagemTodas from "../../../assets/images/todas.webp";

const colecoes = [
  { nome: "Leggings", imagem: imagemLeggings },
  { nome: "Tops", imagem: imagemTops },
  { nome: "Shorts", imagem: imagemShorts },
  { nome: "Conjuntos", imagem: imagemConjunto },
  { nome: "Moda Praia", imagem: imagemModaPraia },
  { nome: "Blusas", imagem: imagemBlusa },
  { nome: "Macacões", imagem: imagemMacacao },
  { nome: "Todos os Produtos", imagem: imagemTodas },
];

function Colecoes() {
  return (
    <section
      id="colecoes"
      aria-labelledby="titulo-colecoes"
      className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <h2
          id="titulo-colecoes"
          className="text-center text-3xl font-bold text-izzi-text sm:text-4xl"
        >
          Nossas Coleções
        </h2>

        <p className="mt-4 text-center text-base text-gray-500 sm:text-lg">
          Encontre roupas fitness femininas para diferentes momentos e estilos.
        </p>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {colecoes.map((colecao) => (
            <Link
              key={colecao.nome}
              to="/produtos"
              aria-label={`Ver coleção ${colecao.nome}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-gray-100 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-4"
            >
              <img
                src={colecao.imagem}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

              <div className="absolute inset-x-2 bottom-5 text-center text-white sm:bottom-7">
                <h3 className="text-lg font-bold sm:text-xl">
                  {colecao.nome}
                </h3>

                <span className="mt-2 inline-block text-sm font-medium transition-colors group-hover:text-rose-300">
                  {colecao.categoria ? "Ver coleção" : "Ver catálogo"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Colecoes;
