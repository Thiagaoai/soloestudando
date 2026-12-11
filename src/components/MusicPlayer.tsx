"use client";
// Player da Música do dia. Nada toca nem carrega sozinho: primeiro aparece só a capa estática com o botão Play;
// o player oficial (YouTube sem cookies ou Spotify) só é carregado quando a pessoa aperta Play — e só então com autoplay.
// Um único player por página (só no Estudo do dia).
import { useState } from "react";

export function MusicPlayer({ url, titulo, artista }: { url: string; titulo: string; artista: string }) {
  const [on, setOn] = useState(false);
  const yt = url.match(/(?:[?&]v=|youtu\.be\/)([\w-]{11})/)?.[1];
  const sp = url.match(/open\.spotify\.com\/(track|album|playlist)\/(\w+)/);
  if (!yt && !sp) return null;
  const src = yt
    ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&playsinline=1&rel=0`
    : `https://open.spotify.com/embed/${sp![1]}/${sp![2]}?utm_source=generator&autoplay=1`;
  return (
    <>
      <div className={`relative mt-3 w-full overflow-hidden rounded-xl bg-black ${yt ? "aspect-video" : "h-[152px]"}`}>
        {on ? (
          <iframe
            title={`${titulo} — ${artista}`}
            src={src}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setOn(true)}
            className="group absolute inset-0 h-full w-full text-left"
            aria-label={`Tocar ${titulo}, de ${artista}`}
          >
            {yt ? (
              <img src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
            ) : (
              <span className="block h-full w-full bg-gradient-to-br from-navy to-[#3a2232]" />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="flex items-center gap-2 rounded-full bg-white/95 px-5 py-3 font-semibold text-ember shadow-lg transition group-hover:scale-105">
                <span className="text-lg leading-none">▶</span> Play
              </span>
            </span>
            <span className="absolute inset-x-0 bottom-0 p-3 text-sm text-white">
              <b className="block leading-tight">{titulo}</b>
              <span className="opacity-90">{artista}</span>
            </span>
          </button>
        )}
      </div>
      {on && yt && <p className="mt-1 text-xs text-muted">No iPhone, se não começar sozinha, toque no ▶ do vídeo.</p>}
    </>
  );
}
