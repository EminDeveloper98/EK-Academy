'use client';

import { useQuery } from '@tanstack/react-query';
import { MessageSquare } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { studentApi } from '@/api/student.api';

interface ConversationItem {
  id: string;
  participant?: { id: string; firstName: string; lastName: string };
  lastMessage?: { content: string; createdAt: string } | null;
}

export default function StudentMessagesPage() {
  const conversations = useQuery({ queryKey: ['student-conversations'], queryFn: studentApi.getConversations });
  const items = (conversations.data ?? []) as ConversationItem[];

  return (
    <DashboardLayout role="STUDENT">
      <div>
        <p className="text-sm font-medium text-brand-600 dark:text-brand-300">Communication</p>
        <h1 className="mt-1 font-display text-3xl font-semibold">Messages</h1>
      </div>
      <Card className="premium-card mt-8">
        <CardHeader><CardTitle>Conversations</CardTitle></CardHeader>
        <CardContent>
          {conversations.isLoading ? (
            <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
          ) : items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border)] py-12 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-3 font-semibold">No conversations yet</p>
              <p className="mt-1 text-sm text-slate-500">Message a teacher from their profile or after booking a lesson.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((conversation) => (
                <article key={conversation.id} className="rounded-lg border border-[var(--border)] p-4">
                  <p className="font-semibold">
                    {conversation.participant ? `${conversation.participant.firstName} ${conversation.participant.lastName}` : 'Conversation'}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{conversation.lastMessage?.content ?? 'No messages yet'}</p>
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
