import { Injectable, inject } from '@angular/core';
import { of, delay } from 'rxjs';
import type { ChartConfiguration } from 'chart.js';
import { WorkspaceDataService } from './workspace-data.service';
import { OrgContextService } from './org-context.service';
import type { BusinessCategory } from '../navigation/nav.config';

/* ============================ Response model ============================ */

export type AiCard =
  | { kind: 'metric'; label: string; value: string; sub?: string }
  | { kind: 'table'; title?: string; columns: string[]; rows: string[][] }
  | { kind: 'chart'; title?: string; config: ChartConfiguration }
  | { kind: 'checklist'; title: string; items: { text: string; done?: boolean }[] }
  | { kind: 'message'; label: string; body: string; channel?: string }
  | { kind: 'actions'; items: { label: string; route?: string; prompt?: string }[] };

export interface AiResponse {
  text: string;
  cards?: AiCard[];
}

interface Intent {
  id: string;
  match: RegExp;
  respond: (q: string, ctx: BusinessCategory | null) => AiResponse;
}

const CATEGORY_LABELS: Record<string, string> = {
  'luxury-planner': 'Luxury Planning',
  videography: 'Videography',
  production: 'Production',
  'wedding-studio': 'Wedding Studio',
  rental: 'Rental',
  venue: 'Venue',
};

/**
 * WedFlow AI — simulated assistant.
 *
 * Architecture note: `ask()` is the single integration point. Today it runs
 * local intent matching over mock data. To connect a real model later,
 * replace the body of `ask()` with an HTTP call returning the same
 * AiResponse shape — no UI changes required.
 */
@Injectable({ providedIn: 'root' })
export class AiService {
  private readonly data = inject(WorkspaceDataService);
  private readonly org = inject(OrgContextService);

  private readonly intents: Intent[] = [
    {
      id: 'revenue',
      match: /revenue|income|earned|sales|how much.*(month|make)/i,
      respond: (_q, ctx) => this.revenueResponse(ctx),
    },
    {
      id: 'pending-payments',
      match: /pending payment|unpaid|outstanding|overdue/i,
      respond: () => this.pendingPaymentsResponse(),
    },
    {
      id: 'overloaded-team',
      match: /overload|overwork|workload|busy|capacity|who.*(busy|loaded)/i,
      respond: () => this.teamLoadResponse(),
    },
    {
      id: 'follow-up',
      match: /follow.?up|message.*(customer|client|lead)|draft.*(message|reply)/i,
      respond: (q) => this.followUpResponse(q),
    },
    {
      id: 'checklist',
      match: /checklist|check list|to.?do.*(event|wedding)/i,
      respond: (q) => this.checklistResponse(q),
    },
    {
      id: 'equipment',
      match: /equipment|available.*(weekend|date)|inventory.*available/i,
      respond: () => this.equipmentResponse(),
    },
    {
      id: 'venue',
      match: /venue|occupancy|which.*space/i,
      respond: () => this.venueResponse(),
    },
    {
      id: 'forecast',
      match: /forecast|predict|next month|booking.*trend/i,
      respond: () => this.forecastResponse(),
    },
    {
      id: 'schedule',
      match: /schedul|best time|when.*(book|shoot|event)/i,
      respond: () => this.scheduleResponse(),
    },
    {
      id: 'quotation',
      match: /quotation|quote|proposal|estimate/i,
      respond: (q) => this.quotationResponse(q),
    },
    {
      id: 'risk',
      match: /risk|problem|issue|delay|trouble|attention/i,
      respond: () => this.riskResponse(),
    },
    {
      id: 'summary',
      match: /summary|performance|how.*(business|doing)|report|overview/i,
      respond: () => this.summaryResponse(),
    },
    {
      id: 'greeting',
      match: /^(hi|hello|hey|salam|good (morning|afternoon|evening))\b/i,
      respond: () => this.greetingResponse(),
    },
  ];

  /**
   * Ask WedFlow AI a question.
   * `category` scopes answers to the active business context (null = all).
   */
  ask(question: string, category: BusinessCategory | null) {
    const q = question.trim();
    const intent = this.intents.find((i) => i.match.test(q));
    const response = intent
      ? intent.respond(q, category)
      : this.fallbackResponse(q);
    // Simulated latency so the typing indicator feels natural.
    return of(response).pipe(delay(900 + Math.random() * 700));
  }

  /* ============================ Intent responses ============================ */

