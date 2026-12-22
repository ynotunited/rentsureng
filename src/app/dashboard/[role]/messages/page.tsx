'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { api } from '@/lib/api';
import { API_ROUTES } from '@/lib/constants';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Conversation {
  id: string;
  participants: Array<{
    id: string;
    name: string;
    role: string;
    avatar?: string;
  }>;
  lastMessage?: {
    content: string;
    senderName: string;
    createdAt: string;
    read: boolean;
  };
  unreadCount: number;
  updatedAt: Date;
  property?: {
    id: string;
    title: string;
    city: string;
  };
}

export default function MessagesList() {
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.get<{
        items: Array<{
          id: string;
          participants: Array<{
            id: string;
            name: string;
            role: string;
            avatar?: string;
          }>;
          lastMessage?: {
            content: string;
            senderName: string;
            createdAt: string;
            read: boolean;
          };
          unreadCount: number;
          updatedAt: string;
          property?: {
            id: string;
            title: string;
            city: string;
          };
        }>;
        total: number;
      }>(API_ROUTES.MESSAGES.LIST);

      if (response.success && response.data) {
        setConversations(response.data.items.map((c: any) => ({
          ...c,
          updatedAt: new Date(c.updatedAt),
          lastMessage: c.lastMessage ? {
            ...c.lastMessage,
            createdAt: c.lastMessage.createdAt,
          } : undefined,
        })));
      } else {
        setError(response.error || 'Failed to load conversations');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const getOtherParticipant = (conversation: Conversation) => {
    // In a real app, we'd get current user from auth context
    // For now, return the first participant
    return conversation.participants[0];
  };

  const handleOpenConversation = (conversationId: string) => {
    router.push(`/app/dashboard/messages/${conversationId}`);
  };

  if (isLoading) {
    return (
      <MainLayout title="Messages" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading messages...
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const filteredConversations = conversations.filter(c =>
    c.participants.some(p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) || c.lastMessage?.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.property?.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MainLayout title="Messages" showSidebar={false}>
      <div className="flex min-h-screen">
        {/* Conversations List */}
        <aside className="w-80 bg-white border-r border-border flex-shrink-0 hidden lg:block flex flex-col">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Messages</h2>
            <Button variant="ghost" size="icon" className="text-slate-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </Button>
          </div>

          <div className="p-4 border-b border-border">
            <Input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 px-4">
                <svg className="w-12 h-12 mb-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h4M8 12a2 2 0 110-4 2 2 0 010 4zm0 0a2 2 0 100-4 2 2 0 000 4zm-8 5a2 2 0 110-4 2 2 0 010 4zm0 0a2 2 0 100-4 2 2 0 000 4zm16 0a2 2 0 110-4 2 2 0 010 4zm0 0a2 2 0 100-4 2 2 0 000 4z" />
                </svg>
                <p className="text-center">No conversations yet</p>
                <p className="text-sm text-slate-400">Start messaging with landlords or agents</p>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredConversations.map((conversation) => {
                  const otherParticipant = getOtherParticipant(conversation);
                  return (
                    <button
                      key={conversation.id}
                      onClick={() => handleOpenConversation(conversation.id)}
                      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-colors ${
                        conversation.unreadCount > 0
                          ? 'bg-rentsure-blue/5'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="relative flex-shrink-0">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={otherParticipant?.avatar || ''} alt={otherParticipant?.name || ''} />
                          <AvatarFallback className="bg-rentsure-blue/10 text-rentsure-blue text-base">
                            {otherParticipant?.name?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        {conversation.unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 w-5 h-5 bg-rentsure-blue text-white text-xs font-medium rounded-full flex items-center justify-center">
                            {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 text-left">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-slate-900 truncate pr-2">
                            {otherParticipant?.name || 'Unknown'}
                          </p>
                          <time className="text-xs text-slate-400 whitespace-nowrap ml-2">
                            {conversation.lastMessage
                              ? new Date(conversation.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                              : new Date(conversation.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </time>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs capitalize">
                            {otherParticipant?.role?.toLowerCase()}
                          </Badge>
                          {conversation.property && (
                            <Badge variant="secondary" className="text-xs">
                              {conversation.property.title}
                            </Badge>
                          )}
                        </div>
                        {conversation.lastMessage && (
                          <p className={`text-sm truncate mt-1 ${
                            conversation.unreadCount > 0 ? 'font-medium text-slate-900' : 'text-slate-500'
                          }`}>
                            {conversation.lastMessage.senderName === otherParticipant?.name ? '' : `${conversation.lastMessage.senderName}: `}
                            {conversation.lastMessage.content}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Empty State / Selected Conversation Placeholder */}
        <main className="flex-1 flex items-center justify-center bg-slate-50">
          <div className="text-center px-8">
            <svg className="w-16 h-16 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h4M8 12a2 2 0 110-4 2 2 0 010 4zm0 0a2 2 0 100-4 2 2 0 000 4zm-8 5a2 2 0 110-4 2 2 0 010 4zm0 0a2 2 0 100-4 2 2 0 000 4zm16 0a2 2 0 110-4 2 2 0 010 4zm0 0a2 2 0 100-4 2 2 0 000 4z" />
            </svg>
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Select a conversation</h2>
            <p className="text-slate-500">Choose a conversation from the list to start messaging</p>
          </div>
        </main>
      </div>
    </MainLayout>
  );
}