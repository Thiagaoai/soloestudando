"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import type { Map as LMap, LayerGroup } from "leaflet";

export type MapMarker = { id: string; lat: number; lon: number; label: string; sub?: string; href?: string; strong?: boolean };

/** Mapa (Leaflet + OpenStreetMap). Marcadores circulares, sem dependência de imagens. */
export function BibleMap({ markers, height = 320, onSelect }: { markers: MapMarker[]; height?: number; onSelect?: (id: string) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);
  const LRef = useRef<typeof import("leaflet") | null>(null);

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !el.current || map.current) return;
      LRef.current = L;
      map.current = L.map(el.current, { scrollWheelZoom: false, worldCopyJump: true }).setView([31.8, 35.2], 6);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · locais: OpenBible.info/Theographic',
        maxZoom: 18,
      }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);
      draw(); // eslint-disable-line
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    draw();
  }, [markers]); // eslint-disable-line react-hooks/exhaustive-deps

  function draw() {
    const L = LRef.current;
    if (!L || !map.current || !layer.current) return;
    layer.current.clearLayers();
    const pts: [number, number][] = [];
    for (const m of markers) {
      const color = m.strong ? "#7a2e1f" : "#a67c2d";
      const c = L.circleMarker([m.lat, m.lon], { radius: m.strong ? 7 : 5, color: "#fff", weight: 1.5, fillColor: color, fillOpacity: 0.9 });
      const html = `<b>${esc(m.label)}</b>${m.sub ? `<br/><span style="color:#6b6358">${esc(m.sub)}</span>` : ""}${m.href ? `<br/><a href="${m.href}">abrir →</a>` : ""}`;
      c.bindPopup(html);
      c.bindTooltip(esc(m.label), { direction: "top", offset: [0, -4] });
      if (onSelect) c.on("click", () => onSelect(m.id));
      c.addTo(layer.current);
      pts.push([m.lat, m.lon]);
    }
    if (pts.length === 1) map.current.setView(pts[0], 8);
    else if (pts.length > 1) map.current.fitBounds(L.latLngBounds(pts).pad(0.25), { maxZoom: 9 });
  }

  return <div ref={el} style={{ height }} className="z-0 w-full overflow-hidden rounded-lg border border-line" />;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
