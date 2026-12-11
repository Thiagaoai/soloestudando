"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import opening from "../../../public/images/knox-abrindo.webp";
import readingLoop from "../../../public/images/knox-leitura-loop.webp";
import readingStill from "../../../public/images/knox-lendo.webp";
import thinkingStill from "../../../public/images/knox-pensando.webp";

// A abertura tem 41 quadros de 50 ms; o WebP seguinte repete a leitura.
const OPENING_MS = 2050;

export function KnoxReadingAvatar({ preparing }: { preparing: boolean }) {
  const [loaded, setLoaded] = useState(false);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (!loaded) return;
    const timer = window.setTimeout(() => setOpened(true), OPENING_MS);
    return () => window.clearTimeout(timer);
  }, [loaded]);

  return (
    <picture className="mt-1 block w-20 shrink-0 self-start">
      <source media="(prefers-reduced-motion: no-preference)" srcSet={opened ? readingLoop.src : opening.src} />
      <Image
        src={preparing ? thinkingStill : readingStill}
        alt=""
        width={80}
        height={80}
        loading="eager"
        unoptimized
        className="rounded-lg"
        onLoad={() => setLoaded(true)}
      />
    </picture>
  );
}
