// All data in this file is entirely fictional and generated for demo purposes.
// No real sales, buyers, or shop statistics are represented.

const NOW = new Date(2026, 11, 8) // Dec 8, 2026

function generateDailyData(days) {
  const data = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(NOW)
    d.setDate(d.getDate() - i)
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const dow = d.getDay()
    const weekendBoost = (dow === 0 || dow === 6) ? 1.3 : 1
    const trend = 1 + (days - i) * 0.003
    const noise = 0.8 + Math.sin(i * 0.7) * 0.25 + Math.cos(i * 1.3) * 0.15
    const baseRevenue = 42 * weekendBoost * trend * noise
    const baseVisits = 85 * weekendBoost * trend * (0.85 + Math.sin(i * 0.5) * 0.2)
    data.push({
      date: label,
      revenue: Math.round(baseRevenue * 100) / 100,
      orders: Math.max(1, Math.round(baseRevenue / 11)),
      visits: Math.round(baseVisits),
      favorites: Math.max(0, Math.round(baseVisits * 0.08 * (0.9 + Math.sin(i * 0.3) * 0.2))),
    })
  }
  return data
}

// Generate double the days so we can compute "previous period" trends
const _rawData = {
  7: generateDailyData(14),
  30: generateDailyData(60),
  90: generateDailyData(180),
}

export const dailyData = {
  7: _rawData[7].slice(7),
  30: _rawData[30].slice(30),
  90: _rawData[90].slice(90),
}

const prevData = {
  7: _rawData[7].slice(0, 7),
  30: _rawData[30].slice(0, 30),
  90: _rawData[90].slice(0, 90),
}

function sumField(arr, field) {
  return arr.reduce((s, r) => s + (r[field] || 0), 0)
}

function computeTrend(current, previous) {
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
}

export function getKPIs(range) {
  const d = dailyData[range]
  const p = prevData[range]
  const totalRevenue = sumField(d, 'revenue')
  const totalOrders = sumField(d, 'orders')
  const totalVisits = sumField(d, 'visits')
  const totalFavorites = sumField(d, 'favorites')
  const conversionRate = totalVisits > 0 ? (totalOrders / totalVisits) * 100 : 0
  const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0

  const prevRevenue = sumField(p, 'revenue')
  const prevOrders = sumField(p, 'orders')
  const prevVisits = sumField(p, 'visits')
  const prevFavorites = sumField(p, 'favorites')
  const prevConversion = prevVisits > 0 ? (prevOrders / prevVisits) * 100 : 0
  const prevAov = prevOrders > 0 ? prevRevenue / prevOrders : 0

  return {
    revenue: totalRevenue,
    orders: totalOrders,
    visits: totalVisits,
    conversionRate,
    favorites: totalFavorites,
    aov,
    trends: {
      revenue: computeTrend(totalRevenue, prevRevenue),
      orders: computeTrend(totalOrders, prevOrders),
      visits: computeTrend(totalVisits, prevVisits),
      conversion: computeTrend(conversionRate, prevConversion),
      favorites: computeTrend(totalFavorites, prevFavorites),
      aov: computeTrend(aov, prevAov),
    },
  }
}

export function getDateRangeLabel(range) {
  const end = new Date(NOW)
  const start = new Date(NOW)
  start.setDate(start.getDate() - range + 1)
  const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  return `${fmt(start)} \u2013 ${fmt(end)}`
}

