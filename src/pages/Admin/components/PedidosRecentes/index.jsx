function PedidosRecentes({ pedidos }) {
  function obterCorStatus(status) {
    switch (status) {
      case "PENDENTE":
        return "bg-yellow-100 text-yellow-700";

      case "CONFIRMADO":
        return "bg-green-100 text-green-700";

      case "CANCELADO":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  return (
    <section className="mt-6 bg-white p-6 rounded-xl shadow-sm">
      <h2 className="text-xl font-bold text-izzi-text mb-6">Pedidos recentes</h2>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b text-sm text-gray-500">
              <th className="p-3">Cliente</th>
              <th className="p-3">Data</th>
              <th className="p-3">Valor</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {pedidos.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-6 text-center text-gray-500">
                  Nenhum pedido encontrado.
                </td>
              </tr>
            ) : (
              pedidos.slice(0, 5).map((pedido) => (
                <tr key={pedido.id} className="border-b">
                  <td className="p-3">{pedido.nomeCliente}</td>

                  <td className="p-3">{new Date(pedido.createdAt).toLocaleDateString("pt-BR")}</td>

                  <td className="p-3">
                    {Number(pedido.total).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </td>

                  <td className="p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${obterCorStatus(pedido.status)}`}
                    >
                      {pedido.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default PedidosRecentes;
