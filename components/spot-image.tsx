import Image from "next/image";

const spotImages: Record<string, string> = {
  "bibliotheque-sainte-genevieve": "/images/study-spots/bibliotheque-sainte-genevieve.webp",
  "bibliotheque-mazarine": "/images/study-spots/bibliotheque-mazarine.webp",
  "bnf-francois-mitterrand": "/images/study-spots/bnf-francois-mitterrand.webp",
  "bibliotheque-sainte-barbe": "/images/study-spots/bibliotheque-sainte-barbe.webp",
  "bpi-lumiere": "/images/study-spots/bpi-lumiere.webp",
  "bibliotheque-germaine-tillion": "/images/study-spots/bibliotheque-germaine-tillion.webp",
  "mediatheque-francoise-sagan": "/images/study-spots/mediatheque-francoise-sagan.webp",
  "nuage-cafe": "/images/study-spots/nuage-cafe.webp",
  "hubsy-arts-et-metiers": "/images/study-spots/hubsy-arts-et-metiers.webp",
  "hubsy-republique": "/images/study-spots/hubsy-republique.webp",
};

export function SpotImage({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const src = spotImages[slug];
  if (!src) return null;

  return (
    <Image
      src={src}
      alt={`${name} study scene`}
      fill
      sizes="(max-width: 560px) 50vw, (max-width: 900px) 45vw, 33vw"
      className={className}
    />
  );
}
