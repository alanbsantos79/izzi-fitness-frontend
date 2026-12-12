import { useContext } from "react";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "../../../../context/AuthContext.js";
import { fazerLogout } from "../../../../services/authService";

function HeaderAdmin() {
  const { usuario, setUsuario } = useContext(AuthContext);
  const navegar = useNavigate();

  async function handleLogout() {
    try {
      await fazerLogout();
      setUsuario(null);
      navegar("/login");
    } catch (error) {
      console.error(error.message);
    }
  }

  return (
    <header className="w-full bg-white p-6 border-b flex items-center justify-between">
      <h1 className="text-xl font-bold text-izzi-text">Dashboard</h1>

      <div className="flex items-center gap-4">
        <span className="text-sm text-izzi-text">Olá, {usuario?.nome || "Administrador"}</span>

        <button
          type="button"
          onClick={handleLogout}
          className="bg-izzi text-white px-4 py-2 rounded-lg hover:bg-izzi-hover transition"
        >
          Sair
        </button>
      </div>
    </header>
  );
}

export default HeaderAdmin;
