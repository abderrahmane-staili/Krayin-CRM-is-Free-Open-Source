import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, Check, CircleDollarSign, ContactRound, Flame, MoreHorizontal, Plus, Target, UsersRound } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Activity, Deal, Lead, Task } from '../types'

interface Props {
  leads: Lead[]
  deals: Deal[]
  tasks: Task[]
  activities: Activity[]
  onNavigate: (path: string) => void
}

const chartData = [
  { month: 'Jan', revenue: 34, target: 30 }, { month: 'Feb', revenue: 38, target: 35 },
  { month: 'Mar', revenue: 32, target: 38 }, { month: 'Apr', revenue: 49, target: 42 },
  { month: 'May', revenue: 57, target: 49 }, { month: 'Jun', revenue: 67, target: 55 },
]

const performanceData = chartData.map((point, index) => ({
  ...point,
  revenueChange: index === 0 ? null : point.revenue - chartData[index - 1].revenue,
  targetVariance: point.revenue - point.target,
}))

const pipeline = [
  { name: 'New', value: 58000, color: 'var(--crm-blue)', count: 8 },
  { name: 'Qualified', value: 92000, color: 'var(--crm-turquoise)', count: 12 },
  { name: 'Proposal', value: 124000, color: 'var(--crm-orange)', count: 9 },
  { name: 'Negotiation', value: 87000, color: 'var(--crm-green)', count: 6 },
]

const sourceData = [
  { name: 'Website', value: 38, color: 'var(--crm-blue)' },
  { name: 'Referral', value: 27, color: 'var(--crm-orange)' },
  { name: 'LinkedIn', value: 19, color: 'var(--crm-pink)' },
  { name: 'Campaign', value: 16, color: 'var(--crm-turquoise)' },
]

function initials(name: string) {
  return name.split(' ').map((part) => part[0]).slice(0, 2).join('')
}