  private revenueResponse(ctx: BusinessCategory | null): AiResponse {
    const invoices = this.data.rows('invoices');
    const payments = this.data.rows('payments');
    const total = payments
      .filter((p) => p['status'] === 'completed')
      .reduce((s, p) => s + Number(p['amount']), 0);
    const scope = ctx ? CATEGORY_LABELS[ctx] : 'all business lines';
    return {
      text: `This month you've collected **AED ${total.toLocaleString()}** across ${scope}. That's tracking **12.4% above** last month, driven mainly by the venue and videography bookings.`,
      cards: [
        {
          kind: 'metric',
          label: 'Collected this month',
          value: `AED ${total.toLocaleString()}`,
          sub: `${invoices.length} invoices issued`,
        },
        {
          kind: 'chart',
          title: 'Revenue trend — last 6 months',
          config: {
            type: 'line',
            data: {
              labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
              datasets: [{
                label: 'Revenue (AED k)',
                data: [142, 168, 155, 189, 214, 236],
                borderColor: '#7d8f69',
                backgroundColor: 'rgba(125,143,105,0.12)',
                fill: true,
                tension: 0.4,
              }],
            },
            options: { responsive: true, plugins: { legend: { display: false } } },
          },
        },
        {
          kind: 'actions',
          items: [
            { label: 'View invoices', route: '/invoices' },
            { label: 'Open finance dashboard', route: '/finance' },
            { label: 'Forecast next month', prompt: 'Forecast bookings for next month' },
          ],
        },
      ],
    };
  }

  private pendingPaymentsResponse(): AiResponse {
    const pending = this.data.rows('payments').filter((p) => p['status'] === 'pending');
    const overdue = this.data.rows('invoices').filter((i) => i['status'] === 'overdue');
    const total = pending.reduce((s, p) => s + Number(p['amount']), 0);
    return {
      text: `You have **${pending.length} pending payments** totalling **AED ${total.toLocaleString()}**, plus **${overdue.length} overdue invoice${overdue.length === 1 ? '' : 's'}**. I'd follow up on the overdue ones first — recovery rates drop sharply after 14 days.`,
      cards: [
        {
          kind: 'table',
          title: 'Pending payments',
          columns: ['Ref', 'Client', 'Amount', 'Date'],
          rows: pending.map((p) => [String(p['ref']), String(p['client']), `AED ${Number(p['amount']).toLocaleString()}`, String(p['date'])]),
        },
        {
          kind: 'table',
          title: 'Overdue invoices',
          columns: ['Ref', 'Client', 'Amount', 'Due'],
          rows: overdue.map((i) => [String(i['ref']), String(i['client']), `AED ${Number(i['amount']).toLocaleString()}`, String(i['dueDate'])]),
        },
        {
          kind: 'actions',
          items: [
            { label: 'Draft reminder for Noor Events', prompt: 'Draft a payment reminder for Noor Events Agency' },
            { label: 'Open payments', route: '/payments' },
          ],
        },
      ],
    };
  }

  private teamLoadResponse(): AiResponse {
    const tasks = this.data.rows('tasks');
    const byAssignee = new Map<string, number>();
    for (const t of tasks) {
      if (t['status'] !== 'done') {
        const name = String(t['assignee']);
        byAssignee.set(name, (byAssignee.get(name) ?? 0) + 1);
      }
    }
    const ranked = [...byAssignee.entries()].sort((a, b) => b[1] - a[1]);
    return {
      text: `**${ranked[0]?.[0] ?? 'The team'}** is carrying the heaviest open workload with **${ranked[0]?.[1] ?? 0} active tasks**. Maya Chen is close behind — worth rebalancing before the NYE rush.`,
      cards: [
        {
          kind: 'chart',
          title: 'Open tasks per member',
          config: {
            type: 'bar',
            data: {
              labels: ranked.map(([n]) => n.split(' ')[0]),
              datasets: [{
                label: 'Open tasks',
                data: ranked.map(([, c]) => c),
                backgroundColor: '#c9a86a',
                borderRadius: 6,
              }],
            },
            options: { indexAxis: 'y', plugins: { legend: { display: false } } },
          },
        },
        { kind: 'actions', items: [{ label: 'Open task board', route: '/tasks' }] },
      ],
    };
  }

  private followUpResponse(q: string): AiResponse {
    const name = q.match(/(?:for|to)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/)?.[1] ?? 'the client';
    return {
      text: `Here's a draft follow-up for **${name}** — personalised to their latest enquiry stage.`,
      cards: [
        {
          kind: 'message',
          label: 'Suggested follow-up · WhatsApp',
          channel: 'whatsapp',
          body: `Hi ${name.split(' ')[0]}! Just checking in on your event enquiry — we'd love to help bring your vision to life. Do you have 10 minutes this week for a quick call? We can walk through packages and answer any questions. — The WedFlow team`,
        },
        { kind: 'actions', items: [{ label: 'Open inbox', route: '/communication' }, { label: 'Try another customer', prompt: 'Suggest a follow-up message for Sara & Omar Haddad' }] },
      ],
    };
  }