// Base listing data - will be scaled by range
const baseListings = [
  { id: 1, name: 'Boho Floral Invitation Suite',    baseViews: 95,  baseFavs: 10.4, baseSales: 3.0, conversion: 3.1, price: 12.50, tag: 'bestseller', initials: 'BF' },
  { id: 2, name: 'Minimalist Save the Date',        baseViews: 70,  baseFavs: 6.6,  baseSales: 2.2, conversion: 3.2, price: 8.00,  tag: 'trending',   initials: 'SD' },
  { id: 3, name: 'Rustic Welcome Sign Template',     baseViews: 55,  baseFavs: 5.2,  baseSales: 1.4, conversion: 2.6, price: 9.50,  tag: null,         initials: 'RW' },
  { id: 4, name: 'Bridal Shower Game Pack',          baseViews: 50,  baseFavs: 6.7,  baseSales: 1.7, conversion: 3.4, price: 14.00, tag: 'popular',    initials: 'BS' },
  { id: 5, name: 'Sage Greenery Menu Card',          baseViews: 41,  baseFavs: 4.5,  baseSales: 1.3, conversion: 3.1, price: 7.50,  tag: null,         initials: 'SG' },
  { id: 6, name: 'Gold Foil Table Numbers',          baseViews: 33,  baseFavs: 3.7,  baseSales: 1.0, conversion: 2.9, price: 6.00,  tag: null,         initials: 'GF' },
  { id: 7, name: 'Wildflower RSVP Card Set',         baseViews: 37,  baseFavs: 4.8,  baseSales: 1.1, conversion: 3.1, price: 8.50,  tag: 'new',        initials: 'WR' },
  { id: 8, name: 'Elegant Rehearsal Dinner Invite',   baseViews: 29,  baseFavs: 3.0,  baseSales: 0.7, conversion: 2.5, price: 10.00, tag: null,         initials: 'RD' },
]

export function getListings(range) {
  return baseListings.map((l) => ({
    ...l,
    views: Math.round(l.baseViews * range),
    favorites: Math.round(l.baseFavs * range),
    sales: Math.round(l.baseSales * range),
  }))
}

// Traffic sources scaled by range (percentages stay same, absolute values scale)
const trafficPcts = [
  { name: 'Etsy Search', pct: 42, color: '#C9A96E' },     // gold
  { name: 'Pinterest',   pct: 24, color: '#D4A5A5' },     // blush
  { name: 'Instagram',   pct: 15, color: '#A3B18A' },     // sage
  { name: 'Direct',      pct: 11, color: '#E8D5B7' },     // gold-light
  { name: 'Etsy Ads',    pct: 8,  color: '#7A8B6A' },     // sage-dark
]

export function getTrafficSources(range) {
  const totalVisits = sumField(dailyData[range], 'visits')
  return trafficPcts.map((s) => ({
    name: s.name,
    value: s.pct,
    absValue: Math.round(totalVisits * s.pct / 100),
    color: s.color,
  }))
}

// Orders - generate from daily data for range consistency
const orderItems = [
  { buyer: 'Amelia',    item: 'Boho Floral Invitation Suite', price: 12.50 },
  { buyer: 'Harper',    item: 'Bridal Shower Game Pack',      price: 14.00 },
  { buyer: 'Charlotte', item: 'Minimalist Save the Date',     price: 8.00 },
  { buyer: 'Evelyn',    item: 'Rustic Welcome Sign Template',  price: 9.50 },
  { buyer: 'Sophia',    item: 'Boho Floral Invitation Suite', price: 12.50 },
  { buyer: 'Mia',       item: 'Sage Greenery Menu Card',      price: 7.50 },
  { buyer: 'Isabella',  item: 'Gold Foil Table Numbers',      price: 6.00 },
  { buyer: 'Luna',      item: 'Wildflower RSVP Card Set',     price: 8.50 },
  { buyer: 'Olivia',    item: 'Elegant Rehearsal Dinner Invite', price: 10.00 },
  { buyer: 'Ava',       item: 'Bridal Shower Game Pack',      price: 14.00 },
  { buyer: 'Emma',      item: 'Sage Greenery Menu Card',      price: 7.50 },
  { buyer: 'Lily',      item: 'Boho Floral Invitation Suite', price: 12.50 },
]

const timeLabels = {
  7:  ['2 hrs ago','3 hrs ago','5 hrs ago','8 hrs ago','12 hrs ago','1 day ago'],
  30: ['2 hrs ago','5 hrs ago','1 day ago','2 days ago','4 days ago','6 days ago'],
  90: ['1 day ago','3 days ago','1 week ago','2 weeks ago','3 weeks ago','1 month ago'],
}

export function getRecentOrders(range) {
  const times = timeLabels[range] || timeLabels[30]
  const count = times.length
  return times.map((time, i) => ({
    id: `ORD-${7841 - i}`,
    buyer: orderItems[i % orderItems.length].buyer,
    item: orderItems[i % orderItems.length].item,
    amount: orderItems[i % orderItems.length].price,
    time,
    status: 'completed',
  }))
}

