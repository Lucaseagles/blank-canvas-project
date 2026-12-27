import { createLazyFileRoute } from "@tanstack/react-router";
import { Route as SearchRoute } from "./search";
import { InstantSearch } from "@/components/search/InstantSearch";

export const Route = createLazyFileRoute("/search")({ component: SearchPage });

function SearchPage() {
  const search = SearchRoute.useSearch();
  return <InstantSearch initialOpen initialQuery={search.q} />;
}
