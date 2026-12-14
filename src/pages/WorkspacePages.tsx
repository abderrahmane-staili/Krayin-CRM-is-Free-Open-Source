import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type FormEvent, type ReactNode, type SetStateAction } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowDownUp, ArrowRight, Building2, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Circle, Clock3, Globe2, Mail, MessageCircle, MoreHorizontal, Phone, Plus, Search, Send, SlidersHorizontal, Target, Trash2, UserRound, X } from 'lucide-react'
import { apiConfig, crmApi } from '../services/api'
import type { Activity, Company, Contact, Conversation, Deal, DealStage, Lead, LeadStatus, Message, Task } from '../types'

interface WorkspaceProps {
  leads: Lead[]
  setLeads: (items: Lead[]) => void
  contacts: Contact[]
  setContacts: (items: Contact[]) => void
  companies: Company[]
  setCompanies: (items: Company[]) => void
  deals: Deal[]
  setDeals: (items: Deal[]) => void
  tasks: Task[]
  setTasks: (items: Task[]) => void
  conversations: Conversation[]
  setConversations: Dispatch<SetStateAction<Conversation[]>>
  conversationsReady: boolean
  activities: Activity[]
  notify: (message: string) => void
  globalSearch: string
}

const stages: DealStage[] = ['New', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost']
const initials = (name: string) => name.split(' ').map((part) => part[0]).slice(0, 2).join('')

function Avatar({ name, size = '' }: { name: string; size?: string }) {
  return <span className={`avatar ${size}`}>{initials(name)}</span>
}

function Modal({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className={`modal-card ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}><div className="modal-header"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close dialog"><X size={18} /></button></div>{children}</section></div>
}

function ConfirmDialog({ title, description, onCancel, onConfirm }: { title: string; description: string; onCancel: () => void; onConfirm: () => void }) {
  return <Modal title={title} onClose={onCancel}><div className="confirmation-body"><p>{description}</p><div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button><button type="button" className="btn btn-primary" onClick={onConfirm}>Delete</button></div></div></Modal>
}

function PageTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-title-row"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-description">{description}</p></div>{action}</div>
}

function Toolbar({ search, setSearch, placeholder, action }: { search: string; setSearch: (value: string) => void; placeholder: string; action?: ReactNode }) {
  return <div className="table-toolbar"><label className="table-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={placeholder} /></label><button className="btn btn-ghost"><SlidersHorizontal size={15} /> Filters <ChevronDown size={14} /></button><button className="btn btn-ghost"><ArrowDownUp size={15} /> Sort</button><span className="toolbar-spacer" />{action}</div>
}

function Status({ value }: { value: string }) {
  return <span className={`status-pill status-${value.toLowerCase().replaceAll(' ', '-')}`}><i />{value}</span>
}

function LeadEditor({ lead, onSave, onClose }: { lead?: Lead; onSave: (lead: Omit<Lead, 'id'>) => void; onClose: () => void }) {
  const [name, setName] = useState(lead?.name ?? '')
  const [email, setEmail] = useState(lead?.email ?? '')
  const [company, setCompany] = useState(lead?.company ?? '')
  const [source, setSource] = useState(lead?.source ?? 'Website')
  const [owner, setOwner] = useState(lead?.owner ?? 'Alex Morgan')
  const [status, setStatus] = useState<LeadStatus>(lead?.status ?? 'New')
  const [error, setError] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !email.includes('@') || !company.trim()) {
      setError('Enter a name, a valid email address, and a company.')
      return
    }
    onSave({ name: name.trim(), email: email.trim(), company: company.trim(), source, owner, status, score: lead?.score ?? 68, created: lead?.created ?? new Date().toISOString().slice(0, 10) })
  }
  return <form className="modal-form" onSubmit={submit}><div className="form-grid"><label>Full name<input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Jordan Lee" /></label><label>Work email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="jordan@company.com" /></label><label>Company<input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Company name" /></label><label>Lead source<select value={source} onChange={(event) => setSource(event.target.value)}><option>Website</option><option>Referral</option><option>LinkedIn</option><option>Campaign</option><option>Event</option></select></label><label>Status<select value={status} onChange={(event) => setStatus(event.target.value as LeadStatus)}><option>New</option><option>Contacted</option><option>Qualified</option><option>Unqualified</option></select></label><label>Assigned to<select value={owner} onChange={(event) => setOwner(event.target.value)}><option>Alex Morgan</option><option>Jamie Rivera</option><option>Taylor Kim</option></select></label></div>{error && <p className="form-error">{error}</p>}<div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" type="submit">{lead ? 'Save changes' : 'Create lead'}</button></div></form>
}

function ContactEditor({ contact, onSave, onClose }: { contact?: Contact; onSave: (contact: Omit<Contact, 'id'>) => void; onClose: () => void }) {
  const [name, setName] = useState(contact?.name ?? '')
  const [email, setEmail] = useState(contact?.email ?? '')
  const [phone, setPhone] = useState(contact?.phone ?? '')
  const [company, setCompany] = useState(contact?.company ?? '')
  const [role, setRole] = useState(contact?.role ?? '')
  const [owner, setOwner] = useState(contact?.owner ?? 'Alex Morgan')
  const [error, setError] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !email.includes('@') || !phone.trim() || !company.trim() || !role.trim()) {
      setError('Complete the name, email, phone, company, and role fields.')
      return
    }
    onSave({ name: name.trim(), email: email.trim(), phone: phone.trim(), company: company.trim(), role: role.trim(), owner })
  }
  return <form className="modal-form" onSubmit={submit}><div className="form-grid"><label>Full name<input autoFocus value={name} onChange={(event) => setName(event.target.value)} /></label><label>Work email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Phone number<input value={phone} onChange={(event) => setPhone(event.target.value)} /></label><label>Company<input value={company} onChange={(event) => setCompany(event.target.value)} /></label><label>Job title<input value={role} onChange={(event) => setRole(event.target.value)} /></label><label>Assigned to<select value={owner} onChange={(event) => setOwner(event.target.value)}><option>Alex Morgan</option><option>Jamie Rivera</option><option>Taylor Kim</option></select></label></div>{error && <p className="form-error">{error}</p>}<div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">{contact ? 'Save changes' : 'Create contact'}</button></div></form>
}

function CompanyEditor({ company, onSave, onClose }: { company?: Company; onSave: (company: Omit<Company, 'id'>) => void; onClose: () => void }) {
  const [name, setName] = useState(company?.name ?? '')
  const [industry, setIndustry] = useState(company?.industry ?? '')
  const [employees, setEmployees] = useState(String(company?.employees ?? ''))
  const [location, setLocation] = useState(company?.location ?? '')
  const [website, setWebsite] = useState(company?.website ?? '')
  const [revenue, setRevenue] = useState(company?.revenue ?? '')
  const [error, setError] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !industry.trim() || !location.trim() || !website.trim() || !revenue.trim() || !Number.isFinite(Number(employees)) || Number(employees) < 1) {
      setError('Complete all fields and enter a valid employee count.')
      return
    }
    onSave({ name: name.trim(), industry: industry.trim(), employees: Number(employees), location: location.trim(), website: website.trim().replace(/^https?:\/\//, ''), revenue: revenue.trim(), contacts: company?.contacts ?? 0 })
  }
  return <form className="modal-form" onSubmit={submit}><div className="form-grid"><label>Company name<input autoFocus value={name} onChange={(event) => setName(event.target.value)} /></label><label>Industry<input value={industry} onChange={(event) => setIndustry(event.target.value)} /></label><label>Employees<input type="number" min="1" value={employees} onChange={(event) => setEmployees(event.target.value)} /></label><label>Location<input value={location} onChange={(event) => setLocation(event.target.value)} /></label><label>Website<input value={website} onChange={(event) => setWebsite(event.target.value)} placeholder="company.com" /></label><label>Annual revenue<input value={revenue} onChange={(event) => setRevenue(event.target.value)} placeholder="$10M" /></label></div>{error && <p className="form-error">{error}</p>}<div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">{company ? 'Save changes' : 'Create company'}</button></div></form>
}

function DealEditor({ deal, onSave, onClose }: { deal?: Deal; onSave: (deal: Omit<Deal, 'id'>) => void; onClose: () => void }) {
  const [name, setName] = useState(deal?.name ?? '')
  const [company, setCompany] = useState(deal?.company ?? '')
  const [value, setValue] = useState(String(deal?.value ?? ''))
  const [stage, setStage] = useState<DealStage>(deal?.stage ?? 'New')
  const [closeDate, setCloseDate] = useState(deal?.closeDate ?? '')
  const [owner, setOwner] = useState(deal?.owner ?? 'Alex Morgan')
  const [error, setError] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !company.trim() || !closeDate || !Number.isFinite(Number(value)) || Number(value) <= 0) {
      setError('Enter a deal name, company, close date, and valid value.')
      return
    }
    onSave({ name: name.trim(), company: company.trim(), value: Number(value), stage, closeDate, owner })
  }
  return <form className="modal-form" onSubmit={submit}><div className="form-grid"><label>Deal name<input autoFocus value={name} onChange={(event) => setName(event.target.value)} /></label><label>Company<input value={company} onChange={(event) => setCompany(event.target.value)} /></label><label>Deal value<input type="number" min="1" value={value} onChange={(event) => setValue(event.target.value)} /></label><label>Stage<select value={stage} onChange={(event) => setStage(event.target.value as DealStage)}>{stages.map((item) => <option key={item}>{item}</option>)}</select></label><label>Close date<input type="date" value={closeDate} onChange={(event) => setCloseDate(event.target.value)} /></label><label>Owner<select value={owner} onChange={(event) => setOwner(event.target.value)}><option>Alex Morgan</option><option>Jamie Rivera</option><option>Taylor Kim</option></select></label></div>{error && <p className="form-error">{error}</p>}<div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">{deal ? 'Save changes' : 'Create deal'}</button></div></form>
}

function TaskEditor({ task, onSave, onClose }: { task?: Task; onSave: (task: Omit<Task, 'id'>) => void; onClose: () => void }) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [related, setRelated] = useState(task?.related ?? '')
  const [due, setDue] = useState(task?.due ?? 'Today, 12:00 PM')
  const [priority, setPriority] = useState<Task['priority']>(task?.priority ?? 'Medium')
  const [owner, setOwner] = useState(task?.owner ?? 'Alex Morgan')
  const [error, setError] = useState('')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !related.trim() || !due.trim()) {
      setError('Enter a title, related record, and due date.')
      return
    }
    onSave({ title: title.trim(), related: related.trim(), due: due.trim(), priority, owner, completed: task?.completed ?? false })
  }
  return <form className="modal-form" onSubmit={submit}><div className="form-grid"><label>Task title<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} /></label><label>Related record<input value={related} onChange={(event) => setRelated(event.target.value)} /></label><label>Due date / time<input value={due} onChange={(event) => setDue(event.target.value)} /></label><label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value as Task['priority'])}><option>High</option><option>Medium</option><option>Low</option></select></label><label>Owner<select value={owner} onChange={(event) => setOwner(event.target.value)}><option>Alex Morgan</option><option>Jamie Rivera</option><option>Taylor Kim</option></select></label></div>{error && <p className="form-error">{error}</p>}<div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">{task ? 'Save changes' : 'Create task'}</button></div></form>
}

export function ContactsPage({ contacts, setContacts, notify, globalSearch, companies }: WorkspaceProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [companyFilter, setCompanyFilter] = useState('All companies')
  const [sortAsc, setSortAsc] = useState(true)
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState<Contact | 'new' | null>(null)
  const [confirmation, setConfirmation] = useState<Contact | null>(null)
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null)
  const selected = contacts.find((contact) => contact.id === (searchParams.get('contact') ?? selectedContactId)) ?? null
  const closeContactProfile = () => {
    setSelectedContactId(null)
    if (searchParams.has('contact')) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('contact')
      setSearchParams(nextParams, { replace: true })
    }
  }
  const query = `${search} ${globalSearch}`.trim().toLowerCase()
  const filtered = useMemo(() => contacts.filter((contact) =>
    (!query || `${contact.name} ${contact.email} ${contact.company} ${contact.role}`.toLowerCase().includes(query)) &&
    (companyFilter === 'All companies' || contact.company === companyFilter)
  ).sort((a, b) => sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)), [contacts, query, companyFilter, sortAsc])
  const pageSize = 6
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const save = (data: Omit<Contact, 'id'>) => {
    if (editor === 'new') setContacts([{ ...data, id: `CT-${Date.now()}` }, ...contacts])
    else if (editor) setContacts(contacts.map((contact) => contact.id === editor.id ? { ...data, id: editor.id } : contact))
    notify(editor === 'new' ? 'Contact created successfully' : 'Contact changes saved')
    setEditor(null)
  }
  return <div className="page-stack">
    <PageTitle eyebrow="RELATIONSHIPS" title="Contacts" description="Build stronger relationships with the people behind every deal." action={<button className="btn btn-primary" onClick={() => setEditor('new')}><Plus size={16} /> Add contact</button>} />
    <div className="summary-strip"><div><strong>{contacts.length}</strong><span>Total contacts</span></div><div><strong>{companies.length}</strong><span>Companies</span></div><div><strong>{new Set(contacts.map((contact) => contact.owner)).size}</strong><span>Owners</span></div><div><strong>92%</strong><span>Enriched profiles</span></div></div>
    <section className="panel data-panel"><div className="table-toolbar"><label className="table-search"><Search size={16} /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search contacts..." /></label><select className="select-control" value={companyFilter} onChange={(event) => { setCompanyFilter(event.target.value); setPage(1) }}><option>All companies</option>{[...new Set(contacts.map((contact) => contact.company))].map((company) => <option key={company}>{company}</option>)}</select><button className="btn btn-ghost" onClick={() => setSortAsc((value) => !value)}><ArrowDownUp size={15} /> {sortAsc ? 'Name A-Z' : 'Name Z-A'}</button><span className="toolbar-spacer" /><span className="results-count">{filtered.length} contacts</span></div><div className="table-scroll"><table className="crm-table"><thead><tr><th /><th>CONTACT</th><th>COMPANY</th><th>JOB TITLE</th><th>PHONE</th><th>OWNER</th><th /></tr></thead><tbody>{rows.map((contact) => <tr key={contact.id} onClick={() => setSelectedContactId(contact.id)} className="clickable-row"><td><input type="checkbox" aria-label={`Select ${contact.name}`} onClick={(event) => event.stopPropagation()} /></td><td><span className="person-cell"><Avatar name={contact.name} size="avatar-sm" /><span><strong>{contact.name}</strong><small>{contact.email}</small></span></span></td><td><span className="company-cell"><Building2 size={14} />{contact.company}</span></td><td>{contact.role}</td><td className="muted">{contact.phone}</td><td><span className="owner-cell"><Avatar name={contact.owner} size="avatar-xs" />{contact.owner.split(' ')[0]}</span></td><td><button className="icon-btn quiet" onClick={(event) => { event.stopPropagation(); setEditor(contact) }} aria-label={`Edit ${contact.name}`}><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table>{rows.length === 0 && <div className="empty-state"><Search size={22} /><strong>No contacts found</strong><span>Try adjusting your search or company filter.</span></div>}</div><div className="table-footer"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}-{Math.min(page * pageSize, filtered.length)} of {filtered.length}</span><div className="pagination"><button disabled={page === 1} onClick={() => setPage((value) => value - 1)}><ChevronLeft size={16} /></button><button className="current-page">{page}</button><button disabled={page * pageSize >= filtered.length} onClick={() => setPage((value) => value + 1)}><ChevronRight size={16} /></button></div></div></section>
    {editor && <Modal title={editor === 'new' ? 'Create contact' : 'Edit contact'} onClose={() => setEditor(null)}><ContactEditor contact={editor === 'new' ? undefined : editor} onClose={() => setEditor(null)} onSave={save} /></Modal>}
    {selected && <Modal title="Contact profile" onClose={closeContactProfile} wide><div className="contact-profile-head"><Avatar name={selected.name} /><div><h3>{selected.name}</h3><p>{selected.role} at {selected.company}</p></div><button className="btn btn-ghost" onClick={() => { setEditor(selected); closeContactProfile() }}>Edit</button></div><div className="profile-columns"><div><h4>Contact information</h4><div className="detail-list"><span><Mail size={15} />{selected.email}</span><span><Phone size={15} />{selected.phone}</span><span><Building2 size={15} />{selected.company}</span><span><UserRound size={15} />Owner: {selected.owner}</span></div></div><div><h4>Actions</h4><button className="btn btn-ghost" onClick={() => setConfirmation(selected)}>Delete contact</button></div></div></Modal>}
    {confirmation && <ConfirmDialog title="Delete contact" description={`Delete ${confirmation.name}? This cannot be undone.`} onCancel={() => setConfirmation(null)} onConfirm={() => { setContacts(contacts.filter((contact) => contact.id !== confirmation.id)); notify('Contact deleted'); setConfirmation(null); closeContactProfile() }} />}
  </div>
}

export function CompaniesPage({ companies, setCompanies, contacts, notify, globalSearch }: WorkspaceProps) {
  const [search, setSearch] = useState('')
  const [industryFilter, setIndustryFilter] = useState('All industries')
  const [sortAsc, setSortAsc] = useState(true)
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState<Company | 'new' | null>(null)
  const [confirmation, setConfirmation] = useState<Company | null>(null)
  const [selected, setSelected] = useState<Company | null>(null)
  const query = `${search} ${globalSearch}`.trim().toLowerCase()
  const filtered = useMemo(() => companies.filter((company) =>
    (!query || `${company.name} ${company.industry} ${company.location}`.toLowerCase().includes(query)) &&
    (industryFilter === 'All industries' || company.industry === industryFilter)
  ).sort((a, b) => sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)), [companies, query, industryFilter, sortAsc])
  const pageSize = 6
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const save = (data: Omit<Company, 'id'>) => {
    if (editor === 'new') setCompanies([{ ...data, id: `CO-${Date.now()}` }, ...companies])
    else if (editor) setCompanies(companies.map((company) => company.id === editor.id ? { ...data, id: editor.id } : company))
    notify(editor === 'new' ? 'Company created successfully' : 'Company changes saved')
    setEditor(null)
  }
  return <div className="page-stack">
    <PageTitle eyebrow="YOUR NETWORK" title="Companies" description="Keep every account, team, and opportunity connected." action={<button className="btn btn-primary" onClick={() => setEditor('new')}><Plus size={16} /> Add company</button>} />
    <div className="company-cards">{companies.slice(0, 3).map((company, index) => <div className="company-highlight" key={company.id}><span className={`company-mark mark-${index}`}><Building2 size={19} /></span><div><strong>{company.name}</strong><small>{company.industry} · {company.location}</small></div><span className="highlight-contacts">{company.contacts} contacts</span></div>)}</div>
    <section className="panel data-panel"><div className="table-toolbar"><label className="table-search"><Search size={16} /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search companies..." /></label><select className="select-control" value={industryFilter} onChange={(event) => { setIndustryFilter(event.target.value); setPage(1) }}><option>All industries</option>{[...new Set(companies.map((company) => company.industry))].map((industry) => <option key={industry}>{industry}</option>)}</select><button className="btn btn-ghost" onClick={() => setSortAsc((value) => !value)}><ArrowDownUp size={15} /> Sort</button><span className="toolbar-spacer" /><span className="results-count">{filtered.length} companies</span></div><div className="table-scroll"><table className="crm-table"><thead><tr><th>COMPANY</th><th>INDUSTRY</th><th>LOCATION</th><th>EMPLOYEES</th><th>ANNUAL REVENUE</th><th>CONTACTS</th><th /></tr></thead><tbody>{rows.map((company, index) => <tr key={company.id} onClick={() => setSelected(company)} className="clickable-row"><td><span className="company-name-cell"><span className={`company-logo logo-${index % 5}`}>{company.name.slice(0, 1)}</span><span><strong>{company.name}</strong><small>{company.website}</small></span></span></td><td><span className="industry-tag">{company.industry}</span></td><td>{company.location}</td><td>{company.employees.toLocaleString()}</td><td><strong>{company.revenue}</strong></td><td>{company.contacts}</td><td><button className="icon-btn quiet" onClick={(event) => { event.stopPropagation(); setEditor(company) }} aria-label={`Edit ${company.name}`}><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table>{rows.length === 0 && <div className="empty-state"><Search size={22} /><strong>No companies found</strong><span>Try adjusting your search or industry filter.</span></div>}</div><div className="table-footer"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}-{Math.min(page * pageSize, filtered.length)} of {filtered.length}</span><div className="pagination"><button disabled={page === 1} onClick={() => setPage((value) => value - 1)}><ChevronLeft size={16} /></button><button className="current-page">{page}</button><button disabled={page * pageSize >= filtered.length} onClick={() => setPage((value) => value + 1)}><ChevronRight size={16} /></button></div></div></section>
    {editor && <Modal title={editor === 'new' ? 'Create company' : 'Edit company'} onClose={() => setEditor(null)}><CompanyEditor company={editor === 'new' ? undefined : editor} onClose={() => setEditor(null)} onSave={save} /></Modal>}
    {selected && <Modal title="Company overview" onClose={() => setSelected(null)} wide><div className="company-profile"><div className="company-profile-title"><span className="company-logo logo-0">{selected.name.slice(0, 1)}</span><div><h3>{selected.name}</h3><p>{selected.industry} · {selected.location}</p></div><button className="btn btn-ghost" onClick={() => { setEditor(selected); setSelected(null) }}>Edit</button></div><div className="company-stats"><div><small>Annual revenue</small><strong>{selected.revenue}</strong></div><div><small>Employees</small><strong>{selected.employees.toLocaleString()}</strong></div><div><small>Contacts</small><strong>{selected.contacts}</strong></div></div><h4>Associated contacts</h4><div className="related-list">{contacts.filter((contact) => contact.company === selected.name).map((contact) => <div key={contact.id}><Avatar name={contact.name} size="avatar-sm" /><span><strong>{contact.name}</strong><small>{contact.role}</small></span><Mail size={15} /></div>)}</div><div className="modal-actions"><button className="btn btn-ghost" onClick={() => setConfirmation(selected)}>Delete company</button></div></div></Modal>}
    {confirmation && <ConfirmDialog title="Delete company" description={`Delete ${confirmation.name}? Associated records will remain in mock data.`} onCancel={() => setConfirmation(null)} onConfirm={() => { setCompanies(companies.filter((company) => company.id !== confirmation.id)); notify('Company deleted'); setConfirmation(null); setSelected(null) }} />}
  </div>
}

export function DealsPage({ deals, setDeals, notify, globalSearch }: WorkspaceProps) {
  const [view, setView] = useState<'board' | 'table'>('board')
  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState('All stages')
  const [sortAsc, setSortAsc] = useState(true)
  const [dragged, setDragged] = useState<string | null>(null)
  const [editor, setEditor] = useState<Deal | 'new' | null>(null)
  const [confirmation, setConfirmation] = useState<Deal | null>(null)
  const query = `${search} ${globalSearch}`.trim().toLowerCase()
  const filtered = useMemo(() => deals.filter((deal) =>
    (!query || `${deal.name} ${deal.company} ${deal.owner}`.toLowerCase().includes(query)) &&
    (stageFilter === 'All stages' || deal.stage === stageFilter)
  ).sort((a, b) => sortAsc ? a.value - b.value : b.value - a.value), [deals, query, stageFilter, sortAsc])
  const moveDeal = (dealId: string, stage: DealStage) => {
    const deal = deals.find((item) => item.id === dealId)
    if (!deal || deal.stage === stage) return
    setDeals(deals.map((item) => item.id === dealId ? { ...item, stage } : item))
    notify(`Moved ${deal.name} to ${stage}`)
  }
  const save = (data: Omit<Deal, 'id'>) => {
    if (editor === 'new') setDeals([{ ...data, id: `DL-${Date.now()}` }, ...deals])
    else if (editor) setDeals(deals.map((deal) => deal.id === editor.id ? { ...data, id: editor.id } : deal))
    notify(editor === 'new' ? 'Deal created successfully' : 'Deal changes saved')
    setEditor(null)
  }
  return <div className="page-stack">
    <PageTitle eyebrow="REVENUE ENGINE" title="Deals" description="Track every opportunity from first conversation to close." action={<button className="btn btn-primary" onClick={() => setEditor('new')}><Plus size={16} /> Add deal</button>} />
    <div className="summary-strip"><div><strong>${deals.filter((deal) => !['Won', 'Lost'].includes(deal.stage)).reduce((sum, deal) => sum + deal.value, 0).toLocaleString()}</strong><span>Open pipeline</span></div><div><strong>{deals.filter((deal) => !['Won', 'Lost'].includes(deal.stage)).length}</strong><span>Open deals</span></div><div><strong>${deals.length ? Math.round(deals.reduce((sum, deal) => sum + deal.value, 0) / deals.length).toLocaleString() : 0}</strong><span>Average deal size</span></div><div><strong>{deals.length ? Math.round(deals.filter((deal) => deal.stage === 'Won').length / deals.length * 100) : 0}%</strong><span>Win rate</span></div></div>
    <div className="deals-controls"><label className="table-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search deals..." /></label><select className="select-control" value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}><option>All stages</option>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select><button className="btn btn-ghost" onClick={() => setSortAsc((value) => !value)}><ArrowDownUp size={15} /> Value</button><div className="view-switch"><button className={view === 'board' ? 'active' : ''} onClick={() => setView('board')}>Pipeline</button><button className={view === 'table' ? 'active' : ''} onClick={() => setView('table')}>List</button></div></div>
    {view === 'board' ? <div className="kanban-board">{stages.map((stage) => { const stageDeals = filtered.filter((deal) => deal.stage === stage); return <section key={stage} className="kanban-column" onDragOver={(event) => event.preventDefault()} onDrop={() => { if (dragged) moveDeal(dragged, stage); setDragged(null) }}><div className="kanban-heading"><span className={`stage-indicator stage-${stage.toLowerCase()}`} /><strong>{stage}</strong><span>{stageDeals.length}</span></div><div className="kanban-value">${stageDeals.reduce((sum, deal) => sum + deal.value, 0).toLocaleString()}</div><div className="kanban-cards">{stageDeals.map((deal) => <article className="deal-card" key={deal.id} draggable onDragStart={() => setDragged(deal.id)} onDragEnd={() => setDragged(null)}><div className="deal-card-top"><span className="deal-company">{deal.company}</span><button className="icon-btn quiet" aria-label={`Edit ${deal.name}`} onClick={() => setEditor(deal)}><MoreHorizontal size={15} /></button></div><strong>{deal.name}</strong><div className="deal-card-value">${deal.value.toLocaleString()}</div><div className="deal-card-footer"><span><CalendarDays size={13} />{new Date(`${deal.closeDate}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span><Avatar name={deal.owner} size="avatar-xs" /></div><button className="text-link" onClick={() => setConfirmation(deal)}>Delete</button></article>)}</div></section> })}</div> :
    <section className="panel data-panel"><div className="table-scroll"><table className="crm-table"><thead><tr><th>DEAL NAME</th><th>COMPANY</th><th>VALUE</th><th>STAGE</th><th>CLOSE DATE</th><th>OWNER</th><th /></tr></thead><tbody>{filtered.map((deal) => <tr key={deal.id}><td><button className="text-link" onClick={() => setEditor(deal)}>{deal.name}</button></td><td>{deal.company}</td><td><strong>${deal.value.toLocaleString()}</strong></td><td><select className="stage-select" value={deal.stage} onChange={(event) => moveDeal(deal.id, event.target.value as DealStage)}>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></td><td>{deal.closeDate}</td><td>{deal.owner}</td><td><button className="icon-btn quiet" onClick={() => setConfirmation(deal)} aria-label={`Delete ${deal.name}`}><Trash2 size={15} /></button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state"><Search size={22} /><strong>No deals found</strong></div>}</div></section>}
    {editor && <Modal title={editor === 'new' ? 'Create deal' : 'Edit deal'} onClose={() => setEditor(null)}><DealEditor deal={editor === 'new' ? undefined : editor} onClose={() => setEditor(null)} onSave={save} /></Modal>}
    {confirmation && <ConfirmDialog title="Delete deal" description={`Delete ${confirmation.name}? This cannot be undone.`} onCancel={() => setConfirmation(null)} onConfirm={() => { setDeals(deals.filter((deal) => deal.id !== confirmation.id)); notify('Deal deleted'); setConfirmation(null) }} />}
  </div>
}

export function TasksPage({ tasks, setTasks, notify, globalSearch }: WorkspaceProps) {
  const [filter, setFilter] = useState<'All tasks' | 'Upcoming' | 'Completed'>('All tasks')
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('All priorities')
  const [sortAsc, setSortAsc] = useState(true)
  const [editor, setEditor] = useState<Task | 'new' | null>(null)
  const [confirmation, setConfirmation] = useState<Task | null>(null)
  const query = `${search} ${globalSearch}`.trim().toLowerCase()
  const visible = useMemo(() => tasks.filter((task) =>
    (filter === 'All tasks' || (filter === 'Completed' ? task.completed : !task.completed)) &&
    (priorityFilter === 'All priorities' || task.priority === priorityFilter) &&
    (!query || `${task.title} ${task.related} ${task.owner}`.toLowerCase().includes(query))
  ).sort((a, b) => sortAsc ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title)), [tasks, filter, priorityFilter, query, sortAsc])
  const toggle = (id: string) => {
    const task = tasks.find((item) => item.id === id)
    setTasks(tasks.map((item) => item.id === id ? { ...item, completed: !item.completed } : item))
    if (task) notify(task.completed ? 'Task marked as pending' : 'Task completed')
  }
  const save = (data: Omit<Task, 'id'>) => {
    if (editor === 'new') setTasks([{ ...data, id: `TS-${Date.now()}` }, ...tasks])
    else if (editor) setTasks(tasks.map((task) => task.id === editor.id ? { ...data, id: editor.id } : task))
    notify(editor === 'new' ? 'Task created successfully' : 'Task changes saved')
    setEditor(null)
  }
  return <div className="page-stack">
    <PageTitle eyebrow="STAY ON TRACK" title="Tasks" description="Make every follow-up count and keep your deals moving." action={<button className="btn btn-primary" onClick={() => setEditor('new')}><Plus size={16} /> Create task</button>} />
    <div className="task-summary-cards"><div className="task-summary-card"><span className="task-summary-icon today"><CalendarDays size={17} /></span><div><strong>{tasks.filter((task) => !task.completed).length}</strong><span>Due today</span></div></div><div className="task-summary-card"><span className="task-summary-icon upcoming"><Clock3 size={17} /></span><div><strong>{tasks.filter((task) => !task.completed).length}</strong><span>Upcoming</span></div></div><div className="task-summary-card"><span className="task-summary-icon done"><CheckCircle2 size={17} /></span><div><strong>{tasks.filter((task) => task.completed).length}</strong><span>Completed</span></div></div><div className="task-summary-card"><span className="task-summary-icon overdue"><Circle size={17} /></span><div><strong>{tasks.filter((task) => task.priority === 'High' && !task.completed).length}</strong><span>High priority</span></div></div></div>
    <section className="panel task-list-panel"><div className="task-list-toolbar"><div className="tab-buttons">{(['All tasks', 'Upcoming', 'Completed'] as const).map((tab) => <button key={tab} className={filter === tab ? 'selected' : ''} onClick={() => setFilter(tab)}>{tab}</button>)}</div><label className="table-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." /></label><select className="select-control" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option>All priorities</option><option>High</option><option>Medium</option><option>Low</option></select><button className="btn btn-ghost" onClick={() => setSortAsc((value) => !value)}><ArrowDownUp size={15} /> Sort</button></div><div className="task-list">{visible.map((task) => <div className={`task-row ${task.completed ? 'task-completed' : ''}`} key={task.id}><button className={`task-check ${task.completed ? 'checked' : ''}`} onClick={() => toggle(task.id)} aria-label={task.completed ? 'Mark task pending' : 'Complete task'}>{task.completed && <Check size={13} />}</button><button className="task-main text-link" onClick={() => setEditor(task)}><strong>{task.title}</strong><small>{task.related}</small></button><span className={`priority-pill priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span><span className="task-row-due"><CalendarDays size={14} />{task.due}</span><span className="owner-cell"><Avatar name={task.owner} size="avatar-xs" />{task.owner.split(' ')[0]}</span><button className="icon-btn quiet" onClick={() => setConfirmation(task)} aria-label={`Delete ${task.title}`}><Trash2 size={15} /></button></div>)}</div>{visible.length === 0 && <div className="empty-state"><CheckCircle2 size={22} /><strong>You’re all caught up</strong><span>No tasks match this view.</span></div>}</section>
    {editor && <Modal title={editor === 'new' ? 'Create task' : 'Edit task'} onClose={() => setEditor(null)}><TaskEditor task={editor === 'new' ? undefined : editor} onClose={() => setEditor(null)} onSave={save} /></Modal>}
    {confirmation && <ConfirmDialog title="Delete task" description={`Delete ${confirmation.title}? This cannot be undone.`} onCancel={() => setConfirmation(null)} onConfirm={() => { setTasks(tasks.filter((task) => task.id !== confirmation.id)); notify('Task deleted'); setConfirmation(null) }} />}
  </div>
}

export function LeadsPage({ leads, setLeads, notify, globalSearch }: WorkspaceProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState<Lead | 'new' | null>(null)
  const [selected, setSelected] = useState<Lead | null>(null)
  const query = `${search} ${globalSearch}`.trim().toLowerCase()
  const filtered = useMemo(() => leads.filter((lead) => (!query || `${lead.name} ${lead.email} ${lead.company} ${lead.source}`.toLowerCase().includes(query)) && (statusFilter === 'All statuses' || lead.status === statusFilter)), [leads, query, statusFilter])
  const pageSize = 7
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const save = (data: Omit<Lead, 'id'>) => {
    if (editor === 'new') setLeads([{ ...data, id: `LD-${Date.now().toString().slice(-4)}` }, ...leads])
    else if (editor) setLeads(leads.map((lead) => lead.id === editor.id ? { ...data, id: editor.id } : lead))
    notify(editor === 'new' ? 'Lead created successfully' : 'Lead changes saved')
    setEditor(null)
  }
  return <div className="page-stack"><PageTitle eyebrow="SALES WORKSPACE" title="Leads" description="Capture, qualify, and convert your next customers." action={<button className="btn btn-primary" onClick={() => setEditor('new')}><Plus size={16} /> Add lead</button>} /><div className="summary-strip"><div><strong>{leads.length + 246}</strong><span>Total leads</span></div><div><strong>{leads.filter((lead) => lead.status === 'Qualified').length + 84}</strong><span>Qualified</span></div><div><strong>68%</strong><span>Avg. score</span></div><div><strong className="text-green">+12.4%</strong><span>Conversion rate</span></div></div><section className="panel data-panel"><div className="table-toolbar"><label className="table-search"><Search size={16} /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search leads..." /></label><select className="select-control" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>New</option><option>Contacted</option><option>Qualified</option><option>Unqualified</option></select><button className="btn btn-ghost"><SlidersHorizontal size={15} /> Filters</button><span className="toolbar-spacer" /><span className="results-count">{filtered.length} leads</span></div><div className="table-scroll"><table className="crm-table"><thead><tr><th><input type="checkbox" aria-label="Select all leads" /></th><th>LEAD <ArrowDownUp size={12} /></th><th>COMPANY</th><th>STATUS</th><th>SOURCE</th><th>SCORE</th><th>OWNER</th><th /></tr></thead><tbody>{rows.map((lead) => <tr key={lead.id}><td><input type="checkbox" aria-label={`Select ${lead.name}`} /></td><td><button className="person-cell table-person" onClick={() => setSelected(lead)}><Avatar name={lead.name} size="avatar-sm" /><span><strong>{lead.name}</strong><small>{lead.email}</small></span></button></td><td><span className="company-cell"><Building2 size={14} />{lead.company}</span></td><td><Status value={lead.status} /></td><td><span className="muted">{lead.source}</span></td><td><span className="score-cell"><span className="score-bar"><i style={{ width: `${lead.score}%` }} /></span>{lead.score}</span></td><td><span className="owner-cell"><Avatar name={lead.owner} size="avatar-xs" />{lead.owner.split(' ')[0]}</span></td><td><button className="icon-btn quiet" aria-label="Lead actions" onClick={() => setEditor(lead)}><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table>{rows.length === 0 && <div className="empty-state"><Search size={22} /><strong>No leads found</strong><span>Try adjusting your search or filters.</span></div>}</div><div className="table-footer"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length} leads</span><div className="pagination"><button disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button><button className="current-page">{page}</button><button disabled={page * pageSize >= filtered.length} onClick={() => setPage(page + 1)} aria-label="Next page"><ChevronRight size={16} /></button></div></div></section>
    {editor && <Modal title={editor === 'new' ? 'Create a new lead' : 'Edit lead'} onClose={() => setEditor(null)}><LeadEditor lead={editor === 'new' ? undefined : editor} onClose={() => setEditor(null)} onSave={save} /></Modal>}
    {selected && <Modal title="Lead profile" onClose={() => setSelected(null)}><div className="profile-modal"><Avatar name={selected.name} /><h3>{selected.name}</h3><p>{selected.company} · {selected.owner}</p><div className="detail-list"><span><Mail size={15} />{selected.email}</span><span><Target size={15} />{selected.score} lead score</span><span><Globe2 size={15} />Source: {selected.source}</span><span><CheckCircle2 size={15} />{selected.status}</span></div><button className="btn btn-primary full-width" onClick={() => { setSelected(null); setEditor(selected) }}>Edit lead</button></div></Modal>}
  </div>
}

export function LegacyContactsPage({ contacts, globalSearch }: WorkspaceProps) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Contact | null>(null)
  const query = `${search} ${globalSearch}`.trim().toLowerCase()
  const rows = contacts.filter((contact) => !query || `${contact.name} ${contact.email} ${contact.company} ${contact.role}`.toLowerCase().includes(query))
  return <div className="page-stack"><PageTitle eyebrow="RELATIONSHIPS" title="Contacts" description="Build stronger relationships with the people behind every deal." action={<button className="btn btn-primary" onClick={() => {}}><Plus size={16} /> Add contact</button>} /><div className="summary-strip"><div><strong>{contacts.length + 2832}</strong><span>Total contacts</span></div><div><strong>1,284</strong><span>Customers</span></div><div><strong>64</strong><span>Added this month</span></div><div><strong>92%</strong><span>Enriched profiles</span></div></div><section className="panel data-panel"><Toolbar search={search} setSearch={setSearch} placeholder="Search contacts..." action={<span className="results-count">{rows.length} contacts</span>} /><div className="table-scroll"><table className="crm-table"><thead><tr><th><input type="checkbox" aria-label="Select all contacts" /></th><th>CONTACT</th><th>COMPANY</th><th>JOB TITLE</th><th>PHONE</th><th>OWNER</th><th /></tr></thead><tbody>{rows.map((contact) => <tr key={contact.id} onClick={() => setSelected(contact)} className="clickable-row"><td><input type="checkbox" aria-label={`Select ${contact.name}`} onClick={(event) => event.stopPropagation()} /></td><td><span className="person-cell"><Avatar name={contact.name} size="avatar-sm" /><span><strong>{contact.name}</strong><small>{contact.email}</small></span></span></td><td><span className="company-cell"><Building2 size={14} />{contact.company}</span></td><td>{contact.role}</td><td className="muted">{contact.phone}</td><td><span className="owner-cell"><Avatar name={contact.owner} size="avatar-xs" />{contact.owner.split(' ')[0]}</span></td><td><button className="icon-btn quiet" onClick={(event) => { event.stopPropagation(); setSelected(contact) }} aria-label="Contact details"><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table></div><div className="table-footer"><span>Showing {rows.length} contacts</span><div className="pagination"><button aria-label="Previous page"><ChevronLeft size={16} /></button><button className="current-page">1</button><button aria-label="Next page"><ChevronRight size={16} /></button></div></div></section>{selected && <Modal title="Contact profile" onClose={() => setSelected(null)} wide><div className="contact-profile-head"><Avatar name={selected.name} /><div><h3>{selected.name}</h3><p>{selected.role} at {selected.company}</p></div><button className="btn btn-ghost"><Mail size={15} /> Email</button></div><div className="profile-columns"><div><h4>Contact information</h4><div className="detail-list"><span><Mail size={15} />{selected.email}</span><span><Phone size={15} />{selected.phone}</span><span><Building2 size={15} />{selected.company}</span><span><UserRound size={15} />Owner: {selected.owner}</span></div></div><div><h4>Recent activity</h4><div className="timeline-mini"><span><b>Demo completed</b><small>Today · 10:42 AM</small></span><span><b>Follow-up email sent</b><small>Yesterday · 3:10 PM</small></span><span><b>Deal: Enterprise platform rollout</b><small>Negotiation · $48,000</small></span></div></div></div></Modal>}</div>
}

export function LegacyCompaniesPage({ companies, contacts, globalSearch }: WorkspaceProps) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Company | null>(null)
  const query = `${search} ${globalSearch}`.trim().toLowerCase()
  const rows = companies.filter((company) => !query || `${company.name} ${company.industry} ${company.location}`.toLowerCase().includes(query))
  return <div className="page-stack"><PageTitle eyebrow="YOUR NETWORK" title="Companies" description="Keep every account, team, and opportunity connected." action={<button className="btn btn-primary" onClick={() => {}}><Plus size={16} /> Add company</button>} /><div className="company-cards">{companies.slice(0, 3).map((company, index) => <div className="company-highlight" key={company.id}><span className={`company-mark mark-${index}`}><Building2 size={19} /></span><div><strong>{company.name}</strong><small>{company.industry} · {company.location}</small></div><span className="highlight-contacts">{company.contacts} contacts</span></div>)}</div><section className="panel data-panel"><Toolbar search={search} setSearch={setSearch} placeholder="Search companies..." action={<span className="results-count">{rows.length} companies</span>} /><div className="table-scroll"><table className="crm-table"><thead><tr><th>COMPANY</th><th>INDUSTRY</th><th>LOCATION</th><th>EMPLOYEES</th><th>ANNUAL REVENUE</th><th>CONTACTS</th><th /></tr></thead><tbody>{rows.map((company, index) => <tr key={company.id} onClick={() => setSelected(company)} className="clickable-row"><td><span className="company-name-cell"><span className={`company-logo logo-${index % 5}`}>{company.name.slice(0, 1)}</span><span><strong>{company.name}</strong><small>{company.website}</small></span></span></td><td><span className="industry-tag">{company.industry}</span></td><td>{company.location}</td><td>{company.employees.toLocaleString()}</td><td><strong>{company.revenue}</strong></td><td>{company.contacts}</td><td><button className="icon-btn quiet" aria-label="Company details"><MoreHorizontal size={17} /></button></td></tr>)}</tbody></table></div><div className="table-footer"><span>Showing {rows.length} companies</span><div className="pagination"><button aria-label="Previous page"><ChevronLeft size={16} /></button><button className="current-page">1</button><button aria-label="Next page"><ChevronRight size={16} /></button></div></div></section>{selected && <Modal title="Company overview" onClose={() => setSelected(null)} wide><div className="company-profile"><div className="company-profile-title"><span className="company-logo logo-0">{selected.name.slice(0, 1)}</span><div><h3>{selected.name}</h3><p>{selected.industry} · {selected.location}</p></div><a href={`https://${selected.website}`} target="_blank" rel="noreferrer" className="btn btn-ghost"><Globe2 size={15} /> Visit website</a></div><div className="company-stats"><div><small>Annual revenue</small><strong>{selected.revenue}</strong></div><div><small>Employees</small><strong>{selected.employees.toLocaleString()}</strong></div><div><small>Contacts</small><strong>{selected.contacts}</strong></div></div><h4>Associated contacts</h4><div className="related-list">{contacts.filter((contact) => contact.company === selected.name).map((contact) => <div key={contact.id}><Avatar name={contact.name} size="avatar-sm" /><span><strong>{contact.name}</strong><small>{contact.role}</small></span><Mail size={15} /></div>)}</div></div></Modal>}</div>
}

export function LegacyDealsPage({ deals, setDeals, notify, globalSearch }: WorkspaceProps) {
  const [view, setView] = useState<'board' | 'table'>('board')
  const [search, setSearch] = useState('')
  const [dragged, setDragged] = useState<string | null>(null)
  const query = `${search} ${globalSearch}`.trim().toLowerCase()
  const filtered = deals.filter((deal) => !query || `${deal.name} ${deal.company} ${deal.owner}`.toLowerCase().includes(query))
  const moveDeal = (dealId: string, stage: DealStage) => {
    const deal = deals.find((item) => item.id === dealId)
    if (!deal || deal.stage === stage) return
    setDeals(deals.map((item) => item.id === dealId ? { ...item, stage } : item))
    notify(`Moved ${deal.name} to ${stage}`)
  }
  return <div className="page-stack"><PageTitle eyebrow="REVENUE ENGINE" title="Deals" description="Track every opportunity from first conversation to close." action={<button className="btn btn-primary" onClick={() => notify('Use the add deal form')}><Plus size={16} /> Add deal</button>} /><div className="summary-strip"><div><strong>${(deals.filter((d) => !['Won', 'Lost'].includes(d.stage)).reduce((sum, d) => sum + d.value, 0) + 261000).toLocaleString()}</strong><span>Open pipeline</span></div><div><strong>{deals.filter((d) => !['Won', 'Lost'].includes(d.stage)).length + 28}</strong><span>Open deals</span></div><div><strong>$32.4k</strong><span>Average deal size</span></div><div><strong>34.8%</strong><span>Win rate</span></div></div><div className="deals-controls"><label className="table-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search deals..." /></label><div className="view-switch"><button className={view === 'board' ? 'active' : ''} onClick={() => setView('board')}>Pipeline</button><button className={view === 'table' ? 'active' : ''} onClick={() => setView('table')}>List</button></div><span className="toolbar-spacer" /><span className="muted">Drag cards to update deal stage</span></div>{view === 'board' ? <div className="kanban-board">{stages.map((stage) => { const stageDeals = filtered.filter((deal) => deal.stage === stage); return <section key={stage} className="kanban-column" onDragOver={(event) => event.preventDefault()} onDrop={() => { if (dragged) moveDeal(dragged, stage); setDragged(null) }}><div className="kanban-heading"><span className={`stage-indicator stage-${stage.toLowerCase()}`} /><strong>{stage}</strong><span>{stageDeals.length}</span><button className="icon-btn quiet" aria-label={`More ${stage} actions`}><MoreHorizontal size={16} /></button></div><div className="kanban-value">${stageDeals.reduce((sum, deal) => sum + deal.value, 0).toLocaleString()}</div><div className="kanban-cards">{stageDeals.map((deal) => <article className="deal-card" key={deal.id} draggable onDragStart={() => setDragged(deal.id)} onDragEnd={() => setDragged(null)}><div className="deal-card-top"><span className="deal-company">{deal.company}</span><button className="icon-btn quiet" aria-label="Deal options"><MoreHorizontal size={15} /></button></div><strong>{deal.name}</strong><div className="deal-card-value">${deal.value.toLocaleString()}</div><div className="deal-card-footer"><span><CalendarDays size={13} />{new Date(`${deal.closeDate}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span><Avatar name={deal.owner} size="avatar-xs" /></div></article>)}</div><button className="add-deal-inline" onClick={() => notify(`Add a deal to ${stage}`)}><Plus size={14} /> Add deal</button></section> })}</div> : <section className="panel data-panel"><div className="table-scroll"><table className="crm-table"><thead><tr><th>DEAL NAME</th><th>COMPANY</th><th>VALUE</th><th>STAGE</th><th>CLOSE DATE</th><th>OWNER</th></tr></thead><tbody>{filtered.map((deal) => <tr key={deal.id}><td><strong>{deal.name}</strong></td><td>{deal.company}</td><td><strong>${deal.value.toLocaleString()}</strong></td><td><select className="stage-select" value={deal.stage} onChange={(event) => moveDeal(deal.id, event.target.value as DealStage)}>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></td><td>{deal.closeDate}</td><td>{deal.owner}</td></tr>)}</tbody></table></div></section>}</div>
}

export function LegacyTasksPage({ tasks, setTasks, notify, globalSearch }: WorkspaceProps) {
  const [filter, setFilter] = useState<'All tasks' | 'Upcoming' | 'Completed'>('All tasks')
  const [search, setSearch] = useState('')
  const visible = tasks.filter((task) => (filter === 'All tasks' || (filter === 'Completed' ? task.completed : !task.completed)) && `${task.title} ${task.related} ${task.owner} ${search} ${globalSearch}`.toLowerCase().includes(`${search} ${globalSearch}`.trim().toLowerCase()))
  const toggle = (id: string) => { const task = tasks.find((item) => item.id === id); setTasks(tasks.map((item) => item.id === id ? { ...item, completed: !item.completed } : item)); if (task) notify(task.completed ? 'Task marked as pending' : 'Task completed') }
  return <div className="page-stack"><PageTitle eyebrow="STAY ON TRACK" title="Tasks" description="Make every follow-up count and keep your deals moving." action={<button className="btn btn-primary" onClick={() => notify('Use the create task form')}><Plus size={16} /> Create task</button>} /><div className="task-summary-cards"><div className="task-summary-card"><span className="task-summary-icon today"><CalendarDays size={17} /></span><div><strong>{tasks.filter((task) => !task.completed).length + 7}</strong><span>Due today</span></div></div><div className="task-summary-card"><span className="task-summary-icon upcoming"><Clock3 size={17} /></span><div><strong>12</strong><span>Upcoming</span></div></div><div className="task-summary-card"><span className="task-summary-icon done"><CheckCircle2 size={17} /></span><div><strong>{tasks.filter((task) => task.completed).length + 38}</strong><span>Completed this week</span></div></div><div className="task-summary-card"><span className="task-summary-icon overdue"><Circle size={17} /></span><div><strong>3</strong><span>Overdue</span></div></div></div><section className="panel task-list-panel"><div className="task-list-toolbar"><div className="tab-buttons">{(['All tasks', 'Upcoming', 'Completed'] as const).map((tab) => <button key={tab} className={filter === tab ? 'selected' : ''} onClick={() => setFilter(tab)}>{tab}{tab === 'All tasks' && <span>{tasks.length}</span>}</button>)}</div><label className="table-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." /></label></div><div className="task-list">{visible.map((task) => <div className={`task-row ${task.completed ? 'task-completed' : ''}`} key={task.id}><button className={`task-check ${task.completed ? 'checked' : ''}`} onClick={() => toggle(task.id)} aria-label={task.completed ? 'Mark task pending' : 'Complete task'}>{task.completed && <Check size={13} />}</button><div className="task-main"><strong>{task.title}</strong><small>{task.related}</small></div><span className={`priority-pill priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span><span className="task-row-due"><CalendarDays size={14} />{task.due}</span><span className="owner-cell"><Avatar name={task.owner} size="avatar-xs" />{task.owner.split(' ')[0]}</span><button className="icon-btn quiet" aria-label="Task options"><MoreHorizontal size={16} /></button></div>)}</div>{visible.length === 0 && <div className="empty-state"><CheckCircle2 size={22} /><strong>You’re all caught up</strong><span>No tasks match this view.</span></div>}</section></div>
}

export function ActivitiesPage({ activities }: WorkspaceProps) {
  const icon = { meeting: CalendarDays, email: Mail, call: Phone, note: MessageCircle }
  return <div className="page-stack"><PageTitle eyebrow="TEAM TIMELINE" title="Activities" description="A complete view of every conversation and customer touchpoint." action={<button className="btn btn-ghost"><SlidersHorizontal size={15} /> Filter activity</button>} /><div className="activity-layout"><section className="panel activity-timeline"><div className="timeline-date"><span>Today · June 18</span><i /></div>{activities.map((activity) => { const Icon = icon[activity.type]; return <article className="timeline-event" key={activity.id}><span className={`timeline-icon timeline-${activity.type}`}><Icon size={15} /></span><div className="timeline-event-content"><div className="timeline-event-title"><strong>{activity.title}</strong><span>{activity.time}</span></div><p>{activity.detail}</p><div className="timeline-person"><Avatar name={activity.person} size="avatar-xs" />{activity.person} <span>·</span> <a href="/contacts">{activity.person.split(' ')[0]}’s profile</a></div></div><button className="icon-btn quiet"><MoreHorizontal size={16} /></button></article>})}<div className="timeline-date"><span>Yesterday · June 17</span><i /></div>{['Proposal sent to OrbitPay', 'Call logged with Evergreen Group'].map((title, i) => <article className="timeline-event" key={title}><span className="timeline-icon timeline-email">{i === 0 ? <Mail size={15} /> : <Phone size={15} />}</span><div className="timeline-event-content"><div className="timeline-event-title"><strong>{title}</strong><span>{i === 0 ? '3:24 PM' : '11:06 AM'}</span></div><p>{i === 0 ? 'Commercial proposal shared with Ethan Wright.' : 'Discussed rollout scope and internal stakeholders.'}</p><div className="timeline-person"><Avatar name={i === 0 ? 'Ethan Wright' : 'Amara Okafor'} size="avatar-xs" />{i === 0 ? 'Ethan Wright' : 'Amara Okafor'} · Alex Morgan</div></div></article>)}</section><aside className="panel activity-sidebar"><h3>Activity overview</h3><p className="muted">Your team this week</p><div className="activity-stat"><span className="timeline-icon timeline-call"><Phone size={15} /></span><div><strong>48</strong><small>Calls made</small></div><span className="trend up">+12%</span></div><div className="activity-stat"><span className="timeline-icon timeline-email"><Mail size={15} /></span><div><strong>126</strong><small>Emails sent</small></div><span className="trend up">+8%</span></div><div className="activity-stat"><span className="timeline-icon timeline-meeting"><CalendarDays size={15} /></span><div><strong>18</strong><small>Meetings held</small></div><span className="trend up">+4%</span></div><div className="activity-stat"><span className="timeline-icon timeline-note"><CheckCircle2 size={15} /></span><div><strong>32</strong><small>Tasks completed</small></div><span className="trend up">+16%</span></div></aside></div></div>
}

export function ConversationsPage({ conversations, setConversations, conversationsReady, contacts, notify }: WorkspaceProps) {
  const navigate = useNavigate()
  const [activeId, setActiveId] = useState(conversations[0]?.id ?? '')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [inboxOptionsOpen, setInboxOptionsOpen] = useState(false)
  const [actionsOpen, setActionsOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const initialReadCheckDone = useRef(false)
  const active = conversations.find((conversation) => conversation.id === activeId)
  const unreadCount = conversations.filter((conversation) => conversation.unread > 0).length
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return conversations.filter((conversation) => {
      const matchesFilter = filter === 'all' || conversation.unread > 0
      const searchableText = `${conversation.name} ${conversation.company} ${conversation.preview} ${conversation.messages.map((item) => item.text).join(' ')}`.toLowerCase()
      return matchesFilter && (!query || searchableText.includes(query))
    })
  }, [conversations, filter, search])

  const updateConversation = useCallback(async (updated: Conversation) => {
    const previous = conversations.find((conversation) => conversation.id === updated.id)
    setConversations((current) => current.map((conversation) => conversation.id === updated.id ? updated : conversation))
    if (apiConfig.useMockData) return true
    try {
      const saved = await crmApi.syncConversation(updated)
      setConversations((current) => current.map((conversation) => conversation.id === saved.id ? saved : conversation))
      return true
    } catch (error) {
      if (previous) {
        setConversations((current) => current.map((conversation) => conversation.id === updated.id && conversation === updated ? previous : conversation))
      }
      notify(`Conversation update failed: ${error instanceof Error ? error.message : String(error)}`)
      return false
    }
  }, [conversations, notify, setConversations])

  useEffect(() => {
    if (!conversationsReady || initialReadCheckDone.current) return
    initialReadCheckDone.current = true
    const initiallyOpen = conversations.find((conversation) => conversation.id === activeId)
    if (initiallyOpen?.unread) void updateConversation({ ...initiallyOpen, unread: 0 })
  }, [activeId, conversations, conversationsReady, updateConversation])

  const openConversation = (conversation: Conversation) => {
    setActiveId(conversation.id)
    setActionsOpen(false)
    if (conversation.unread > 0) void updateConversation({ ...conversation, unread: 0 })
  }
  const markAllAsRead = () => {
    conversations.filter((conversation) => conversation.unread > 0).forEach((conversation) => {
      void updateConversation({ ...conversation, unread: 0 })
    })
    setInboxOptionsOpen(false)
  }
  const toggleActiveReadState = () => {
    if (!active) return
    void updateConversation({ ...active, unread: active.unread > 0 ? 0 : 1 })
    setActionsOpen(false)
  }
  const openContact = () => {
    if (!active) return
    const contact = contacts.find((item) => item.name === active.name && item.company === active.company)
    if (!contact) {
      notify(`No contact record found for ${active.name}.`)
      return
    }
    navigate(`/contacts?contact=${encodeURIComponent(contact.id)}`)
  }
  const sendMessage = async () => {
    const text = message.trim()
    if (!text || !active || sending) return
    const now = new Date()
    const newMessage: Message = {
      id: `${active.id}-${now.getTime()}`,
      text,
      time: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      from: 'team',
    }
    const updated = {
      ...active,
      preview: text,
      time: 'Just now',
      messages: [...active.messages, newMessage],
    }
    setSending(true)
    setMessage('')
    const saved = await updateConversation(updated)
    if (!saved) setMessage(text)
    setSending(false)
  }
  const submitMessage = (event: FormEvent) => {
    event.preventDefault()
    void sendMessage()
  }
  const contact = active && contacts.find((item) => item.name === active.name && item.company === active.company)
  const phoneHref = contact?.phone ? `tel:${contact.phone.replace(/[^\d+]/g, '')}` : undefined
  const renderChannelIcon = (channel: Conversation['channel'], size: number) => channel === 'Email'
    ? <Mail size={size} />
    : channel === 'Telegram'
      ? <Send size={size} />
      : <Globe2 size={size} />

  if (!conversationsReady) {
    return <div className="page-stack"><PageTitle eyebrow="CUSTOMER INBOX" title="Conversations" description="All your customer conversations in one shared inbox." /><div className="panel empty-state">Loading conversations...</div></div>
  }

  return <div className="page-stack">
    <PageTitle
      eyebrow="CUSTOMER INBOX"
      title="Conversations"
      description="All your customer conversations in one shared inbox."
      action={<div className="conversation-filter-anchor"><button className="btn btn-ghost" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}><SlidersHorizontal size={15} /> Inbox filters</button>{filtersOpen && <div className="conversation-menu conversation-filter-menu" role="menu"><button type="button" role="menuitem" onClick={() => { setFilter('all'); setFiltersOpen(false) }}>All conversations ({conversations.length})</button><button type="button" role="menuitem" onClick={() => { setFilter('unread'); setFiltersOpen(false) }}>Unread conversations ({unreadCount})</button></div>}</div>}
    />
    <div className="conversation-shell panel">
      <aside className="conversation-list">
        <div className="conversation-list-header">
          <strong>Inbox</strong>
          <button className="icon-btn quiet" aria-label="Conversation options" aria-expanded={inboxOptionsOpen} onClick={() => setInboxOptionsOpen((open) => !open)}><MoreHorizontal size={17} /></button>
          {inboxOptionsOpen && <div className="conversation-menu inbox-options-menu" role="menu"><button type="button" role="menuitem" disabled={unreadCount === 0} onClick={markAllAsRead}>Mark all as read</button></div>}
        </div>
        <label className="conversation-search"><Search size={14} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search conversations" /></label>
        <div className="inbox-tabs">
          <button className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>All <span>{conversations.length}</span></button>
          <button className={filter === 'unread' ? 'selected' : ''} onClick={() => setFilter('unread')}>Unread <span>{unreadCount}</span></button>
        </div>
        {filtered.map((conversation) => <button className={`conversation-item ${activeId === conversation.id ? 'active' : ''}`} key={conversation.id} onClick={() => openConversation(conversation)}>
          <Avatar name={conversation.name} />
          <span className="conversation-item-copy"><strong>{conversation.name}</strong><small>{conversation.preview}</small><small className="conversation-company">{conversation.company}</small></span>
          <span className="conversation-item-meta"><small>{conversation.time}</small>{conversation.unread > 0 && <i>{conversation.unread}</i>}<span className={`channel-mark channel-${conversation.channel.toLowerCase()}`}>{renderChannelIcon(conversation.channel, 12)}</span></span>
        </button>)}
        {filtered.length === 0 && <div className="empty-state">No conversations match this filter.</div>}
      </aside>
      <section className="chat-pane">
        {active ? <>
          <div className="chat-header">
            <Avatar name={active.name} />
            <div><strong>{active.name}</strong><small>{active.company} · {active.channel}</small></div>
            <span className="online-indicator">● Online</span>
            {phoneHref ? <a className="icon-btn quiet" href={phoneHref} aria-label={`Call ${active.name}`}><Phone size={17} /></a> : <button className="icon-btn quiet" aria-label="No phone number available" disabled><Phone size={17} /></button>}
            <div className="conversation-action-anchor"><button className="icon-btn quiet" aria-label="Conversation actions" aria-expanded={actionsOpen} onClick={() => setActionsOpen((open) => !open)}><MoreHorizontal size={17} /></button>{actionsOpen && <div className="conversation-menu conversation-actions-menu" role="menu"><button type="button" role="menuitem" onClick={toggleActiveReadState}>{active.unread > 0 ? 'Mark as read' : 'Mark as unread'}</button><button type="button" role="menuitem" onClick={() => { setActionsOpen(false); openContact() }}>View contact</button></div>}</div>
          </div>
          <div className="chat-context">
            <span className={`channel-mark channel-${active.channel.toLowerCase()}`}>{renderChannelIcon(active.channel, 13)}</span>
            <span>{active.channel} conversation · Started today</span>
            <button onClick={openContact}>View contact <ArrowRight size={13} /></button>
          </div>
          <div className="message-history">
            <div className="date-divider"><span>Today, June 18</span></div>
            {active.messages.map((item) => <div className={`message-row ${item.from === 'team' ? 'sent-message' : ''}`} key={item.id}>
              {item.from === 'customer' && <Avatar name={active.name} size="avatar-xs" />}
              <div className="message-bubble-wrap"><div className="message-bubble">{item.text}</div><small>{item.time}{item.from === 'team' && ' · Alex'}</small></div>
            </div>)}
          </div>
          <form className="message-composer" onSubmit={submitMessage}>
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage() } }} placeholder="Write a reply..." rows={2} />
            <div><span>↵ to send · Shift + ↵ for a new line</span><button className="btn btn-primary" disabled={!message.trim() || sending} aria-busy={sending}><Send size={14} /> Send</button></div>
          </form>
        </> : <div className="empty-state">Choose a conversation to get started.</div>}
      </section>
    </div>
  </div>
}

export function ReportsPage() {
  return <div className="page-stack"><PageTitle eyebrow="INSIGHTS" title="Reports & analytics" description="Understand your performance and make your next move count." action={<button className="btn btn-ghost"><CalendarDays size={15} /> This quarter <ChevronDown size={14} /></button>} /><div className="report-kpis"><div className="report-kpi"><small>Revenue generated</small><strong>$284,600</strong><span className="trend up">↗ 18.4% this quarter</span></div><div className="report-kpi"><small>Lead conversion</small><strong>24.8%</strong><span className="trend up">↗ 3.2% this quarter</span></div><div className="report-kpi"><small>Average sales cycle</small><strong>32 days</strong><span className="trend down">↘ 4 days this quarter</span></div><div className="report-kpi"><small>Pipeline coverage</small><strong>3.8×</strong><span className="trend up">↗ 0.6× this quarter</span></div></div><div className="report-grid"><section className="panel report-card"><div className="panel-heading"><div><h2>Team performance</h2><p>Revenue closed by sales representative</p></div><button className="icon-btn quiet"><MoreHorizontal size={17} /></button></div>{[['Alex Morgan', '$112,400', 86], ['Jamie Rivera', '$94,800', 72], ['Taylor Kim', '$77,400', 58], ['Sam Wilson', '$62,100', 46]].map(([name, value, width]) => <div className="rep-performance" key={name as string}><Avatar name={name as string} size="avatar-sm" /><div><span><strong>{name}</strong><b>{value}</b></span><div className="performance-track"><i style={{ width: `${width}%` }} /></div></div></div>)}</section><section className="panel report-card"><div className="panel-heading"><div><h2>Conversion funnel</h2><p>Lead progression this quarter</p></div><button className="icon-btn quiet"><MoreHorizontal size={17} /></button></div>{[['New leads', '1,284', 100, 'funnel-one'], ['Contacted', '842', 74, 'funnel-two'], ['Qualified', '426', 51, 'funnel-three'], ['Won customers', '118', 30, 'funnel-four']].map(([label, amount, width, tone]) => <div className="funnel-row" key={label as string}><span>{label}</span><div><i className={tone as string} style={{ width: `${width}%` }} /></div><strong>{amount}</strong></div>)}</section></div><section className="panel report-bottom"><div><span className="report-icon"><CheckCircle2 size={18} /></span><h2>Sales health looks strong</h2><p>Your win rate is up 4.2% compared to last quarter. Keep focusing on qualified opportunities in the proposal stage.</p></div><button className="text-link">Explore recommendations <ArrowRight size={14} /></button></section></div>
}

export function SettingsPage({ notify }: WorkspaceProps) {
  const [tab, setTab] = useState('General')
  const [workspaceName, setWorkspaceName] = useState(() => window.localStorage.getItem('crm-settings-workspace') ?? 'Northstar Sales')
  const [workspaceUrl, setWorkspaceUrl] = useState(() => window.localStorage.getItem('crm-settings-url') ?? 'northstar-sales')
  const [currency, setCurrency] = useState(() => window.localStorage.getItem('crm-settings-currency') ?? 'USD ($)')
  const [toggles, setToggles] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem('crm-settings-notifications') ?? '') as typeof notificationsFallback } catch { return notificationsFallback }
  })
  const save = (message: string) => {
    window.localStorage.setItem('crm-settings-workspace', workspaceName)
    window.localStorage.setItem('crm-settings-url', workspaceUrl)
    window.localStorage.setItem('crm-settings-currency', currency)
    window.localStorage.setItem('crm-settings-notifications', JSON.stringify(toggles))
    notify(message)
  }
  return <div className="page-stack"><PageTitle eyebrow="PREFERENCES" title="Settings" description="Make your workspace feel like yours." /><div className="settings-layout"><nav className="settings-nav">{['General', 'Notifications', 'Team & access', 'Integrations', 'Data & privacy'].map((item) => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item}</button>)}</nav><section className="panel settings-panel"><div className="settings-section-head"><h2>{tab}</h2><p>Manage your {tab.toLowerCase()} preferences and workspace setup.</p></div>{tab === 'General' ? <><label className="settings-field">Workspace name<input value={workspaceName} onChange={(event) => setWorkspaceName(event.target.value)} /></label><label className="settings-field">Workspace URL<div className="url-input"><span>app.aicrm.com/</span><input value={workspaceUrl} onChange={(event) => setWorkspaceUrl(event.target.value)} /></div></label><label className="settings-field">Default currency<select value={currency} onChange={(event) => setCurrency(event.target.value)}><option>USD ($)</option><option>EUR (€)</option><option>GBP (£)</option></select></label><div className="settings-save"><button className="btn btn-primary" disabled={!workspaceName.trim() || !workspaceUrl.trim()} onClick={() => save('Workspace settings saved')}>Save changes</button></div></> : tab === 'Notifications' ? <>{[['Weekly sales digest', 'A summary of pipeline and team performance.', 'weekly'], ['Deal updates', 'When deals you own change stages or close.', 'deals'], ['Task reminders', 'A reminder before a task is due.', 'reminders']].map(([title, detail, key]) => <div className="notification-setting" key={key}><div><strong>{title}</strong><small>{detail}</small></div><button role="switch" aria-checked={toggles[key as keyof typeof toggles]} className={`toggle ${toggles[key as keyof typeof toggles] ? 'on' : ''}`} onClick={() => setToggles({ ...toggles, [key]: !toggles[key as keyof typeof toggles] })}><i /></button></div>)}<div className="settings-save"><button className="btn btn-primary" onClick={() => save('Notification preferences saved')}>Save preferences</button></div></> : <div className="settings-placeholder"><span className="settings-placeholder-icon"><UserRound size={20} /></span><h3>{tab}</h3><p>This preference is stored locally when configured. Changes are available immediately in this workspace.</p><button className="btn btn-ghost" onClick={() => save(`${tab} preferences saved`)}>Save {tab.toLowerCase()} <ArrowRight size={14} /></button></div>}</section></div></div>
}

