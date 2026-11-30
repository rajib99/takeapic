import type { Metadata } from "next";
import Image from "next/image";
import { BoothHero, FeatureGrid } from "@/components/BoothHero";
import { BoothPricing } from "@/components/BoothPricing";
import { LazyVideo } from "@/components/LazyVideo";
import { getSite } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSite();
  return { title: t("t360.seo.title"), description: t("t360.seo.description"), alternates: { canonical: "/360-photo-booth" } };
}

const ICONS = ["🔄", "🎬", "🚁", "💡", "📲", "👯"];
const CLIPS = Array.from({ length: 8 }, (_, i) => `360/clip-${String(i + 1).padStart(2, "0")}`);

export default async function ThreeSixtyPage() {
  const { t, r, media, video, keysIn } = await getSite();
  const hero = video("360/hero");
  const wide = video("360/wide");
  // The admin can replace or add photos in the 360 folder.
  const photos = keysIn("360").filter((k) => k.startsWith("360/photo-")).map(media);
  const features = ICONS.map((icon, i) => [icon, t(`t360.f${i + 1}.title`), t(`t360.f${i + 1}.text`)] as const);
  return (
    <>
      <BoothHero slug="360-photo-booth" eyebrow={t("t360.eyebrow")} title={r("t360.title")} lead={t("t360.lead")}>
        <div className="hero-video"><LazyVideo src={hero.src.url} poster={hero.poster.url} label="Guests spinning on the 360 photo booth" /></div>
      </BoothHero>

      <section>
        <div className="wrap">
          <h2 className="center">{t("t360.features")}</h2>
          <FeatureGrid items={features} />
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2 className="center">{t("t360.highlights")}</h2>
          <div className="photo-grid clips">
            {CLIPS.map((base, i) => {
              const v = video(base);
              return (
                <figure key={base} className="tile">
                  <LazyVideo src={v.src.url} poster={v.poster.url} label={`360 photo booth video ${i + 1}`} />
                </figure>
              );
            })}
            {photos.map((m, i) => (
              <figure key={m.url} className="tile">
                <Image src={m.url} alt={`360 photo booth event, photo ${i + 1}`} fill sizes="(max-width:760px) 50vw, 33vw" />
              </figure>
            ))}
            <figure className="tile wide">
              <LazyVideo src={wide.src.url} poster={wide.poster.url} label="The 360 photo booth set up at a 50th birthday party" />
            </figure>
          </div>
        </div>
      </section>

      <BoothPricing slug="360-photo-booth" />
    </>
  );
}
