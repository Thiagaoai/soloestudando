"use client";
import { useState } from "react";
import { SupportForm } from "./SupportForm";

export function ReportAnswer({ resposta, passagem }: { resposta: string; passagem: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={open ? "basis-full" : ""}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded px-1 py-1.5 text-xs text-muted hover:text-accent">
        {open ? "Fechar denúncia" : "Denunciar resposta"}
      </button>
      {open && <SupportForm resposta={resposta} passagem={passagem} />}
    </div>
  );
}
