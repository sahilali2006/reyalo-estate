"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { CalendarDays, Check, LogOut, UserRound, Users } from "lucide-react";

type TeamUser = { id: string; name: string; email: string; role: "admin" | "employee" };
type Row = Record<string, any>;

async function api(path: string, init: RequestInit = {}) {
  const response = await fetch(path, { ...init, headers: { ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers }, cache: "no-store" });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message || "The request could not be completed.");
  return body.data;
}

export default function EmployeePage() {
  const [user, setUser] = useState<TeamUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [leads, setLeads] = useState<Row[]>([]);
  const [visits, setVisits] = useState<Row[]>([]);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    api("/api/auth/me").then((result) => setUser(result.user)).catch(() => undefined).finally(() => setChecking(false));
  }, []);

  const loadWork = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const [leadResult, visitResult] = await Promise.all([api("/api/leads"), api("/api/visits")]);
      setLeads(leadResult.items || []);
      setVisits(visitResult.items || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load assigned work.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { void loadWork(); }, [loadWork]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      if (result.user.role === "admin") {
        window.location.href = "/admin";
        return;
      }
      setUser(result.user);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function update(path: string, id: string, updates: Row) {
    setError("");
    setSaved("");
    try {
      await api(`${path}/${id}`, { method: "PATCH", body: JSON.stringify(updates) });
      setSaved("Your update has been saved.");
      await loadWork();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Could not save this update.");
    }
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setUser(null);
    setLeads([]);
    setVisits([]);
  }

  if (checking) return <main className="grid min-h-screen place-items-center bg-paper font-body text-sm text-muted">Loading your workspace…</main>;
  if (!user) return <main className="grid min-h-screen place-items-center bg-gradient-to-br from-paper via-emerald-50 to-emerald-100 px-5 font-body text-ink"><form className="w-full max-w-md rounded-3xl border border-white bg-white p-7 shadow-card sm:p-9" onSubmit={login}><a href="/" className="flex items-center gap-3"><img src="/logo-icon.webp" alt="" className="h-12 w-12 rounded-2xl bg-forest object-contain p-1"/><span><strong className="block font-display text-lg text-forest">Reyalo Estate</strong><small className="text-[10px] tracking-widest text-muted">TEAM SIGN IN</small></span></a><h1 className="mt-8 font-serif text-4xl text-ink">Your work, together.</h1><p className="mt-2 text-xs text-muted">Sign in to see leads and visits assigned to you.</p><div className="mt-7 space-y-4"><label className="block space-y-1.5 text-[10px] font-semibold text-slate-600">Email<input className="h-11 w-full rounded-xl border border-stone-200 px-3 text-xs outline-none focus:border-emerald-500" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required/></label><label className="block space-y-1.5 text-[10px] font-semibold text-slate-600">Password<input className="h-11 w-full rounded-xl border border-stone-200 px-3 text-xs outline-none focus:border-emerald-500" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required/></label></div>{error && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}<button disabled={loading} className="mt-6 h-12 w-full rounded-full bg-forest text-xs font-semibold text-white shadow-glow">{loading ? "Signing in…" : "Sign in"}</button></form></main>;
  if (user.role === "admin") return <main className="grid min-h-screen place-items-center bg-paper p-6 font-body"><div className="rounded-3xl bg-white p-8 text-center shadow-card"><p className="text-sm text-ink">You’re signed in as an admin.</p><a className="mt-4 inline-flex rounded-full bg-forest px-5 py-3 text-xs text-white" href="/admin">Open admin workspace</a></div></main>;

  return <main className="min-h-screen bg-[#f5f8f5] font-body text-ink">
    <header className="flex items-center justify-between bg-forest px-[5%] py-4 text-white shadow-card"><a className="flex items-center gap-3" href="/"><img src="/logo-icon.webp" alt="" className="h-10 w-10 rounded-xl bg-white object-contain p-1"/><span className="font-display text-sm font-bold">Reyalo Estate <small className="mt-1 block text-[8px] font-normal tracking-[.2em] text-white/65">EMPLOYEE WORKSPACE</small></span></a><div className="flex items-center gap-3"><span className="hidden text-xs text-white/80 sm:inline">Welcome, {user.name}</span><button onClick={logout} className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Sign out"><LogOut size={17}/></button></div></header>
    <section className="mx-auto max-w-6xl space-y-5 px-4 py-7 md:px-8">
      <div><p className="text-[9px] font-bold uppercase tracking-[.18em] text-forest">Assigned to you</p><h1 className="mt-2 font-serif text-4xl text-ink">Your follow-ups.</h1><p className="mt-2 text-xs text-muted">Update lead progress and keep visit requests moving.</p></div>
      {error && <p className="rounded-2xl bg-rose-50 p-4 text-xs text-rose-700">{error}</p>}{saved && <p className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-4 text-xs text-emerald-800"><Check size={15}/>{saved}</p>}
      {loading && <p className="rounded-2xl bg-white p-6 text-xs text-muted">Refreshing your assigned work…</p>}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="flex items-center gap-2 font-display text-sm font-bold"><Users className="text-forest" size={17}/> Leads <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] text-forest">{leads.length}</span></h2><div className="mt-4 space-y-3">{leads.map((lead) => <article className="rounded-xl border border-stone-100 p-4" key={lead._id}><div className="flex items-start justify-between gap-3"><div><strong className="text-xs">{lead.name}</strong><p className="mt-1 text-[10px] text-muted">{lead.phone} · {lead.referenceCode}</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-[9px] capitalize text-amber-800">{lead.status}</span></div><p className="mt-3 text-[10px] leading-5 text-slate-600">{lead.property?.title || lead.message || "General enquiry"}</p><div className="mt-3 flex items-center gap-2"><select className="rounded-full border border-stone-200 px-3 py-2 text-[10px] capitalize" value={lead.status} onChange={(event) => update("/api/leads", lead._id, { status: event.target.value })}>{["new", "contacted", "qualified", "closed", "lost"].map((status) => <option key={status}>{status}</option>)}</select><button className="rounded-full bg-emerald-50 px-3 py-2 text-[10px] text-forest" onClick={() => { const notes = window.prompt("Add or replace follow-up notes", lead.notes || ""); if (notes !== null) update("/api/leads", lead._id, { notes }); }}>Add note</button></div></article>)}{!leads.length && !loading && <p className="rounded-xl bg-stone-50 p-5 text-xs text-muted">No leads are assigned to you right now.</p>}</div></section>
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="flex items-center gap-2 font-display text-sm font-bold"><CalendarDays className="text-forest" size={17}/> Site visits <span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] text-forest">{visits.length}</span></h2><div className="mt-4 space-y-3">{visits.map((visit) => <article className="rounded-xl border border-stone-100 p-4" key={visit._id}><div className="flex items-start justify-between gap-3"><div><strong className="text-xs">{visit.name}</strong><p className="mt-1 text-[10px] text-muted">{visit.phone} · {visit.referenceCode}</p></div><span className="rounded-full bg-amber-50 px-3 py-1 text-[9px] capitalize text-amber-800">{visit.status}</span></div><p className="mt-3 text-[10px] text-slate-600">{visit.property?.title} · {visit.property?.city}</p><p className="mt-1 text-[10px] text-muted">{new Date(visit.preferredDate).toLocaleDateString()} · {visit.preferredTime}</p><select className="mt-3 rounded-full border border-stone-200 px-3 py-2 text-[10px] capitalize" value={visit.status} onChange={(event) => update("/api/visits", visit._id, { status: event.target.value })}>{["requested", "confirmed", "completed", "cancelled"].map((status) => <option key={status}>{status}</option>)}</select></article>)}{!visits.length && !loading && <p className="rounded-xl bg-stone-50 p-5 text-xs text-muted">No visits are assigned to you right now.</p>}</div></section>
      </div>
      <p className="flex items-center gap-2 text-[10px] text-muted"><UserRound size={13}/> Need a reassignment or account change? Ask your administrator.</p>
    </section>
  </main>;
}
