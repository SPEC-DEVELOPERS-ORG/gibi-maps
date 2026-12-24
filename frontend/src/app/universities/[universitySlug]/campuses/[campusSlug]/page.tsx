import type { Metadata } from "next";
import { PlaceList } from "@/features/directory/PlaceList.tsx";
import { SampleDataBanner } from "@/features/directory/SampleDataBanner.tsx";
import { LoadFailed, loadFailedMetadata } from "@/features/status/LoadFailed.tsx";
import { getCampus } from "@/lib/api.ts";

interface Props {
  params: Promise<{ universitySlug: string; campusSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { universitySlug, campusSlug } = await params;
  const data = await getCampus(universitySlug, campusSlug);
  return data ? { title: `${data.campus.name}, ${data.university.name}` } : loadFailedMetadata;
}

export default async function CampusPage({ params }: Props) {
  const { universitySlug, campusSlug } = await params;
  const data = await getCampus(universitySlug, campusSlug);
  if (!data) return <LoadFailed />;
  const { campus, university, categories, places } = data;

  return (
    <div className="stack-lg">
      <nav aria-label="Breadcrumb">
        <a href="/">All campuses</a>
      </nav>
      <section className="stack" aria-labelledby="campus-title">
        <p className="eyebrow">{university.name}</p>
        <h1 id="campus-title">{campus.name}</h1>
        {campus.dataClass === "SAMPLE" && <SampleDataBanner />}
      </section>
      {/* Search (GM-04) and the Leaflet map (GM-06) go here. */}
      <PlaceList places={places} categories={categories} />
    </div>
  );
}
