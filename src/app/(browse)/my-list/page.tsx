import type { Metadata } from "next";
import { getTitles } from "@/features/catalog/source";
import { CatalogPage } from "@/features/catalog/catalog-layout";
import { MyList } from "@/features/library/my-list";

export const metadata: Metadata = { title: "My List", robots: { index: false } };

export default async function MyListPage() {
  return <CatalogPage name="My List"><MyList titles={await getTitles()} /></CatalogPage>;
}
