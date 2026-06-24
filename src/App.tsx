import { useState } from 'react'
import {
  CLIENTS, PLANS, ADMIN_USER, money, shortDate, relTime, mrr, totalMrr,
  type Client, type PlanId, type InvoiceStatus, type ActivityEvent,
} from './data'

// ───────────────────────────── icons ─────────────────────────────
type IconProps = { className?: string }
const I = {
  grid: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>,
  activity: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><path d="M3 12h4l3 7 4-14 3 7h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  card: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" /><path d="M3 9.5h18" stroke="currentColor" strokeWidth="1.6" /></svg>,
  gear: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.6" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9 19 19M19 5l-2.1 2.1M7.1 16.9 5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  users: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><circle cx="9" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.6" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.2a3.2 3.2 0 0 1 0 6M16.5 19a5.5 5.5 0 0 0-2.2-4.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  logout: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><path d="M15 12H4m0 0 3.5-3.5M4 12l3.5 3.5M14 6V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  shield: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><path d="M12 3 5 6v5c0 4.2 2.9 8 7 9 4.1-1 7-4.8 7-9V6l-7-3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  bolt: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>,
  download: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 19h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  check: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><path d="m5 12 4.5 4.5L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  plus: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>,
  lock: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.6" /></svg>,
  arrow: (p: IconProps) => <svg viewBox="0 0 24 24" fill="none" className={p.className}><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>,
}

// ───────────────────────────── primitives ─────────────────────────────
function Pill({ tone, children }: { tone: 'forest' | 'gold' | 'clay' | 'muted'; children: any }) {
  const map: Record<string, string> = {
    forest: 'bg-forest-wash text-forest-deep border-forest/20',
    gold: 'bg-gold-soft text-gold border-gold/30',
    clay: 'bg-clay-soft text-clay border-clay/25',
    muted: 'bg-paper-sunk text-ink-muted border-line-strong/40',
  }
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${map[tone]}`}>{children}</span>
}

const statusPill = (s: Client['status']) => {
  const m = { active: ['forest', 'Active'], trialing: ['gold', 'Trial'], past_due: ['clay', 'Past due'], canceled: ['muted', 'Canceled'] } as const
  const [tone, label] = m[s]
  return <Pill tone={tone as any}>{label}</Pill>
}
const invoicePill = (s: InvoiceStatus) => {
  const m = { paid: ['forest', 'Paid'], open: ['gold', 'Open'], past_due: ['clay', 'Past due'] } as const
  const [tone, label] = m[s]
  return <Pill tone={tone as any}>{label}</Pill>
}

function Card({ children, className = '' }: { children: any; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-paper-raised shadow-soft ${className}`}>{children}</div>
}

// Editorial stat: oversized Fraunces numeral with a small-caps label.
function Stat({ label, value, foot, accent }: { label: string; value: string; foot?: string; accent?: 'forest' | 'clay' | 'gold' }) {
  const ac = accent === 'clay' ? 'text-clay' : accent === 'gold' ? 'text-gold' : 'text-forest'
  return (
    <Card className="p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{label}</div>
      <div className={`font-display tnum mt-2 text-[2.1rem] leading-none ${ac}`} style={{ fontWeight: 600 }}>{value}</div>
      {foot && <div className="mt-2 text-xs text-ink-muted">{foot}</div>}
    </Card>
  )
}

const kindIcon = (k: ActivityEvent['kind']) => {
  const c = 'h-4 w-4'
  if (k === 'login') return <I.logout className={c} />
  if (k === 'work_order') return <I.bolt className={c} />
  if (k === 'invoice') return <I.card className={c} />
  if (k === 'team') return <I.users className={c} />
  if (k === 'export') return <I.download className={c} />
  return <I.gear className={c} />
}

