import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import StoreLayout from "../../components/StoreLayout/index";
import { CartContext } from "../../context/CartContext.js";
import { WHATSAPP_NUMBER } from "../../config/whatsapp.js";
import {
  buscarConfiguracaoPagamento,
  criarPedido,
} from "../../services/checkoutService.js";

const FORMULARIO_INICIAL = {
  nomeCliente: "",
  telefone: "",
  tipoEntrega: "",
  cep: "",
  rua: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  estado: "",
  pagamento: "",
};

const CAMPOS_ENDERECO = [
  { nome: "cep", rotulo: "CEP", autocomplete: "postal-code" },
  { nome: "rua", rotulo: "Rua", autocomplete: "street-address" },
  { nome: "numero", rotulo: "Número", autocomplete: "off" },
  { nome: "complemento", rotulo: "Complemento (opcional)", autocomplete: "address-line2" },
  { nome: "bairro", rotulo: "Bairro", autocomplete: "address-level3" },
  { nome: "cidade", rotulo: "Cidade", autocomplete: "address-level2" },
  { nome: "estado", rotulo: "Estado", autocomplete: "address-level1" },
];

const CLASSE_CAMPO =
  "mt-1 min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-izzi-text outline-none transition focus:border-izzi focus:ring-2 focus:ring-izzi/20";

