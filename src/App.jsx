import { useState, useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  ComposedChart,
} from 'recharts'
import {
  TrendingUp, ShoppingBag, Eye, Heart, DollarSign, Target,
  Star, Clock, BarChart3, ArrowUpRight, ArrowDownRight,
} from 'lucide-react'
import {
  dailyData, getKPIs, getListings, getTrafficSources,
  getRecentOrders, getReviews, getGoals, getDateRangeLabel,
} from './data'

function fmt(n) { return new Intl.NumberFormat('en-US').format(Math.round(n)) }
function fmtCurrency(n) { return '$' + new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) }
function fmtPct(n) { return n.toFixed(1) + '%' }
function fmtTrend(n) { return (n >= 0 ? '+' : '') + n.toFixed(1) + '%' }
function fmtAxisK(v) { return v >= 1000 ? (v / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : v }
function fmtAxisDollar(v) { return '$' + (v >= 1000 ? (v / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : v) }

const RANGES = [7, 30, 90]
const RANGE_LABELS = { 7: '7 D', 30: '30 D', 90: '90 D' }
const RANGE_FULL = { 7: '7 Days', 30: '30 Days', 90: '90 Days' }

// --- KPI Card ---
function KPICard({ icon: Icon, label, value, trend, trendUp, trendLabel }) {
  return (
    <div className="kpi-card" tabIndex={0}>
      <div className="kpi-icon" aria-hidden="true"><Icon size={20} /></div>
      <div className="kpi-content">
        <span className="kpi-label">{label}</span>
        <span className="kpi-value">{value}</span>
        {trend != null && (
          <span
            className={`kpi-trend ${trendUp ? 'up' : 'down'}`}
            title={trendLabel}
          >
            {trendUp ? <ArrowUpRight size={14} aria-hidden="true" /> : <ArrowDownRight size={14} aria-hidden="true" />}
            {fmtTrend(trend)}
          </span>
        )}
      </div>
    </div>
  )
}

// --- Chart tooltip ---
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: {p.name === 'Revenue' ? fmtCurrency(p.value) : fmt(p.value)}
        </p>
      ))}
    </div>
  )
}

// --- Stars ---
function Stars({ count }) {
  return (
    <span className="stars" aria-label={`${count} out of 5 stars`}>
      {[...Array(5)].map((_, i) => (
        <Star key={i} size={14} fill={i < count ? '#C9A96E' : 'transparent'} stroke={i < count ? '#C9A96E' : '#ddd'} aria-hidden="true" />
      ))}
    </span>
  )
}

