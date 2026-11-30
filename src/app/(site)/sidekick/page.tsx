import type { Metadata } from "next";
import Image from "next/image";
import { BoothHero, FeatureGrid } from "@/components/BoothHero";
import { BoothPricing } from "@/components/BoothPricing";
import { LazyVideo } from "@/components/LazyVideo";
import { getSite } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSite();
  return { title: t("sidekick.seo.title"), description: t("sidekick.seo.description"), alternates: { canonical: "/sidekick" } };
}

const ICONS = ["📸", "🎬", "👥", "🌙", "🪪", "🔄"];

export default async function SidekickPage() {
  const { t, r, media, video, keysIn } = await getSite();
  const hero = media("sidekick/hero.jpg");
  const clip = video("sidekick/deck");
  // The admin can replace or add photos in the sidekick folder.
  const photos = keysIn("sidekick").filter((k) => k.startsWith("sidekick/photo-")).map(media);
  const features = ICONS.map((icon, i) => [icon, t(`sidekick.f${i + 1}.title`), t(`sidekick.f${i + 1}.text`)] as const);
  return (
    <>
      <BoothHero slug="sidekick" eyebrow={t("sidekick.eyebrow")} title={r("sidekick.title")} lead={t("sidekick.lead")}>
        <div className="hero-video"><Image src={hero.url} alt="The Sidekick camera drone in flight" fill sizes="360px" priority /></div>
      </BoothHero>

      <section>
        <div className="wrap">
          <h2 className="center">{t("sidekick.features")}</h2>
          <FeatureGrid items={features} />
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2 className="center">{t("sidekick.gallery")}</h2>
          <p className="center muted">{t("sidekick.galleryLead")}</p>
          <div className="photo-grid landscape">
            {photos.map((m, i) => (
              <figure key={m.url} className="tile">
                <Image src={m.url} alt={`Aerial photo taken by the Sidekick drone, photo ${i + 1}`} fill sizes="(max-width:760px) 50vw, 33vw" />
              </figure>
            ))}
            <figure className="tile wide">
              <LazyVideo src={clip.src.url} poster={clip.poster.url} label="Sidekick drone footage on a poolside deck" />
            </figure>
          </div>
        </div>
      </section>

      <BoothPricing slug="sidekick" />
    </>
  );
}
