"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Activity, ArrowRight, Building2, CalendarDays, ChartNoAxesCombined, Check, FileText, LayoutDashboard, LogOut, Plus, ShieldCheck, Users, X } from "lucide-react";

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
  if (!response.ok) throw new Error(body.error?.message || "The request could not be completed.");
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
    return <main className="grid min-h-screen place-items-center bg-gradient-to-br from-paper via-emerald-50 to-emerald-100 px-5 font-body text-ink">
      <form className="w-full max-w-md rounded-3xl border border-white bg-white p-7 shadow-card sm:p-9" onSubmit={login}>
        <a className="flex items-center gap-3" href="/"><img src="/logo-icon.webp" alt="" className="h-12 w-12 rounded-2xl bg-forest object-contain p-1" /><span><strong className="block font-display text-lg text-forest">Reyalo Estate</strong><small className="text-[10px] tracking-widest text-muted">ADMIN SIGN IN</small></span></a>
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
        <a className="mb-9 flex items-center gap-3 px-2" href="/"><img src="/logo-icon.webp" alt="" className="h-10 w-10 rounded-xl bg-white object-contain p-1"/><span className="font-display text-base font-bold">reyalo<span className="text-gold-light">.</span><small className="mt-1 block text-[7px] tracking-[.28em] text-white/60">ESTATE ADMIN</small></span></a>
        <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[.18em] text-white/40">Workspace</p>
        <nav className="space-y-1">
          {navItems.map(({ id, label, icon: IconComponent }) => <button key={id} onClick={() => setTab(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs transition ${tab === id ? "bg-emerald-800 text-white shadow-glow" : "text-white/65 hover:bg-white/10 hover:text-white"}`}><IconComponent size={17}/>{label}</button>)}
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-xs font-semibold">{user.name}</p><p className="mt-1 truncate text-[10px] text-white/55">{user.email}</p><button className="mt-4 inline-flex items-center gap-2 text-[10px] text-white/65 hover:text-white" onClick={logout}><LogOut size={14}/> Sign out</button></div>
      </aside>

      <section className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between border-b border-stone-200 bg-white/90 px-5 backdrop-blur md:px-8">
          <div><p className="text-[9px] font-semibold uppercase tracking-[.16em] text-forest">Reyalo Estate / Admin</p><h1 className="mt-1 font-display text-lg font-bold capitalize text-ink">{tab === "leads" ? "Leads & CRM" : tab === "content" ? "Website content" : tab}</h1></div>
          <div className="flex items-center gap-3"><a className="hidden rounded-full border border-stone-200 px-4 py-2 text-[10px] text-slate-600 sm:inline-flex" href="/">View website <ArrowRight size={13} className="ml-2"/></a><button className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-forest lg:hidden" onClick={logout} aria-label="Sign out"><LogOut size={16}/></button><span className="grid h-10 w-10 place-items-center rounded-full bg-forest text-xs font-bold text-white">{user.name.slice(0,1).toUpperCase()}</span></div>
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
          {!loading && tab === "content" && <ContentEditor content={data} busy={saving} onSave={(body) => runAction(() => api("/api/admin/content", { method: "PUT", body: JSON.stringify(body) }), "Website content saved.")}/>}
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
    <Panel title="Recent activity" hint="The latest changes made by your team."><div className="divide-y divide-stone-100">{(data.recentActivity || []).length ? data.recentActivity.map((entry: Item) => <div className="flex items-start gap-3 py-3 first:pt-0 last:pb-0" key={entry._id}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-50 text-forest"><Activity size={15}/></span><div><p className="text-xs font-medium text-ink">{entry.summary}</p><small className="mt-1 block text-[10px] text-muted">{entry.actor?.name || "Team member"} · {new Date(entry.createdAt).toLocaleString()}</small></div></div>) : <p className="text-xs text-muted">No activity recorded yet.</p>}</div></Panel>
  </>;
}

function Properties({ items, busy, onUpdate }: { items: Item[]; busy: boolean; onUpdate: (id: string, updates: Item) => void }) {
  const [status, setStatus] = useState("pending");
  const [propertyFormOpen, setPropertyFormOpen] = useState(false);
  const [formError, setFormError] = useState("");
  async function createProperty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      await api("/api/admin/properties", { method: "POST", body: JSON.stringify(payload) });
      setPropertyFormOpen(false);
      window.location.reload();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not create property.");
    }
  }
  const visible = status === "all" ? items : items.filter((item) => item.status === status);
  return <>
    <Panel title="Property submissions" hint="Review owner listings before they become public." action={<button className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-[10px] font-semibold text-white shadow-glow" onClick={() => setPropertyFormOpen((open) => !open)}><Plus size={14}/> Add property</button>}>
      <div className="mb-4 flex flex-wrap gap-2">{["pending", "approved", "rejected", "archived", "all"].map((item) => <button key={item} onClick={() => setStatus(item)} className={`rounded-full px-3 py-2 text-[10px] capitalize ${status === item ? "bg-forest text-white" : "bg-stone-100 text-slate-600"}`}>{item}</button>)}</div>
      {propertyFormOpen && <form className="mb-5 grid gap-3 rounded-2xl bg-emerald-50 p-4 sm:grid-cols-2 lg:grid-cols-3" onSubmit={createProperty}><TextField label="Title" name="title" required/><SelectField label="Purpose" name="listingType"><option value="sell">Sell</option><option value="rent">Rent</option></SelectField><TextField label="Property type" name="propertyType" required placeholder="House / Villa"/><SelectField label="City" name="city"><option>Ghazipur</option><option>Varanasi</option><option>Lucknow</option></SelectField><TextField label="Locality" name="locality" required/><TextField label="Price" name="expectedPrice" type="number" required/><TextField label="Size" name="size" required/><TextField label="Owner name" name="ownerName" required/><TextField label="Owner phone" name="ownerPhone" required/><button className="rounded-full bg-forest px-4 py-2 text-xs text-white">Save property</button>{formError && <p className="text-xs text-rose-700">{formError}</p>}</form>}
      <div className="overflow-x-auto"><table className="w-full min-w-[750px] text-left text-xs"><thead className="text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Property</th><th className="pb-3">Owner</th><th className="pb-3">Price</th><th className="pb-3">Status</th><th className="pb-3">Actions</th></tr></thead><tbody className="divide-y divide-stone-100">{visible.map((item) => <tr key={item._id}><td className="py-3 pr-4"><strong className="block text-ink">{item.title}</strong><small className="text-muted">{item.locality}, {item.city} · {item.referenceCode}</small></td><td className="py-3 pr-4">{item.ownerName}<small className="mt-1 block text-muted">{item.ownerPhone}</small></td><td className="py-3 pr-4">{money(item.expectedPrice)}</td><td className="py-3 pr-4"><Badge>{item.status}</Badge></td><td className="py-3"><div className="flex gap-2">{item.status !== "approved" && <button disabled={busy} onClick={() => onUpdate(item._id, { status: "approved" })} className="rounded-full bg-emerald-100 px-3 py-2 text-[10px] text-emerald-800">Approve</button>}{item.status === "pending" && <button disabled={busy} onClick={() => onUpdate(item._id, { status: "rejected" })} className="rounded-full bg-rose-50 px-3 py-2 text-[10px] text-rose-700">Reject</button>}{item.status === "approved" && <button disabled={busy} onClick={() => onUpdate(item._id, { featured: !item.featured })} className="rounded-full bg-stone-100 px-3 py-2 text-[10px] text-slate-700">{item.featured ? "Unfeature" : "Feature"}</button>}</div></td></tr>)}</tbody></table>{!visible.length && <p className="py-8 text-center text-xs text-muted">No {status} properties.</p>}</div>
    </Panel>
  </>;
}

function Leads({ items, employees, busy, onUpdate }: { items: Item[]; employees: Item[]; busy: boolean; onUpdate: (id: string, updates: Item) => void }) {
  return <Panel title="Enquiries and CRM" hint="Assign leads, update progress and keep follow-up notes visible to the team."><div className="overflow-x-auto"><table className="w-full min-w-[790px] text-left text-xs"><thead className="text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Customer</th><th className="pb-3">Interest</th><th className="pb-3">Status</th><th className="pb-3">Assigned to</th><th className="pb-3">Follow-up note</th></tr></thead><tbody className="divide-y divide-stone-100">{items.map((item) => <tr key={item._id}><td className="py-3 pr-4"><strong>{item.name}</strong><small className="mt-1 block text-muted">{item.phone} · {item.referenceCode}</small></td><td className="max-w-48 py-3 pr-4 text-muted">{item.property?.title || item.message || "General enquiry"}</td><td className="py-3 pr-4"><select className="rounded-full border border-stone-200 bg-white px-3 py-2 text-[10px] capitalize" value={item.status} disabled={busy} onChange={(event) => onUpdate(item._id, { status: event.target.value })}>{["new", "contacted", "qualified", "closed", "lost"].map((state) => <option key={state}>{state}</option>)}</select></td><td className="py-3 pr-4"><select className="max-w-36 rounded-xl border border-stone-200 bg-white px-2 py-2 text-[10px]" value={item.assignedTo?._id || ""} disabled={busy} onChange={(event) => onUpdate(item._id, { assignedTo: event.target.value || null })}><option value="">Unassigned</option>{employees.map((employee) => <option value={employee._id} key={employee._id}>{employee.name}</option>)}</select></td><td className="py-3"><button className="rounded-full bg-emerald-50 px-3 py-2 text-[10px] text-forest" onClick={() => { const notes = window.prompt("Add or replace the follow-up note", item.notes || ""); if (notes !== null) onUpdate(item._id, { notes }); }}>Edit note</button></td></tr>)}</tbody></table>{!items.length && <p className="py-8 text-center text-xs text-muted">No enquiries yet.</p>}</div></Panel>;
}

function Visits({ items, employees, busy, onUpdate }: { items: Item[]; employees: Item[]; busy: boolean; onUpdate: (id: string, updates: Item) => void }) {
  return <Panel title="Site visits" hint="Confirm requests and assign a team member to each visit."><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-xs"><thead className="text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Customer</th><th className="pb-3">Property</th><th className="pb-3">Preferred time</th><th className="pb-3">Status</th><th className="pb-3">Assigned</th></tr></thead><tbody className="divide-y divide-stone-100">{items.map((item) => <tr key={item._id}><td className="py-3 pr-4"><strong>{item.name}</strong><small className="mt-1 block text-muted">{item.phone} · {item.referenceCode}</small></td><td className="py-3 pr-4">{item.property?.title}<small className="mt-1 block text-muted">{item.property?.locality}, {item.property?.city}</small></td><td className="py-3 pr-4">{new Date(item.preferredDate).toLocaleDateString()}<small className="mt-1 block text-muted">{item.preferredTime}</small></td><td className="py-3 pr-4"><select className="rounded-full border border-stone-200 bg-white px-3 py-2 text-[10px] capitalize" value={item.status} disabled={busy} onChange={(event) => onUpdate(item._id, { status: event.target.value })}>{["requested", "confirmed", "completed", "cancelled"].map((state) => <option key={state}>{state}</option>)}</select></td><td className="py-3"><select className="max-w-36 rounded-xl border border-stone-200 bg-white px-2 py-2 text-[10px]" value={item.assignedTo?._id || ""} disabled={busy} onChange={(event) => onUpdate(item._id, { assignedTo: event.target.value || null })}><option value="">Unassigned</option>{employees.map((employee) => <option value={employee._id} key={employee._id}>{employee.name}</option>)}</select></td></tr>)}</tbody></table>{!items.length && <p className="py-8 text-center text-xs text-muted">No site visit requests yet.</p>}</div></Panel>;
}

function Team({ items, busy, onCreate, onToggle }: { items: Item[]; busy: boolean; onCreate: (body: Item) => void; onToggle: (id: string, active: boolean) => void }) {
  const [showForm, setShowForm] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const body = Object.fromEntries(new FormData(event.currentTarget).entries()); onCreate(body); setShowForm(false); }
  return <Panel title="Team members" hint="Create employee logins and control access." action={<button className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-[10px] text-white" onClick={() => setShowForm((open) => !open)}><Plus size={14}/> Add employee</button>}>
    {showForm && <form className="mb-5 grid gap-3 rounded-2xl bg-emerald-50 p-4 sm:grid-cols-3" onSubmit={submit}><TextField label="Name" name="name" required/><TextField label="Email" name="email" type="email" required/><TextField label="Temporary password (12+ chars)" name="password" minLength={12} required/><button className="rounded-full bg-forest px-4 py-2 text-xs text-white">Create employee</button></form>}
    <div className="overflow-x-auto"><table className="w-full min-w-[550px] text-left text-xs"><thead className="text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Name</th><th className="pb-3">Email</th><th className="pb-3">Role</th><th className="pb-3">Access</th><th className="pb-3"/></tr></thead><tbody className="divide-y divide-stone-100">{items.map((item) => <tr key={item._id}><td className="py-3 font-semibold">{item.name}</td><td className="py-3 text-muted">{item.email}</td><td className="py-3 capitalize">{item.role}</td><td className="py-3"><Badge>{item.active ? "active" : "inactive"}</Badge></td><td className="py-3 text-right"><button disabled={busy} onClick={() => onToggle(item._id, !item.active)} className="rounded-full bg-stone-100 px-3 py-2 text-[10px]">{item.active ? "Deactivate" : "Activate"}</button></td></tr>)}</tbody></table></div>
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
  return <Panel title="Deals and commissions" hint="Track deal value, employee ownership and commission outcomes." action={<button className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-[10px] text-white" onClick={() => setShowForm((open) => !open)}><Plus size={14}/> Record deal</button>}>
    {showForm && <form className="mb-5 grid gap-3 rounded-2xl bg-emerald-50 p-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={submit}><SelectField label="Property" name="propertyId" required><option value="">Choose property</option>{properties.map((property) => <option key={property._id} value={property._id}>{property.title} · {property.referenceCode}</option>)}</SelectField><SelectField label="Employee" name="employeeId" required><option value="">Choose employee</option>{employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.name}</option>)}</SelectField><TextField label="Deal amount" name="amount" type="number" min="1" required/><TextField label="Commission rate (%)" name="commissionRate" type="number" min="0" max="100" step="0.1" required/><TextField label="Lead ID (optional)" name="leadId"/><button className="rounded-full bg-forest px-4 py-2 text-xs text-white">Save deal</button></form>}
    <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs"><thead className="text-[9px] uppercase tracking-wider text-slate-400"><tr><th className="pb-3">Property</th><th className="pb-3">Employee</th><th className="pb-3">Deal amount</th><th className="pb-3">Commission</th><th className="pb-3">Status</th></tr></thead><tbody className="divide-y divide-stone-100">{items.map((item) => <tr key={item._id}><td className="py-3 pr-4"><strong>{item.property?.title || "Property"}</strong><small className="mt-1 block text-muted">{item.property?.referenceCode}</small></td><td className="py-3 pr-4">{item.employee?.name}</td><td className="py-3 pr-4">{money(item.amount)}</td><td className="py-3 pr-4">{money(item.commissionAmount)}<small className="ml-1 text-muted">({item.commissionRate}%)</small></td><td className="py-3"><select className="rounded-full border border-stone-200 bg-white px-3 py-2 text-[10px]" value={item.status} disabled={busy} onChange={(event) => onUpdate(item._id, { status: event.target.value })}>{["open", "won", "lost"].map((state) => <option key={state}>{state}</option>)}</select></td></tr>)}</tbody></table>{!items.length && <p className="py-8 text-center text-xs text-muted">No deals recorded yet.</p>}</div>
  </Panel>;
}

function ContentEditor({ content, busy, onSave }: { content: Item; busy: boolean; onSave: (body: Item) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); onSave(Object.fromEntries(new FormData(event.currentTarget).entries())); }
  return <Panel title="Public website content" hint="Changes publish immediately on the public homepage."><form className="grid max-w-3xl gap-4 sm:grid-cols-2" onSubmit={submit}>
    <TextField label="Hero heading" name="heroLead" defaultValue={content.heroLead}/><TextField label="Hero emphasis" name="heroAccent" defaultValue={content.heroAccent}/>
    <label className="space-y-1.5 text-[10px] font-semibold text-slate-600 sm:col-span-2"><span>Hero summary</span><textarea className="min-h-24 w-full rounded-xl border border-stone-200 bg-white p-3 text-xs font-normal outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" name="heroSummary" defaultValue={content.heroSummary}/></label>
    <label className="space-y-1.5 text-[10px] font-semibold text-slate-600 sm:col-span-2"><span>About summary</span><textarea className="min-h-24 w-full rounded-xl border border-stone-200 bg-white p-3 text-xs font-normal outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" name="aboutSummary" defaultValue={content.aboutSummary}/></label>
    <TextField label="Contact phone" name="contactPhone" defaultValue={content.contactPhone}/><TextField label="WhatsApp phone (country code, no +)" name="whatsappPhone" defaultValue={content.whatsappPhone}/><TextField label="Contact email" name="contactEmail" type="email" defaultValue={content.contactEmail}/>
    <div className="sm:col-span-2"><button disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-3 text-xs font-semibold text-white shadow-glow disabled:opacity-60">Save content <Check size={15}/></button></div>
  </form></Panel>;
}
