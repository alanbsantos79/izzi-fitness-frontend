import { useContext } from "react";
import { Navigate } from "react-router-dom";

import { AuthContext } from "../../context/AuthContext.js";

function RotaProtegida({ children }) {
  const { usuario, carregando } = useContext(AuthContext);

  if (carregando) {
    return <p>Verificando autenticação.....</p>;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default RotaProtegida;