// Reviews - filter by range
const allReviews = [
  { id: 1, buyer: 'Amelia R.',    stars: 5, text: 'Absolutely gorgeous templates! So easy to customize in Canva. My wedding invitations turned out beautifully.',          date: 'Dec 6, 2026',  daysAgo: 2,  item: 'Boho Floral Invitation Suite' },
  { id: 2, buyer: 'Harper L.',    stars: 5, text: 'The bridal shower games were a hit! Great quality and fun designs.',                                                       date: 'Dec 5, 2026',  daysAgo: 3,  item: 'Bridal Shower Game Pack' },
  { id: 3, buyer: 'Charlotte M.', stars: 4, text: 'Love the minimalist design. Took me only 10 minutes to personalize. Would love more color options.',                      date: 'Dec 3, 2026',  daysAgo: 5,  item: 'Minimalist Save the Date' },
  { id: 4, buyer: 'Evelyn T.',    stars: 5, text: 'Perfect rustic welcome sign for our barn venue! The instructions were super clear.',                                       date: 'Dec 1, 2026',  daysAgo: 7,  item: 'Rustic Welcome Sign Template' },
  { id: 5, buyer: 'Sophia K.',    stars: 5, text: 'These menu cards matched our sage theme perfectly. Canva editing was seamless!',                                           date: 'Nov 28, 2026', daysAgo: 10, item: 'Sage Greenery Menu Card' },
  { id: 6, buyer: 'Mia W.',      stars: 4, text: 'Beautiful table numbers. Simple to edit and print at home.',                                                                date: 'Nov 20, 2026', daysAgo: 18, item: 'Gold Foil Table Numbers' },
  { id: 7, buyer: 'Isabella F.', stars: 5, text: 'The RSVP cards are stunning! Wildflower design is exactly what I wanted for our spring wedding.',                           date: 'Nov 10, 2026', daysAgo: 28, item: 'Wildflower RSVP Card Set' },
  { id: 8, buyer: 'Luna D.',     stars: 5, text: 'Elegant and professional. Our rehearsal dinner invites got so many compliments!',                                            date: 'Oct 25, 2026', daysAgo: 44, item: 'Elegant Rehearsal Dinner Invite' },
  { id: 9, buyer: 'Olivia M.',   stars: 4, text: 'Great value for the price. The templates are high quality and easy to work with.',                                           date: 'Oct 5, 2026',  daysAgo: 64, item: 'Boho Floral Invitation Suite' },
  { id: 10, buyer: 'Ava P.',     stars: 5, text: 'Second purchase from this shop. Consistently beautiful work! Highly recommend.',                                             date: 'Sep 20, 2026', daysAgo: 79, item: 'Bridal Shower Game Pack' },
]

export function getReviews(range) {
  return allReviews.filter((r) => r.daysAgo <= range).slice(0, 5)
}

// Goals - derived from KPIs to stay consistent
export function getGoals(range) {
  const kpis = getKPIs(range)
  const rangeLabel = range === 7 ? 'Weekly' : range === 30 ? 'Monthly' : 'Quarterly'

  // Targets set as stretch goals above current values (~65-90% progress)
  const revenueTarget = range === 7 ? Math.round(kpis.revenue / 0.78 / 50) * 50 : range === 30 ? Math.round(kpis.revenue / 0.75 / 100) * 100 : Math.round(kpis.revenue / 0.72 / 500) * 500
  const salesTarget = range === 7 ? Math.round(kpis.orders / 0.8 / 5) * 5 : range === 30 ? Math.round(kpis.orders / 0.76 / 10) * 10 : Math.round(kpis.orders / 0.73 / 50) * 50
  const favTarget = range === 7 ? Math.round(kpis.favorites / 0.72 / 5) * 5 : range === 30 ? Math.round(kpis.favorites / 0.68 / 25) * 25 : Math.round(kpis.favorites / 0.65 / 50) * 50

  return [
    { id: 1, label: `${rangeLabel} revenue target`, current: Math.round(kpis.revenue), target: revenueTarget, unit: '$' },
    { id: 2, label: `${rangeLabel} sales target`, current: kpis.orders, target: salesTarget, unit: '' },
    { id: 3, label: 'Average rating 4.8+', current: 4.8, target: 4.8, unit: '' },
    { id: 4, label: `${rangeLabel} favorites`, current: kpis.favorites, target: favTarget, unit: '' },
  ]
}