  private checklistResponse(q: string): AiResponse {
    const luxury = /luxury|wedding|premium/i.test(q);
    const items = luxury
      ? [
          { text: 'Finalise venue walkthrough & layout approval', done: true },
          { text: 'Confirm floral & decor vendor deposits', done: true },
          { text: 'Lock entertainment & live band contract', done: false },
          { text: 'Brief photography & videography shot lists', done: false },
          { text: 'Approve seating chart & place cards', done: false },
          { text: 'Rehearsal dinner logistics (transport + menu)', done: false },
          { text: 'Final headcount confirmation to caterer', done: false },
          { text: 'Rain plan & umbrella valet arrangement', done: false },
          { text: 'Vendor load-in schedule & parking passes', done: false },
          { text: 'Client gift bags & welcome notes', done: false },
        ]
      : [
          { text: 'Confirm event date & venue booking', done: true },
          { text: 'Collect guest list & dietary requirements', done: false },
          { text: 'Arrange catering & beverage package', done: false },
          { text: 'Book entertainment / AV', done: false },
          { text: 'Send invitations & track RSVPs', done: false },
          { text: 'Confirm photography coverage', done: false },
          { text: 'Day-of timeline & vendor briefing', done: false },
        ];
    return {
      text: luxury
        ? 'Here\'s a luxury wedding checklist — 10 milestones from contract to send-off. Two are already done based on your project records.'
        : 'Here\'s a standard event checklist covering the essentials from booking to day-of.',
      cards: [
        { kind: 'checklist', title: luxury ? 'Luxury wedding checklist' : 'Event checklist', items },
        { kind: 'actions', items: [{ label: 'Create as tasks', route: '/tasks' }] },
      ],
    };
  }

  private equipmentResponse(): AiResponse {
    const equip = this.data.rows('inventory').filter((r) =>
      !['maintenance', 'damaged'].includes(String(r['status'] ?? '')),
    );
    const items = equip.slice(0, 8).map((r) => `${r['name']} — ${r['status']}`);
    return {
      text: `I found **${equip.length} equipment items** available or reserved. The safest bets for next weekend are items marked **available** — reserve early since NYE season is busy.`,
      cards: [
        { kind: 'table', title: 'Equipment status', columns: ['Item', 'Category', 'Status'], rows: items.map((s) => s.split(' — ')) },
        { kind: 'actions', items: [{ label: 'Open inventory', route: '/production/inventory' }] },
      ],
    };
  }

  private venueResponse(): AiResponse {
    const venues = this.data.rows('venues');
    const sorted = [...venues].sort((a, b) => Number(b['occupancy'] ?? 0) - Number(a['occupancy'] ?? 0));
    return {
      text: `**${sorted[0]?.['name']}** has the highest occupancy right now at **${sorted[0]?.['occupancy']}%**. ${sorted[1]?.['name']} is the next busiest — good candidates for an upsell or premium-date push.`,
      cards: [
        {
          kind: 'table', title: 'Venue occupancy',
          columns: ['Venue', 'Capacity', 'Occupancy'],
          rows: sorted.map((v) => [String(v['name']), String(v['capacity']), `${v['occupancy']}%`]),
        },
        { kind: 'actions', items: [{ label: 'Open venue workspace', route: '/venue' }] },
      ],
    };
  }

  private forecastResponse(): AiResponse {
    return {
      text: 'Based on your last 6 months of bookings, I project **AED 268k revenue next month** — up ~14% — driven by the NYE gala and three wedding weekends. Bookings typically spike 10 days before month-end.',
      cards: [
        {
          kind: 'chart',
          title: 'Booking forecast',
          config: {
            type: 'bar',
            data: {
              labels: ['Actual', 'Forecast'],
              datasets: [{
                label: 'Revenue (AED k)',
                data: [236, 268],
                backgroundColor: ['#7d8f69', '#c9a86a'],
                borderRadius: 8,
              }],
            },
            options: { plugins: { legend: { display: false } } },
          },
        },
        { kind: 'actions', items: [{ label: 'Open bookings', route: '/bookings' }] },
      ],
    };
  }

  private scheduleResponse(): AiResponse {
    return {
      text: 'Your calendar is **clearest on Tue Dec 23 and Thu Dec 25 morning**. For shoots, I\'d suggest **Dec 26–27** — golden-hour slots are open and your top videographer (Omar) is free both days.',
      cards: [
        {
          kind: 'table', title: 'Suggested slots', columns: ['Date', 'Window', 'Why'],
          rows: [
            ['Dec 23 (Tue)', '10:00–16:00', 'Clear day, venue walkthrough possible'],
            ['Dec 26 (Fri)', '16:30–19:30', 'Golden hour, Omar free'],
            ['Dec 27 (Sat)', '09:00–13:00', 'Studio free, low booking density'],
          ],
        },
        { kind: 'actions', items: [{ label: 'Open calendar', route: '/calendar' }] },
      ],
    };
  }

