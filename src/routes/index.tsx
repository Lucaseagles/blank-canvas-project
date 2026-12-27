import { createFileRoute } from "@tanstack/react-router";
import { getPersonalizedFeed } from "@/lib/personalization.functions";

export const Route = createFileRoute("/")({
  loader: async ({ context }: { context: any }) => {
    try {
      await context.queryClient.ensureQueryData({
        queryKey: ["personalizedFeed", null, 8],
        queryFn: () => getPersonalizedFeed({ data: { userId: null, limit: 8 } }),
      });
    } catch (error) {
      console.error("Consumer home feed error:", error);
    }
  },
  head: () => ({
    title: "RUBI Eagles | Descubra melhor. Compre com inteligência.",
    meta: [
      { name: "description", content: "Achadinhos, vídeos, cupons e produtos selecionados para ajudar você a comparar oportunidades e comprar melhor." },
      { property: "og:title", content: "RUBI Eagles — Descubra melhor. Compre com inteligência." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
