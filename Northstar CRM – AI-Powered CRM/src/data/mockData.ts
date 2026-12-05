import type { Activity, Company, Contact, Conversation, Deal, Lead, Task } from '../types'

export const leads: Lead[] = [
  { id: 'LD-2048', name: 'Sophie Chen', email: 'sophie.chen@northstar.io', company: 'Northstar Labs', source: 'Website', status: 'Qualified', score: 92, owner: 'Alex Morgan', created: '2025-06-18' },
  { id: 'LD-2047', name: 'Marcus Johnson', email: 'marcus@meridian.co', company: 'Meridian Health', source: 'Referral', status: 'Contacted', score: 78, owner: 'Jamie Rivera', created: '2025-06-18' },
  { id: 'LD-2046', name: 'Olivia Martinez', email: 'olivia@formandfield.com', company: 'Form & Field', source: 'LinkedIn', status: 'New', score: 64, owner: 'Alex Morgan', created: '2025-06-17' },
  { id: 'LD-2045', name: 'Ethan Wright', email: 'ethan@orbitpay.com', company: 'OrbitPay', source: 'Campaign', status: 'Qualified', score: 88, owner: 'Taylor Kim', created: '2025-06-17' },
  { id: 'LD-2044', name: 'Amara Okafor', email: 'amara@evergreengroup.com', company: 'Evergreen Group', source: 'Website', status: 'Contacted', score: 71, owner: 'Jamie Rivera', created: '2025-06-16' },
  { id: 'LD-2043', name: 'Noah Patel', email: 'noah@horizonworks.com', company: 'Horizon Works', source: 'Event', status: 'New', score: 56, owner: 'Taylor Kim', created: '2025-06-16' },
  { id: 'LD-2042', name: 'Isabella Rossi', email: 'isabella@studioforma.it', company: 'Studio Forma', source: 'Referral', status: 'Unqualified', score: 32, owner: 'Alex Morgan', created: '2025-06-15' },
  { id: 'LD-2041', name: 'Lucas Brown', email: 'lucas@clearwater.com', company: 'Clearwater Finance', source: 'LinkedIn', status: 'Qualified', score: 85, owner: 'Jamie Rivera', created: '2025-06-15' },
  { id: 'LD-2040', name: 'Mia Thompson', email: 'mia@brightpath.edu', company: 'Brightpath', source: 'Campaign', status: 'Contacted', score: 69, owner: 'Taylor Kim', created: '2025-06-14' },
  { id: 'LD-2039', name: 'Leo Fischer', email: 'leo@northstar.io', company: 'Northstar Labs', source: 'Website', status: 'New', score: 73, owner: 'Alex Morgan', created: '2025-06-13' },
]

export const contacts: Contact[] = [
  { id: 'CT-0842', name: 'Sophie Chen', email: 'sophie.chen@northstar.io', phone: '+1 (415) 555-0132', company: 'Northstar Labs', role: 'VP of Operations', owner: 'Alex Morgan' },
  { id: 'CT-0841', name: 'Marcus Johnson', email: 'marcus@meridian.co', phone: '+1 (212) 555-0184', company: 'Meridian Health', role: 'Chief Technology Officer', owner: 'Jamie Rivera' },
  { id: 'CT-0840', name: 'Olivia Martinez', email: 'olivia@formandfield.com', phone: '+1 (503) 555-0109', company: 'Form & Field', role: 'Growth Director', owner: 'Alex Morgan' },
  { id: 'CT-0839', name: 'Ethan Wright', email: 'ethan@orbitpay.com', phone: '+1 (650) 555-0173', company: 'OrbitPay', role: 'Head of Partnerships', owner: 'Taylor Kim' },
  { id: 'CT-0838', name: 'Amara Okafor', email: 'amara@evergreengroup.com', phone: '+1 (312) 555-0118', company: 'Evergreen Group', role: 'VP of Sales', owner: 'Jamie Rivera' },
  { id: 'CT-0837', name: 'Noah Patel', email: 'noah@horizonworks.com', phone: '+1 (617) 555-0165', company: 'Horizon Works', role: 'Founder', owner: 'Taylor Kim' },
  { id: 'CT-0836', name: 'Isabella Rossi', email: 'isabella@studioforma.it', phone: '+39 02 5550 2201', company: 'Studio Forma', role: 'Managing Director', owner: 'Alex Morgan' },
  { id: 'CT-0835', name: 'Lucas Brown', email: 'lucas@clearwater.com', phone: '+1 (305) 555-0191', company: 'Clearwater Finance', role: 'Product Lead', owner: 'Jamie Rivera' },
]

