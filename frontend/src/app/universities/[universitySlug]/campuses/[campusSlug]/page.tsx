import type { Metadata } from "next";
import { PlaceList } from "@/features/directory/PlaceList.tsx";
import { SampleDataBanner } from "@/features/directory/SampleDataBanner.tsx";
import { getCampus } from "@/lib/api.ts";

interface Props {
  params: Promise<{ universitySlug: string; campusSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { universitySlug, campusSlug } = await params;
  const { campus, university } = await getCampus(universitySlug, campusSlug);
  return { title: `${campus.name}, ${university.name}` };
}

export default async function CampusPage({ params }: Props) {
  const { universitySlug, campusSlug } = await params;
  const { campus, university, categories, places } = await getCampus(universitySlug, campusSlug);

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