// --- Goal bar ---
function GoalBar({ goal }) {
  const pct = Math.min(100, (goal.current / goal.target) * 100)
  const isComplete = goal.current >= goal.target
  return (
    <div className="goal-item">
      <div className="goal-header">
        <span className="goal-label">{goal.label}</span>
        <span className="goal-numbers">
          {goal.unit === '$' ? fmtCurrency(goal.current) : goal.current} / {goal.unit === '$' ? fmtCurrency(goal.target) : goal.target}
          {isComplete && <span className="goal-reached">Goal reached</span>}
        </span>
      </div>
      <div className="goal-track" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
        <div className={`goal-fill ${isComplete ? 'complete' : ''}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

// --- Tag badge ---
function ListingTag({ tag }) {
  if (!tag) return null
  return <span className={`listing-tag tag-${tag}`}>{tag}</span>
}

// --- Listing thumbnail (SVG placeholder with initials + floral motif) ---
function ListingThumb({ initials }) {
  return (
    <span className="listing-thumb" aria-hidden="true">
      <svg viewBox="0 0 40 40" width="40" height="40">
        <defs>
          <linearGradient id={`lt-${initials}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5EDE2" />
            <stop offset="100%" stopColor="#E8DDD0" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="6" fill={`url(#lt-${initials})`} />
        {/* Subtle inset border */}
        <rect x="3" y="3" width="34" height="34" rx="4" fill="none" stroke="#C9A96E" strokeWidth="0.5" opacity="0.35" />
        {/* Monogram */}
        <text x="20" y="24" textAnchor="middle" fontSize="13" fontFamily="Cormorant Garamond, serif" fontWeight="700" fill="#A88B4A">{initials}</text>
      </svg>
    </span>
  )
}

// --- Donut center label ---
function DonutCenter({ totalVisits }) {
  return (
    <text x="50%" y="48%" textAnchor="middle" dominantBaseline="central" className="donut-center-label">
      <tspan x="50%" dy="-0.3em" fontSize="18" fontWeight="700" fontFamily="Cormorant Garamond, serif" fill="#3D352B">{fmt(totalVisits)}</tspan>
      <tspan x="50%" dy="1.4em" fontSize="9" fontWeight="500" fill="#9A8E7F" textTransform="uppercase" letterSpacing="0.08em">total visits</tspan>
    </text>
  )
}

// --- Main App ---
export default function App() {
  const [range, setRange] = useState(30)

  const kpis = useMemo(() => getKPIs(range), [range])
  const chartData = useMemo(() => dailyData[range], [range])
  const listings = useMemo(() => getListings(range), [range])
  const trafficSources = useMemo(() => getTrafficSources(range), [range])
  const orders = useMemo(() => getRecentOrders(range), [range])
  const reviewsList = useMemo(() => getReviews(range), [range])
  const goalsList = useMemo(() => getGoals(range), [range])
  const dateLabel = useMemo(() => getDateRangeLabel(range), [range])
  const totalVisits = useMemo(() => trafficSources.reduce((s, t) => s + t.absValue, 0), [trafficSources])

  const trendLabel = `vs prior ${range} days`

  // Compute evenly spaced x-axis ticks including first and last
  const xTicks = useMemo(() => {
    const len = chartData.length
    if (len <= 1) return chartData.map(d => d.date)
    // Target ~5-7 ticks for readability
    const maxTicks = range > 30 ? 7 : range > 7 ? 6 : len
    const count = Math.min(maxTicks, len)
    const step = (len - 1) / (count - 1)
    const ticks = []
    for (let i = 0; i < count; i++) {
      ticks.push(chartData[Math.round(i * step)].date)
    }
    return ticks
  }, [chartData, range])

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="header-left">
            <div className="brand">
              <span className="brand-mark" aria-hidden="true">I</span>
              <div>
                <h1 className="brand-name">InkedInIvory</h1>
                <p className="brand-sub">Shop Analytics Dashboard</p>
              </div>
            </div>
          </div>
          <div className="header-right">
            <span className="demo-badge" aria-label="This dashboard uses demo data">Demo data</span>
            <div className="range-filter" role="tablist" aria-label="Date range">
              {RANGES.map((k) => (
                <button
                  key={k}
                  className={`range-btn ${range === k ? 'active' : ''}`}
                  onClick={() => setRange(k)}
                  role="tab"
                  aria-selected={range === k}
                  aria-label={RANGE_FULL[k]}
                >
                  <span className="range-btn-full" aria-hidden="true">{RANGE_FULL[k]}</span>
                  <span className="range-btn-short" aria-hidden="true">{RANGE_LABELS[k]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        {/* Page intro */}
        <div className="page-intro">
          <h2 className="page-title">Overview</h2>
          <span className="page-date">{dateLabel}</span>
        </div>

        {/* KPI Cards */}
        <section className="kpi-grid" aria-label="Key metrics">
          <KPICard icon={DollarSign} label="Revenue"    value={fmtCurrency(kpis.revenue)}       trend={kpis.trends.revenue}    trendUp={kpis.trends.revenue >= 0}    trendLabel={trendLabel} />
          <KPICard icon={ShoppingBag} label="Orders"     value={fmt(kpis.orders)}                trend={kpis.trends.orders}     trendUp={kpis.trends.orders >= 0}     trendLabel={trendLabel} />
          <KPICard icon={Eye}         label="Visits"     value={fmt(kpis.visits)}                trend={kpis.trends.visits}     trendUp={kpis.trends.visits >= 0}     trendLabel={trendLabel} />
          <KPICard icon={TrendingUp}  label="Conversion" value={fmtPct(kpis.conversionRate)}     trend={kpis.trends.conversion} trendUp={kpis.trends.conversion >= 0} trendLabel={trendLabel} />
          <KPICard icon={Heart}       label="Favorites"  value={fmt(kpis.favorites)}             trend={kpis.trends.favorites}  trendUp={kpis.trends.favorites >= 0}  trendLabel={trendLabel} />
          <KPICard icon={BarChart3}   label="Avg Order"  value={fmtCurrency(kpis.aov)}           trend={kpis.trends.aov}        trendUp={kpis.trends.aov >= 0}        trendLabel={trendLabel} />
        </section>

        {/* Charts row */}
        <section className="charts-row">
          <div className="card chart-card wide">
            <h2 className="card-title">Revenue &amp; Visits</h2>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart data={chartData} margin={{ top: 20, right: 8, left: -10, bottom: 0 }}>
                  <defs>
                    <filter id="line-halo" x="-10%" y="-10%" width="120%" height="120%">
                      <feMorphology in="SourceGraphic" operator="dilate" radius="2" result="dilated" />
                      <feFlood floodColor="#FFFAF5" floodOpacity="0.85" result="halo-color" />
                      <feComposite in="halo-color" in2="dilated" operator="in" result="halo" />
                      <feMerge>
                        <feMergeNode in="halo" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0ece4" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#9a8e7f' }}
                    tickLine={false}
                    ticks={xTicks}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    yAxisId="rev"
                    tick={{ fontSize: 11, fill: '#9a8e7f' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={fmtAxisDollar}
                    width={52}
                    label={{ value: 'Revenue', position: 'top', offset: 8, style: { fontSize: 10, fill: '#C9A96E', fontWeight: 600, textAnchor: 'start' } }}
                  />
                  <YAxis
                    yAxisId="vis"
                    orientation="right"
                    tick={{ fontSize: 11, fill: '#9a8e7f' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={fmtAxisK}
                    width={40}
                    label={{ value: 'Visits', position: 'top', offset: 8, style: { fontSize: 10, fill: '#6B7D56', fontWeight: 600, textAnchor: 'end' } }}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Bar yAxisId="rev" dataKey="revenue" name="Revenue" fill="#C9A96E" fillOpacity={0.65} radius={[3, 3, 0, 0]} barSize={range > 30 ? 6 : range > 7 ? 10 : 20} />
                  <Line yAxisId="vis" type="monotone" dataKey="visits" name="Visits" stroke="#6B7D56" strokeWidth={2.5} dot={false} filter="url(#line-halo)" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card chart-card narrow">
            <h2 className="card-title">Traffic Sources</h2>
            <div className="chart-wrapper pie-wrapper">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={trafficSources}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {trafficSources.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name, props) => [`${value}% (${fmt(props.payload.absValue)})`, name]} />
                  {/* Center label */}
                  <text x="50%" y="45%" textAnchor="middle" dominantBaseline="central" fontSize="18" fontWeight="700" fontFamily="Cormorant Garamond, serif" fill="#3D352B">{fmt(totalVisits)}</text>
                  <text x="50%" y="57%" textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="500" fill="#9A8E7F">visits</text>
                </PieChart>
              </ResponsiveContainer>
              <div className="pie-legend">
                {trafficSources.map((s) => (
                  <div key={s.name} className="pie-legend-item">
                    <span className="pie-dot" style={{ background: s.color }} />
                    <span className="pie-name">{s.name}</span>
                    <span className="pie-val">{s.pct || s.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Top Listings */}
        <section className="card">
          <h2 className="card-title">Top Listings</h2>

          {/* Desktop table */}
          <div className="table-scroll listings-desktop">
            <table className="listings-table">
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Views</th>
                  <th>Favorites</th>
                  <th>Sales</th>
                  <th>Conv.</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((l) => (
                  <tr key={l.id} tabIndex={0}>
                    <td className="listing-name-cell">
                      <ListingThumb initials={l.initials} />
                      <span className="listing-name-text">
                        {l.name}
                        <ListingTag tag={l.tag} />
                      </span>
                    </td>
                    <td>{fmt(l.views)}</td>
                    <td>{fmt(l.favorites)}</td>
                    <td>{fmt(l.sales)}</td>
                    <td>{fmtPct(l.conversion)}</td>
                    <td>{fmtCurrency(l.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile stacked cards */}
          <div className="listings-mobile">
            {listings.map((l) => (
              <div key={l.id} className="listing-card-mobile" tabIndex={0}>
                <div className="listing-card-top">
                  <ListingThumb initials={l.initials} />
                  <div className="listing-card-name">
                    <span className="listing-card-title">{l.name}</span>
                    <ListingTag tag={l.tag} />
                  </div>
                  <span className="listing-card-price">{fmtCurrency(l.price)}</span>
                </div>
                <div className="listing-card-stats">
                  <div className="listing-stat">
                    <span className="listing-stat-label">Views</span>
                    <span className="listing-stat-value">{fmt(l.views)}</span>
                  </div>
                  <div className="listing-stat">
                    <span className="listing-stat-label">Favs</span>
                    <span className="listing-stat-value">{fmt(l.favorites)}</span>
                  </div>
                  <div className="listing-stat">
                    <span className="listing-stat-label">Sales</span>
                    <span className="listing-stat-value">{fmt(l.sales)}</span>
                  </div>
                  <div className="listing-stat">
                    <span className="listing-stat-label">Conv.</span>
                    <span className="listing-stat-value">{fmtPct(l.conversion)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom row: Orders + Reviews + Goals */}
        <section className="bottom-row">
          <div className="card bottom-card">
            <h2 className="card-title">
              <Clock size={16} aria-hidden="true" /> Recent Orders
            </h2>
            <ul className="orders-list">
              {orders.map((o) => (
                <li key={o.id} className="order-item">
                  <div className="order-top">
                    <span className="order-buyer">{o.buyer}</span>
                    <span className="order-amount">{fmtCurrency(o.amount)}</span>
                  </div>
                  <div className="order-bottom">
                    <span className="order-item-name">{o.item}</span>
                    <span className="order-time">{o.time}</span>
                  </div>
                </li>
              ))}
            </ul>
            <div className="bottom-card-footer">
              <span>{orders.length} orders shown</span>
              <span>Total: {fmtCurrency(orders.reduce((s, o) => s + o.amount, 0))}</span>
            </div>
          </div>

          <div className="card bottom-card">
            <h2 className="card-title">
              <Star size={16} aria-hidden="true" /> Recent Reviews
            </h2>
            <ul className="reviews-list">
              {reviewsList.map((r) => (
                <li key={r.id} className="review-item">
                  <div className="review-header">
                    <Stars count={r.stars} />
                    <span className="review-date">{r.date}</span>
                  </div>
                  <p className="review-text">&ldquo;{r.text}&rdquo;</p>
                  <div className="review-footer">
                    <span className="review-buyer">{r.buyer}</span>
                    <span className="review-item-name">{r.item}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card bottom-card">
            <h2 className="card-title">
              <Target size={16} aria-hidden="true" /> Goals Tracker
            </h2>
            <div className="goals-list">
              {goalsList.map((g) => (
                <GoalBar key={g.id} goal={g} />
              ))}
            </div>
            <div className="bottom-card-footer">
              <span className="bottom-card-footer-note">
                {goalsList.filter(g => g.current >= g.target).length} of {goalsList.length} goals reached
              </span>
              <span>{goalsList.filter(g => g.current / g.target >= 0.65 && g.current < g.target).length} on track</span>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="footer">
          <p>InkedInIvory Analytics Dashboard &mdash; Portfolio Demo by a Freelance Dashboard Developer</p>
          <p className="footer-note">All data shown is fictional and generated for demonstration purposes.</p>
        </footer>
      </main>
    </div>
  )
}