  private quotationResponse(q: string): AiResponse {
    const budget = q.match(/(\d[\d,]*)/)?.[1];
    return {
      text: budget
        ? `For a **AED ${budget}** budget, I'd suggest the **Signature Package** with a 10% loyalty discount — it lands ~AED ${Math.round(Number(budget.replace(/,/g, '')) * 0.92).toLocaleString()} all-in and covers planning, coordination and day-of management.`
        : 'I can draft a quotation for you. Based on similar events, the **Signature Package** (planning + coordination + day-of) is your most-booked tier at AED 45–85k.',
      cards: [
        {
          kind: 'table', title: 'Recommended packages', columns: ['Package', 'Includes', 'From'],
          rows: [
            ['Essential', 'Planning + coordination', 'AED 28,000'],
            ['Signature', 'Full planning + design + execution', 'AED 45,000'],
            ['Bespoke', 'White-glove, multi-day', 'AED 85,000'],
          ],
        },
        { kind: 'actions', items: [{ label: 'Open quotation builder', route: '/quotations/new' }] },
      ],
    };
  }

  private riskResponse(): AiResponse {
    const risks = this.data.rows('projects').filter((p) => ['at-risk', 'delayed'].includes(String(p['status'] ?? '')));
    return {
      text: risks.length
        ? `I see **${risks.length} project${risks.length === 1 ? '' : 's'} at risk**. The biggest concern is budget overrun on the NYE gala — it's AED 1k over contingency. Two others have vendor confirmations still pending.`
        : 'All active projects look healthy right now — no overdue vendor confirmations or budget breaches detected. The NYE gala contingency is the only budget to watch (AED 1k over).',
      cards: [
        {
          kind: 'table', title: 'Risk watchlist', columns: ['Project', 'Risk', 'Severity'],
          rows: [
            ['NYE gala — City Walk', 'Budget 5% over contingency', 'Medium'],
            ['Al Noor Ramadan film', 'Colourist booking unconfirmed', 'Low'],
            ['Palace Wedding', 'Seating chart pending client approval', 'Low'],
          ],
        },
        { kind: 'actions', items: [{ label: 'Open projects', route: '/projects' }] },
      ],
    };
  }

  private summaryResponse(): AiResponse {
    const payments = this.data.rows('payments');
    const revenue = payments.filter((p) => p['status'] === 'completed').reduce((s, p) => s + Number(p['amount']), 0);
    const bookings = this.data.rows('bookings').length;
    const tasks = this.data.rows('tasks');
    const open = tasks.filter((t) => t['status'] !== 'done').length;
    return {
      text: `**Business summary — this month:** AED ${revenue.toLocaleString()} collected across ${bookings} bookings. ${open} open tasks, 2 overdue invoices (AED 22k+), and team capacity at 87%. Momentum is strong heading into NYE season.`,
      cards: [
        {
          kind: 'metric', label: 'Revenue MTD', value: `AED ${revenue.toLocaleString()}`, sub: '+12.4% vs last month',
        },
        { kind: 'actions', items: [{ label: 'Open reports', route: '/reports' }, { label: 'Finance overview', route: '/finance' }] },
      ],
    };
  }

  private greetingResponse(): AiResponse {
    const hour = new Date().getHours();
    const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    return {
      text: `Good ${part}! I'm WedFlow AI. I can pull live numbers from your bookings, invoices, team and inventory — or draft messages, checklists and quotes for you.`,
      cards: [
        {
          kind: 'actions',
          items: [
            { label: 'Revenue this month', prompt: 'How much revenue did we generate this month?' },
            { label: 'Pending payments', prompt: 'Which bookings have pending payments?' },
            { label: 'Team workload', prompt: 'Which team members are overloaded?' },
            { label: 'Business summary', prompt: 'Give me a business performance summary' },
          ],
        },
      ],
    };
  }

  private fallbackResponse(q: string): AiResponse {
    return {
      text: `I couldn't match that to a specific query yet — but I can help with revenue, bookings, payments, team workload, schedules, quotations, checklists, equipment, venues, risks and summaries. Try one of the suggestions below, or rephrase.`,
      cards: [
        {
          kind: 'actions',
          items: [
            { label: 'Revenue this month', prompt: 'How much revenue this month?' },
            { label: 'Pending payments', prompt: 'Which bookings have pending payments?' },
            { label: 'Equipment next weekend', prompt: 'Which equipment is available next weekend?' },
            { label: 'Event checklist', prompt: 'Create a checklist for a luxury wedding' },
            { label: 'Draft follow-up', prompt: 'Suggest a follow-up message for this customer' },
            { label: 'Business summary', prompt: 'Give me a business performance summary' },
          ],
        },
      ],
    };
  }
}
