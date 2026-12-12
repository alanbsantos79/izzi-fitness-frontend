
import { useContext } from "react";
import { Link } from "react-router-dom";

import { CartContext } from "../../context/CartContext.js";

function CartIcon() {
  const { carrinho } = useContext(CartContext);

  const quantidade = carrinho.reduce(
    (total, item) => total + item.quantidade,
    0,
  );

  return (
    <Link
      to="/carrinho"
      aria-label={`Carrinho com ${quantidade} ${quantidade === 1 ? "item" : "itens"}`}
      className="flex shrink-0 items-center justify-center rounded-full p-2 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <span className="relative flex h-10 w-10 items-center justify-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-7 w-7 text-white"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>

        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-izzi px-1 text-xs font-bold text-white">
          {quantidade}
        </span>
      </span>
    </Link>
  );
}

export default CartIcon;
