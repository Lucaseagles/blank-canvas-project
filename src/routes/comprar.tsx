import { createFileRoute } from "@tanstack/react-router";
import { ConsumerHome } from "./index.lazy";

// Canonical consumer entry reuses the existing Home implementation.
export const Route = createFileRoute("/comprar")({
  head: () => ({
    title: "Comprar | RUBI Eagles — Descubra melhor.",
    meta: [{ name: "description", content: "Achadinhos, vídeos, cupons e produtos selecionados para ajudar você a comparar oportunidades e comprar melhor." }],
  }),
  component: ConsumerHome,
});
