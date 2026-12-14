import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { BrowserRouter, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Bell, Building2, ChevronDown, CircleHelp, Command, ContactRound, LayoutDashboard, LogOut, Menu, MessageSquareText, Search, Settings, Target, UsersRound, X, type LucideIcon } from 'lucide-react'
import { activities as seedActivities, companies as seedCompanies, contacts as seedContacts, conversations as seedConversations, deals as seedDeals, leads as seedLeads, tasks as seedTasks } from './data/mockData'
import { apiConfig, crmApi } from './services/api'
import type { Activity, Company, Contact, Conversation, Deal, Lead, Task } from './types'
import './App.css'

const LeadsPage = lazy(() => import('./pages/WorkspacePages').then((module) => ({ default: module.LeadsPage })))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const ContactsPage = lazy(() => import('./pages/WorkspacePages').then((module) => ({ default: module.ContactsPage })))
const CompaniesPage = lazy(() => import('./pages/WorkspacePages').then((module) => ({ default: module.CompaniesPage })))
const DealsPage = lazy(() => import('./pages/WorkspacePages').then((module) => ({ default: module.DealsPage })))
const TasksPage = lazy(() => import('./pages/WorkspacePages').then((module) => ({ default: module.TasksPage })))
const ActivitiesPage = lazy(() => import('./pages/WorkspacePages').then((module) => ({ default: module.ActivitiesPage })))
const ConversationsPage = lazy(() => import('./pages/WorkspacePages').then((module) => ({ default: module.ConversationsPage })))
const ReportsPage = lazy(() => import('./pages/WorkspacePages').then((module) => ({ default: module.ReportsPage })))
const SettingsPage = lazy(() => import('./pages/WorkspacePages').then((module) => ({ default: module.SettingsPage })))
const ProfilePage = lazy(() => import('./pages/WorkspacePages').then((module) => ({ default: module.ProfilePage })))

function loadPersisted<T>(key: string, fallback: T[]): T[] {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) as T[] : fallback
  } catch {
    return fallback
  }
}

type NavItem = { to: string; label: string; icon: LucideIcon; count?: string }
const primaryLinks: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/leads', label: 'Leads', icon: Target, count: '24' },
  { to: '/contacts', label: 'Contacts', icon: ContactRound },
  { to: '/companies', label: 'Companies', icon: Building2 },
  { to: '/deals', label: 'Deals', icon: CircleHelp },
]
const activityLinks: NavItem[] = [
  { to: '/tasks', label: 'Tasks', icon: Command },
  { to: '/activities', label: 'Activities', icon: UsersRound },
  { to: '/conversations', label: 'Conversations', icon: MessageSquareText, count: '3' },
]
const miscLinks: NavItem[] = [{ to: '/reports', label: 'Reports & analytics', icon: LayoutDashboard }]

type Theme = 'dark' | 'light'

function Sidebar({ open, onClose, theme, onThemeToggle }: { open: boolean; onClose: () => void; theme: Theme; onThemeToggle: () => void }) {
  const navSection = (title: string, links: NavItem[]) => <div className="nav-section" key={title}><p className="nav-section-title">{title}</p>{links.map(({ to, label, icon: Icon, count }) => <NavLink key={to} to={to} end={to === '/'} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{count && <small>{count}</small>}</NavLink>)}</div>
  return <><div className={`sidebar-scrim ${open ? 'visible' : ''}`} onClick={onClose} /><aside className={`sidebar ${open ? 'sidebar-open' : ''}`}><div className="brand-row"><div className="brand-symbol"><span /><span /><span /></div><div className="brand-name">northstar<span>CRM</span></div><button className="sidebar-close icon-btn" onClick={onClose} aria-label="Close navigation"><X size={18} /></button></div><button className="workspace-switch"><span className="workspace-mark">N</span><span><strong>Northstar Sales</strong><small>Pro workspace</small></span><ChevronDown size={15} /></button><nav className="sidebar-nav">{navSection('WORKSPACE', primaryLinks)}{navSection('ENGAGE', activityLinks)}{navSection('INSIGHTS', miscLinks)}</nav><div className="sidebar-bottom"><NavLink to="/settings" onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Settings size={17} /><span>Settings</span></NavLink><button type="button" role="switch" aria-checked={theme === 'light'} aria-label={theme === 'dark' ? 'Switch to light appearance' : 'Switch to dark appearance'} className={`theme-switch ${theme === 'light' ? 'light' : ''}`} onClick={onThemeToggle}><i /></button><button className="help-link"><CircleHelp size={17} /><span>Help center</span><span className="help-shortcut">?</span></button><NavLink to="/profile" onClick={onClose} className="sidebar-user"><span className="user-avatar">AM</span><span className="user-copy"><strong>Alex Morgan</strong><small>Sales Manager</small></span><ChevronDown size={15} /></NavLink></div></aside></>
}

function Topbar({ onMenu, globalSearch, setGlobalSearch }: { onMenu: () => void; globalSearch: string; setGlobalSearch: (value: string) => void }) {
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()
  return <header className="topbar"><button className="mobile-menu icon-btn" onClick={onMenu} aria-label="Open navigation"><Menu size={19} /></button><div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{pageLabel(useLocation().pathname)}</strong></div><div className="topbar-actions"><label className="global-search"><Search size={16} /><input value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} placeholder="Search anything..." /><kbd>⌘ K</kbd></label><div className="popover-anchor"><button className="topbar-icon" onClick={() => setNotificationsOpen(!notificationsOpen)} aria-label="Notifications"><Bell size={18} /><i /></button>{notificationsOpen && <div className="notification-popover"><strong>Notifications</strong><p><span className="notification-dot" />Sophie Chen replied to your email <small>12 min ago</small></p><p><span className="notification-dot blue" />Your pipeline is up 8% this week <small>1 hour ago</small></p><button onClick={() => setNotificationsOpen(false)}>Mark all as read</button></div>}</div><div className="popover-anchor profile-anchor"><button className="topbar-profile" onClick={() => setProfileOpen(!profileOpen)}><span className="user-avatar small-avatar">AM</span><ChevronDown size={14} /></button>{profileOpen && <div className="profile-popover"><button onClick={() => { navigate('/profile'); setProfileOpen(false) }}>My profile</button><button onClick={() => { navigate('/settings'); setProfileOpen(false) }}>Settings</button><button onClick={() => setProfileOpen(false)}><LogOut size={14} /> Sign out</button></div>}</div></div></header>
}