export const companies: Company[] = [
  { id: 'CO-0108', name: 'Northstar Labs', industry: 'Technology', employees: 248, location: 'San Francisco, CA', website: 'northstar.io', revenue: '$24.8M', contacts: 12 },
  { id: 'CO-0107', name: 'Meridian Health', industry: 'Healthcare', employees: 1240, location: 'New York, NY', website: 'meridian.co', revenue: '$86.2M', contacts: 8 },
  { id: 'CO-0106', name: 'Form & Field', industry: 'Design', employees: 86, location: 'Portland, OR', website: 'formandfield.com', revenue: '$8.4M', contacts: 5 },
  { id: 'CO-0105', name: 'OrbitPay', industry: 'Financial services', employees: 320, location: 'Palo Alto, CA', website: 'orbitpay.com', revenue: '$42.1M', contacts: 9 },
  { id: 'CO-0104', name: 'Evergreen Group', industry: 'Retail', employees: 860, location: 'Chicago, IL', website: 'evergreengroup.com', revenue: '$112M', contacts: 15 },
  { id: 'CO-0103', name: 'Horizon Works', industry: 'Consulting', employees: 54, location: 'Boston, MA', website: 'horizonworks.com', revenue: '$6.2M', contacts: 4 },
  { id: 'CO-0102', name: 'Studio Forma', industry: 'Design', employees: 32, location: 'Milan, Italy', website: 'studioforma.it', revenue: '$3.8M', contacts: 3 },
]

export const deals: Deal[] = [
  { id: 'DL-0312', name: 'Enterprise platform rollout', company: 'Northstar Labs', value: 48000, stage: 'Negotiation', closeDate: '2025-07-12', owner: 'Alex Morgan' },
  { id: 'DL-0311', name: 'Customer insights suite', company: 'Meridian Health', value: 32500, stage: 'Proposal', closeDate: '2025-07-20', owner: 'Jamie Rivera' },
  { id: 'DL-0310', name: 'Growth analytics package', company: 'Form & Field', value: 18500, stage: 'Qualified', closeDate: '2025-08-02', owner: 'Alex Morgan' },
  { id: 'DL-0309', name: 'Payments modernization', company: 'OrbitPay', value: 72000, stage: 'Negotiation', closeDate: '2025-07-18', owner: 'Taylor Kim' },
  { id: 'DL-0308', name: 'Sales enablement', company: 'Evergreen Group', value: 26000, stage: 'New', closeDate: '2025-08-14', owner: 'Jamie Rivera' },
  { id: 'DL-0307', name: 'Research workspace', company: 'Horizon Works', value: 12000, stage: 'Proposal', closeDate: '2025-07-28', owner: 'Taylor Kim' },
  { id: 'DL-0306', name: 'Annual team license', company: 'Clearwater Finance', value: 21000, stage: 'Won', closeDate: '2025-06-10', owner: 'Jamie Rivera' },
  { id: 'DL-0305', name: 'Brand strategy portal', company: 'Studio Forma', value: 9500, stage: 'Lost', closeDate: '2025-06-06', owner: 'Alex Morgan' },
  { id: 'DL-0304', name: 'Business intelligence', company: 'Brightpath', value: 15500, stage: 'Qualified', closeDate: '2025-08-08', owner: 'Taylor Kim' },
  { id: 'DL-0303', name: 'Operations workspace', company: 'Northstar Labs', value: 34000, stage: 'New', closeDate: '2025-08-21', owner: 'Alex Morgan' },
]

