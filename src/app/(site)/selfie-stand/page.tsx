import type { Metadata } from "next";
import Image from "next/image";
import { BoothHero, FeatureGrid } from "@/components/BoothHero";
import { BoothPricing } from "@/components/BoothPricing";
import { LazyVideo } from "@/components/LazyVideo";
import { getSite } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getSite();
  return { title: t("selfie.seo.title"), description: t("selfie.seo.description"), alternates: { canonical: "/selfie-stand" } };
}

const ICONS = ["🤳", "💡", "✨", "🖨️", "🎩", "📲"];
const PHOTOS = ["11", "12", "16", "17", "18", "19", "20", "29", "33", "54", "57", "62"].map((n) => `gallery/event-${n}.jpg`);

export default async function SelfieStandPage() {
  const { t, r, video, media, visible } = await getSite();
  const clip = video("booths/mirror");
  const features = ICONS.map((icon, i) => [icon, t(`selfie.f${i + 1}.title`), t(`selfie.f${i + 1}.text`)] as const);
  return (
    <>
      <BoothHero slug="selfie-stand" eyebrow={t("selfie.eyebrow")} title={r("selfie.title")} lead={t("selfie.lead")}>
        <div className="hero-video"><LazyVideo src={clip.src.url} poster={clip.poster.url} label="The Selfie Stand in action" /></div>
      </BoothHero>

      <section>
        <div className="wrap">
          <h2 className="center">{t("selfie.features")}</h2>
          <FeatureGrid items={features} />
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2 className="center">{t("selfie.moments")}</h2>
          <p className="center muted">{t("selfie.momentsLead")}</p>
          <div className="masonry">
            {PHOTOS.filter(visible).map(media).map((m, i) => (
              <figure key={m.url} className="masonry-item">
                <Image src={m.url} alt={`Guests posing at the Selfie Stand, photo ${i + 1}`} width={m.w} height={m.h} sizes="(max-width:760px) 50vw, 33vw" />
              </figure>
            ))}
          </div>
        </div>
      </section>

      <BoothPricing slug="selfie-stand" />
    </>
  );
}