function Checkout() {
  const { carrinho, setCarrinho } = useContext(CartContext);
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [configuracaoPagamento, setConfiguracaoPagamento] = useState(null);
  const [carregandoPagamento, setCarregandoPagamento] = useState(true);
  const [erroPagamento, setErroPagamento] = useState("");
  const [erroFormulario, setErroFormulario] = useState("");
  const [enviandoPedido, setEnviandoPedido] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");
  const [pedidoCriado, setPedidoCriado] = useState(null);
  const envioEmAndamento = useRef(false);

  useEffect(() => {
    let ativo = true;

    async function carregarConfiguracao() {
      try {
        const dados = await buscarConfiguracaoPagamento();
        if (ativo) {
          setConfiguracaoPagamento(dados);
          setFormulario((estadoAtual) => ({
            ...estadoAtual,
            pagamento: dados.pixAtivo ? "Pix" : dados.cartaoAtivo ? "Cartão" : "",
          }));
        }
      } catch (error) {
        if (ativo) {
          setErroPagamento(
            error.message || "Não foi possível carregar as formas de pagamento.",
          );
        }
      } finally {
        if (ativo) {
          setCarregandoPagamento(false);
        }
      }
    }

    carregarConfiguracao();

    return () => {
      ativo = false;
    };
  }, []);

  const subtotal = carrinho.reduce(
    (total, item) => total + Number(item.preco) * item.quantidade,
    0,
  );

  function atualizarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((estadoAtual) => ({ ...estadoAtual, [name]: value }));
    setErroFormulario("");
    setErroEnvio("");
  }

  function validarFormulario() {
    if (formulario.nomeCliente.trim().length < 2) {
      return "Informe seu nome completo com pelo menos 2 caracteres.";
    }

    if (formulario.telefone.trim().length < 10) {
      return "Informe um telefone com pelo menos 10 caracteres.";
    }

    if (!["Entrega", "Retirada"].includes(formulario.tipoEntrega)) {
      return "Selecione entrega ou retirada.";
    }

    if (formulario.tipoEntrega === "Entrega") {
      const camposObrigatorios = [
        ["cep", "CEP"],
        ["rua", "rua"],
        ["numero", "número"],
        ["bairro", "bairro"],
        ["cidade", "cidade"],
        ["estado", "estado"],
      ];
      const campoVazio = camposObrigatorios.find(([campo]) => !formulario[campo].trim());

      if (campoVazio) {
        return `Informe ${campoVazio[1]} para a entrega.`;
      }
    }

    if (!formulario.pagamento) {
      return "Selecione uma forma de pagamento disponível.";
    }

    return "";
  }

  async function enviarPedido(evento) {
    evento.preventDefault();
    setErroEnvio("");

    if (envioEmAndamento.current) {
      return;
    }

    const erro = validarFormulario();
    if (erro) {
      setErroFormulario(erro);
      return;
    }

    setErroFormulario("");
    envioEmAndamento.current = true;
    setEnviandoPedido(true);

    const pedido = {
      nomeCliente: formulario.nomeCliente.trim(),
      telefone: formulario.telefone.trim(),
      tipoEntrega: formulario.tipoEntrega,
      ...(formulario.tipoEntrega === "Entrega"
        ? {
            cep: formulario.cep.trim(),
            rua: formulario.rua.trim(),
            numero: formulario.numero.trim(),
            complemento: formulario.complemento.trim(),
            bairro: formulario.bairro.trim(),
            cidade: formulario.cidade.trim(),
            estado: formulario.estado.trim(),
          }
        : {}),
      pagamento: formulario.pagamento,
      itens: carrinho.map((item) => ({
        produtoId: item.id,
        quantidade: item.quantidade,
        tamanho: item.tamanho ?? null,
        cor: item.cor ?? null,
      })),
    };

    try {
      const resposta = await criarPedido(pedido);
      const dadosPedido = resposta?.pedido;

      if (!dadosPedido?.id || !dadosPedido.status || !Array.isArray(dadosPedido.itens)) {
        throw new Error("A resposta da API não contém os dados esperados do pedido.");
      }

      setPedidoCriado(dadosPedido);
      setCarrinho([]);
    } catch (error) {
      setErroEnvio(error.message || "Não foi possível enviar o pedido. Tente novamente.");
    } finally {
      envioEmAndamento.current = false;
      setEnviandoPedido(false);
    }
  }

  function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function gerarLinkWhatsApp(pedido) {
    const linhasItens = pedido.itens.map((item) => {
      const opcoes = [
        item.tamanho ? "Tamanho: " + item.tamanho : "",
        item.cor ? "Cor: " + item.cor : "",
      ].filter(Boolean);
      const detalhes = opcoes.length > 0 ? " (" + opcoes.join(", ") + ")" : "";
      const totalItem = Number(item.preco) * item.quantidade;

      return (
        "- " +
        item.nome +
        detalhes +
        " | Quantidade: " +
        item.quantidade +
        " | " +
        formatarMoeda(totalItem)
      );
    });
    const endereco =
      pedido.tipoEntrega === "Entrega"
        ? [
            pedido.rua,
            pedido.numero,
            pedido.complemento,
            pedido.bairro,
            pedido.cidade,
            pedido.estado,
            pedido.cep,
          ]
            .filter(Boolean)
            .join(", ")
        : "";
    const mensagem = [
      "Olá, IZZI Fitness! Seguem os dados do meu pedido:",
      "Pedido: " + pedido.id,
      "Cliente: " + pedido.nomeCliente,
      "Telefone: " + pedido.telefone,
      "Tipo de atendimento: " + pedido.tipoEntrega,
      ...(endereco ? ["Endereço: " + endereco] : []),
      "Produtos:",
      ...linhasItens,
      "Subtotal: " + formatarMoeda(pedido.subtotal),
      "Desconto: " + formatarMoeda(pedido.desconto),
      "Frete: " + formatarMoeda(pedido.frete),
      "Total: " + formatarMoeda(pedido.total),
      "Forma de pagamento escolhida: " + pedido.pagamento,
      "Status do pedido: " + pedido.status,
      "O pedido foi registrado e aguarda confirmação da loja. O pagamento não foi realizado por esta solicitação.",
    ].join("\n");

    return (
      "https://wa.me/" +
      WHATSAPP_NUMBER +
      "?text=" +
      encodeURIComponent(mensagem)
    );
  }

  function abrirWhatsApp() {
    if (!pedidoCriado) {
      return;
    }

    window.open(gerarLinkWhatsApp(pedidoCriado), "_blank", "noopener,noreferrer");
  }

  if (pedidoCriado) {
    return (
      <StoreLayout>
        <section className="bg-izzi-background px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="mx-auto max-w-3xl space-y-6">
            <header className="rounded-2xl bg-white p-6 text-center shadow-sm sm:p-10">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-izzi/10 text-3xl font-bold text-izzi" aria-hidden="true">
                ✓
              </span>
              <p className="mt-5 text-sm font-semibold uppercase tracking-wider text-izzi">
                IZZI Fitness
              </p>
              <h1 className="mt-2 text-3xl font-bold text-izzi-text sm:text-4xl">
                Pedido recebido
              </h1>
              <p className="mt-3 text-gray-600">
                Seu pedido foi registrado. Esta confirmação não significa que o pagamento foi realizado.
              </p>
              <p className="mt-5 break-all font-semibold text-izzi-text">
                Pedido: {pedidoCriado.id}
              </p>
              <p className="mt-2 text-gray-600">
                Status: <span className="font-semibold text-izzi-text">{pedidoCriado.status}</span>
              </p>
            </header>

            <section className="rounded-xl bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-xl font-bold text-izzi-text">Resumo confirmado pela loja</h2>
              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-gray-500">Cliente</dt>
                  <dd className="font-medium text-izzi-text">{pedidoCriado.nomeCliente}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Telefone</dt>
                  <dd className="font-medium text-izzi-text">{pedidoCriado.telefone}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Atendimento</dt>
                  <dd className="font-medium text-izzi-text">{pedidoCriado.tipoEntrega}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Forma de pagamento escolhida</dt>
                  <dd className="font-medium text-izzi-text">{pedidoCriado.pagamento}</dd>
                </div>
                {pedidoCriado.tipoEntrega === "Entrega" && (
                  <div className="sm:col-span-2">
                    <dt className="text-gray-500">Endereço de entrega</dt>
                    <dd className="font-medium text-izzi-text">
                      {[pedidoCriado.rua, pedidoCriado.numero, pedidoCriado.complemento,
                        pedidoCriado.bairro, pedidoCriado.cidade, pedidoCriado.estado,
                        pedidoCriado.cep]
                        .filter(Boolean)
                        .join(", ")}
                    </dd>
                  </div>
                )}
              </dl>

              <ul className="mt-6 divide-y divide-gray-100 border-y border-gray-100">
                {pedidoCriado.itens.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4 py-4 text-sm">
                    <span className="text-gray-600">
                      {item.nome} × {item.quantidade}
                      {(item.tamanho || item.cor) && (
                        <span className="block text-xs">
                          {[item.tamanho, item.cor].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-medium text-izzi-text">
                      {formatarMoeda(Number(item.preco) * item.quantidade)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <dt>Subtotal</dt><dd>{formatarMoeda(pedidoCriado.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt>Desconto</dt><dd>{formatarMoeda(pedidoCriado.desconto)}</dd>
                </div>
                <div className="flex justify-between text-gray-600">
                  <dt>Frete</dt><dd>{formatarMoeda(pedidoCriado.frete)}</dd>
                </div>
                <div className="flex justify-between border-t pt-3 text-lg font-bold text-izzi-text">
                  <dt>Total</dt><dd>{formatarMoeda(pedidoCriado.total)}</dd>
                </div>
              </dl>
            </section>

            <Link
              to="/produtos"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-izzi px-5 py-3 font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2"
            >
              Voltar à loja
            </Link>
            <button
              type="button"
              onClick={abrirWhatsApp}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
            >
              Enviar pedido pelo WhatsApp
            </button>
          </div>
        </section>
      </StoreLayout>
    );
  }

  if (carrinho.length === 0) {
    return (
      <StoreLayout>
        <section className="bg-izzi-background px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 text-center shadow-sm">
            <h1 className="text-2xl font-bold text-izzi-text">Seu carrinho está vazio</h1>
            <p className="mt-3 text-gray-600">
              Adicione produtos ao carrinho antes de iniciar o checkout.
            </p>
            <Link
              to="/produtos"
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-izzi px-5 py-3 font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2"
            >
              Ver produtos
            </Link>
          </div>
        </section>
      </StoreLayout>
    );
  }

  return (
    <StoreLayout>
      <section className="bg-izzi-background px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <header className="mb-8">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-izzi">
              IZZI Fitness
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-izzi-text sm:text-4xl">
              Finalizar pedido
            </h1>
            <p className="mt-3 text-gray-600">Informe seus dados para revisar a compra.</p>
          </header>

          <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
            <form
              onSubmit={enviarPedido}
              className="space-y-7 rounded-xl bg-white p-5 shadow-sm sm:p-7"
            >
              <fieldset className="space-y-4">
                <legend className="mb-4 text-lg font-bold text-izzi-text">
                  Seus dados
                </legend>
                <label className="block text-sm font-medium text-izzi-text" htmlFor="nomeCliente">
                  Nome completo
                  <input
                    id="nomeCliente"
                    name="nomeCliente"
                    type="text"
                    autoComplete="name"
                    value={formulario.nomeCliente}
                    onChange={atualizarCampo}
                    required
                    className={CLASSE_CAMPO}
                  />
                </label>
                <label className="block text-sm font-medium text-izzi-text" htmlFor="telefone">
                  Telefone
                  <input
                    id="telefone"
                    name="telefone"
                    type="tel"
                    autoComplete="tel"
                    value={formulario.telefone}
                    onChange={atualizarCampo}
                    required
                    className={CLASSE_CAMPO}
                  />
                </label>
              </fieldset>

              <fieldset>
                <legend className="mb-3 text-lg font-bold text-izzi-text">
                  Tipo de atendimento
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {["Entrega", "Retirada"].map((tipo) => (
                    <label
                      key={tipo}
                      className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-izzi ${
                        formulario.tipoEntrega === tipo
                          ? "border-izzi bg-izzi/5 text-izzi"
                          : "border-gray-300 text-izzi-text hover:border-izzi"
                      }`}
                    >
                      <input
                        type="radio"
                        name="tipoEntrega"
                        value={tipo}
                        checked={formulario.tipoEntrega === tipo}
                        onChange={atualizarCampo}
                        className="accent-izzi"
                      />
                      {tipo}
                    </label>
                  ))}
                </div>
              </fieldset>

              {formulario.tipoEntrega === "Entrega" && (
                <fieldset className="grid gap-4 sm:grid-cols-2">
                  <legend className="col-span-full mb-1 text-lg font-bold text-izzi-text">
                    Endereço de entrega
                  </legend>
                  {CAMPOS_ENDERECO.map(({ nome, rotulo, autocomplete }) => (
                    <label
                      key={nome}
                      className={`block text-sm font-medium text-izzi-text ${
                        nome === "rua" || nome === "complemento" ? "sm:col-span-2" : ""
                      }`}
                      htmlFor={nome}
                    >
                      {rotulo}
                      <input
                        id={nome}
                        name={nome}
                        type="text"
                        autoComplete={autocomplete}
                        value={formulario[nome]}
                        onChange={atualizarCampo}
                        required={nome !== "complemento"}
                        className={CLASSE_CAMPO}
                      />
                    </label>
                  ))}
                </fieldset>
              )}

              <fieldset>
                <legend className="mb-3 text-lg font-bold text-izzi-text">
                  Forma de pagamento
                </legend>
                {carregandoPagamento && (
                  <p className="text-sm text-gray-600" role="status">
                    Carregando formas de pagamento...
                  </p>
                )}
                {!carregandoPagamento && erroPagamento && (
                  <p className="text-sm text-red-600" role="alert">{erroPagamento}</p>
                )}
                {!carregandoPagamento && !erroPagamento && configuracaoPagamento && (
                  <div className="space-y-3">
                    {configuracaoPagamento.pixAtivo && (
                      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-izzi-text transition hover:border-izzi focus-within:ring-2 focus-within:ring-izzi">
                        <input
                          type="radio"
                          name="pagamento"
                          value="Pix"
                          checked={formulario.pagamento === "Pix"}
                          onChange={atualizarCampo}
                          className="accent-izzi"
                        />
                        Pix
                      </label>
                    )}
                    {configuracaoPagamento.cartaoAtivo && (
                      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-izzi-text transition hover:border-izzi focus-within:ring-2 focus-within:ring-izzi">
                        <input
                          type="radio"
                          name="pagamento"
                          value="Cartão"
                          checked={formulario.pagamento === "Cartão"}
                          onChange={atualizarCampo}
                          className="accent-izzi"
                        />
                        Cartão
                      </label>
                    )}
                    {!configuracaoPagamento.pixAtivo && !configuracaoPagamento.cartaoAtivo && (
                      <p className="text-sm text-red-600" role="alert">
                        Nenhuma forma de pagamento está disponível no momento.
                      </p>
                    )}
                  </div>
                )}
              </fieldset>

              {erroFormulario && (
                <p className="text-sm font-medium text-red-600" role="alert">
                  {erroFormulario}
                </p>
              )}
              {erroEnvio && (
                <p className="text-sm font-medium text-red-600" role="alert">
                  {erroEnvio}
                </p>
              )}
              <button
                type="submit"
                aria-busy={enviandoPedido}
                disabled={
                  enviandoPedido || carregandoPagamento || Boolean(erroPagamento) || !configuracaoPagamento ||
                  (!configuracaoPagamento.pixAtivo && !configuracaoPagamento.cartaoAtivo)
                }
                className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-izzi px-6 py-3 font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {enviandoPedido ? (
                  <>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className="mr-2 h-5 w-5 animate-spin"
                      fill="none"
                    >
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" />
                    </svg>
                    Enviando pedido...
                  </>
                ) : (
                  "Confirmar pedido"
                )}
              </button>
            </form>

            <aside className="h-fit rounded-xl bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-xl font-bold text-izzi-text">Resumo do carrinho</h2>
              <ul className="mt-4 space-y-3">
                {carrinho.map((item) => (
                  <li
                    key={JSON.stringify([item.id, item.tamanho || "", item.cor || ""])}
                    className="flex justify-between gap-4 text-sm"
                  >
                    <span className="text-gray-600">
                      {item.nome} × {item.quantidade}
                      {(item.tamanho || item.cor) && (
                        <span className="block text-xs">
                          {[item.tamanho, item.cor].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-medium text-izzi-text">
                      {Number(item.preco * item.quantidade).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex justify-between border-t pt-4 font-bold text-izzi-text">
                <span>Subtotal</span>
                <span>
                  {subtotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                </span>
              </div>
              <Link
                to="/carrinho"
                className="mt-5 inline-flex min-h-10 items-center font-semibold text-izzi hover:text-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-izzi"
              >
                Voltar ao carrinho
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}

export default Checkout;
