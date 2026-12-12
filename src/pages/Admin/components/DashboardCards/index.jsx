function DashboardCards({ produtos, pedidos }) {
  const totalProdutos = produtos.length;

  const produtosAtivos = produtos.filter((produto) => produto.ativo).length;

  const totalPedidos = pedidos.length;

  const pedidosPendentes = pedidos.filter((pedido) => pedido.status === "PENDENTE").length;

  const produtosDesativados = produtos.filter((produto) => !produto.ativo).length;

  const faturamentoTotal = pedidos
    .filter((pedido) => pedido.status === "CONFIRMADO")
    .reduce((total, pedido) => {
      return total + Number(pedido.total);
    }, 0);

  const pedidosCancelados = pedidos.filter((pedido) => pedido.status === "CANCELADO").length;

  const indicadores = [
    {
      titulo: "Total de produtos",
      valor: totalProdutos,
    },
    {
      titulo: "Produtos ativos",
      valor: produtosAtivos,
    },
    {
      titulo: "Total de pedidos",
      valor: totalPedidos,
    },
    {
      titulo: "Pedidos pendentes",
      valor: pedidosPendentes,
    },
    {
      titulo: "Produtos desativados",
      valor: produtosDesativados,
    },

    {
      titulo: "Faturamento total",
      valor: faturamentoTotal,
    },
    {
      titulo: "Pedidos cancelados",
      valor: pedidosCancelados,
    },
  ];

  const formatarMoeda = (valor) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor);
  };

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {indicadores.map((item) => (
        <div key={item.titulo} className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-sm text-gray-500">{item.titulo}</h2>

          <p className="text-3xl font-bold text-izzi-text mt-3">
            {item.titulo === "Faturamento total" ? formatarMoeda(item.valor) : item.valor}
          </p>
        </div>
      ))}
    </section>
  );
}

export default DashboardCards;
