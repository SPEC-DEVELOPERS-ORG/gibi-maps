import type { Metadata } from "next";
import { SampleDataBanner } from "@/features/directory/SampleDataBanner.tsx";
import { UniversityDirectory } from "@/features/directory/UniversityDirectory.tsx";
import { LoadFailed, loadFailedMetadata } from "@/features/status/LoadFailed.tsx";
import { listUniversities } from "@/lib/api.ts";

export async function generateMetadata(): Promise<Metadata> {
  return (await listUniversities()) ? {} : loadFailedMetadata;
}

export default async function HomePage() {
  const universities = await listUniversities();
  if (!universities) return <LoadFailed />;

  const hasSample = universities.some((u) => u.campuses.some((c) => c.dataClass === "SAMPLE"));

  return (
    <div className="stack-lg">
      <section className="stack" aria-labelledby="home-title">
        <h1 id="home-title">Find your way around campus</h1>
        <p className="lede">Choose your university and campus to find buildings, offices, and services.</p>
        {hasSample && <SampleDataBanner />}
      </section>
      <UniversityDirectory universities={universities} />
    </div>
  );
}
