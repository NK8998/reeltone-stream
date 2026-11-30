import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTitleDetails } from "@/features/catalog/source";
import { TitleDetails } from "@/features/catalog/title-details";
import styles from "@/features/catalog/details.module.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = (await getTitleDetails((await params).slug))?.title;
  if (!title) return {};
  return { title: title.name, description: title.synopsis, openGraph: { title: title.name, description: title.synopsis } };
}

export default async function TitlePage({ params }: Props) {
  const { slug } = await params;
  const detail = await getTitleDetails(slug);
  if (!detail) notFound();
  return <div className={styles.direct}><TitleDetails {...detail} /></div>;
}
