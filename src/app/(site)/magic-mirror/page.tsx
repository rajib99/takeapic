import type { Metadata } from "next";
import Image from "next/image";
import { BoothHero, FeatureGrid } from "@/components/BoothHero";
import { BoothPricing } from "@/components/BoothPricing";
import { LazyVideo } from "@/components/LazyVideo";
import { getSite } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSite();
  return { title: t("mirror.seo.title"), description: t("mirror.seo.description"), alternates: { canonical: "/magic-mirror" } };
}

const ICONS = ["🪞", "🗣️", "✍️", "🖨️", "🎩", "📲"];
const CLIPS = [
  ["mirror/wedding", "The Magic Mirror at a wedding reception"],
  ["mirror/party", "Guests posing at the Magic Mirror during a quinceañera"],
  ["mirror/prints", "Magic Mirror prints coming out of the printer"],
] as const;

export default async function MagicMirrorPage() {
  const { t, r, video, media, keysIn } = await getSite();
  const hero = video("mirror/hero");
  const photos = keysIn("mirror").filter((k) => k.startsWith("mirror/photo-")).map(media);
  const features = ICONS.map((icon, i) => [icon, t(`mirror.f${i + 1}.title`), t(`mirror.f${i + 1}.text`)] as const);
  return (
    <>
      <BoothHero slug="magic-mirror" eyebrow={t("mirror.eyebrow")} title={r("mirror.title")} lead={t("mirror.lead")}>
        <div className="hero-video"><LazyVideo src={hero.src.url} poster={hero.poster.url} label="The Magic Mirror booth in action" /></div>
      </BoothHero>

      <section>
        <div className="wrap">
          <h2 className="center">{t("mirror.features")}</h2>
          <FeatureGrid items={features} />
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2 className="center">{t("mirror.moments")}</h2>
          <p className="center muted">{t("mirror.momentsLead")}</p>
          <div className="photo-grid clips">
            {CLIPS.map(([base, label]) => {
              const v = video(base);
              return (
                <figure key={base} className="tile">
                  <LazyVideo src={v.src.url} poster={v.poster.url} label={label} />
                </figure>
              );
            })}
            {photos.map((m, i) => (
              <figure key={m.url} className="tile">
                <Image src={m.url} alt={`Magic Mirror photo booth at an event, photo ${i + 1}`} fill sizes="(max-width:760px) 50vw, 33vw" />
              </figure>
            ))}
          </div>
        </div>
      </section>

      <BoothPricing slug="magic-mirror" />
    </>
  );
}
