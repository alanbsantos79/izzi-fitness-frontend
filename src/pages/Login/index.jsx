import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "../../context/AuthContext.js";
import { fazerLogin } from "../../services/authService";

function Login() {
  const { setUsuario } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const navegar = useNavigate();

  async function handleSubmit(evento) {
    evento.preventDefault();

    setErro("");
    setCarregando(true);

    try {
      const dados = await fazerLogin(email, senha);

      setUsuario(dados.usuario);
      navegar("/admin");
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-izzi-background px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-white p-8 rounded-xl shadow-md">
        <h1 className="text-2xl font-bold text-izzi-text text-center mb-6">Login Administrativo</h1>

        <div className="mb-4">
          <label className="block mb-2 text-izzi-text">
            E-mail
            <input
              type="email"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              placeholder="Digite seu e-mail"
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-izzi"
            />
          </label>
        </div>

        <div className="mb-6">
          <label className="block mb-2 text-izzi-text">
            Senha
            <input
              type="password"
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              placeholder="Digite sua senha"
              className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-izzi"
            />
          </label>
        </div>
        {erro && <p className="text-red-500 text-sm">{erro}</p>}

        <button
          type="submit"
          disabled={carregando}
          className="w-full bg-izzi text-white p-3 rounded-lg hover:bg-izzi-hover transition"
        >
          {carregando ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}

export default Login;
