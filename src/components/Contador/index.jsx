import { useState } from "react";

function Contador() {
  const [contador, setcontador] = useState(0);

  function somar() {
    setcontador((soma) => soma + 1);
  }

  function diminuir() {
    setcontador((sub) => (sub > 0 ? sub - 1 : 0));
  }

  return (
    <div className="border mt-3 p-5 flex flex-col  items-center">
      <h2 className="text-3xl font-bold">Contador</h2>
      <span className="text-5xl font-semibold  m-5 ">{contador}</span>
      <div className="flex gap-3.5">
        <button
          type="button"
          onClick={somar}
          className="bg-gray-600 text-white px-3.5 py-2 rounded-xl"
        >
          +
        </button>
        <button
          type="button"
          onClick={diminuir}
          className="bg-gray-600 text-white px-4 py-2 rounded-xl"
        >
          -
        </button>
      </div>
    </div>
  );
}

export default Contador;
