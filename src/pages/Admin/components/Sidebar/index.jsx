import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-white border-r p-6">
      <h2 className="text-2xl font-bold text-izzi">IZZI Fitness</h2>

      <nav className="mt-10">
        <ul className="space-y-4">
          <li>
            <Link to="/admin">Dashboard</Link>
          </li>

          <li>
            <Link to="/admin/produtos">Produtos</Link>
          </li>

          <li>
            <Link to="/admin/pedidos">Pedidos</Link>
          </li>

          <li>
            <Link to="/admin/categorias">Categorias</Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;
