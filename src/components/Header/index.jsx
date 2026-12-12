import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import logo from "../../assets/images/logo01.png";
import CartIcon from "../CartIcon";

const routeLinks = [
  { to: "/", label: "Início", end: true },
  { to: "/produtos", label: "Produtos" },
];

const sectionLinks = [
  { to: "/#novidades", label: "Novidades" },
  { to: "/#contato", label: "Contato" },
];

function Navigation({ mobile = false, onNavigate }) {
  return (
    <nav
      aria-label="Navegação principal"
      className={mobile ? "flex flex-col gap-4 md:hidden" : "hidden items-center gap-6 md:flex"}
    >
      {routeLinks.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            isActive
              ? "font-semibold text-white underline underline-offset-4"
              : "text-gray-300 transition hover:text-white"
          }
        >
          {item.label}
        </NavLink>
      ))}
      {sectionLinks.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className="text-gray-300 transition hover:text-white"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function Header() {
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <header className="bg-black p-4 text-white sm:p-5">
     <div className="mx-auto grid w-full max-w-7xl grid-cols-[1fr_auto] items-center md:grid-cols-[1fr_auto_1fr]">
        <Link to="/" className="justify-self-start">
          <img src={logo} alt="Izzi Fitness" className="h-10 w-auto object-contain sm:h-12" />
        </Link>

        <Navigation />

        <div className="flex items-center justify-self-end gap-3">
          <CartIcon />
          <button
            type="button"
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            aria-controls="menu-mobile"
            onClick={() => setMenuAberto((aberto) => !aberto)}
            className="rounded-md p-2 text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none">
              {menuAberto ? (
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" />
              )}
            </svg>
          </button>
        </div>

        {menuAberto && (
          <div id="menu-mobile" className="col-span-2 mt-4 border-t border-white/20 pt-4 md:hidden">
            <Navigation mobile onNavigate={() => setMenuAberto(false)} />
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
