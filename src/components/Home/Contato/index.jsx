import { useEffect, useState } from "react";

import imagemInstagram from "../../../assets/images/instagram.png";
import imagemWhatsapp from "../../../assets/images/whatsapp.png";
import { buscarConfiguracaoLoja } from "../../../services/storeService.js";

function Contato() {
  const [configuracao, setConfiguracao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarConfiguracao() {
      try {
        const dados = await buscarConfiguracaoLoja();
        if (ativo) {
          setConfiguracao(dados);
        }
      } catch (error) {
        if (ativo) {
          setErro(error.message);
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarConfiguracao();

    return () => {
      ativo = false;
    };
  }, []);

  const whatsappDisponivel = Boolean(
    configuracao?.whatsappAtivo && configuracao?.whatsappNumero,
  );
  const instagramUrl = configuracao?.instagramUrl;
  const instagramDisponivel = typeof instagramUrl === "string" && instagramUrl.trim() !== "";

  return (
    <section id="contato" className="bg-black px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-7xl text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">Conecte-se com a IZZI Fitness</h2>

        {carregando && (
          <p className="mt-6 text-gray-300" role="status">
            Carregando canais de contato...
          </p>
        )}

        {!carregando && erro && (
          <p className="mt-6 text-gray-300" role="status">
            Os canais de contato estão indisponíveis no momento.
          </p>
        )}

        {!carregando && !erro && whatsappDisponivel && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={`https://wa.me/${configuracao.whatsappNumero.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-3 rounded-lg bg-izzi px-5 py-3 font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <img src={imagemWhatsapp} alt="" aria-hidden="true" className="h-6 w-6" />
              Fale conosco pelo WhatsApp
            </a>

            {instagramDisponivel && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center gap-3 rounded-lg border border-white px-5 py-3 font-semibold text-white transition hover:border-izzi hover:text-izzi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <img src={imagemInstagram} alt="" aria-hidden="true" className="h-6 w-6" />
                Acompanhe no Instagram
              </a>
            )}
          </div>
        )}

        {!carregando && !erro && !whatsappDisponivel && !instagramDisponivel && (
          <p className="mt-6 text-gray-300">Nossos canais de contato estarão disponíveis em breve.</p>
        )}

        {!carregando && !erro && !whatsappDisponivel && instagramDisponivel && (
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-lg border border-white px-5 py-3 font-semibold text-white transition hover:border-izzi hover:text-izzi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <img src={imagemInstagram} alt="" aria-hidden="true" className="h-6 w-6" />
            Acompanhe no Instagram
          </a>
        )}
      </div>
    </section>
  );
}

export default Contato;
