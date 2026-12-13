import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import foto1 from "../../../assets/images/foto1.webp";
import foto2 from "../../../assets/images/foto2.webp";
import foto3 from "../../../assets/images/foto3.webp";
import foto4 from "../../../assets/images/foto4.webp";

const fotografias = [
  { src: foto1, alt: "Modelo IZZI Fitness usando um look esportivo" },
  { src: foto2, alt: "Modelo IZZI Fitness vestindo uma peça da coleção" },
  { src: foto3, alt: "Look fitness IZZI em uma modelo" },
  { src: foto4, alt: "Modelo com roupa fitness da IZZI Fitness" },
];

function MovimenteSeComEstilo() {
  const cartoesRef = useRef([]);
  const [cartoesVisiveis, setCartoesVisiveis] = useState([]);

  useEffect(() => {
    const mostrarTodos = () => setCartoesVisiveis(fotografias.map(() => true));

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      mostrarTodos();
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;

          const indice = Number(entrada.target.dataset.indice);
          setCartoesVisiveis((atuais) => {
            const proximos = [...atuais];
            proximos[indice] = true;
            return proximos;
          });
          observer.unobserve(entrada.target);
        });
      },
      { threshold: 0.15 },
    );

    cartoesRef.current.forEach((cartao) => {
      if (cartao) observer.observe(cartao);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-labelledby="titulo-movimente-se"
      className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <header className="mb-9 text-center sm:mb-12">
          <h2
            id="titulo-movimente-se"
            className="text-3xl font-bold text-izzi-text sm:text-4xl"
          >
            Movimente-se com estilo.
          </h2>
          <p className="mt-4 text-base text-gray-500 sm:text-lg">
            Inspire-se e encontre seu próximo look favorito.
          </p>
        </header>

        <div className="grid grid-cols-2 items-start gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {fotografias.map((fotografia, indice) => (
            <figure
              key={fotografia.src}
              ref={(elemento) => {
                cartoesRef.current[indice] = elemento;
              }}
              data-indice={indice}
              className={`group overflow-hidden rounded-xl bg-izzi-background shadow-sm transition-[opacity,transform,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-md motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none motion-reduce:transform-none ${
                cartoesVisiveis[indice] ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
              }`}
              style={{ transitionDelay: `${indice * 80}ms` }}
            >
              <img
                src={fotografia.src}
                alt={fotografia.alt}
                loading="lazy"
                className="aspect-[3/5] w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transform-none motion-reduce:transition-none"
              />
            </figure>
          ))}
        </div>

        <div className="mt-9 flex justify-center sm:mt-12">
          <Link
            to="/produtos"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-izzi px-6 py-3 font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2"
          >
            Conheça nossas peças
          </Link>
        </div>
      </div>
    </section>
  );
}

export default MovimenteSeComEstilo;
