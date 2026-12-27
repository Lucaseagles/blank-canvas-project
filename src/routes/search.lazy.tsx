import { createLazyFileRoute } from "@tanstack/react-router";
import { InstantSearch } from "@/components/search/InstantSearch";

export const Route = createLazyFileRoute("/search")({ component: SearchPage });

function SearchPage() {
  const search = Route.useSearch();
  return <InstantSearch initialOpen initialQuery={search.q} />;
}
