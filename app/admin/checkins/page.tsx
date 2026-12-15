"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface Checkin {
  _id: string;
  passenger: string;
  phone: string;
  email: string;
  airline: string;
  flightNumber: string;
  bookingCode: string;
  origin: string;
  destination: string;
  departureLocal: string;
  utcOffset: string;
  hoursBefore: number;
  departureAt: string;
  opensAt: string;
  done: boolean;
  notifiedAt: string | null;
  notes: string;
}

const emptyForm = {
  passenger: "",
  phone: "",
  email: "",
  airline: "",
  flightNumber: "",
  bookingCode: "",
  origin: "",
  destination: "",
  departureLocal: "",
  utcOffset: "-05:00",
  hoursBefore: "",
  notes: "",
};

type Form = typeof emptyForm;

const OFFSETS = [
  "-10:00", "-08:00", "-07:00", "-06:00", "-05:00", "-04:00", "-03:00", "-02:00",
  "+00:00", "+01:00", "+02:00", "+03:00", "+04:00", "+05:30", "+07:00", "+08:00",
  "+09:00", "+10:00", "+11:00", "+12:00",
];

// Orden = urgencia
const STATUS = {
  abierto: { label: "Abierto, pendiente", style: "bg-red-100 text-red-700", order: 0 },
  pronto: { label: "Abre en menos de 24 h", style: "bg-amber-100 text-amber-800", order: 1 },
  programado: { label: "Programado", style: "bg-blue-100 text-blue-700", order: 2 },
  vencido: { label: "Vuelo ya salió", style: "bg-gray-200 text-gray-600", order: 3 },
  hecho: { label: "Hecho", style: "bg-emerald-100 text-emerald-700", order: 4 },
};

const getStatus = (c: Checkin, now: number): keyof typeof STATUS => {
  if (c.done) return "hecho";
  if (now >= Date.parse(c.departureAt)) return "vencido";
  const untilOpen = Date.parse(c.opensAt) - now;
  if (untilOpen <= 0) return "abierto";
  return untilOpen <= 24 * 3600 * 1000 ? "pronto" : "programado";
};

const formatEcuador = (iso: string) =>
  new Date(iso).toLocaleString("es-EC", { timeZone: "America/Guayaquil", dateStyle: "medium", timeStyle: "short" });

const formatLocal = (local: string) => {
  const [date, time] = local.split("T");
  return `${date.split("-").reverse().join("/")} ${time}`;
};

const whatsappLink = (c: Checkin) => {
  let number = c.phone.replace(/\D/g, "");
  if (number.startsWith("0")) number = `593${number.slice(1)}`; // celular de Ecuador
  const flight = [c.airline, c.flightNumber].filter(Boolean).join(" ");
  const code = c.bookingCode ? ` Código de reserva: ${c.bookingCode}.` : "";
  const opening = Date.now() >= Date.parse(c.opensAt)
    ? "ya está abierto"
    : `se abre el ${formatEcuador(c.opensAt)} (hora de Ecuador)`;
  const text = `Hola ${c.passenger}, te saluda Let's Go Travel. El check-in de tu vuelo ${flight} del ${formatLocal(c.departureLocal)} ${opening}.${code}`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
};

const inputClass = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-amber-500 focus:outline-none";

