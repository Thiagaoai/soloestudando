// Marca do Solo Estudando e avatar do Knox (assistente de estudo).
import Image from "next/image";
import knoxAvatar from "../../public/images/knox-avatar.webp";

/** opção de logo escolhida (public/brand/logo-{a,b,c}.svg) */
export const LOGO = "a";

export function Logo({ size = 32, word = true, className = "" }: { size?: number; word?: boolean; className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <img src={`/brand/logo-${LOGO}.svg`} alt="" width={size} height={size} className="shrink-0 rounded-[22%]" />
      {word && (
        <span className="font-serif text-[1.15rem] leading-none tracking-tight text-ink">
          <b className="font-semibold">Solo</b> <span className="font-normal">Estudando</span>
        </span>
      )}
    </span>
  );
}

export function KnoxAvatar({ size = 40, alt = "Knox", className = "" }: { size?: number; alt?: string; className?: string }) {
  return (
    <Image
      src={knoxAvatar}
      unoptimized
      alt={alt}
      width={size}
      height={size}
      className={`shrink-0 rounded-full ${className}`}
    />
  );
}
