"use client";
import { useT } from "@/lib/i18n";

export function Footer() {
  const t = useT();
  return (
    <footer className="no-print border-t border-line text-xs text-muted px-4 py-6 text-center">
      {t("footer")}{" "}
      <a className="underline" href="/fontes">
        {t("footerLink")}
      </a>
      {" · "}<a href="/privacidade" className="underline">Privacidade</a>
      {" · "}<a href="/suporte" className="underline">Suporte</a>
      . Soli Deo Gloria.
    </footer>
  );
}
