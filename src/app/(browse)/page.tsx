import { NavigationLink as Link } from "@/components/navigation-progress";
import { getContinueWatching, getHome } from "@/features/catalog/source";
import { CatalogPage, EmptyState } from "@/features/catalog/catalog-layout";
import { collections, collectionSlugs } from "@/features/catalog/collections";
import { TitleRail } from "@/features/catalog/title-rail";
import { ContinueWatching } from "@/features/library/continue-watching";
import { FeaturedHero } from "./_components/featured-hero";
import styles from "./_components/home.module.css";

export default async function HomePage() {
  const { featured, rails } = await getHome();
  if (!featured.length && !rails.some((rail) => rail.titles.length)) {
    return <CatalogPage name="ReelTone"><EmptyState title="No titles have been published yet" message="Switch to Demo in the header to explore the sample catalog." /></CatalogPage>;
  }
  const playables = await getContinueWatching();
  return (
    <>
      {featured.length > 0 && <FeaturedHero items={featured} />}
      <div className={`page-width ${styles.rails}`}>
        <ContinueWatching entries={playables} />
        {rails.map(({ slug, name, titles }) => (
          <TitleRail key={slug} name={name} titles={titles} href={`/collections/${slug}`} portrait={slug === "animation"} />
        ))}
        <section className={styles.collections} aria-labelledby="browse-collections">
          <h2 id="browse-collections">Browse Collections</h2>
          <Link href="/movies">Movies</Link>
          <Link href="/tv-shows">TV Shows</Link>
          {collectionSlugs.map((slug) => <Link key={slug} href={`/collections/${slug}`}>{collections[slug].name}</Link>)}
        </section>
      </div>
    </>
  );
}
