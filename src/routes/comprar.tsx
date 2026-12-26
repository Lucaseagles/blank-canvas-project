import { createFileRoute } from "@tanstack/react-router";
import { ConsumerHome } from "./index";

// Canonical consumer entry path; reuse the existing Home implementation.
// The legacy root path remains available and both routes render the same page.
export const Route = createFileRoute("/comprar")({
  component: ConsumerHome,
});
