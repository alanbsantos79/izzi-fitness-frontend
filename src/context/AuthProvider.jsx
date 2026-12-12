import { useEffect, useState } from "react";

import { AuthContext } from "./AuthContext.js";
import { verificarSessao } from "../services/authService";

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregarSessao() {
      try {
        const dados = await verificarSessao();
        setUsuario(dados.usuario);
      } catch {
        setUsuario(null);
      } finally {
        setCarregando(false);
      }
    }

    carregarSessao();
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, setUsuario, carregando }}>
      {children}
    </AuthContext.Provider>
  );
}
