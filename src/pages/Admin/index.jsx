import { useEffect, useState } from "react";

import { buscarPedidosAdmin, buscarProdutosAdmin } from "../../services/dashboardService";
import DashboardCards from "./components/DashboardCards";
import HeaderAdmin from "./components/HeaderAdmin";
import PedidosRecentes from "./components/PedidosRecentes";
import Sidebar from "./components/Sidebar";

function Admin() {
  const [produtos, setProdutos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarDados() {
      try {
        setErro("");

        const dadosProdutos = await buscarProdutosAdmin();
        const dadosPedidos = await buscarPedidosAdmin();

        setProdutos(dadosProdutos);
        setPedidos(dadosPedidos);
      } catch (error) {
        setErro(error.message);
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, []);

  return (
    <div className="min-h-screen bg-izzi-background flex">
      <Sidebar />

      <div className="flex-1">
        <HeaderAdmin />

        <main className="p-8">
          <h2 className="text-2xl font-bold text-izzi-text mb-6">Visão geral da loja</h2>

          {carregando ? (
            <p>Carregando informações do painel...</p>
          ) : erro ? (
            <p className="text-red-500">{erro}</p>
          ) : (
            <>
              <DashboardCards produtos={produtos} pedidos={pedidos} />

              <PedidosRecentes pedidos={pedidos} />
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default Admin;
