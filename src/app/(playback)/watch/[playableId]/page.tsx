import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getWatch } from "@/features/catalog/source";
import { WatchExperience } from "@/features/playback/player";

type Props = { params: Promise<{ playableId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = (await getWatch((await params).playableId))?.entry;
  const name = entry?.episode?.name ?? entry?.title?.name;
  return { title: name ? `Watch ${name}` : "Watch", robots: { index: false } };
}

export default async function WatchPage({ params }: Props) {
  const playback = await getWatch((await params).playableId);
  if (!playback) notFound();
  return <WatchExperience {...playback} />;
}
