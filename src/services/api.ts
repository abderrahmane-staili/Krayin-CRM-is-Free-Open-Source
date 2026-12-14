import { companies, contacts, conversations, deals, leads, tasks } from '../data/mockData'
import type { Company, Contact, Conversation, Deal, Lead, Task } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api'
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false'
const NORMALIZED_API_BASE_URL = API_BASE_URL.replace(/\/+$/, '')
const CONVERSATIONS_API_BASE_URL = NORMALIZED_API_BASE_URL.endsWith('/api')
  ? `${NORMALIZED_API_BASE_URL}/v1`
  : NORMALIZED_API_BASE_URL

async function request<T>(path: string, init?: RequestInit, baseUrl = API_BASE_URL): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!response.ok) throw new Error(`CRM API request failed (${response.status}): ${path}`)
  return response.json() as Promise<T>
}

const list = <T>(path: string, mock: T[]) => USE_MOCK_DATA ? Promise.resolve(mock) : request<T[]>(path)

export const crmApi = {
  getLeads: () => list<Lead>('/leads', leads),
  getContacts: () => list<Contact>('/contacts', contacts),
  getCompanies: () => list<Company>('/companies', companies),
  getDeals: () => list<Deal>('/deals', deals),
  getTasks: () => list<Task>('/tasks', tasks),
  getConversations: () => USE_MOCK_DATA ? Promise.resolve(conversations) : request<Conversation[]>('/conversations/', undefined, CONVERSATIONS_API_BASE_URL),
  syncConversation: (conversation: Conversation) => USE_MOCK_DATA
    ? Promise.resolve(conversation)
    : request<Conversation>(`/conversations/${encodeURIComponent(conversation.id)}`, {
      method: 'PUT',
      body: JSON.stringify(conversation),
    }, CONVERSATIONS_API_BASE_URL),
  createLead: (lead: Omit<Lead, 'id'>) => USE_MOCK_DATA ? Promise.resolve({ ...lead, id: `LD-${Date.now()}` }) : request<Lead>('/leads', { method: 'POST', body: JSON.stringify(lead) }),
  updateLead: (id: string, lead: Partial<Lead>) => USE_MOCK_DATA ? Promise.resolve({ ...lead, id } as Lead) : request<Lead>(`/leads/${id}`, { method: 'PATCH', body: JSON.stringify(lead) }),
  deleteLead: (id: string) => USE_MOCK_DATA ? Promise.resolve() : request<void>(`/leads/${id}`, { method: 'DELETE' }),
  createContact: (contact: Omit<Contact, 'id'>) => USE_MOCK_DATA ? Promise.resolve({ ...contact, id: `CT-${Date.now()}` }) : request<Contact>('/contacts', { method: 'POST', body: JSON.stringify(contact) }),
  updateContact: (id: string, contact: Partial<Contact>) => USE_MOCK_DATA ? Promise.resolve({ ...contact, id } as Contact) : request<Contact>(`/contacts/${id}`, { method: 'PATCH', body: JSON.stringify(contact) }),
  deleteContact: (id: string) => USE_MOCK_DATA ? Promise.resolve() : request<void>(`/contacts/${id}`, { method: 'DELETE' }),
  createCompany: (company: Omit<Company, 'id'>) => USE_MOCK_DATA ? Promise.resolve({ ...company, id: `CO-${Date.now()}` }) : request<Company>('/companies', { method: 'POST', body: JSON.stringify(company) }),
  updateCompany: (id: string, company: Partial<Company>) => USE_MOCK_DATA ? Promise.resolve({ ...company, id } as Company) : request<Company>(`/companies/${id}`, { method: 'PATCH', body: JSON.stringify(company) }),
  deleteCompany: (id: string) => USE_MOCK_DATA ? Promise.resolve() : request<void>(`/companies/${id}`, { method: 'DELETE' }),
  createDeal: (deal: Omit<Deal, 'id'>) => USE_MOCK_DATA ? Promise.resolve({ ...deal, id: `DL-${Date.now()}` }) : request<Deal>('/deals', { method: 'POST', body: JSON.stringify(deal) }),
  updateDeal: (id: string, deal: Partial<Deal>) => USE_MOCK_DATA ? Promise.resolve({ ...deal, id } as Deal) : request<Deal>(`/deals/${id}`, { method: 'PATCH', body: JSON.stringify(deal) }),
  deleteDeal: (id: string) => USE_MOCK_DATA ? Promise.resolve() : request<void>(`/deals/${id}`, { method: 'DELETE' }),
  createTask: (task: Omit<Task, 'id'>) => USE_MOCK_DATA ? Promise.resolve({ ...task, id: `TS-${Date.now()}` }) : request<Task>('/tasks', { method: 'POST', body: JSON.stringify(task) }),
  updateTask: (id: string, task: Partial<Task>) => USE_MOCK_DATA ? Promise.resolve({ ...task, id } as Task) : request<Task>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(task) }),
  deleteTask: (id: string) => USE_MOCK_DATA ? Promise.resolve() : request<void>(`/tasks/${id}`, { method: 'DELETE' }),
}

export const apiConfig = { baseUrl: API_BASE_URL, useMockData: USE_MOCK_DATA }
