import "server-only";
import { cache } from "react";
import { getMode } from "@/features/account/server/mode";
import * as demo from "./catalog";
import { collectionSlugs, collections, getCollection as demoCollection } from "./collections";
import type { CatalogPlayableEntry, Episode, Playable, PlayableEntry, Title } from "./types";

type Featured = { title: Title; backdrop: string };
type Rail = { slug: string; name: string; titles: Title[] };
type SourceTitle = Title & { playable?: Playable; backdrop?: string };
type SourceDetail = SourceTitle & { related: SourceTitle[] };

function showTitle({ playable, backdrop, ...title }: SourceTitle): Title {
  return { ...title, artwork: title.artwork || backdrop || "", asset: title.asset ?? playable };
}

async function live<T>(path: string) {
  const backend = process.env.REELTONE_SERVER_URL;
  if (!backend) throw new Error("ReelTone’s live catalog is unavailable.");
  const response = await fetch(new URL("/api/stream" + path, backend), {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5000),
  });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error("The live catalog could not be loaded.");
  return response.json() as Promise<T>;
}

export const getTitles = cache(async (): Promise<Title[]> => {
  if (await getMode() === "demo") return demo.titles;
  const titles: Title[] = [];
  let offset: number | null = 0;
  while (offset !== null) {
    const result: { items: SourceTitle[]; nextOffset: number | null } | undefined = await live(`/titles?limit=100&offset=${offset}`);
    if (!result) throw new Error("The live catalog could not be loaded.");
    titles.push(...result.items.map(showTitle));
    if (result.nextOffset !== null && result.nextOffset <= offset) throw new Error("Invalid catalog page.");
    offset = result.nextOffset;
  }
  return titles;
});

export const getHome = cache(async (): Promise<{ featured: Featured[]; rails: Rail[] }> => {
  if (await getMode() === "demo") {
    return {
      featured: demo.featured,
      rails: collectionSlugs.filter((slug) => slug !== "short-films")
        .map((slug) => ({ slug, name: collections[slug].name, titles: collections[slug].titles })),
    };
  }
  const response = await live<{
    featured: { title: SourceTitle; backdrop?: string }[];
    rails: { slug: string; name: string; titles: SourceTitle[] }[];
  }>("/home");
  if (!response) throw new Error("The live catalog could not be loaded.");
  return {
    featured: response.featured.map(({ title, backdrop }) => ({ title: showTitle(title), backdrop: backdrop || title.artwork })),
    rails: response.rails.map((rail) => ({ ...rail, titles: rail.titles.map(showTitle) })),
  };
});

export const getTitleDetails = cache(async (slug: string) => {
  if (await getMode() === "demo") {
    const title = demo.getTitle(slug);
    if (!title) return;
    return { title, related: demo.relatedTo(title), backdrop: demo.featured.find((entry) => entry.title.slug === slug)?.backdrop, demo: true };
  }
  const detail = await live<SourceDetail>(`/titles/${encodeURIComponent(slug)}`);
  if (!detail) return;
  const { related, ...title } = detail;
  return { title: showTitle(title), related: related.map(showTitle), backdrop: detail.backdrop, demo: false };
});

export const getCollection = cache(async (slug: string) => {
  if (await getMode() === "demo") return demoCollection(slug);
  const collection = await live<{ name: string; description: string; titles: SourceTitle[] }>(`/collections/${encodeURIComponent(slug)}`);
  return collection && { ...collection, titles: collection.titles.map(showTitle) };
});

export async function getContinueWatching(): Promise<CatalogPlayableEntry[]> {
  if (await getMode() === "demo") return demo.playables;
  const catalog = await getTitles();
  const entries: CatalogPlayableEntry[] = catalog.flatMap((title) => title.kind !== "series" && title.asset ? [{ title, asset: title.asset }] : []);
  const series = catalog.filter((title) => title.kind === "series");
  for (let start = 0; start < series.length; start += 6) {
    const details = await Promise.all(series.slice(start, start + 6).map(({ slug }) => getTitleDetails(slug)));
    for (const detail of details) {
      if (!detail) continue;
      const { title } = detail;
      for (const season of title.seasons ?? []) {
        for (const episode of season.episodes) entries.push({ title, season: season.number, episode, asset: episode.asset });
      }
    }
  }
  return entries;
}

type SourceVideo = Omit<Playable, "manifestUrl"> & {
  manifestUrl: string | null;
  title?: { slug: string };
  season?: number;
  episode?: Omit<Episode, "asset">;
  next?: { id: string; name: string };
};

export const getWatch = cache(async (id: string): Promise<{ entry: PlayableEntry; related: Title[] } | undefined> => {
  if (await getMode() === "demo") {
    const entry = demo.getPlayable(id);
    if (entry) return { entry, related: entry.title ? demo.relatedTo(entry.title) : [] };
    return;
  }
  const video = await live<SourceVideo>(`/videos/${encodeURIComponent(id)}`);
  if (!video?.manifestUrl) return;
  const { title, season, episode, next, ...media } = video;
  const detail = title ? await getTitleDetails(title.slug) : undefined;
  const asset = { ...media, manifestUrl: video.manifestUrl };
  return {
    entry: { title: detail?.title, asset, season, episode: episode && { ...episode, asset }, next },
    related: detail?.related ?? [],
  };
});
