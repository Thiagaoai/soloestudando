// Imagem de um lugar do app (src/lib/images.ts): a gerada, quando existir, ou a ilustração SVG.
import { IMAGES, imageSrc, type ImageKey } from "@/lib/images";

export function Illustration({ k, className = "", decorative = false }: { k: ImageKey; className?: string; decorative?: boolean }) {
  return <img src={imageSrc(k)} alt={decorative ? "" : IMAGES[k].alt} data-image-slot={k} className={`object-cover ${className}`} loading="lazy" decoding="async" />;
}
