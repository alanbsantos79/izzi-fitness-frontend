import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import StoreLayout from "../../components/StoreLayout";
import Hero from "../../components/Home/Hero";
import Colecoes from "../../components/Home/Colecoes";
import Novidades from "../../components/Home/Novidades";
import Contato from "../../components/Home/Contato";

function Home() {
  const location = useLocation();

  useEffect(() => {
    const targetId = location.hash.slice(1);

    if (!targetId) {
      return undefined;
    }

    const frameId = window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [location.hash]);

  return (
    <StoreLayout>
      <Hero />
      <Colecoes />
      <Novidades />
      <Contato />
    </StoreLayout>
  );
}

export default Home;