function pageLabel(path: string) {
  const labels: Record<string, string> = { '/': 'Dashboard', '/leads': 'Leads', '/contacts': 'Contacts', '/companies': 'Companies', '/deals': 'Deals', '/tasks': 'Tasks', '/activities': 'Activities', '/conversations': 'Conversations', '/reports': 'Reports & analytics', '/settings': 'Settings', '/profile': 'My profile' }
  return labels[path] ?? 'Dashboard'
}

function AppFrame() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>(() => window.localStorage.getItem('crm-theme') === 'dark' ? 'dark' : 'light')
  const [globalSearch, setGlobalSearch] = useState('')
  const [toast, setToast] = useState('')
  const [leads, setLeads] = useState<Lead[]>(() => loadPersisted('crm-leads', seedLeads))
  const [contacts, setContacts] = useState<Contact[]>(() => loadPersisted('crm-contacts', seedContacts))
  const [companies, setCompanies] = useState<Company[]>(() => loadPersisted('crm-companies', seedCompanies))
  const [deals, setDeals] = useState<Deal[]>(() => loadPersisted('crm-deals', seedDeals))
  const [tasks, setTasks] = useState<Task[]>(() => loadPersisted('crm-tasks', seedTasks))
  const [conversations, setConversations] = useState<Conversation[]>(() => loadPersisted('crm-conversations', seedConversations))
  const [conversationsReady, setConversationsReady] = useState(apiConfig.useMockData)
  const initialConversations = useRef(conversations)
  const [activityItems] = useState<Activity[]>(seedActivities)
  const navigate = useNavigate()
  useEffect(() => {
    window.localStorage.setItem('crm-theme', theme)
  }, [theme])
  useEffect(() => {
    window.localStorage.setItem('crm-leads', JSON.stringify(leads))
  }, [leads])
  useEffect(() => {
    window.localStorage.setItem('crm-contacts', JSON.stringify(contacts))
  }, [contacts])
  useEffect(() => {
    window.localStorage.setItem('crm-companies', JSON.stringify(companies))
  }, [companies])
  useEffect(() => {
    window.localStorage.setItem('crm-deals', JSON.stringify(deals))
  }, [deals])
  useEffect(() => {
    window.localStorage.setItem('crm-tasks', JSON.stringify(tasks))
  }, [tasks])
  useEffect(() => {
    window.localStorage.setItem('crm-conversations', JSON.stringify(conversations))
  }, [conversations])
  useEffect(() => {
    if (apiConfig.useMockData) return
    let cancelled = false
    const syncConversations = async () => {
      try {
        const remoteConversations = await crmApi.getConversations()
        if (cancelled) return
        if (remoteConversations.length > 0) {
          setConversations(remoteConversations)
        } else {
          await Promise.all(initialConversations.current.map((conversation) => crmApi.syncConversation(conversation)))
        }
      } catch (error) {
        if (!cancelled) setToast(`Conversation sync failed: ${error instanceof Error ? error.message : String(error)}`)
      } finally {
        if (!cancelled) setConversationsReady(true)
      }
    }
    void syncConversations()
    return () => { cancelled = true }
  }, [])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])
  const workspaceProps = { leads, setLeads, contacts, setContacts, companies, setCompanies, deals, setDeals, tasks, setTasks, conversations, setConversations, conversationsReady, activities: activityItems, notify: setToast, globalSearch }

  return <div className="app-shell min-h-screen" data-theme={theme}><Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} theme={theme} onThemeToggle={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')} /><div className="main-shell"><Topbar onMenu={() => setSidebarOpen(true)} globalSearch={globalSearch} setGlobalSearch={setGlobalSearch} /><main className="content-area"><Suspense fallback={<div className="empty-state">Loading workspace...</div>}><Routes><Route path="/" element={<DashboardPage leads={leads} deals={deals} tasks={tasks} activities={activityItems} onNavigate={navigate} />} /><Route path="/leads" element={<LeadsPage {...workspaceProps} />} /><Route path="/contacts" element={<ContactsPage {...workspaceProps} />} /><Route path="/companies" element={<CompaniesPage {...workspaceProps} />} /><Route path="/deals" element={<DealsPage {...workspaceProps} />} /><Route path="/tasks" element={<TasksPage {...workspaceProps} />} /><Route path="/activities" element={<ActivitiesPage {...workspaceProps} />} /><Route path="/conversations" element={<ConversationsPage {...workspaceProps} />} /><Route path="/reports" element={<ReportsPage />} /><Route path="/settings" element={<SettingsPage {...workspaceProps} />} /><Route path="/profile" element={<ProfilePage {...workspaceProps} />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></Suspense><footer className="app-footer"><span>© 2025 Northstar CRM</span><span>Made for teams that move forward <span className="footer-spark">✦</span></span></footer></main></div>{toast && <div className="toast-message"><span className="toast-check">✓</span>{toast}<button onClick={() => setToast('')} aria-label="Dismiss notification"><X size={15} /></button></div>}</div>
}

export default function App() {
  return <BrowserRouter><AppFrame /></BrowserRouter>
}