// Editorial area chart — emerald ink on cream, warm hairline grid.
function UsageChart({ data }: { data: { month: string; workOrders: number }[] }) {
  const W = 720, H = 230, pad = { l: 8, r: 8, t: 18, b: 28 }
  const max = Math.max(...data.map((d) => d.workOrders)) * 1.15
  const min = Math.min(...data.map((d) => d.workOrders)) * 0.7
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / (data.length - 1)
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b)
  const pts = data.map((d, i) => [x(i), y(d.workOrders)] as const)
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  const area = `${line} L${x(data.length - 1).toFixed(1)},${H - pad.b} L${pad.l},${H - pad.b} Z`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none" role="img" aria-label="Work orders, trailing twelve months">
      <defs>
        <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1C5A43" stopOpacity="0.20" />
          <stop offset="100%" stopColor="#1C5A43" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.33, 0.66].map((g) => (
        <line key={g} x1={pad.l} x2={W - pad.r} y1={pad.t + g * (H - pad.t - pad.b)} y2={pad.t + g * (H - pad.t - pad.b)} stroke="#DDD2BE" strokeWidth="1" strokeDasharray="2 4" />
      ))}
      <path d={area} fill="url(#fill)" />
      <path d={line} fill="none" stroke="#1C5A43" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={i === pts.length - 1 ? 4.5 : 0} fill="#B2502B" stroke="#FBF7EF" strokeWidth="2.5" />
      ))}
      {data.map((d, i) => (
        <text key={i} x={x(i)} y={H - 9} textAnchor="middle" className="fill-ink-soft" style={{ fontSize: 11, fontFamily: 'Spline Sans Mono, monospace' }}>{d.month}</text>
      ))}
    </svg>
  )
}

const initials = (s: string) => s.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

