"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ExternalLink,
  Eye,
  FileText,
  Film,
  Images,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { MediaPicker } from "@/components/MediaPicker";
import { SiteControls } from "@/components/LanguageProvider";

type AdminUser = { id: string; name: string; email: string; role: "admin" | "employee" };
type Tab = "overview" | "properties" | "leads" | "visits" | "team" | "deals" | "content";
type Item = Record<string, any>;

const navItems: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "properties", label: "Properties", icon: Building2 },
  { id: "leads", label: "Leads & CRM", icon: Users },
  { id: "visits", label: "Site visits", icon: CalendarDays },
  { id: "team", label: "Team", icon: ShieldCheck },
  { id: "deals", label: "Deals", icon: ChartNoAxesCombined },
  { id: "content", label: "Website content", icon: FileText },
];

async function api(path: string, init: RequestInit = {}) {
  const response = await fetch(path, { ...init, headers: { ...(init.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json" } : {}), ...init.headers }, cache: "no-store" });
  const body = await response.json();
  if (!response.ok) {
    const details = Array.isArray(body.error?.details)
      ? body.error.details.map((issue: Item) => `${issue.path?.join(".") || "Field"}: ${issue.message}`).join("; ")
      : "";
    throw new Error(details || body.error?.message || "The request could not be completed.");
  }
  return body.data;
}

function money(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0);
}

function Badge({ children }: { children: string }) {
  const positive = ["approved", "confirmed", "won", "qualified", "active"].includes(children.toLowerCase());
  const negative = ["rejected", "cancelled", "lost", "inactive"].includes(children.toLowerCase());
  return <span className={`inline-flex rounded-full px-3 py-1 text-[10px] font-semibold capitalize ${positive ? "bg-emerald-100 text-emerald-800" : negative ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"}`}>{children}</span>;
}

function Panel({ title, hint, children, action }: { title: string; hint?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return <section className="rounded-2xl border border-stone-200 bg-white shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 px-5 py-4"><div><h2 className="font-display text-sm font-bold text-ink">{title}</h2>{hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}</div>{action}</div><div className="p-5">{children}</div></section>;
}

function TextField({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="block space-y-1.5 text-[10px] font-semibold text-slate-600"><span>{label}</span><input {...props} className={`h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-xs font-normal text-ink outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 ${props.className || ""}`} /></label>;
}

function SelectField({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; children: React.ReactNode }) {
  return <label className="block space-y-1.5 text-[10px] font-semibold text-slate-600"><span>{label}</span><select {...props} className={`h-10 w-full rounded-xl border border-stone-200 bg-white px-3 text-xs font-normal text-ink outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 ${props.className || ""}`}>{children}</select></label>;
}

export default function AdminPage() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [data, setData] = useState<Item>({});

  useEffect(() => {
    api("/api/auth/me").then((result) => setUser(result.user)).catch(() => undefined).finally(() => setLoading(false));
  }, []);

  const loadTab = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const endpoints: Record<Tab, string> = {
        overview: "/api/admin/dashboard",
        properties: "/api/admin/properties",
        leads: "/api/leads",
        visits: "/api/visits",
        team: "/api/admin/users",
        deals: "/api/admin/deals",
        content: "/api/admin/content",
      };
      setData(await api(endpoints[tab]));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load this view.");
    } finally {
      setLoading(false);
    }
  }, [tab, user]);

  useEffect(() => { void loadTab(); }, [loadTab]);

  async function runAction(action: () => Promise<unknown>, message: string) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(message);
      await loadTab();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The action could not be completed.");
    } finally {
      setSaving(false);
    }
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
      if (result.user.role !== "admin") throw new Error("This account does not have admin access.");
      setUser(result.user);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Could not sign in.");
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setUser(null);
    setData({});
  }

  if (loading && !user) return <main className="grid min-h-screen place-items-center bg-paper font-body text-sm text-muted">Loading Reyalo admin…</main>;

  if (!user) {
    return <main className="relative grid min-h-screen place-items-center bg-gradient-to-br from-paper via-emerald-50 to-emerald-100 px-5 font-body text-ink">
      <SiteControls className="absolute right-5 top-5 z-20" />
      <form className="w-full max-w-md rounded-3xl border border-white bg-white p-7 shadow-card sm:p-9" onSubmit={login}>
        <a className="flex items-center gap-3" href="/"><img src="/logo.webp" alt="" className="h-12 w-12 rounded-2xl bg-forest object-contain p-1" /><span><strong className="block font-display text-lg text-forest">Reyalo Estate</strong><small className="text-[10px] tracking-widest text-muted">ADMIN SIGN IN</small></span></a>
        <h1 className="mt-8 font-serif text-4xl text-ink">Welcome back.</h1>
        <p className="mt-2 text-xs text-muted">Sign in to manage listings, enquiries and your team.</p>
        <div className="mt-7 space-y-4">
          <TextField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="username" placeholder="you@reyaloestate.com" />
          <TextField label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" placeholder="Your password" />
        </div>
        {error && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}
        <button className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest text-xs font-semibold text-white shadow-glow transition hover:bg-emerald-800" disabled={saving}>{saving ? "Signing in…" : "Sign in securely"}</button>
        <a className="mt-5 inline-flex w-full items-center justify-center gap-2 text-[10px] text-muted hover:text-forest" href="/">Return to the public site <ArrowRight size={12} /></a>
      </form>
    </main>;
  }

  if (user.role !== "admin") return <main className="grid min-h-screen place-items-center bg-paper p-6 font-body"><div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-card"><ShieldCheck className="mx-auto text-forest" size={34}/><h1 className="mt-4 font-serif text-3xl text-forest">Admin access only</h1><p className="mt-2 text-xs text-muted">Use the employee workspace for your assigned tasks.</p><a className="mt-5 inline-flex rounded-full bg-forest px-5 py-3 text-xs text-white" href="/employee">Open employee workspace</a></div></main>;

  return <main className="min-h-screen bg-[#f5f8f5] font-body text-ink">
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col bg-deep px-4 py-6 text-white lg:flex">
        <a className="mb-9 flex items-center gap-3 px-2" href="/"><img src="/logo.webp" alt="" className="h-10 w-10 rounded-xl bg-forest object-contain p-1"/><span className="font-display text-base font-bold">reyalo<span className="text-gold-light">.</span><small className="mt-1 block text-[7px] tracking-[.28em] text-white/60">ESTATE ADMIN</small></span></a>
        <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[.18em] text-white/40">Workspace</p>
        <nav className="space-y-1">
          {navItems.map(({ id, label, icon: IconComponent }) => <button key={id} onClick={() => setTab(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs transition ${tab === id ? "bg-emerald-800 text-white shadow-glow" : "text-white/65 hover:bg-white/10 hover:text-white"}`}><IconComponent size={17}/>{label}</button>)}
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-xs font-semibold">{user.name}</p><p className="mt-1 truncate text-[10px] text-white/55">{user.email}</p><button className="mt-4 inline-flex items-center gap-2 text-[10px] text-white/65 hover:text-white" onClick={logout}><LogOut size={14}/> Sign out</button></div>
      </aside>

      <section className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between border-b border-stone-200 bg-white/90 px-5 backdrop-blur md:px-8">
          <div><p className="text-[9px] font-semibold uppercase tracking-[.16em] text-forest">Reyalo Estate / Admin</p><h1 className="mt-1 font-display text-lg font-bold capitalize text-ink">{tab === "leads" ? "Leads & CRM" : tab === "content" ? "Website content" : tab}</h1></div>
          <div className="flex items-center gap-2 sm:gap-3"><SiteControls /><a className="hidden rounded-full border border-stone-200 px-4 py-2 text-[10px] text-slate-600 sm:inline-flex" href="/">View website <ArrowRight size={13} className="ml-2"/></a><button className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-forest lg:hidden" onClick={logout} aria-label="Sign out"><LogOut size={16}/></button><span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-xs font-bold text-white">{user.name.slice(0,1).toUpperCase()}</span></div>
        </header>

        <div className="flex gap-2 overflow-x-auto border-b border-stone-200 bg-white px-4 py-2 lg:hidden">
          {navItems.map(({ id, label, icon: IconComponent }) => <button key={id} onClick={() => setTab(id)} className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-[10px] ${tab === id ? "bg-forest text-white" : "bg-stone-100 text-slate-600"}`}><IconComponent size={13}/>{label}</button>)}
        </div>

        <div className="space-y-5 p-4 md:p-8">
          {error && <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700"><span>{error}</span><button onClick={() => setError("")}><X size={15}/></button></div>}
          {notice && <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"><Check size={15}/>{notice}</div>}
          {loading && <div className="rounded-2xl bg-white p-8 text-center text-xs text-muted">Loading workspace…</div>}
          {!loading && tab === "overview" && <Overview data={data} onSelect={setTab}/>}
          {!loading && tab === "properties" && <Properties items={data.items || []} busy={saving} onUpdate={(id, updates) => runAction(() => api(`/api/properties/${id}`, { method: "PATCH", body: JSON.stringify(updates) }), "Property updated.")}/>}
          {!loading && tab === "leads" && <Leads items={data.items || []} employees={data.employees || []} busy={saving} onUpdate={(id, updates) => runAction(() => api(`/api/leads/${id}`, { method: "PATCH", body: JSON.stringify(updates) }), "Lead updated.")}/>}
          {!loading && tab === "visits" && <Visits items={data.items || []} employees={data.employees || []} busy={saving} onUpdate={(id, updates) => runAction(() => api(`/api/visits/${id}`, { method: "PATCH", body: JSON.stringify(updates) }), "Site visit updated.")}/>}
          {!loading && tab === "team" && <Team items={data.items || []} busy={saving} onCreate={(body) => runAction(() => api("/api/admin/users", { method: "POST", body: JSON.stringify(body) }), "Employee added.")} onToggle={(id, active) => runAction(() => api(`/api/admin/users/${id}`, { method: "PATCH", body: JSON.stringify({ active }) }), "Employee status updated.")}/>}
          {!loading && tab === "deals" && <Deals items={data.items || []} busy={saving} onCreate={(body) => runAction(() => api("/api/admin/deals", { method: "POST", body: JSON.stringify(body) }), "Deal recorded.")} onUpdate={(id, updates) => runAction(() => api(`/api/admin/deals/${id}`, { method: "PATCH", body: JSON.stringify(updates) }), "Deal updated.")}/>}
          {!loading && tab === "content" && <ContentEditor content={data} busy={saving} onSave={(body) => runAction(() => api("/api/admin/content", { method: "PUT", body }), "Website content saved.")}/>}
        </div>
      </section>
    </div>
  </main>;
}

function Overview({ data, onSelect }: { data: Item; onSelect: (tab: Tab) => void }) {
  const stats = data.stats || {};
  const tiles = [
    ["Properties", stats.properties || 0, stats.pendingProperties ? `${stats.pendingProperties} awaiting review` : "No pending review", Building2, "properties"],
    ["New leads", stats.newLeads || 0, `${stats.leads || 0} total leads`, Users, "leads"],
    ["Site visits", stats.requestedVisits || 0, `${stats.visits || 0} total visits`, CalendarDays, "visits"],
    ["Deals", stats.deals || 0, `${stats.employees || 0} active employees`, ChartNoAxesCombined, "deals"],
  ] as const;
  return <>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{tiles.map(([label, value, caption, IconComponent, target]) => <button className="rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-card" key={label} onClick={() => onSelect(target)}><span className="flex items-center justify-between text-xs font-semibold text-slate-500"><span>{label}</span><IconComponent className="text-forest" size={18}/></span><strong className="mt-4 block font-display text-3xl text-ink">{value}</strong><small className="mt-2 block text-[10px] text-muted">{caption}</small></button>)}</div>
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-stone-200 bg-white px-5 py-4 shadow-sm">
      <span className="mr-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Quick actions:</span>
      <button onClick={() => onSelect("properties")} className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-2 text-[11px] font-semibold text-white transition hover:bg-emerald-800"><Plus size={13}/> Manage properties</button>
      <button onClick={() => onSelect("leads")} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-2 text-[11px] font-semibold text-forest transition hover:bg-emerald-100"><Users size={13}/> Assign leads</button>
      <button onClick={() => onSelect("visits")} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-2 text-[11px] font-semibold text-forest transition hover:bg-emerald-100"><CalendarDays size={13}/> Confirm visits</button>
      <a href="/employee" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3.5 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-stone-50">Employee portal <ExternalLink size={12}/></a>
    </div>
    <Panel title="Recent activity" hint="The latest changes made by your team."><div className="divide-y divide-stone-100">{(data.recentActivity || []).length ? data.recentActivity.map((entry: Item) => <div className="flex items-start gap-3 py-3 first:pt-0 last:pb-0" key={entry._id}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-50 text-forest"><Activity size={15}/></span><div><p className="text-xs font-medium text-ink">{entry.summary}</p><small className="mt-1 block text-[10px] text-muted">{entry.actor?.name || "Team member"} · {new Date(entry.createdAt).toLocaleString()}</small></div></div>) : <p className="text-xs text-muted">No activity recorded yet.</p>}</div></Panel>
  </>;
}

function Properties({ items, busy, onUpdate }: { items: Item[]; busy: boolean; onUpdate: (id: string, updates: Item) => void }) {
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("all");
  const [purposeFilter, setPurposeFilter] = useState("all");
  const [propertyFormOpen, setPropertyFormOpen] = useState(false);
  const [inspectItem, setInspectItem] = useState<Item | null>(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [photos, setPhotos] = useState<File[]>([]);
  const [videos, setVideos] = useState<File[]>([]);
  async function createProperty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSaving(true);
    const form = new FormData(event.currentTarget);
    form.delete("photos");
    form.delete("videos");
    photos.forEach((file) => form.append("photos", file));
    videos.forEach((file) => form.append("videos", file));
    try {
      await api("/api/admin/properties", { method: "POST", body: form });
      setPhotos([]);
      setVideos([]);
      setPropertyFormOpen(false);
      window.location.reload();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not create property.");
    } finally {
      setSaving(false);
    }
  }
  const counts = useMemo(() => {
    const map: Record<string, number> = { pending: 0, approved: 0, rejected: 0, archived: 0, all: items.length };
    items.forEach((item) => { if (map[item.status] !== undefined) map[item.status] += 1; });
    return map;
  }, [items]);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (status !== "all" && item.status !== status) return false;
      if (cityFilter !== "all" && item.city !== cityFilter) return false;
      if (purposeFilter !== "all" && item.listingType !== purposeFilter) return false;
      if (q && !`${item.title} ${item.locality} ${item.city} ${item.ownerName} ${item.ownerPhone} ${item.referenceCode}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, status, cityFilter, purposeFilter, search]);

  return <>
    <Panel title="Property submissions" hint="Review, search, and update any property listing at any time." action={<button className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-[10px] font-semibold text-white shadow-glow" onClick={() => setPropertyFormOpen((open) => !open)}><Plus size={14}/> Add property</button>}>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["pending", "approved", "rejected", "archived", "all"] as const).map((item) => (
            <button key={item} onClick={() => setStatus(item)} className={`rounded-full px-3 py-2 text-[10px] font-semibold capitalize transition ${status === item ? "bg-forest text-white shadow-sm" : "bg-stone-100 text-slate-600 hover:bg-stone-200"}`}>
              {item} <span className="ml-1 opacity-75">({counts[item]})</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-9 items-center gap-2 rounded-full border border-stone-200 bg-white px-3 text-slate-400 focus-within:border-emerald-500">
            <Search size={14}/>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, city, owner, ID…" className="w-44 bg-transparent text-[11px] text-ink outline-none placeholder:text-slate-400" />
          </label>
          <select value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} className="h-9 rounded-full border border-stone-200 bg-white px-3 text-[11px] text-ink outline-none">
            <option value="all">All cities</option>
            <option value="Ghazipur">Ghazipur</option>
            <option value="Varanasi">Varanasi</option>
            <option value="Lucknow">Lucknow</option>
          </select>
          <select value={purposeFilter} onChange={(e) => setPurposeFilter(e.target.value)} className="h-9 rounded-full border border-stone-200 bg-white px-3 text-[11px] text-ink outline-none">
            <option value="all">Sell &amp; Rent</option>
            <option value="sell">Sell only</option>
            <option value="rent">Rent only</option>
          </select>
        </div>
      </div>

      {propertyFormOpen && <form className="mb-5 grid gap-3 rounded-2xl bg-emerald-50 p-4 sm:grid-cols-2 lg:grid-cols-3" onSubmit={createProperty}><TextField label="Title" name="title" required/><SelectField label="Purpose" name="listingType"><option value="sell">Sell</option><option value="rent">Rent</option></SelectField><TextField label="Property type" name="propertyType" required placeholder="House / Villa"/><SelectField label="City" name="city"><option>Ghazipur</option><option>Varanasi</option><option>Lucknow</option></SelectField><TextField label="Locality" name="locality" required/><TextField label="Price" name="expectedPrice" type="number" required/><TextField label="Size" name="size" required/><TextField label="Owner name" name="ownerName" required/><TextField label="Owner phone" name="ownerPhone" required/><TextField label="Owner email (optional)" name="ownerEmail" type="email" placeholder="owner@example.com"/><div className="sm:col-span-2 lg:col-span-3"><MediaPicker photos={photos} videos={videos} onPhotosChange={setPhotos} onVideosChange={setVideos} /></div><button disabled={saving} className="rounded-full bg-forest px-4 py-2 text-xs text-white disabled:opacity-60">{saving ? "Saving..." : "Save property"}</button>{formError && <p className="text-xs text-rose-700 sm:col-span-2 lg:col-span-3">{formError}</p>}</form>}

      <div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left text-xs"><thead className="text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Property</th><th className="pb-3">Owner</th><th className="pb-3">Price &amp; Size</th><th className="pb-3">Status</th><th className="pb-3">Actions</th></tr></thead><tbody className="divide-y divide-stone-100">{visible.map((item) => <tr key={item._id} className="hover:bg-stone-50/70"><td className="py-3 pr-4"><div className="flex items-center gap-3">{item.images?.[0]?.url ? <img src={item.images[0].url} alt="" className="h-12 w-14 shrink-0 rounded-xl object-cover bg-emerald-50"/> : <div className="grid h-12 w-14 shrink-0 place-items-center rounded-xl bg-emerald-50 text-forest"><Building2 size={18}/></div>}<div><strong className="block text-ink">{item.title}</strong><small className="text-muted">{item.locality}, {item.city} · <span className="uppercase">{item.listingType}</span> · {item.referenceCode}</small><div className="mt-1 flex items-center gap-2 text-[10px] text-slate-500"><span className="inline-flex items-center gap-1"><Images size={11}/>{item.images?.length || 0}</span>{(item.videos?.length || 0) > 0 && <span className="inline-flex items-center gap-1 text-forest"><Film size={11}/>{item.videos.length} video</span>}{item.featured && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-semibold text-amber-800">Featured</span>}</div></div></div></td><td className="py-3 pr-4"><strong className="block font-medium text-ink">{item.ownerName}</strong><a href={`tel:${item.ownerPhone}`} className="mt-1 inline-flex items-center gap-1 text-[11px] text-forest hover:underline"><Phone size={11}/>{item.ownerPhone}</a>{item.ownerEmail && <small className="mt-0.5 block text-[10px] text-muted">{item.ownerEmail}</small>}</td><td className="py-3 pr-4"><strong className="block text-ink">{money(item.expectedPrice)}</strong><small className="text-muted">{item.size}</small></td><td className="py-3 pr-4"><select aria-label={`Change status for ${item.title}`} className="rounded-full border border-stone-200 bg-white px-3 py-2 text-[10px] font-medium capitalize text-ink outline-none focus:border-emerald-500" value={item.status} disabled={busy} onChange={(event) => onUpdate(item._id, { status: event.target.value })}>{["pending", "approved", "rejected", "archived"].map((state) => <option key={state} value={state}>{state}</option>)}</select></td><td className="py-3"><div className="flex flex-wrap items-center gap-2"><button type="button" onClick={() => setInspectItem(item)} className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-2 text-[10px] font-medium text-slate-700 hover:bg-stone-50"><Eye size={12}/> Details</button>{item.status !== "approved" && <button disabled={busy} onClick={() => onUpdate(item._id, { status: "approved" })} className="rounded-full bg-emerald-100 px-3 py-2 text-[10px] font-semibold text-emerald-800">Approve</button>}{item.status === "pending" && <button disabled={busy} onClick={() => onUpdate(item._id, { status: "rejected" })} className="rounded-full bg-rose-50 px-3 py-2 text-[10px] font-semibold text-rose-700">Reject</button>}{item.status === "approved" && <button disabled={busy} onClick={() => onUpdate(item._id, { featured: !item.featured })} className="rounded-full bg-stone-100 px-3 py-2 text-[10px] font-medium text-slate-700">{item.featured ? "Unfeature" : "Feature"}</button>}</div></td></tr>)}</tbody></table>{!visible.length && <p className="py-8 text-center text-xs text-muted">No matching {status === "all" ? "" : status} properties.</p>}</div>
    </Panel>

    {inspectItem && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep/70 p-4 backdrop-blur-sm" onClick={() => setInspectItem(null)}>
        <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-card" onClick={(e) => e.stopPropagation()}>
          <button type="button" aria-label="Close" onClick={() => setInspectItem(null)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-stone-100 text-slate-600 hover:bg-stone-200"><X size={16}/></button>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">{inspectItem.referenceCode} · {inspectItem.listingType}</span>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-ink">{inspectItem.title}</h3>
          <p className="mt-1 text-xs text-muted">{inspectItem.locality}, {inspectItem.city} · {inspectItem.propertyType} · {inspectItem.size}</p>
          <p className="mt-3 font-display text-xl font-bold text-forest">{money(inspectItem.expectedPrice)}</p>
          <div className="mt-4 grid gap-3 rounded-2xl bg-emerald-50/70 p-4 text-xs sm:grid-cols-3">
            <div><span className="text-[10px] text-muted">Owner</span><p className="font-semibold text-ink">{inspectItem.ownerName}</p></div>
            <div><span className="text-[10px] text-muted">Phone</span><p><a href={`tel:${inspectItem.ownerPhone}`} className="font-semibold text-forest hover:underline">{inspectItem.ownerPhone}</a></p></div>
            <div><span className="text-[10px] text-muted">Email</span><p className="truncate font-semibold text-ink">{inspectItem.ownerEmail || "—"}</p></div>
          </div>
          {inspectItem.description && <p className="mt-4 text-xs leading-6 text-slate-600">{inspectItem.description}</p>}
          {(inspectItem.images?.length > 0 || inspectItem.videos?.length > 0) && (
            <div className="mt-4 space-y-3">
              {inspectItem.images?.length > 0 && (
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Photos ({inspectItem.images.length})</p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {inspectItem.images.map((img: { url: string }, idx: number) => (
                      <a key={idx} href={img.url} target="_blank" rel="noreferrer" className="aspect-square overflow-hidden rounded-xl border border-stone-200">
                        <img src={img.url} alt="" className="h-full w-full object-cover" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
              {inspectItem.videos?.length > 0 && (
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Videos ({inspectItem.videos.length})</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {inspectItem.videos.map((vid: { url: string }, idx: number) => (
                      <video key={idx} src={vid.url} controls playsInline className="w-full rounded-xl bg-black" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500">Status:</span>
              <select className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs capitalize" value={inspectItem.status} disabled={busy} onChange={(e) => { onUpdate(inspectItem._id, { status: e.target.value }); setInspectItem({ ...inspectItem, status: e.target.value }); }}>
                {["pending", "approved", "rejected", "archived"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {inspectItem.status === "approved" && (
              <a href={`/property/${inspectItem._id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white">Open public page <ExternalLink size={13}/></a>
            )}
          </div>
        </div>
      </div>
    )}
  </>;
}

function Leads({ items, employees, busy, onUpdate }: { items: Item[]; employees: Item[]; busy: boolean; onUpdate: (id: string, updates: Item) => void }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [noteLead, setNoteLead] = useState<Item | null>(null);
  const [noteText, setNoteText] = useState("");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length, new: 0, contacted: 0, qualified: 0, closed: 0, lost: 0 };
    items.forEach((item) => { if (map[item.status] !== undefined) map[item.status] += 1; });
    return map;
  }, [items]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (q && !`${item.name} ${item.phone} ${item.referenceCode} ${item.property?.title || ""} ${item.message || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, statusFilter, search]);

  return <>
    <Panel title="Enquiries and CRM" hint="Filter enquiries, assign team members, and keep follow-up notes updated.">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", "new", "contacted", "qualified", "closed", "lost"] as const).map((state) => (
            <button key={state} onClick={() => setStatusFilter(state)} className={`rounded-full px-3 py-1.5 text-[10px] font-semibold capitalize transition ${statusFilter === state ? "bg-forest text-white" : "bg-stone-100 text-slate-600 hover:bg-stone-200"}`}>
              {state} ({counts[state]})
            </button>
          ))}
        </div>
        <label className="flex h-9 items-center gap-2 rounded-full border border-stone-200 bg-white px-3 text-slate-400 focus-within:border-emerald-500">
          <Search size={14}/>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customer, phone, ID…" className="w-48 bg-transparent text-[11px] text-ink outline-none placeholder:text-slate-400" />
        </label>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-xs"><thead className="text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Customer</th><th className="pb-3">Interest</th><th className="pb-3">Status</th><th className="pb-3">Assigned to</th><th className="pb-3">Follow-up note</th></tr></thead><tbody className="divide-y divide-stone-100">{visible.map((item) => <tr key={item._id} className="hover:bg-stone-50/70"><td className="py-3 pr-4"><strong className="text-ink">{item.name}</strong><div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-muted"><a href={`tel:${item.phone}`} className="inline-flex items-center gap-1 text-forest hover:underline"><Phone size={10}/>{item.phone}</a><span>· {item.referenceCode}</span></div></td><td className="max-w-52 py-3 pr-4 text-muted">{item.property?.title || item.message || "General enquiry"}</td><td className="py-3 pr-4"><select className="rounded-full border border-stone-200 bg-white px-3 py-2 text-[10px] capitalize" value={item.status} disabled={busy} onChange={(event) => onUpdate(item._id, { status: event.target.value })}>{["new", "contacted", "qualified", "closed", "lost"].map((state) => <option key={state}>{state}</option>)}</select></td><td className="py-3 pr-4"><select className="max-w-36 rounded-xl border border-stone-200 bg-white px-2 py-2 text-[10px]" value={item.assignedTo?._id || ""} disabled={busy} onChange={(event) => onUpdate(item._id, { assignedTo: event.target.value || null })}><option value="">Unassigned</option>{employees.map((employee) => <option value={employee._id} key={employee._id}>{employee.name}</option>)}</select></td><td className="py-3">{item.notes && <p className="mb-1.5 max-w-48 truncate text-[10px] text-slate-600" title={item.notes}>{item.notes}</p>}<button className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-medium text-forest hover:bg-emerald-100" onClick={() => { setNoteLead(item); setNoteText(item.notes || ""); }}><MessageSquare size={11}/> {item.notes ? "Edit note" : "Add note"}</button></td></tr>)}</tbody></table>{!visible.length && <p className="py-8 text-center text-xs text-muted">No matching enquiries.</p>}</div>
    </Panel>

    {noteLead && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep/65 p-4 backdrop-blur-sm" onClick={() => setNoteLead(null)}>
        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-card" onClick={(e) => e.stopPropagation()}>
          <h3 className="font-serif text-xl font-semibold text-forest">Follow-up note</h3>
          <p className="mt-1 text-xs text-muted">{noteLead.name} · {noteLead.phone}</p>
          <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} rows={4} placeholder="Write customer requirement, budget, or next follow-up date…" className="mt-4 w-full rounded-2xl border border-stone-200 p-3 text-xs outline-none focus:border-emerald-500" />
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={() => setNoteLead(null)} className="rounded-full border border-stone-200 px-4 py-2 text-xs text-slate-600">Cancel</button>
            <button type="button" disabled={busy} onClick={() => { onUpdate(noteLead._id, { notes: noteText }); setNoteLead(null); }} className="rounded-full bg-forest px-4 py-2 text-xs font-semibold text-white">Save note</button>
          </div>
        </div>
      </div>
    )}
  </>;
}

function Visits({ items, employees, busy, onUpdate }: { items: Item[]; employees: Item[]; busy: boolean; onUpdate: (id: string, updates: Item) => void }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const visible = useMemo(() => statusFilter === "all" ? items : items.filter((i) => i.status === statusFilter), [items, statusFilter]);
  return <Panel title="Site visits" hint="Confirm requests and assign a team member to each visit.">
    <div className="mb-4 flex flex-wrap gap-2">
      {(["all", "requested", "confirmed", "completed", "cancelled"] as const).map((state) => (
        <button key={state} onClick={() => setStatusFilter(state)} className={`rounded-full px-3 py-1.5 text-[10px] font-semibold capitalize transition ${statusFilter === state ? "bg-forest text-white" : "bg-stone-100 text-slate-600 hover:bg-stone-200"}`}>{state}</button>
      ))}
    </div>
    <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Customer</th><th className="pb-3">Property</th><th className="pb-3">Preferred time</th><th className="pb-3">Status</th><th className="pb-3">Assigned</th></tr></thead><tbody className="divide-y divide-stone-100">{visible.map((item) => <tr key={item._id} className="hover:bg-stone-50/70"><td className="py-3 pr-4"><strong>{item.name}</strong><small className="mt-1 block text-muted"><a href={`tel:${item.phone}`} className="text-forest hover:underline">{item.phone}</a> · {item.referenceCode}</small></td><td className="py-3 pr-4">{item.property?.title}<small className="mt-1 block text-muted">{item.property?.locality}, {item.property?.city}</small></td><td className="py-3 pr-4">{new Date(item.preferredDate).toLocaleDateString()}<small className="mt-1 block text-muted">{item.preferredTime}</small></td><td className="py-3 pr-4"><select className="rounded-full border border-stone-200 bg-white px-3 py-2 text-[10px] capitalize" value={item.status} disabled={busy} onChange={(event) => onUpdate(item._id, { status: event.target.value })}>{["requested", "confirmed", "completed", "cancelled"].map((state) => <option key={state}>{state}</option>)}</select></td><td className="py-3"><select className="max-w-36 rounded-xl border border-stone-200 bg-white px-2 py-2 text-[10px]" value={item.assignedTo?._id || ""} disabled={busy} onChange={(event) => onUpdate(item._id, { assignedTo: event.target.value || null })}><option value="">Unassigned</option>{employees.map((employee) => <option value={employee._id} key={employee._id}>{employee.name}</option>)}</select></td></tr>)}</tbody></table>{!visible.length && <p className="py-8 text-center text-xs text-muted">No site visit requests yet.</p>}</div>
  </Panel>;
}

function Team({ items, busy, onCreate, onToggle }: { items: Item[]; busy: boolean; onCreate: (body: Item) => void; onToggle: (id: string, active: boolean) => void }) {
  const [showForm, setShowForm] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const body = Object.fromEntries(new FormData(event.currentTarget).entries()); onCreate(body); setShowForm(false); }
  const activeCount = items.filter((item) => item.active).length;
  return <Panel title="Team members" hint={`${activeCount} active of ${items.length} total team accounts. Employee login URL: /employee`} action={<button className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-[10px] font-semibold text-white" onClick={() => setShowForm((open) => !open)}><Plus size={14}/> Add employee</button>}>
    {showForm && <form className="mb-5 grid gap-3 rounded-2xl bg-emerald-50 p-4 sm:grid-cols-3" onSubmit={submit}><TextField label="Name" name="name" required/><TextField label="Email" name="email" type="email" required/><TextField label="Temporary password (12+ chars)" name="password" minLength={12} required/><button className="rounded-full bg-forest px-4 py-2 text-xs text-white">Create employee</button></form>}
    <div className="overflow-x-auto"><table className="w-full min-w-[550px] text-left text-xs"><thead className="text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Name</th><th className="pb-3">Email</th><th className="pb-3">Role</th><th className="pb-3">Access</th><th className="pb-3"/></tr></thead><tbody className="divide-y divide-stone-100">{items.map((item) => <tr key={item._id} className="hover:bg-stone-50/70"><td className="py-3 font-semibold">{item.name}</td><td className="py-3 text-muted">{item.email}</td><td className="py-3 capitalize">{item.role}</td><td className="py-3"><Badge>{item.active ? "active" : "inactive"}</Badge></td><td className="py-3 text-right"><button disabled={busy} onClick={() => onToggle(item._id, !item.active)} className="rounded-full bg-stone-100 px-3 py-2 text-[10px] font-medium">{item.active ? "Deactivate" : "Activate"}</button></td></tr>)}</tbody></table></div>
  </Panel>;
}

function Deals({ items, busy, onCreate, onUpdate }: { items: Item[]; busy: boolean; onCreate: (body: Item) => void; onUpdate: (id: string, updates: Item) => void }) {
  const [showForm, setShowForm] = useState(false);
  const [properties, setProperties] = useState<Item[]>([]);
  const [employees, setEmployees] = useState<Item[]>([]);
  useEffect(() => {
    Promise.all([api("/api/admin/properties"), api("/api/admin/users")]).then(([propertyResult, userResult]) => {
      setProperties(propertyResult.items || []);
      setEmployees((userResult.items || []).filter((employee: Item) => employee.role === "employee" && employee.active));
    }).catch(() => undefined);
  }, []);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    onCreate(body);
    setShowForm(false);
  }
  const wonDeals = items.filter((d) => d.status === "won");
  const totalVolume = wonDeals.reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  const totalCommission = wonDeals.reduce((sum, d) => sum + (Number(d.commissionAmount) || 0), 0);
  return <>
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Won deals</span><strong className="mt-2 block font-display text-2xl text-ink">{wonDeals.length} <small className="text-xs font-normal text-muted">/ {items.length}</small></strong></div>
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Won deal volume</span><strong className="mt-2 block font-display text-2xl text-forest">{money(totalVolume)}</strong></div>
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Won commission</span><strong className="mt-2 block font-display text-2xl text-ink">{money(totalCommission)}</strong></div>
    </div>
    <Panel title="Deals and commissions" hint="Track deal value, employee ownership and commission outcomes." action={<button className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-[10px] font-semibold text-white" onClick={() => setShowForm((open) => !open)}><Plus size={14}/> Record deal</button>}>
    {showForm && <form className="mb-5 grid gap-3 rounded-2xl bg-emerald-50 p-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={submit}><SelectField label="Property" name="propertyId" required><option value="">Choose property</option>{properties.map((property) => <option key={property._id} value={property._id}>{property.title} · {property.referenceCode}</option>)}</SelectField><SelectField label="Employee" name="employeeId" required><option value="">Choose employee</option>{employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.name}</option>)}</SelectField><TextField label="Deal amount" name="amount" type="number" min="1" required/><TextField label="Commission rate (%)" name="commissionRate" type="number" min="0" max="100" step="0.1" required/><TextField label="Lead ID (optional)" name="leadId"/><button className="rounded-full bg-forest px-4 py-2 text-xs text-white">Save deal</button></form>}
    <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead className="text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Property</th><th className="pb-3">Employee</th><th className="pb-3">Deal amount</th><th className="pb-3">Commission</th><th className="pb-3">Status</th></tr></thead><tbody className="divide-y divide-stone-100">{items.map((item) => <tr key={item._id} className="hover:bg-stone-50/70"><td className="py-3 pr-4"><strong>{item.property?.title || "Property"}</strong><small className="mt-1 block text-muted">{item.property?.referenceCode}</small></td><td className="py-3 pr-4">{item.employee?.name}</td><td className="py-3 pr-4">{money(item.amount)}</td><td className="py-3 pr-4">{money(item.commissionAmount)}<small className="ml-1 text-muted">({item.commissionRate}%)</small></td><td className="py-3"><select className="rounded-full border border-stone-200 bg-white px-3 py-2 text-[10px]" value={item.status} disabled={busy} onChange={(event) => onUpdate(item._id, { status: event.target.value })}>{["open", "won", "lost"].map((state) => <option key={state}>{state}</option>)}</select></td></tr>)}</tbody></table>{!items.length && <p className="py-8 text-center text-xs text-muted">No deals recorded yet.</p>}</div>
  </Panel></>;
}

function ContentEditor({ content, busy, onSave }: { content: Item; busy: boolean; onSave: (body: FormData) => void }) {
  const [values, setValues] = useState<Item>({});
  const [files, setFiles] = useState<Record<string, File | null>>({});
  useEffect(() => setValues(content), [content]);
  function change(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) { setValues((current) => ({ ...current, [event.target.name]: event.target.value })); }
  function imageField(label: string, name: string, fileName: string) {
    const value = values[name] || "";
    return <div className="space-y-2"><TextField label={`${label} image URL`} name={name} value={value} onChange={change} placeholder="/images/example.webp or https://…"/><div className="flex items-center gap-3"><label className="cursor-pointer rounded-full border border-stone-200 px-3 py-2 text-[10px] font-semibold text-forest hover:bg-emerald-50">Upload image<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setFiles((current) => ({ ...current, [fileName]: event.target.files?.[0] || null }))}/></label><span className="truncate text-[10px] text-muted">{files[fileName]?.name || "JPG, PNG or WebP · max 5 MB"}</span></div>{value && <img src={value} alt={`${label} preview`} className="h-24 w-full rounded-xl border border-stone-200 object-cover"/>}</div>;
  }
  function textArea(label: string, name: string, rows = 3) { return <label className="block space-y-1.5 text-[10px] font-semibold text-slate-600"><span>{label}</span><textarea rows={rows} className="w-full rounded-xl border border-stone-200 bg-white p-3 text-xs font-normal outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" name={name} value={values[name] ?? ""} onChange={change}/></label>; }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new FormData();
    Object.entries(values).forEach(([key, value]) => { if (typeof value === "string") body.set(key, value); });
    Object.entries(files).forEach(([key, value]) => { if (value) body.set(key, value); });
    onSave(body);
  }
  return <div className="space-y-5">
    <Panel title="Brand and homepage" hint="Edit the text and images shown across your public website."><form className="grid gap-5 sm:grid-cols-2" onSubmit={submit}>
      <TextField label="Brand name" name="brandName" value={values.brandName || ""} onChange={change}/><TextField label="Top announcement bar" name="topBarText" value={values.topBarText || ""} onChange={change}/>
      {imageField("Logo", "logoUrl", "logoFile")}{imageField("Homepage hero", "heroImage", "heroImageFile")}
      <TextField label="Hero eyebrow" name="heroEyebrow" value={values.heroEyebrow || ""} onChange={change}/><TextField label="Hero heading" name="heroLead" value={values.heroLead || ""} onChange={change}/><TextField label="Hero emphasis" name="heroAccent" value={values.heroAccent || ""} onChange={change}/>
      <div className="sm:col-span-2">{textArea("Hero summary", "heroSummary")}</div>
      <TextField label="About eyebrow" name="aboutEyebrow" value={values.aboutEyebrow || ""} onChange={change}/><TextField label="About title" name="aboutTitle" value={values.aboutTitle || ""} onChange={change}/>
      <div className="sm:col-span-2">{textArea("About summary", "aboutSummary")}{textArea("About second paragraph", "aboutSecondary")}</div>
      {imageField("About section", "aboutImage", "aboutImageFile")}
      <div className="space-y-4"><TextField label="Owner listing eyebrow" name="sellEyebrow" value={values.sellEyebrow || ""} onChange={change}/><TextField label="Owner listing title" name="sellTitle" value={values.sellTitle || ""} onChange={change}/>{textArea("Owner listing summary", "sellSummary")}</div>
      <div className="space-y-4"><TextField label="Quote author / tagline" name="quoteAuthor" value={values.quoteAuthor || ""} onChange={change}/>{textArea("Homepage quote", "quoteText")}</div>
      <div className="space-y-4"><TextField label="Footer tagline" name="footerTagline" value={values.footerTagline || ""} onChange={change}/><TextField label="Footer cities" name="footerCities" value={values.footerCities || ""} onChange={change}/></div>
      <TextField label="Copyright text" name="copyrightText" value={values.copyrightText || ""} onChange={change}/>
      <TextField label="Contact phone" name="contactPhone" value={values.contactPhone || ""} onChange={change}/><TextField label="WhatsApp phone (country code, no +)" name="whatsappPhone" value={values.whatsappPhone || ""} onChange={change}/><TextField label="Contact email" name="contactEmail" type="email" value={values.contactEmail || ""} onChange={change}/>
      <div className="sm:col-span-2"><button disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-xs font-semibold text-white shadow-glow disabled:opacity-60">Save and publish <Check size={15}/></button></div>
    </form></Panel>
    <Panel title="What this controls" hint="Property listings, team, enquiries, site visits and deals are managed in their own sections."><p className="text-xs leading-6 text-muted">Uploaded site images are stored in your configured image hosting account. Image URLs can also point to files already in the public folder. Changes become visible when the public site refreshes its content.</p></Panel>
  </div>;
}
