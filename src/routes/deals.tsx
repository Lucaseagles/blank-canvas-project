import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute('/deals')({
  head: () => ({
    meta: [
      { title: "Ofertas do Dia — Maiores Descontos" },
      { name: "description", content: "Veja as maiores quedas de preço e promoções relâmpago selecionadas em vários marketplaces." },
      { property: "og:title", content: "Ofertas do Dia — Maiores Descontos" },
      { property: "og:description", content: "Veja as maiores quedas de preço e promoções relâmpago selecionadas em vários marketplaces." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