// ───────────────────────────── login ─────────────────────────────
function Login({ onClient, onAdmin }: { onClient: (c: Client) => void; onAdmin: () => void }) {
  const [email, setEmail] = useState('maya@riversidepg.com')
  const [pw, setPw] = useState('demo1234')
  const matched = CLIENTS.find((c) => c.contactEmail.toLowerCase() === email.trim().toLowerCase())
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr]">
      {/* editorial brand panel */}
      <div className="relative hidden overflow-hidden bg-forest-deep px-12 py-12 text-ink-inverse lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-24 top-32 h-[34rem] w-[34rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-forest-light/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-white/30 font-display text-lg">A</span>
          <span className="font-display text-xl tracking-tight">Atelier</span>
        </div>
        <div className="relative max-w-md">
          <div className="mb-6 h-px w-16 origin-left bg-gold draw-line" />
          <h1 className="font-display text-[2.9rem] leading-[1.05]" style={{ fontWeight: 500 }}>
            The portal your<br />clients are <em className="text-gold not-italic" style={{ fontStyle: 'italic' }}>proud</em> to log into.
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-ink-inverse/75">
            Per-client scoping, live usage, and Stripe billing — composed into one quietly confident dashboard. An interactive demo with sample data.
          </p>
          <dl className="mt-9 grid grid-cols-3 gap-5 border-t border-white/15 pt-6">
            {[['6', 'Client accounts'], ['$1.2k', 'MRR tracked'], ['100%', 'Scoped access']].map(([n, l]) => (
              <div key={l as string}>
                <dt className="font-display tnum text-2xl text-gold">{n}</dt>
                <dd className="mt-1 text-[11px] uppercase tracking-wider text-ink-inverse/60">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative font-mono text-[11px] uppercase tracking-widest text-ink-inverse/45">Demo build · sample data only</div>
      </div>

      {/* form */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-forest font-display text-lg text-ink-inverse">A</span>
            <span className="font-display text-xl">Atelier</span>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">Welcome back</p>
          <h2 className="mt-2 font-display text-3xl text-ink" style={{ fontWeight: 600 }}>Sign in</h2>

          <form className="mt-7 space-y-4" onSubmit={(e) => { e.preventDefault(); onClient(matched || CLIENTS[0]) }}>
            <label className="block">
              <span className="text-[13px] font-semibold text-ink">Email</span>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email"
                className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper-raised px-3.5 py-3 text-sm outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15" />
            </label>
            <label className="block">
              <span className="text-[13px] font-semibold text-ink">Password</span>
              <input value={pw} onChange={(e) => setPw(e.target.value)} type="password"
                className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper-raised px-3.5 py-3 text-sm outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15" />
            </label>
            <button type="submit" className="group flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-3 text-sm font-semibold text-ink-inverse transition hover:bg-forest-deep">
              Enter the portal <I.arrow className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-ink-soft"><span className="h-px flex-1 bg-line" /> or jump in <span className="h-px flex-1 bg-line" /></div>

          <div className="space-y-2">
            {CLIENTS.slice(0, 3).map((c) => (
              <button key={c.id} onClick={() => onClient(c)}
                className="flex w-full items-center justify-between rounded-xl border border-line bg-paper-raised px-3.5 py-2.5 text-left transition hover:border-forest hover:shadow-soft">
                <span className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-forest-wash font-display text-xs text-forest-deep">{initials(c.company)}</span>
                  <span><span className="block text-sm font-semibold text-ink">{c.company}</span><span className="block font-mono text-[11px] text-ink-soft">{c.contactEmail}</span></span>
                </span>
                {statusPill(c.status)}
              </button>
            ))}
            <button onClick={onAdmin}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-forest/40 px-3.5 py-2.5 text-sm font-semibold text-forest-deep transition hover:bg-forest-wash">
              <I.shield className="h-4 w-4" /> Enter as Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ───────────────────────────── shell + views ─────────────────────────────
type View = 'overview' | 'activity' | 'billing' | 'settings' | 'admin'

function NavItem({ icon, label, active, onClick }: { icon: any; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? 'bg-forest-wash text-forest-deep' : 'text-ink-muted hover:bg-paper-sunk hover:text-ink'}`}>
      <span className={`absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-forest transition ${active ? 'opacity-100' : 'opacity-0'}`} />
      <span className="h-5 w-5">{icon}</span>{label}
    </button>
  )
}

function Overview({ c }: { c: Client }) {
  const plan = PLANS[c.plan]
  const trend = Math.round(((c.workOrdersThisMonth - c.workOrdersLastMonth) / c.workOrdersLastMonth) * 100)
  const storagePct = Math.round((c.storageGb / c.storageCapGb) * 100)
  const renew = c.status === 'trialing' ? 'Trial ends Jun 24' : 'Renews Jul 1, 2026'
  return (
    <div className="space-y-6">
      <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Work orders · MTD" value={c.workOrdersThisMonth.toLocaleString()} foot={`${trend >= 0 ? '▲' : '▼'} ${Math.abs(trend)}% vs. last month`} accent={trend >= 0 ? 'forest' : 'clay'} />
        <Stat label="Team in use" value={`${c.seatsUsed}/${plan.seats}`} foot={`${plan.name} plan`} accent="gold" />
        <Stat label="Storage" value={`${c.storageGb}`} foot={`GB · ${storagePct}% of ${c.storageCapGb} GB`} accent="forest" />
        <Stat label="Plan" value={money(plan.priceMonthly)} foot={`per month · ${renew}`} accent="forest" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-end justify-between">
            <div>
              <h3 className="font-display text-xl text-ink" style={{ fontWeight: 600 }}>Work orders processed</h3>
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Trailing twelve months</p>
            </div>
            <span className="font-display tnum text-2xl text-forest">{c.usage.reduce((s, d) => s + d.workOrders, 0).toLocaleString()}</span>
          </div>
          <div className="mt-5"><UsageChart data={c.usage} /></div>
        </Card>

        <Card className="p-6">
          <h3 className="font-display text-xl text-ink" style={{ fontWeight: 600 }}>Storage</h3>
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">{c.storageGb} of {c.storageCapGb} GB</p>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-paper-sunk">
            <div className="h-full rounded-full bg-forest" style={{ width: `${storagePct}%` }} />
          </div>
          <div className="mt-6 space-y-4">
            {[['Documents', 0.46], ['Photos & media', 0.34], ['Exports', 0.2]].map(([k, f]) => (
              <div key={k as string}>
                <div className="flex justify-between text-[13px]"><span className="text-ink-muted">{k}</span><span className="font-mono text-ink">{(c.storageGb * (f as number)).toFixed(1)} GB</span></div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-paper-sunk"><div className="h-full rounded-full bg-forest-light" style={{ width: `${(f as number) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-ink" style={{ fontWeight: 600 }}>Recent activity</h3>
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Scoped to you</span>
        </div>
        <ul className="mt-4 divide-y divide-line">
          {c.activity.slice(0, 5).map((e) => (
            <li key={e.id} className="flex items-center gap-4 py-3.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest-wash text-forest-deep">{kindIcon(e.kind)}</span>
              <span className="flex-1 text-sm text-ink">{e.text}</span>
              <span className="font-mono text-[11px] text-ink-soft">{relTime(e.ts)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

function Activity({ c }: { c: Client }) {
  return (
    <Card className="p-6">
      <h3 className="font-display text-xl text-ink" style={{ fontWeight: 600 }}>Account activity</h3>
      <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Every event scoped to {c.company}</p>
      <ul className="mt-4 divide-y divide-line">
        {c.activity.map((e) => (
          <li key={e.id} className="flex items-center gap-4 py-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest-wash text-forest-deep">{kindIcon(e.kind)}</span>
            <span className="flex-1"><span className="text-sm text-ink">{e.text}</span><span className="block font-mono text-[11px] text-ink-soft">{e.actor}</span></span>
            <span className="font-mono text-[11px] text-ink-soft">{shortDate(e.ts)} · {relTime(e.ts)}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function Billing({ c }: { c: Client }) {
  const plan = PLANS[c.plan]
  const pm = c.payment
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Current plan</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-3xl text-ink" style={{ fontWeight: 600 }}>{plan.name}</span>
                <span className="font-mono text-ink-muted">{money(plan.priceMonthly)}/mo</span>
              </div>
              <p className="mt-1 text-sm text-ink-muted">{plan.blurb}</p>
            </div>
            {statusPill(c.status)}
          </div>
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {plan.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm text-ink"><I.check className="h-4 w-4 text-forest" /> {f}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            <button className="flex items-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-ink-inverse hover:bg-forest-deep">Upgrade plan <I.arrow className="h-4 w-4" /></button>
            <button className="rounded-xl border border-line-strong px-4 py-2.5 text-sm font-semibold text-ink hover:bg-paper-sunk">Manage subscription</button>
          </div>
        </Card>

        <Card className="p-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Payment method</p>
          <div className="mt-3 overflow-hidden rounded-2xl bg-ink p-5 text-ink-inverse shadow-lift">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg">{pm.brand}</span>
              <I.card className="h-6 w-6 opacity-70" />
            </div>
            <div className="mt-7 font-mono text-lg tracking-[0.2em]">•••• {pm.last4}</div>
            <div className="mt-3 flex justify-between font-mono text-[11px] uppercase tracking-wider text-ink-inverse/60">
              <span>{pm.name}</span><span>{String(pm.expMonth).padStart(2, '0')}/{String(pm.expYear).slice(2)}</span>
            </div>
          </div>
          <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-line-strong py-2.5 text-sm font-semibold text-ink hover:bg-paper-sunk">
            <I.lock className="h-4 w-4" /> Update card · Stripe
          </button>
          <p className="mt-2 text-center text-[11px] text-ink-soft">Vaulted by Stripe — never touches our servers.</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between p-6 pb-3">
          <h3 className="font-display text-xl text-ink" style={{ fontWeight: 600 }}>Invoice history</h3>
          <button className="flex items-center gap-1.5 text-sm font-semibold text-forest-deep hover:text-forest"><I.download className="h-4 w-4" /> Export all</button>
        </div>
        <div className="scroll-soft overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-y border-line bg-paper-sunk/60 text-left font-mono text-[10px] uppercase tracking-wider text-ink-soft">
                <th className="px-6 py-2.5 font-semibold">Invoice</th>
                <th className="px-6 py-2.5 font-semibold">Date</th>
                <th className="px-6 py-2.5 font-semibold">Period</th>
                <th className="px-6 py-2.5 font-semibold">Amount</th>
                <th className="px-6 py-2.5 font-semibold">Status</th>
                <th className="px-6 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {c.invoices.map((iv) => (
                <tr key={iv.id} className="transition hover:bg-paper-sunk/40">
                  <td className="px-6 py-3.5 font-mono font-medium text-ink">{iv.number}</td>
                  <td className="px-6 py-3.5 text-ink-muted">{shortDate(iv.date)}</td>
                  <td className="px-6 py-3.5 text-ink-muted">{iv.period}</td>
                  <td className="px-6 py-3.5 font-mono font-medium text-ink">{money(iv.amount)}</td>
                  <td className="px-6 py-3.5">{invoicePill(iv.status)}</td>
                  <td className="px-6 py-3.5 text-right"><button className="text-forest-deep hover:text-forest"><I.download className="h-4 w-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

function Settings({ c }: { c: Client }) {
  const [name, setName] = useState(c.contactName)
  const [email, setEmail] = useState(c.contactEmail)
  const [saved, setSaved] = useState(false)
  const [notif, setNotif] = useState({ invoices: true, activity: true, product: false })
  const Toggle = ({ on, onClick }: { on: boolean; onClick: () => void }) => (
    <button onClick={onClick} className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-forest' : 'bg-line-strong'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-paper-raised shadow transition ${on ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  )
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <h3 className="font-display text-xl text-ink" style={{ fontWeight: 600 }}>Profile</h3>
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Your account details</p>
        <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); setSaved(true); setTimeout(() => setSaved(false), 2000) }}>
          <label className="block"><span className="text-[13px] font-semibold text-ink">Full name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper-raised px-3.5 py-3 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15" /></label>
          <label className="block"><span className="text-[13px] font-semibold text-ink">Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper-raised px-3.5 py-3 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15" /></label>
          <label className="block"><span className="text-[13px] font-semibold text-ink">Company</span>
            <input defaultValue={c.company} disabled className="mt-1.5 w-full rounded-xl border border-line bg-paper-sunk px-3.5 py-3 text-sm text-ink-muted" /></label>
          <div className="flex items-center gap-3">
            <button type="submit" className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-ink-inverse hover:bg-forest-deep">Save changes</button>
            {saved && <span className="flex items-center gap-1 text-sm font-semibold text-forest"><I.check className="h-4 w-4" /> Saved</span>}
          </div>
        </form>
      </Card>

      <Card className="p-6">
        <h3 className="font-display text-xl text-ink" style={{ fontWeight: 600 }}>Notifications</h3>
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">What we email you about</p>
        <div className="mt-4 divide-y divide-line">
          {([['invoices', 'Billing & invoices'], ['activity', 'Account activity'], ['product', 'Product updates']] as const).map(([k, label]) => (
            <div key={k} className="flex items-center justify-between py-3.5">
              <span className="text-sm text-ink">{label}</span>
              <Toggle on={notif[k]} onClick={() => setNotif({ ...notif, [k]: !notif[k] })} />
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-xl border border-line bg-paper-sunk/50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink"><I.lock className="h-4 w-4 text-ink-muted" /> Security</div>
          <p className="mt-1 text-xs text-ink-muted">Two-factor authentication is <span className="font-semibold text-forest">on</span>. Sessions are scoped per client.</p>
        </div>
      </Card>
    </div>
  )
}

function Admin({ clients, onAdd, onOpen }: { clients: Client[]; onAdd: (c: Client) => void; onOpen: (c: Client) => void }) {
  const [showModal, setShowModal] = useState(false)
  const active = clients.filter((c) => c.status !== 'canceled').length
  const pastDue = clients.filter((c) => c.status === 'past_due').length
  return (
    <div className="space-y-6">
      <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Recurring revenue" value={money(totalMrr(clients))} foot="across all clients" accent="forest" />
        <Stat label="Active clients" value={String(active)} foot={`${clients.length} total`} accent="gold" />
        <Stat label="Past due" value={String(pastDue)} foot="needs attention" accent="clay" />
        <Stat label="Seats in use" value={String(clients.reduce((s, c) => s + c.seatsUsed, 0))} foot="all accounts" accent="forest" />
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between p-6 pb-3">
          <div><h3 className="font-display text-xl text-ink" style={{ fontWeight: 600 }}>Clients</h3><p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Manage every account</p></div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-ink-inverse hover:bg-forest-deep"><I.plus className="h-4 w-4" /> Add client</button>
        </div>
        <div className="scroll-soft overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-y border-line bg-paper-sunk/60 text-left font-mono text-[10px] uppercase tracking-wider text-ink-soft">
                <th className="px-6 py-2.5 font-semibold">Client</th>
                <th className="px-6 py-2.5 font-semibold">Plan</th>
                <th className="px-6 py-2.5 font-semibold">MRR</th>
                <th className="px-6 py-2.5 font-semibold">Seats</th>
                <th className="px-6 py-2.5 font-semibold">Joined</th>
                <th className="px-6 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {clients.map((c) => (
                <tr key={c.id} onClick={() => onOpen(c)} className="cursor-pointer transition hover:bg-forest-wash/50">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-forest-wash font-display text-xs text-forest-deep">{initials(c.company)}</span>
                      <span><span className="font-semibold text-ink">{c.company}</span><span className="block font-mono text-[11px] text-ink-soft">{c.contactEmail}</span></span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-ink">{PLANS[c.plan].name}</td>
                  <td className="px-6 py-3.5 font-mono font-medium text-ink">{money(mrr(c))}</td>
                  <td className="px-6 py-3.5 font-mono text-ink-muted">{c.seatsUsed}/{PLANS[c.plan].seats}</td>
                  <td className="px-6 py-3.5 text-ink-muted">{shortDate(c.joinedAt)}</td>
                  <td className="px-6 py-3.5">{statusPill(c.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {showModal && <AddClientModal onClose={() => setShowModal(false)} onAdd={(c) => { onAdd(c); setShowModal(false) }} />}
    </div>
  )
}

function AddClientModal({ onClose, onAdd }: { onClose: () => void; onAdd: (c: Client) => void }) {
  const [company, setCompany] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [plan, setPlan] = useState<PlanId>('growth')
  const valid = company.trim() && contactEmail.trim()
  function submit(e: any) {
    e.preventDefault()
    const c: Client = {
      id: 'cl_' + Math.abs(company.length * 7919 + contactEmail.length),
      company, contactName: contactName || 'New contact', contactEmail,
      plan, status: 'trialing', seatsUsed: 1, joinedAt: '2026-06-23',
      usage: CLIENTS[2].usage, invoices: [], activity: CLIENTS[2].activity.slice(0, 2),
      payment: { brand: 'Visa', last4: '0000', expMonth: 1, expYear: 2028, name: contactName || company },
      workOrdersThisMonth: 0, workOrdersLastMonth: 0, storageGb: 0, storageCapGb: PLANS[plan].seats * 3,
    }
    onAdd(c)
  }
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-line bg-paper-raised p-6 shadow-lift" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-2xl text-ink" style={{ fontWeight: 600 }}>Add a client</h3>
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">Scoped login · starts on trial</p>
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <label className="block"><span className="text-[13px] font-semibold text-ink">Company *</span>
            <input value={company} onChange={(e) => setCompany(e.target.value)} className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper-raised px-3.5 py-3 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15" placeholder="Acme Services" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block"><span className="text-[13px] font-semibold text-ink">Contact</span>
              <input value={contactName} onChange={(e) => setContactName(e.target.value)} className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper-raised px-3.5 py-3 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15" placeholder="Jane Doe" /></label>
            <label className="block"><span className="text-[13px] font-semibold text-ink">Email *</span>
              <input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} type="email" className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper-raised px-3.5 py-3 text-sm outline-none focus:border-forest focus:ring-2 focus:ring-forest/15" placeholder="jane@acme.com" /></label>
          </div>
          <div><span className="text-[13px] font-semibold text-ink">Plan</span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(Object.keys(PLANS) as PlanId[]).map((p) => (
                <button type="button" key={p} onClick={() => setPlan(p)}
                  className={`rounded-xl border px-2 py-2.5 text-center text-sm transition ${plan === p ? 'border-forest bg-forest-wash font-semibold text-forest-deep' : 'border-line-strong text-ink-muted hover:bg-paper-sunk'}`}>
                  {PLANS[p].name}<span className="block font-mono text-[11px]">{money(PLANS[p].priceMonthly)}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-line-strong px-4 py-2.5 text-sm font-semibold text-ink hover:bg-paper-sunk">Cancel</button>
            <button type="submit" disabled={!valid} className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-ink-inverse hover:bg-forest-deep disabled:opacity-40">Create client</button>
          </div>
        </form>
      </div>
    </div>
  )
}

type Session = { role: 'client'; client: Client } | { role: 'admin' } | null

export default function App() {
  const [session, setSession] = useState<Session>(null)
  const [view, setView] = useState<View>('overview')
  const [clients, setClients] = useState<Client[]>(CLIENTS)
  const [activeClient, setActiveClient] = useState<Client>(CLIENTS[0])

  if (!session) {
    return <Login onClient={(c) => { setSession({ role: 'client', client: c }); setActiveClient(c); setView('overview') }}
      onAdmin={() => { setSession({ role: 'admin' }); setView('admin') }} />
  }

  const isAdmin = session.role === 'admin'
  const c = isAdmin ? activeClient : session.client

  const nav: { id: View; label: string; icon: any }[] = isAdmin
    ? [{ id: 'admin', label: 'All clients', icon: <I.users /> }, { id: 'overview', label: 'Client view', icon: <I.grid /> }, { id: 'billing', label: 'Billing', icon: <I.card /> }]
    : [{ id: 'overview', label: 'Overview', icon: <I.grid /> }, { id: 'activity', label: 'Activity', icon: <I.activity /> }, { id: 'billing', label: 'Billing', icon: <I.card /> }, { id: 'settings', label: 'Settings', icon: <I.gear /> }]

  const title = view === 'admin' ? 'All clients' : ({ overview: 'Overview', activity: 'Activity', billing: 'Billing', settings: 'Settings', admin: 'Admin' } as Record<View, string>)[view]

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-content">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line px-4 py-5 md:flex">
          <div className="flex items-center gap-3 px-2 py-1">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-forest font-display text-lg text-ink-inverse">A</span>
            <span className="font-display text-xl tracking-tight text-ink">Atelier</span>
          </div>
          <nav className="mt-8 space-y-1">
            {nav.map((n) => <NavItem key={n.id} icon={n.icon} label={n.label} active={view === n.id} onClick={() => setView(n.id)} />)}
          </nav>
          {isAdmin && (
            <div className="mt-6 rounded-xl border border-line bg-paper-sunk/50 p-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-soft">Viewing as</p>
              <select value={activeClient.id} onChange={(e) => setActiveClient(clients.find((x) => x.id === e.target.value) || clients[0])}
                className="mt-1.5 w-full rounded-lg border border-line-strong bg-paper-raised px-2 py-1.5 text-sm">
                {clients.map((x) => <option key={x.id} value={x.id}>{x.company}</option>)}
              </select>
              <p className="mt-1.5 text-[11px] text-ink-soft">Impersonate a scoped client view.</p>
            </div>
          )}
          <div className="mt-auto">
            <div className="flex items-center gap-3 rounded-xl p-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-clay-soft font-display text-xs text-clay">{isAdmin ? 'JA' : initials(c.contactName)}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-ink">{isAdmin ? ADMIN_USER.name : c.contactName}</span>
                <span className="block truncate font-mono text-[11px] text-ink-soft">{isAdmin ? ADMIN_USER.role : c.company}</span></span>
            </div>
            <button onClick={() => { setSession(null); setView('overview') }} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-muted hover:bg-paper-sunk hover:text-ink">
              <I.logout className="h-5 w-5" /> Sign out
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-paper/85 px-6 py-4 backdrop-blur">
            <div>
              <h1 className="font-display text-2xl tracking-tight text-ink" style={{ fontWeight: 600 }}>{title}</h1>
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">{isAdmin ? ADMIN_USER.email : `${c.company} · ${c.contactEmail}`}</p>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin ? <Pill tone="forest"><I.shield className="h-3.5 w-3.5" /> Admin</Pill> : statusPill(c.status)}
              <button onClick={() => { setSession(null); setView('overview') }} className="rounded-xl border border-line-strong p-2 text-ink-muted md:hidden"><I.logout className="h-4 w-4" /></button>
            </div>
          </header>

          <div className="scroll-soft flex gap-1 overflow-x-auto border-b border-line px-4 py-2 md:hidden">
            {nav.map((n) => (
              <button key={n.id} onClick={() => setView(n.id)} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold ${view === n.id ? 'bg-forest-wash text-forest-deep' : 'text-ink-muted'}`}>{n.label}</button>
            ))}
          </div>

          <div className="p-6">
            {view === 'overview' && <Overview c={c} />}
            {view === 'activity' && <Activity c={c} />}
            {view === 'billing' && <Billing c={c} />}
            {view === 'settings' && <Settings c={c} />}
            {view === 'admin' && <Admin clients={clients} onAdd={(nc) => setClients([nc, ...clients])} onOpen={(oc) => { setActiveClient(oc); setView('overview') }} />}
          </div>
        </main>
      </div>
    </div>
  )
}