export default function DashboardPage({ leads, deals, tasks, activities, onNavigate }: Props) {
  const [period, setPeriod] = useState('Last 30 days')
  const totalPipeline = deals.filter((deal) => !['Won', 'Lost'].includes(deal.stage)).reduce((sum, deal) => sum + deal.value, 0)
  const qualified = leads.filter((lead) => lead.status === 'Qualified').length
  const openTasks = tasks.filter((task) => !task.completed)
  const visibleLeads = useMemo(() => leads.slice(0, 4), [leads])
  const metrics = [
    { label: 'Total contacts', value: '2,840', delta: '+12.8%', positive: true, icon: ContactRound, tone: 'blue', caption: 'vs. last month' },
    { label: 'Qualified leads', value: String(qualified + 124), delta: '+8.2%', positive: true, icon: Target, tone: 'turquoise', caption: 'vs. last month' },
    { label: 'Active deals', value: String(deals.filter((deal) => !['Won', 'Lost'].includes(deal.stage)).length + 28), delta: '+4.6%', positive: true, icon: CircleDollarSign, tone: 'amber', caption: 'vs. last month' },
    { label: 'Revenue won', value: '$284.6k', delta: '-2.1%', positive: false, icon: Flame, tone: 'green', caption: 'vs. last month' },
  ]

  return (
    <div className="page-stack">
      <div className="welcome-strip">
        <div><p className="eyebrow">WEDNESDAY, JUNE 18, 2025</p><h1>Good morning, Alex <span>✦</span></h1><p className="welcome-sub">Here’s what’s happening with your sales pipeline today.</p></div>
        <button className="btn btn-primary" onClick={() => onNavigate('/leads')}><Plus size={16} /> Add lead</button>
      </div>
      <div className="metrics-grid">
        {metrics.map(({ label, value, delta, positive, icon: Icon, tone, caption }) => (
          <div className="metric-card" key={label}>
            <div className="metric-top"><span className={`metric-icon ${tone}`}><Icon size={17} /></span><button className="icon-btn quiet" aria-label={`${label} options`}><MoreHorizontal size={18} /></button></div>
            <p className="metric-label">{label}</p><div className="metric-value">{value}</div>
            <div className="metric-foot"><span className={positive ? 'trend up' : 'trend down'}>{positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{delta}</span><span>{caption}</span></div>
          </div>
        ))}
      </div>
      <div className="dashboard-main-grid">
        <section className="panel revenue-panel">
          <div className="panel-heading"><div><h2>Revenue performance</h2><p>Monthly revenue against your sales target</p></div><select className="select-control period-select" value={period} onChange={(event) => setPeriod(event.target.value)}><option>Last 30 days</option><option>Last 90 days</option><option>This year</option></select></div>
          <div className="chart-summary"><strong>$284,600</strong><span className="trend up"><ArrowUpRight size={14} /> 18.4%</span><span className="muted">vs. previous period</span></div>
          <div className="revenue-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={performanceData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}><CartesianGrid stroke="#eeedf3" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#9997a7', fontSize: 11 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9997a7', fontSize: 11 }} tickFormatter={(value: number) => value < 0 ? `-$${Math.abs(value)}k` : `$${value}k`} /><Tooltip formatter={(value) => [value == null ? '—' : Number(value) < 0 ? `-$${Math.abs(Number(value))}k` : `$${value}k`, '']} contentStyle={{ borderRadius: 10, border: '1px solid #eeedf3', boxShadow: '0 8px 24px #29223f12' }} /><Area type="monotone" dataKey="target" stroke="var(--crm-red)" strokeWidth={1.5} strokeDasharray="4 5" fill="transparent" /><Area type="monotone" dataKey="revenue" stroke="var(--crm-blue)" strokeWidth={2.5} fill="transparent" /><Area type="monotone" dataKey="revenueChange" stroke="var(--crm-pink)" strokeWidth={1.8} strokeDasharray="2 3" fill="transparent" /><Area type="monotone" dataKey="targetVariance" stroke="var(--crm-lime)" strokeWidth={1.8} strokeDasharray="6 3" fill="transparent" /></AreaChart></ResponsiveContainer></div>
          <div className="chart-legend"><span><i className="legend-dot blue-dot" />Revenue</span><span><i className="legend-line" />Sales target</span><span><i className="legend-line pink-line" />Monthly revenue change</span><span><i className="legend-line lime-line" />Target variance</span></div>
        </section>
        <section className="panel pipeline-panel">
          <div className="panel-heading"><div><h2>Sales pipeline</h2><p>Open opportunity value by stage</p></div><button className="icon-btn quiet" aria-label="Pipeline options"><MoreHorizontal size={18} /></button></div>
          <div className="pipeline-total"><strong>${(totalPipeline + 312000).toLocaleString()}</strong><span className="muted">total pipeline</span></div>
          <div className="pipeline-bars">{pipeline.map((stage) => <div className="pipeline-row" key={stage.name}><div className="pipeline-meta"><span>{stage.name}</span><span>${(stage.value / 1000).toFixed(0)}k <small>· {stage.count}</small></span></div><div className="pipeline-track"><div style={{ width: `${stage.value / 1300}%`, background: stage.color }} /></div></div>)}</div>
          <button className="text-link" onClick={() => onNavigate('/deals')}>View pipeline <ArrowRight size={14} /></button>
        </section>
      </div>
      <div className="dashboard-lower-grid">
        <section className="panel leads-panel">
          <div className="panel-heading"><div><h2>Recent leads</h2><p>Your newest potential customers</p></div><button className="text-link" onClick={() => onNavigate('/leads')}>View all <ArrowRight size={14} /></button></div>
          <div className="compact-table">
            <div className="compact-head"><span>CONTACT</span><span>STATUS</span><span>SCORE</span></div>
            {visibleLeads.map((lead) => <div className="compact-row" key={lead.id}><span className="person-cell"><span className="avatar avatar-sm">{initials(lead.name)}</span><span><strong>{lead.name}</strong><small>{lead.company}</small></span></span><span className={`status-pill status-${lead.status.toLowerCase()}`}>{lead.status}</span><span className="score-cell"><span className="score-bar"><i style={{ width: `${lead.score}%` }} /></span>{lead.score}</span></div>)}
          </div>
        </section>
        <section className="panel source-panel">
          <div className="panel-heading"><div><h2>Lead sources</h2><p>Where your leads come from</p></div><button className="icon-btn quiet" aria-label="Lead sources options"><MoreHorizontal size={18} /></button></div>
          <div className="sources-content"><div className="source-donut"><div className="donut-ring"><div><strong>248</strong><small>leads</small></div></div></div><div className="source-legend">{sourceData.map((source) => <div key={source.name}><i style={{ backgroundColor: source.color }} /><span>{source.name}</span><strong>{source.value}%</strong></div>)}</div></div>
        </section>
        <section className="panel activities-panel">
          <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest updates from your team</p></div><button className="icon-btn quiet" aria-label="Activity options"><MoreHorizontal size={18} /></button></div>
          <div className="activity-feed">{activities.slice(0, 3).map((activity, index) => <div className="feed-item" key={activity.id}><span className={`feed-symbol feed-${activity.type}`}>{activity.type === 'meeting' ? <CalendarDays size={14} /> : activity.type === 'email' ? <ArrowUpRight size={14} /> : <UsersRound size={14} />}</span><div><strong>{activity.title}</strong><p>{activity.person} · {activity.detail}</p><small>{index === 0 ? '12 min ago' : activity.time}</small></div></div>)}</div>
          <button className="text-link" onClick={() => onNavigate('/activities')}>All activities <ArrowRight size={14} /></button>
        </section>
        <section className="panel tasks-panel">
          <div className="panel-heading"><div><h2>Upcoming tasks</h2><p>Stay on top of your follow-ups</p></div><button className="icon-btn quiet" onClick={() => onNavigate('/tasks')} aria-label="View all tasks"><ArrowRight size={17} /></button></div>
          <div className="task-preview">{openTasks.slice(0, 3).map((task) => <div className="task-preview-row" key={task.id}><span className={`priority-mark priority-${task.priority.toLowerCase()}`} /><div><strong>{task.title}</strong><small>{task.related}</small></div><span className="task-due">{task.due.split(',')[0]}</span></div>)}</div>
          <button className="add-task-link" onClick={() => onNavigate('/tasks')}><Check size={14} /> {openTasks.length} tasks to complete <ArrowRight size={13} /></button>
        </section>
      </div>
    </div>
  )
}