const notificationsFallback = { weekly: true, deals: true, reminders: false }

export function ProfilePage({ notify }: WorkspaceProps) {
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(window.localStorage.getItem('crm-profile') ?? '') as typeof profileFallback } catch { return profileFallback }
  })
  const [error, setError] = useState('')
  const update = (key: keyof typeof profile, value: string) => setProfile({ ...profile, [key]: value })
  const save = () => {
    if (!profile.firstName.trim() || !profile.lastName.trim() || !profile.email.includes('@') || !profile.jobTitle.trim()) {
      setError('Enter your name, a valid work email, and job title.')
      return
    }
    window.localStorage.setItem('crm-profile', JSON.stringify(profile))
    setError('')
    notify('Profile updated successfully')
  }
  return <div className="page-stack"><PageTitle eyebrow="YOUR ACCOUNT" title="My profile" description="Your personal details and account preferences." /><section className="panel profile-settings"><div className="profile-banner"><div className="profile-avatar">{profile.firstName[0]}{profile.lastName[0]}</div><div><h2>{profile.firstName} {profile.lastName}</h2><p>{profile.jobTitle} · {workspaceNameFallback}</p></div></div><div className="profile-form"><div className="form-grid"><label>First name<input value={profile.firstName} onChange={(event) => update('firstName', event.target.value)} /></label><label>Last name<input value={profile.lastName} onChange={(event) => update('lastName', event.target.value)} /></label><label>Work email<input type="email" value={profile.email} onChange={(event) => update('email', event.target.value)} /></label><label>Job title<input value={profile.jobTitle} onChange={(event) => update('jobTitle', event.target.value)} /></label><label>Phone number<input value={profile.phone} onChange={(event) => update('phone', event.target.value)} /></label><label>Time zone<select value={profile.timezone} onChange={(event) => update('timezone', event.target.value)}><option>Pacific Time (PT)</option><option>Eastern Time (ET)</option><option>Central European Time (CET)</option></select></label></div>{error && <p className="form-error">{error}</p>}<div className="settings-save"><button className="btn btn-primary" onClick={save}>Save changes</button></div></div></section></div>
}

