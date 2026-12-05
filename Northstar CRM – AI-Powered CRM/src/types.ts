export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Unqualified'
export type DealStage = 'New' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Won' | 'Lost'
export type Channel = 'Email' | 'Telegram' | 'Website'

export interface Lead {
  id: string
  name: string
  email: string
  company: string
  source: string
  status: LeadStatus
  score: number
  owner: string
  created: string
}

export interface Contact {
  id: string
  name: string
  email: string
  phone: string
  company: string
  role: string
  owner: string
}

export interface Company {
  id: string
  name: string
  industry: string
  employees: number
  location: string
  website: string
  revenue: string
  contacts: number
}

export interface Deal {
  id: string
  name: string
  company: string
  value: number
  stage: DealStage
  closeDate: string
  owner: string
}

export interface Task {
  id: string
  title: string
  related: string
  due: string
  priority: 'High' | 'Medium' | 'Low'
  owner: string
  completed: boolean
}

export interface Activity {
  id: string
  title: string
  detail: string
  time: string
  type: 'call' | 'email' | 'meeting' | 'note'
  person: string
}

export interface Message {
  id: string
  text: string
  time: string
  from: 'customer' | 'team'
}

export interface Conversation {
  id: string
  name: string
  company: string
  channel: Channel
  preview: string
  time: string
  unread: number
  messages: Message[]
}