export default function CheckinsAdminPage() {
  const [items, setItems] = useState<Checkin[]>([]);
  const [form, setForm] = useState<Form>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showClosed, setShowClosed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const request = useCallback(async (path: string, method = "GET", body?: unknown) => {
    const res = await apiFetch(path, {
      method,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) {
      localStorage.removeItem("adminToken");
      window.location.href = "/admin/login";
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.message || "No se pudo completar la operación.");
    return data;
  }, []);

  const load = useCallback(async () => {
    try {
      setItems(await request("/api/checkins"));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      setNow(Date.now());
      load();
    }, 60 * 1000);
    return () => clearInterval(timer);
  }, [load]);

  const run = async (action: () => Promise<unknown>) => {
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error.");
    }
  };

  const reset = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await run(async () => {
      await request(editingId ? `/api/checkins/${editingId}` : "/api/checkins", editingId ? "PUT" : "POST", form);
      reset();
    });
    setSaving(false);
  };

  const set = (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  // Reutiliza las horas que ya se usaron con la misma aerolínea
  const fillHours = () => {
    const match = items.find((c) => c.airline.toLowerCase() === form.airline.trim().toLowerCase());
    if (match && !form.hoursBefore) setForm((f) => ({ ...f, hoursBefore: String(match.hoursBefore) }));
  };

  const edit = (c: Checkin) => {
    const next = { ...emptyForm };
    (Object.keys(next) as (keyof Form)[]).forEach((key) => (next[key] = String(c[key] ?? "")));
    setForm(next);
    setEditingId(c._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const rows = items
    .map((c) => ({ ...c, status: getStatus(c, now) }))
    .filter((c) => showClosed || (c.status !== "hecho" && c.status !== "vencido"))
    .sort((a, b) => STATUS[a.status].order - STATUS[b.status].order || Date.parse(a.opensAt) - Date.parse(b.opensAt));

  const openCount = items.filter((c) => getStatus(c, now) === "abierto").length;
  const airlines = Array.from(new Set(items.map((c) => c.airline)));

  const field = (key: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input className={`${inputClass} mt-1`} value={form[key]} onChange={set(key)} {...props} />
    </label>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Check-ins</h1>
          <p className="text-slate-500">Recordatorios de check-in de los pasajeros</p>
        </div>
        <div className="rounded-xl bg-white px-5 py-3 shadow">
          <span className="text-2xl font-bold text-red-600">{openCount}</span>
          <span className="ml-2 text-sm text-slate-500">abiertos por hacer</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white p-4 shadow sm:p-6">
        <h2 className="text-lg font-bold">{editingId ? "Editar vuelo" : "Nuevo vuelo"}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {field("passenger", "Pasajero *", { required: true })}
          {field("phone", "WhatsApp", { type: "tel", placeholder: "09..." })}
          {field("email", "Correo", { type: "email" })}
          {field("airline", "Aerolínea *", { required: true, list: "airlines", onBlur: fillHours })}
          {field("flightNumber", "Número de vuelo")}
          {field("bookingCode", "Código de reserva")}
          {field("origin", "Origen", { placeholder: "UIO" })}
          {field("destination", "Destino", { placeholder: "MIA" })}
          {field("departureLocal", "Salida (hora del boleto) *", { type: "datetime-local", required: true })}
          <label className="block text-sm font-medium text-slate-700">
            Zona horaria del origen *
            <select className={`${inputClass} mt-1`} value={form.utcOffset} onChange={set("utcOffset")}>
              {OFFSETS.map((o) => (
                <option key={o} value={o}>
                  UTC{o}{o === "-05:00" ? " (Ecuador continental)" : ""}
                </option>
              ))}
            </select>
          </label>
          {field("hoursBefore", "Check-in abre (horas antes) *", { type: "number", min: 1, max: 720, required: true, placeholder: "Según la aerolínea" })}
          {field("notes", "Notas")}
        </div>
        <datalist id="airlines">
          {airlines.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={saving} className="rounded-lg bg-amber-400 px-5 py-2 font-bold text-black hover:bg-amber-500 disabled:opacity-50">
            {saving ? "Guardando..." : editingId ? "Guardar cambios" : "Agregar"}
          </button>
          {editingId && (
            <button type="button" onClick={reset} className="rounded-lg border border-slate-300 px-5 py-2">
              Cancelar
            </button>
          )}
        </div>
      </form>

      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-red-700">{error}</p>}

      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} />
        Mostrar hechos y vuelos que ya salieron
      </label>

      {loading ? (
        <p className="text-slate-500">Cargando...</p>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-slate-500 shadow">No hay check-ins pendientes.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((c) => (
            <li key={c._id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:p-5">
              <div className="min-w-0 space-y-1 break-words">
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${STATUS[c.status].style}`}>
                  {STATUS[c.status].label}
                </span>
                <p className="font-bold">
                  {c.passenger} · {c.airline} {c.flightNumber}
                  {c.bookingCode && <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 font-mono text-sm">{c.bookingCode}</span>}
                </p>
                <p className="text-sm text-slate-600">
                  {[c.origin, c.destination].filter(Boolean).join(" → ")} Sale: {formatLocal(c.departureLocal)}
                </p>
                <p className="text-sm text-slate-600">
                  Check-in abre: <strong>{formatEcuador(c.opensAt)}</strong> (hora de Ecuador)
                  {c.notifiedAt && " · Aviso enviado"}
                </p>
                {c.notes && <p className="text-sm text-slate-500">{c.notes}</p>}
              </div>
              <div className="flex flex-wrap gap-2 text-sm font-semibold">
                {c.phone && (
                  <a href={whatsappLink(c)} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-emerald-600 px-3 py-2 text-white">
                    WhatsApp
                  </a>
                )}
                <button onClick={() => run(() => request(`/api/checkins/${c._id}`, "PUT", { done: !c.done }))} className="rounded-lg bg-slate-900 px-3 py-2 text-white">
                  {c.done ? "Reabrir" : "Marcar hecho"}
                </button>
                <button onClick={() => edit(c)} className="rounded-lg border border-slate-300 px-3 py-2">
                  Editar
                </button>
                <button
                  onClick={() => window.confirm(`¿Eliminar el vuelo de ${c.passenger}?`) && run(() => request(`/api/checkins/${c._id}`, "DELETE"))}
                  className="rounded-lg border border-red-200 px-3 py-2 text-red-600"
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
