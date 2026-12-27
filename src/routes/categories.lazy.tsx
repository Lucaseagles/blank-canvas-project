import { createLazyFileRoute } from "@tanstack/react-router";
import { CategoriesPage } from "@/categories/CategoriesPage";

export const Route = createLazyFileRoute("/categories")({ component: CategoriesPage });
