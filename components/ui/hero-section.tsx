"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Volume2, VolumeX } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { REGIONS } from "@/lib/destinations";
import { cn } from "@/lib/utils";
import { CountUp } from "@/components/count-up";

const px = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1920`;

// Se usan solo si no hay video cargado desde el panel de admin
const SLIDES = [
  { image: px(1450353), label: "Caribe" },
  { image: px(460672), label: "Europa" },
  { image: px(2739664), label: "Amazonía" },
];

const BUDGETS = [
  { label: "Cualquier presupuesto", value: "" },
  { label: "Hasta $1.000", value: "1000" },
  { label: "Hasta $2.500", value: "2500" },
  { label: "Hasta $5.000", value: "5000" },
  { label: "Más de $5.000", value: "5000+" },
];

const TRUST = [
  { big: "5", small: "continentes con paquetes armados" },
  { big: "24 meses", small: "plazo máximo para pagar tu viaje" },
  { big: "4 bancos", small: "aliados en Ecuador" },
  { big: "24/7", small: "asistencia durante tu viaje" },
];

export function HeroSection() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);
  const [region, setRegion] = useState("");
  const [budget, setBudget] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoUrl) return;
    const id = setInterval(() => setCurrent((c) => (c + 1) % SLIDES.length), 7000);
    return () => clearInterval(id);
  }, [videoUrl]);

  useEffect(() => {
    apiFetch("/api/hero")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.videoUrl && setVideoUrl(d.videoUrl))
      .catch(() => {});
  }, []);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (region) q.set("region", region);
    if (budget) q.set("budget", budget);
    router.push(`/destinations${q.toString() ? `?${q}` : ""}#paquetes`);
  };

  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-white">
      {/* Fondo */}
      {videoUrl ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={videoUrl}
          autoPlay
          muted={muted}
          loop
          playsInline
        />
      ) : (
        SLIDES.map((s, i) => (
          <div
            key={s.image}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000",
              i === current ? "opacity-100" : "opacity-0"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.image}
              alt=""
              aria-hidden="true"
              className="h-full w-full animate-ken-burns object-cover"
              fetchPriority={i === 0 ? "high" : "low"}
            />
          </div>
        ))
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/5 to-ink/90" />

      {/* Contenido */}
      <div className="container relative z-10 mx-auto flex flex-1 flex-col items-center justify-end px-4 pb-8 pt-28 text-center md:pb-12">
        <h1 className="max-w-3xl animate-fade-up font-display text-3xl leading-tight tracking-tight [animation-delay:150ms] sm:text-4xl md:text-5xl">
          Tu próximo viaje, hecho a tu medida
        </h1>

        <p className="mt-3 max-w-xl animate-fade-up text-base leading-relaxed text-white/85 [animation-delay:300ms] md:text-lg">
          Vuelos, hotel, visas, seguro y traslados. Paga en cuotas con tu banco.
        </p>

        {/* Buscador */}
        <form
          onSubmit={search}
          className="mt-7 grid w-full max-w-4xl animate-fade-up gap-2 text-left rounded-3xl bg-white/95 p-2.5 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,.7)] backdrop-blur [animation-delay:450ms] sm:grid-cols-[1fr_1fr_auto]"
        >
          <label className="flex flex-col rounded-2xl px-4 py-2.5 transition-colors hover:bg-stone-100">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-stone-500">¿A dónde?</span>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="cursor-pointer bg-transparent py-1 text-base font-semibold outline-none"
            >
              <option value="">Todos los destinos</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col rounded-2xl px-4 py-2.5 transition-colors hover:bg-stone-100">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-stone-500">Presupuesto por persona</span>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="cursor-pointer bg-transparent py-1 text-base font-semibold outline-none"
            >
              {BUDGETS.map((b) => (
                <option key={b.label} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-ink px-8 font-bold text-white transition-all hover:bg-gold-500 hover:text-ink"
          >
            <Search size={18} /> Buscar viajes
          </button>
        </form>
      </div>

      {/* Barra de confianza */}
      <div className="relative z-10 border-t border-white/15 bg-ink/50 backdrop-blur-sm">
        <div className="container mx-auto grid grid-cols-2 gap-x-6 gap-y-3 px-4 py-4 md:grid-cols-4 lg:pr-48">
          {TRUST.map((t, i) => (
            <div key={t.big} className="flex animate-fade-up items-baseline gap-2" style={{ animationDelay: `${600 + i * 100}ms` }}>
              <span className="whitespace-nowrap font-display text-xl text-gold-300 md:text-2xl">
                <CountUp value={t.big} delay={600 + i * 100} />
              </span>
              <span className="text-xs leading-tight text-white/75 md:text-sm">{t.small}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Controles */}
      {videoUrl ? (
        <button
          onClick={() => setMuted((m) => !m)}
          className="absolute right-5 top-28 z-20 hidden h-11 w-11 md:flex items-center justify-center rounded-full border border-white/25 bg-black/40 backdrop-blur transition hover:bg-black/60"
          aria-label={muted ? "Activar sonido" : "Silenciar"}
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      ) : (
        <div className="absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 md:flex">
          {SLIDES.map((s, i) => (
            <button
              key={s.label}
              onClick={() => setCurrent(i)}
              aria-label={`Ver imagen: ${s.label}`}
              className={cn(
                "h-10 w-1.5 rounded-full transition-all duration-500",
                i === current ? "bg-gold-400" : "bg-white/40 hover:bg-white/70"
              )}
            />
          ))}
        </div>
      )}

    </section>
  );
}
