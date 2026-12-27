import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/feed")({
  head: () => ({ meta: [{ title: "Descubra — RUBI Eagles" }, { name: "description", content: "Descubra produtos, histórias e oportunidades selecionadas para você na RUBI Eagles." }] }),
});
