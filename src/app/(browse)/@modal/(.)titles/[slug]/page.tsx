import { notFound } from "next/navigation";
import { getTitleDetails } from "@/features/catalog/source";
import { TitleDetails } from "@/features/catalog/title-details";
import { TitleDialog } from "@/features/catalog/title-dialog";

export default async function InterceptedTitlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const detail = await getTitleDetails(slug);
  if (!detail) notFound();
  return (
    <TitleDialog>
      <TitleDetails {...detail} headingId="title-dialog-heading" />
    </TitleDialog>
  );
}
