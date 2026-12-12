import { Link } from "react-router-dom";

import imagemHero from "../../../assets/images/fundo3.webp";

function Hero() {
	return (
		<section
			aria-labelledby="hero-titulo"
			className="relative isolate flex min-h-[calc(100svh-5rem)] w-full items-center overflow-hidden bg-black"
		>
			<img
				src={imagemHero}
				alt=""
				aria-hidden="true"
				className="absolute inset-0 h-full w-full object-cover object-[62%_center]"
			/>
			<div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/30" />

			<div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-5 sm:py-20 lg:px-8">
				<div className="max-w-3xl">
					<h1
						id="hero-titulo"
						className="text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl"
					>
						Moda Fitness Feminina para Treinar com Estilo
					</h1>
					<p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-200 sm:text-xl">
						Conforto, estilo e qualidade para acompanhar sua rotina.
					</p>
					<Link
						to="/#colecoes"
						className="mt-8 inline-flex min-h-12 items-center justify-center rounded-lg bg-izzi px-6 py-3 font-semibold text-white transition hover:bg-izzi-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
					>
						Ver nossas coleções
					</Link>
				</div>
			</div>
		</section>
	);
}

export default Hero;
