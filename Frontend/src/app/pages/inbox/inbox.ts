import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

type Channel = 'all' | 'email' | 'whatsapp' | 'sms';

interface ChatMessage {
  id: string;
  sender: 'client' | 'team';
  text: string;
  time: string;
}

interface Conversation {
  id: string;
  initials: string;
  name: string;
  subject: string;
  preview: string;
  age: string;
  channel: Exclude<Channel, 'all'>;
  unread: number;
  messages: ChatMessage[];
}

@Component({
  selector: 'app-inbox',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './inbox.html',
  styleUrl: './inbox.scss',
})
export class Inbox {
  readonly channels: { key: Channel; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'email', label: 'Email' },
    { key: 'whatsapp', label: 'WhatsApp' },
    { key: 'sms', label: 'SMS' },
  ];

  conversations = signal<Conversation[]>([
    {
      id: 'c1',
      initials: 'NA',
      name: 'Nora Al-Farsi',
      subject: 'Wedding final details',
      preview: 'Perfect, see you on the day!',
      age: '10d',
      channel: 'whatsapp',
      unread: 0,
      messages: [
        {
          id: 'm1',
          sender: 'client',
          text: 'Hi Ava, can you confirm Friday layout update for the seating chart?',
          time: '9:15 AM',
        },
        {
          id: 'm2',
          sender: 'team',
          text: 'Hi Nora! Yes, the updated seating chart for 180 guests is locked and shared with the venue.',
          time: '9:28 AM',
        },
        {
          id: 'm3',
          sender: 'client',
          text: 'Perfect, see you on the day!',
          time: '9:35 AM',
        },
      ],
    },
    {
      id: 'c2',
      initials: 'LR',
      name: 'Lumina Retail Group',
      subject: 'Launch film — shot list',
      preview: 'Approved — please proceed to editing.',
      age: '11d',
      channel: 'email',
      unread: 0,
      messages: [
        {
          id: 'm4',
          sender: 'team',
          text: 'Please find the final shot list and rough cut notes attached for your review.',
          time: '2:10 PM',
        },
        {
          id: 'm5',
          sender: 'client',
          text: 'Approved — please proceed to editing.',
          time: '4:02 PM',
        },
      ],
    },
    {
      id: 'c3',
      initials: 'YA',
      name: 'Yusuf Ali',
      subject: 'Desert package confirmation',
      preview: 'WedFlow: Your booking BK-1061 is pending ...',
      age: '11d',
      channel: 'sms',
      unread: 0,
      messages: [
        {
          id: 'm6',
          sender: 'team',
          text: 'WedFlow: Your booking BK-1061 is pending final deposit confirmation. Reply YES if you need a payment link.',
          time: '11:05 AM',
        },
      ],
    },
    {
      id: 'c4',
      initials: 'C&',
      name: 'Cedar & Co. Law',
      subject: 'Gala proposal questions',
      preview: 'Can you include a drone package opti...',
      age: '12d',
      channel: 'email',
      unread: 2,
      messages: [
        {
          id: 'm7',
          sender: 'client',
          text: 'Thanks for sending the Annual Gala proposal draft.',
          time: '10:14 AM',
        },
        {
          id: 'm8',
          sender: 'client',
          text: 'Can you include a drone package option and updated quote before Friday?',
          time: '10:18 AM',
        },
      ],
    },
    {
      id: 'c5',
      initials: 'S&',
      name: 'Sara & Omar Haddad',
      subject: 'Album design preview',
      preview: 'The album looks beautiful — approved!',
      age: '13d',
      channel: 'whatsapp',
      unread: 0,
      messages: [
        {
          id: 'm9',
          sender: 'team',
          text: 'Here is the updated album spread preview for your pre-wedding shoot.',
          time: '5:20 PM',
        },
        {
          id: 'm10',
          sender: 'client',
          text: 'The album looks beautiful — approved!',
          time: '6:05 PM',
        },
      ],
    },
    {
      id: 'c6',
      initials: 'NE',
      name: 'Noor Events Agency',
      subject: 'Iftar headcount update',
      preview: 'Headcount confirmed at 300 guests.',
      age: '14d',
      channel: 'email',
      unread: 0,
      messages: [
        {
          id: 'm11',
          sender: 'client',
          text: 'Headcount confirmed at 300 guests. Audio crew call time remains 4:00 PM.',
          time: '12:40 PM',
        },
      ],
    },
  ]);

  activeChannel = signal<Channel>('all');
  search = signal('');
  selectedId = signal<string | null>(null);
  replyDraft = signal('');

  filteredConversations = computed(() => {
    const ch = this.activeChannel();
    const term = this.search().trim().toLowerCase();

    return this.conversations().filter(
      (c) =>
        (ch === 'all' || c.channel === ch) &&
        `${c.name} ${c.subject} ${c.preview}`.toLowerCase().includes(term),
    );
  });

  selectedConversation = computed(() => {
    const id = this.selectedId();
    return id ? this.conversations().find((c) => c.id === id) ?? null : null;
  });

  selectConversation(conv: Conversation): void {
    this.selectedId.set(conv.id);
    if (conv.unread > 0) {
      this.conversations.update((list) =>
        list.map((c) => (c.id === conv.id ? { ...c, unread: 0 } : c)),
      );
    }
  }

  sendReply(): void {
    const id = this.selectedId();
    const text = this.replyDraft().trim();
    if (!id || !text) return;

    this.conversations.update((list) =>
      list.map((c) =>
        c.id === id
          ? {
              ...c,
              preview: text,
              age: 'now',
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'team',
                  text,
                  time: 'Just now',
                },
              ],
            }
          : c,
      ),
    );
    this.replyDraft.set('');
  }
}
