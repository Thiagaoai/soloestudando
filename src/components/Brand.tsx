// Marca do Solo Estudando e avatar do Knox (assistente de estudo).
import Image from "next/image";
import knoxAvatar from "../../public/images/knox-avatar.webp";
import knoxLendo from "../../public/images/knox-lendo.webp";
import knoxPensando from "../../public/images/knox-pensando.webp";
import knoxRespondendo from "../../public/images/knox-respondendo.webp";

export function Wordmark() {
  return (
    <span className="whitespace-nowrap font-sans font-normal leading-none tracking-tight text-ink">
      <strong className="font-semibold">Solo</strong> Estudando
    </span>
  );
}

const expressoes = { acolhendo: knoxAvatar, lendo: knoxLendo, pensando: knoxPensando, respondendo: knoxRespondendo };

export function KnoxAvatar({ size = 40, alt = "Knox", className = "", expressao = "acolhendo" }: { size?: number; alt?: string; className?: string; expressao?: keyof typeof expressoes }) {
  return (
    <Image
      src={expressoes[expressao]}
      unoptimized
      alt={alt}
      width={size}
      height={size}
      className={`shrink-0 rounded-full ${className}`}
    />
  );
}