const profileFallback = { firstName: 'Alex', lastName: 'Morgan', email: 'alex.morgan@northstarsales.com', jobTitle: 'Sales Manager', phone: '+1 (415) 555-0126', timezone: 'Pacific Time (PT)' }
const workspaceNameFallback = 'Northstar Sales'

export function LegacySettingsPage({ notify }: WorkspaceProps) {
  const [tab, setTab] = useState('General')
  const [toggles, setToggles] = useState({ weekly: true, deals: true, reminders: false })
  return <div className="page-stack"><PageTitle eyebrow="PREFERENCES" title="Settings" description="Make your workspace feel like yours." /><div className="settings-layout"><nav className="settings-nav">{['General', 'Notifications', 'Team & access', 'Integrations', 'Data & privacy'].map((item) => <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>{item}</button>)}</nav><section className="panel settings-panel"><div className="settings-section-head"><h2>{tab}</h2><p>Manage your {tab.toLowerCase()} preferences and workspace setup.</p></div>{tab === 'General' ? <><label className="settings-field">Workspace name<input defaultValue="Northstar Sales" /></label><label className="settings-field">Workspace URL<div className="url-input"><span>app.aicrm.com/</span><input defaultValue="northstar-sales" /></div></label><label className="settings-field">Default currency<select defaultValue="USD ($)"><option>USD ($)</option><option>EUR (€)</option><option>GBP (£)</option></select></label><div className="settings-save"><button className="btn btn-primary" onClick={() => notify('Workspace settings saved')}>Save changes</button></div></> : tab === 'Notifications' ? <>{[['Weekly sales digest', 'A summary of pipeline and team performance.', 'weekly'], ['Deal updates', 'When deals you own change stages or close.', 'deals'], ['Task reminders', 'A reminder before a task is due.', 'reminders']].map(([title, detail, key]) => <div className="notification-setting" key={key}><div><strong>{title}</strong><small>{detail}</small></div><button role="switch" aria-checked={toggles[key as keyof typeof toggles]} className={`toggle ${toggles[key as keyof typeof toggles] ? 'on' : ''}`} onClick={() => setToggles({ ...toggles, [key]: !toggles[key as keyof typeof toggles] })}><i /></button></div>)}<div className="settings-save"><button className="btn btn-primary" onClick={() => notify('Notification preferences saved')}>Save preferences</button></div></> : <div className="settings-placeholder"><span className="settings-placeholder-icon"><UserRound size={20} /></span><h3>{tab} setup</h3><p>Connect this workspace section to your CRM account settings when the backend is ready.</p><button className="btn btn-ghost" onClick={() => notify(`${tab} preferences updated`)}>Configure {tab.toLowerCase()} <ArrowRight size={14} /></button></div>}</section></div></div>
}

export function LegacyProfilePage({ notify }: WorkspaceProps) {
  return <div className="page-stack"><PageTitle eyebrow="YOUR ACCOUNT" title="My profile" description="Your personal details and account preferences." /><section className="panel profile-settings"><div className="profile-banner"><div className="profile-avatar">AM</div><div><h2>Alex Morgan</h2><p>Sales Manager · Northstar Sales</p></div><button className="btn btn-ghost">Change photo</button></div><div className="profile-form"><div className="form-grid"><label>First name<input defaultValue="Alex" /></label><label>Last name<input defaultValue="Morgan" /></label><label>Work email<input defaultValue="alex.morgan@northstarsales.com" /></label><label>Job title<input defaultValue="Sales Manager" /></label><label>Phone number<input defaultValue="+1 (415) 555-0126" /></label><label>Time zone<select defaultValue="Pacific Time (PT)"><option>Pacific Time (PT)</option><option>Eastern Time (ET)</option><option>Central European Time (CET)</option></select></label></div><div className="settings-save"><button className="btn btn-primary" onClick={() => notify('Profile updated successfully')}>Save changes</button></div></div></section></div>
}