export const tasks: Task[] = [
  { id: 'TS-061', title: 'Send revised proposal', related: 'Northstar Labs · Enterprise rollout', due: 'Today, 2:30 PM', priority: 'High', owner: 'Alex Morgan', completed: false },
  { id: 'TS-060', title: 'Discovery call with Marcus', related: 'Meridian Health', due: 'Today, 4:00 PM', priority: 'High', owner: 'Jamie Rivera', completed: false },
  { id: 'TS-059', title: 'Share product one-pager', related: 'OrbitPay', due: 'Tomorrow, 10:00 AM', priority: 'Medium', owner: 'Taylor Kim', completed: false },
  { id: 'TS-058', title: 'Follow up after demo', related: 'Form & Field', due: 'Tomorrow, 1:00 PM', priority: 'Medium', owner: 'Alex Morgan', completed: false },
  { id: 'TS-057', title: 'Review contract changes', related: 'Evergreen Group', due: 'Jun 20, 11:30 AM', priority: 'Low', owner: 'Jamie Rivera', completed: true },
  { id: 'TS-056', title: 'Prepare QBR presentation', related: 'Clearwater Finance', due: 'Jun 19, 3:00 PM', priority: 'Low', owner: 'Taylor Kim', completed: true },
]

export const activities: Activity[] = [
  { id: 'AC-1', title: 'Demo completed', detail: 'Walked through the analytics suite with the leadership team.', time: '10:42 AM', type: 'meeting', person: 'Sophie Chen' },
  { id: 'AC-2', title: 'Email sent', detail: 'Sent pricing overview and implementation timeline.', time: '9:18 AM', type: 'email', person: 'Ethan Wright' },
  { id: 'AC-3', title: 'Discovery call', detail: 'Discussed team workflows and Q3 priorities.', time: 'Yesterday', type: 'call', person: 'Marcus Johnson' },
  { id: 'AC-4', title: 'Note added', detail: 'Interested in rolling out to the full marketing team.', time: 'Yesterday', type: 'note', person: 'Olivia Martinez' },
]

export const conversations: Conversation[] = [
  { id: 'CV-1', name: 'Sophie Chen', company: 'Northstar Labs', channel: 'Email', preview: 'That timeline works well for us.', time: '10:42 AM', unread: 2, messages: [{ id: 'm1', text: 'Hi Sophie, I shared the rollout plan with our team. Happy to walk through it together.', time: '10:26 AM', from: 'team' }, { id: 'm2', text: 'That timeline works well for us. Could we include the support team in our next call?', time: '10:42 AM', from: 'customer' }] },
  { id: 'CV-2', name: 'Marcus Johnson', company: 'Meridian Health', channel: 'Telegram', preview: 'Thanks! I will take a look.', time: '9:18 AM', unread: 0, messages: [{ id: 'm3', text: 'I just sent over the product brief. Let me know what you think.', time: '9:02 AM', from: 'team' }, { id: 'm4', text: 'Thanks! I will take a look.', time: '9:18 AM', from: 'customer' }] },
  { id: 'CV-3', name: 'Olivia Martinez', company: 'Form & Field', channel: 'Website', preview: 'Do you have a recording of the demo?', time: 'Yesterday', unread: 1, messages: [{ id: 'm5', text: 'Do you have a recording of the demo? I would love to share it with my team.', time: 'Yesterday', from: 'customer' }] },
  { id: 'CV-4', name: 'Ethan Wright', company: 'OrbitPay', channel: 'Email', preview: 'Let’s get something on the calendar.', time: 'Yesterday', unread: 0, messages: [{ id: 'm6', text: 'Let’s get something on the calendar for next week.', time: 'Yesterday', from: 'customer' }] },
  { id: 'CV-5', name: 'Amara Okafor', company: 'Evergreen Group', channel: 'Website', preview: 'The team is aligned on moving forward.', time: 'Tue', unread: 0, messages: [{ id: 'm7', text: 'The team is aligned on moving forward. What are the next steps?', time: 'Tue', from: 'customer' }] },
]
