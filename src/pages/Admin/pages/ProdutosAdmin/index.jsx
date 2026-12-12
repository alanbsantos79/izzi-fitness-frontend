import { useCallback, useEffect, useRef, useState } from "react";
import { API_URL, getProductImageUrl } from "../../../../config/api.js";
import { requisicaoAdmin } from "../../../../services/adminRequest.js";
import { buscarCategorias } from "../../../../services/categoryService.js";
import { buscarTodosProdutos } from "../../../../services/productService";

function ProdutosAdmin() {
	const [formularioAberto, setFormularioAberto] = useState(false);

	const [formulario, setFormulario] = useState({
		nome: "",
		descricao: "",
		preco: "",
		categoria: "",
		imagem: "",
		alt: "",
		tamanhos: [],
		cores: [],
		destaque: false,
		ativo: true,
		quantidadeEstoque: 0,
	});

	const [arquivoImagem, setArquivoImagem] = useState(null);
	const [previaImagem, setPreviaImagem] = useState("");
	const [erroImagem, setErroImagem] = useState("");
	const inputImagemRef = useRef(null);
	const [sucessoImagem, setSucessoImagem] = useState("");
	const [salvandoProduto, setSalvandoProduto] = useState(false);
	const [sucessoProduto, setSucessoProduto] = useState("");
	const [erroProduto, setErroProduto] = useState("");

	const [produtos, setProdutos] = useState([]);
	const [carregandoProdutos, setCarregandoProdutos] = useState(true);
	const [erroProdutos, setErroProdutos] = useState("");
	const [produtoEditando, setProdutoEditando] = useState(null);
	const [categorias, setCategorias] = useState([]);
	const [carregandoCategorias, setCarregandoCategorias] = useState(true);
	const [erroCategorias, setErroCategorias] = useState("");

	const categoriaOriginalProduto = produtoEditando
		? (produtos.find((produto) => produto.id === produtoEditando)?.categoria ?? "")
		: "";
	const categoriaOriginalIndisponivel =
		categoriaOriginalProduto && !categorias.some((categoria) => categoria.nome === categoriaOriginalProduto);
	const categoriaSelecionadaValida =
		!carregandoCategorias &&
		!erroCategorias &&
		Boolean(formulario.categoria.trim()) &&
		(categorias.some((categoria) => categoria.nome === formulario.categoria) ||
			(Boolean(produtoEditando) && formulario.categoria === categoriaOriginalProduto));

	const carregarProdutos = useCallback(async () => {
		try {
			return {
				produtos: await buscarTodosProdutos(),
				erro: "",
			};
		} catch (erro) {
			return {
				produtos: null,
				erro: erro.message,
			};
		}
	}, []);

	const aplicarResultadoProdutos = useCallback((resultado) => {
		if (resultado.produtos !== null) {
			setProdutos(resultado.produtos);
		}

		setErroProdutos(resultado.erro);
		setCarregandoProdutos(false);
	}, []);

	const atualizarProdutos = useCallback(async () => {
		const resultado = await carregarProdutos();
		aplicarResultadoProdutos(resultado);
	}, [carregarProdutos, aplicarResultadoProdutos]);

	useEffect(() => {
		let ativo = true;

		carregarProdutos().then((resultado) => {
			if (ativo) {
				aplicarResultadoProdutos(resultado);
			}
		});

		return () => {
			ativo = false;
		};
	}, [carregarProdutos, aplicarResultadoProdutos]);

	useEffect(() => {
		let ativo = true;

		buscarCategorias()
			.then((dados) => {
				if (ativo) {
					setCategorias(dados);
					setErroCategorias("");
				}
			})
			.catch((erro) => {
				if (ativo) {
					setErroCategorias(erro.message);
				}
			})
			.finally(() => {
				if (ativo) {
					setCarregandoCategorias(false);
				}
			});

		return () => {
			ativo = false;
		};
	}, []);

	function handleChange(evento) {
		const { name, value } = evento.target;

		setFormulario((estadoAnterior) => ({
			...estadoAnterior,
			[name]: value,
		}));
	}

	function limparFormulario() {
		setFormulario({
			nome: "",
			descricao: "",
			preco: "",
			categoria: "",
			imagem: "",
			alt: "",
			tamanhos: [],
			cores: [],
			destaque: false,
			ativo: true,
			quantidadeEstoque: 0,
		});

		setArquivoImagem(null);
		setPreviaImagem("");
		setErroImagem("");
		setSucessoImagem("");

		if (inputImagemRef.current) {
			inputImagemRef.current.value = "";
		}
	}

	async function enviarImagem() {
		if (!arquivoImagem) {
			const mensagem = "Selecione uma imagem para o produto.";
			setErroImagem(mensagem);
			throw new Error(mensagem);
		}

		try {
			setErroImagem("");
			setSucessoImagem("");

			const dados = new FormData();
			dados.append("imagem", arquivoImagem);

			const resposta = await requisicaoAdmin(`${API_URL}/admin/produtos/upload`, {
				method: "POST",
				body: dados,
			});

			const resultado = await resposta.json();

			if (!resposta.ok) {
				throw new Error(resultado.message || "Erro ao cadastrar produto.");
			}

			console.log("Produto cadastrado:", resultado);

			if (!resposta.ok) {
				throw new Error(resultado.message || "Erro ao enviar imagem.");
			}

			setFormulario((estadoAnterior) => ({
				...estadoAnterior,
				imagem: resultado.imagem,
			}));

			setSucessoImagem("Imagem enviada com sucesso!");
			return resultado.imagem;
		} catch (erro) {
			setErroImagem(erro.message);
			throw erro;
		}
	}

	async function salvarProduto() {
		try {
			setErroProduto("");
			setSucessoProduto("");
			setSalvandoProduto(true);
			const dadosProduto = prepararDadosProduto();

			if (!Number.isFinite(dadosProduto.preco) || dadosProduto.preco <= 0) {
				throw new Error("O preço deve ser maior que zero.");
			}

			const nomeProduto = dadosProduto.nome.trim();

			if (nomeProduto.length < 2) {
				throw new Error("O nome do produto deve ter pelo menos 2 caracteres.");
			}

			if (carregandoCategorias) {
				throw new Error("Aguarde o carregamento das categorias antes de salvar.");
			}

			if (erroCategorias) {
				throw new Error("Não foi possível carregar as categorias. Tente novamente mais tarde.");
			}

			const categoriaValida = categorias.some(
				(categoria) => categoria.nome === dadosProduto.categoria.trim(),
			);
			const mantendoCategoriaAntiga =
				Boolean(produtoEditando) &&
				dadosProduto.categoria.trim() === categoriaOriginalProduto;

			if (!dadosProduto.categoria.trim() || (!categoriaValida && !mantendoCategoriaAntiga)) {
				throw new Error("Informe a categoria do produto.");
			}

			dadosProduto.categoria = dadosProduto.categoria.trim();

			if (dadosProduto.tamanhos.length === 0) {
				throw new Error("Informe pelo menos um tamanho.");
			}

			if (dadosProduto.cores.length === 0) {
				throw new Error("Informe pelo menos uma cor.");
			}

			if (
				!Number.isInteger(dadosProduto.quantidadeEstoque) ||
				dadosProduto.quantidadeEstoque < 0
			) {
				throw new Error(
					"O estoque deve ser um número inteiro maior ou igual a zero.",
				);
			}

			if (arquivoImagem) {
				const caminhoImagem = await enviarImagem();
				dadosProduto.imagem = caminhoImagem;
			}

			const url = produtoEditando
				? `${API_URL}/admin/produtos/${produtoEditando}`
				: `${API_URL}/admin/produtos`;

			const metodo = produtoEditando ? "PATCH" : "POST";

			const resposta = await requisicaoAdmin(url, {
				method: metodo,
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(dadosProduto),
			});

			const resultado = await resposta.json();

			if (!resposta.ok) {
				throw new Error(resultado.message || "Erro ao cadastrar produto.");
			}

			console.log("Produto cadastrado com sucesso:", resultado);
			setSucessoProduto(
				produtoEditando
					? "Produto atualizado com sucesso!"
					: "Produto cadastrado com sucesso!",
			);
			await atualizarProdutos();
			setProdutoEditando(null);
			limparFormulario();
		} catch (erro) {
			console.error("Erro ao cadastrar produto:", erro);
			setErroProduto(erro.message);
		} finally {
			setSalvandoProduto(false);
		}
	}

	function editarProduto(produto) {
		setProdutoEditando(produto.id);

		setFormulario({
			...produto,
			preco: String(produto.preco),
		});

		setFormularioAberto(true);
	}

	async function excluirProduto(id) {
		const confirmar = window.confirm(
			"Tem certeza que deseja excluir este produto?",
		);

		if (!confirmar) {
			return;
		}

		try {
			const resposta = await requisicaoAdmin(`${API_URL}/admin/produtos/${id}`, {
				method: "DELETE",
			});

			const resultado = await resposta.json();

			if (!resposta.ok) {
				throw new Error(resultado.message || "Erro ao excluir produto.");
			}

			await atualizarProdutos();
		} catch (erro) {
			console.error("Erro ao excluir produto:", erro);
			setErroProdutos(erro.message);
		}
	}

	function removerImagem() {
		setArquivoImagem(null);
		setPreviaImagem("");
		setErroImagem("");

		inputImagemRef.current.value = "";

		setFormulario((estadoAnterior) => ({
			...estadoAnterior,
			imagem: "",
		}));
	}

	const produto = prepararDadosProduto();

	console.log(produto);

	function prepararDadosProduto() {
		const dadosProduto = {
			...formulario,
			tamanhos: formulario.tamanhos.filter((tamanho) => tamanho !== ""),
			cores: formulario.cores.filter((cor) => cor !== ""),
			preco: formulario.preco === "" ? null : Number(formulario.preco),
			quantidadeEstoque: Number(formulario.quantidadeEstoque),
		};

		return dadosProduto;
	}

	return (
		<div className="min-h-screen bg-izzi-background p-8">
			<div className="max-w-7xl mx-auto">
				<div className="flex items-center justify-between mb-8">
					<div>
						<h1 className="text-2xl font-bold text-izzi-text">
							Gerenciamento de Produtos
						</h1>

						<p className="text-gray-500 mt-2">
							Cadastre, edite e gerencie os produtos da loja.
						</p>
					</div>

					<button
						type="button"
						onClick={() => {
							limparFormulario();
							setProdutoEditando(null);
							setFormularioAberto(true);
						}}
						className="bg-izzi text-white px-5 py-3 rounded-lg hover:bg-izzi-hover"
					>
						+ Novo Produto
					</button>
				</div>
				{carregandoProdutos && <p>Carregando produtos...</p>}

				{erroProdutos && <p className="text-red-600">{erroProdutos}</p>}

				{!carregandoProdutos && !erroProdutos && (
					<div className="bg-white rounded-xl shadow-sm p-6 mb-6">
						<h2 className="text-xl font-bold mb-4">Produtos cadastrados</h2>
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
							{produtos.map((produto) => (
								<div
									key={produto.id}
									className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
								>
									<img
										src={getProductImageUrl(produto.imagem)}
										alt={produto.alt || produto.nome}
										className="w-full h-64 object-contain bg-gray-50 rounded-lg p-2"
									/>
									<h3 className="font-semibold">{produto.nome}</h3>
									<p>Categoria: {produto.categoria}</p>
									<p className="text-lg font-bold text-izzi mt-2">
										{Number(produto.preco).toLocaleString("pt-BR", {
											style: "currency",
											currency: "BRL",
										})}
									</p>
									<p>Estoque: {produto.quantidadeEstoque}</p>
									<span
										className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
											produto.ativo
												? "bg-green-100 text-green-700"
												: "bg-red-100 text-red-700"
										}`}
									>
										{produto.ativo ? "Ativo" : "Inativo"}
									</span>
									<div className="flex justify-between items-center mt-4 pt-3 border-t">
										<button
											type="button"
											onClick={() => editarProduto(produto)}
											className="text-izzi font-medium hover:underline"
										>
											Editar
										</button>

										<button
											type="button"
											onClick={() => excluirProduto(produto.id)}
											className="text-red-600 font-medium hover:underline"
										>
											Excluir
										</button>
									</div>
								</div>
							))}
						</div>
					</div>
				)}

				{formularioAberto && (
					<div className="bg-white p-6 rounded-xl shadow-sm">
						<div className="flex items-center justify-between mb-4">
							<h2 className="text-xl font-bold text-izzi-text mb-4">
								{produtoEditando ? "Editar produto" : "Cadastrar novo produto"}
							</h2>

							<button
								type="button"
								onClick={() => {
									limparFormulario();
									setProdutoEditando(null);
									setFormularioAberto(false);
								}}
								className="text-gray-500 hover:text-red-500"
							>
								Fechar
							</button>
						</div>
						<div className="mb-4">
							<label className="block text-sm font-medium mb-2">
								Imagem do produto
								<input
									ref={inputImagemRef}
									type="file"
									accept="image/*"
									onChange={(evento) => {
										const arquivo = evento.target.files[0];

										if (arquivo) {
											setArquivoImagem(arquivo);
											setPreviaImagem(URL.createObjectURL(arquivo));
										}
									}}
									className="w-full border border-gray-300 rounded-lg p-3 file:mr-4"
								/>
							</label>
							{arquivoImagem && (
								<div className="flex items-center gap-3 mt-3">
									<span className="text-sm text-gray-600">
										{arquivoImagem.name}
									</span>

									<button
										type="button"
										onClick={removerImagem}
										className="text-red-500 hover:text-red-700 font-bold"
										title="Remover imagem"
									>
										X
									</button>
								</div>
							)}

							{previaImagem && (
								<div className="mt-4">
									<p className="text-sm font-medium mb-2">Prévia da imagem:</p>

									<img
										src={previaImagem}
										alt="Prévia do produto"
										className="w-48 h-60 object-contain rounded-lg border bg-gray-50 p-2"
									/>
								</div>
							)}

							{erroImagem && (
								<p className="text-sm text-red-600 mt-2">{erroImagem}</p>
							)}
							{sucessoImagem && (
								<p className="text-sm text-green-600 mt-2">{sucessoImagem}</p>
							)}
						</div>

						<div className="mb-4">
							<label className="block text-sm mb-2">
								Nome do produto
								<input
									type="text"
									name="nome"
									value={formulario.nome}
									onChange={handleChange}
									placeholder="Ex.: Legging Fitness Power"
									className="mt-2 w-full border border-gray-300 rounded-lg p-3 focus:border-izzi focus:outline-none focus:ring-2 focus:ring-izzi/20"
								/>
							</label>

							<p className="mt-2 text-xs text-gray-500">
								Informe o tipo da peça e sua principal característica. Ex.: Top
								Fitness Nadador Preto.
							</p>
						</div>

						<div className="mb-4">
							<label className="block text-sm mb-2">
								Descrição do produto
								<textarea
									name="descricao"
									value={formulario.descricao}
									onChange={handleChange}
									placeholder="Descreva o produto, suas características, modelagem e benefícios..."
									rows="4"
									className="mt-2 w-full border border-gray-300 rounded-lg p-3 focus:border-izzi focus:outline-none focus:ring-2 focus:ring-izzi/20"
								/>
							</label>

							<div className="flex justify-between items-center mt-2">
								<p className="text-xs text-gray-500">
									Descreva características reais do produto.
								</p>

								<span className="text-xs text-gray-500 tabular-nums">
									{formulario.descricao.length} caracteres
								</span>
							</div>
						</div>

						<div className="mb-4">
							<label className="block text-sm font-medium mb-2">
								Preço (R$)
								<input
									type="number"
									name="preco"
									value={formulario.preco}
									onChange={handleChange}
									placeholder="129.90"
									min="0.01"
									step="0.01"
									className="w-full border border-gray-300 rounded-lg p-3"
								/>
							</label>
						</div>
						<div className="mb-4">
							<label className="block text-sm font-medium mb-2">
								Categoria
								<select
									name="categoria"
									value={formulario.categoria}
									onChange={handleChange}
									disabled={carregandoCategorias || Boolean(erroCategorias) || (categorias.length === 0 && !categoriaOriginalProduto)}
									aria-busy={carregandoCategorias}
									className="w-full border border-gray-300 rounded-lg p-3 disabled:cursor-not-allowed disabled:bg-gray-100"
								>
									<option value="">
										{carregandoCategorias
											? "Carregando categorias..."
											: erroCategorias
												? "Categorias indisponíveis"
												: categorias.length === 0 && !categoriaOriginalProduto
													? "Nenhuma categoria ativa disponível"
													: "Selecione uma categoria"}
									</option>
									{categoriaOriginalIndisponivel && (
										<option value={categoriaOriginalProduto}>
											{categoriaOriginalProduto} (categoria atual, indisponível)
										</option>
									)}
									{categorias.map((categoria) => (
										<option key={categoria.id} value={categoria.nome}>
											{categoria.nome}
										</option>
									))}
								</select>
							</label>
							{carregandoCategorias && (
								<p className="mt-2 text-sm text-gray-500" role="status">
									Carregando categorias...
								</p>
							)}
							{erroCategorias && (
								<p className="mt-2 text-sm text-red-600" role="alert">
									Não foi possível carregar as categorias. Tente novamente mais tarde.
								</p>
							)}
							{!carregandoCategorias && !erroCategorias && categorias.length === 0 && !categoriaOriginalProduto && (
								<p className="mt-2 text-sm text-gray-500">
									Não há categorias ativas disponíveis para selecionar.
								</p>
							)}
						</div>
						<div className="mb-4">
							<label className="block text-sm font-medium mb-2">
								Quantidade em estoque
								<input
									type="number"
									name="quantidadeEstoque"
									value={formulario.quantidadeEstoque}
									onChange={handleChange}
									min="0"
									step="1"
									className="w-full border border-gray-300 rounded-lg p-3"
								/>
							</label>
						</div>
						<div className="mb-4">
							<label className="block text-sm font-medium mb-2">
								Tamanhos disponíveis
								<input
									type="text"
									name="tamanhos"
									value={formulario.tamanhos.join(", ")}
									onChange={(evento) => {
										const tamanhos = evento.target.value
											.split(",")
											.map((tamanho) => tamanho.trim());

										setFormulario((estadoAnterior) => ({
											...estadoAnterior,
											tamanhos,
										}));
									}}
									placeholder="Ex.: P, M, G, GG"
									className="w-full border border-gray-300 rounded-lg p-3"
								/>
							</label>
						</div>
						<div className="mb-4">
							<label className="block text-sm font-medium mb-2">
								Cores disponíveis
								<input
									type="text"
									name="cores"
									value={formulario.cores.join(", ")}
									onChange={(evento) => {
										const cores = evento.target.value
											.split(",")
											.map((cor) => cor.trim());

										setFormulario((estadoAnterior) => ({
											...estadoAnterior,
											cores,
										}));
									}}
									placeholder="Ex.: Preto, Rosa, Branco"
									className="w-full border border-gray-300 rounded-lg p-3"
								/>
							</label>
						</div>
						<div className="flex gap-6 mb-4">
							<label className="flex items-center gap-2">
								<input
									type="checkbox"
									name="destaque"
									checked={formulario.destaque}
									onChange={(evento) =>
										setFormulario((estadoAnterior) => ({
											...estadoAnterior,
											destaque: evento.target.checked,
										}))
									}
								/>
								Produto em destaque
							</label>

							<label className="flex items-center gap-2">
								<input
									type="checkbox"
									name="ativo"
									checked={formulario.ativo}
									onChange={(evento) =>
										setFormulario((estadoAnterior) => ({
											...estadoAnterior,
											ativo: evento.target.checked,
										}))
									}
								/>
								Produto ativo
							</label>
						</div>

						<button
							type="button"
							onClick={salvarProduto}
							disabled={salvandoProduto || !categoriaSelecionadaValida}
							className="bg-izzi text-white px-5 py-3 rounded-lg hover:bg-izzi-hover disabled:opacity-50"
						>
							{salvandoProduto
								? "Salvando..."
								: produtoEditando
									? "Atualizar produto"
									: "Cadastrar produto"}
						</button>
						{sucessoProduto && (
							<p className="text-sm text-green-600 mt-3">{sucessoProduto}</p>
						)}
						{erroProduto && (
							<p className="text-sm text-red-600 mt-3">{erroProduto}</p>
						)}
					</div>
				)}
			</div>
		</div>
	);
}

export default ProdutosAdmin;
