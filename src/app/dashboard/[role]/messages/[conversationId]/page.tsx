'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { api } from '@/lib/api';
import { API_ROUTES } from '@/lib/constants';
import { useState, useEffect, useRef } from 'react';
import { UserRole } from '@/types';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  senderAvatar?: string;
  createdAt: Date;
  readAt?: Date;
  attachment?: {
    name: string;
    url: string;
    type: string;
  };
}

export default function MessagesConversation() {
  const params = useParams();
  const router = useRouter();
  const conversationId = params.conversationId as string;

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [participants, setParticipants] = useState<Array<{
    id: string;
    name: string;
    role: string;
    avatar?: string;
  }>>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    loadConversation();
  }, [conversationId]);

  const loadConversation = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.get<{
        id: string;
        participants: Array<{
          id: string;
          name: string;
          role: string;
          avatar?: string;
        }>;
        messages: Array<{
          id: string;
          content: string;
          senderId: string;
          senderName: string;
          senderRole: string;
          senderAvatar?: string;
          createdAt: string;
          readAt?: string;
          attachment?: {
            name: string;
            url: string;
            type: string;
          };
        }>;
        currentUserId: string;
      }>(API_ROUTES.MESSAGES.CONVERSATION(conversationId));

      if (response.success && response.data) {
        setParticipants(response.data.participants);
        setCurrentUserId(response.data.currentUserId);
        setMessages(response.data.messages.map((m: any) => ({
          ...m,
          createdAt: new Date(m.createdAt),
          readAt: m.readAt ? new Date(m.readAt) : undefined,
        })));
      } else {
        setError(response.error || 'Failed to load conversation');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending) return;

    setIsSending(true);
    try {
      const response = await api.post<{
        id: string;
        content: string;
        senderId: string;
        senderName: string;
        senderRole: string;
        createdAt: string;
      }>(API_ROUTES.MESSAGES.SEND(conversationId), {
        content: newMessage.trim(),
      });

      if (response.success && response.data) {
        const data = response.data;
        setMessages(prev => [...prev, {
          id: data.id,
          content: data.content,
          senderId: data.senderId,
          senderName: data.senderName,
          senderRole: data.senderRole as UserRole,
          createdAt: new Date(data.createdAt),
        } as Message]);
        setNewMessage('');
      } else {
        setError(response.error || 'Failed to send message');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsSending(false);
    }
  };

  const getOtherParticipant = () => {
    return participants.find(p => p.id !== currentUserId);
  };

  const otherParticipant = getOtherParticipant();

  if (isLoading) {
    return (
      <MainLayout title="Messages" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading conversation...
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Messages" showSidebar={false}>
      <div className="flex min-h-screen">
        {/* Sidebar - Conversation List */}
        <aside className="w-80 bg-white border-r border-border flex-shrink-0 hidden lg:block">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Messages</h2>
            <Button variant="ghost" size="icon" className="text-slate-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </Button>
          </div>

          <div className="p-2">
            <Input
              placeholder="Search conversations..."
              className="mb-4"
            />
            <div className="space-y-1">
              {participants.filter(p => p.id !== currentUserId).map((participant) => (
                <button
                  key={participant.id}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={participant.avatar || ''} alt={participant.name} />
                    <AvatarFallback className="bg-rentsure-blue/10 text-rentsure-blue text-sm">
                      {participant.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="font-medium text-slate-900 truncate">{participant.name}</p>
                    <p className="text-slate-500 text-xs capitalize">{participant.role.toLowerCase()}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Active
                  </Badge>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Chat Header */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-white">
            <div className="flex items-center gap-3">
              <Avatar className="w-12 h-12">
                <AvatarImage src={otherParticipant?.avatar || ''} alt={otherParticipant?.name || ''} />
                <AvatarFallback className="bg-rentsure-blue/10 text-rentsure-blue text-xl">
                  {otherParticipant?.name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="font-semibold text-slate-900">{otherParticipant?.name || 'Conversation'}</h1>
                <p className="text-slate-500 text-sm capitalize">{otherParticipant?.role?.toLowerCase()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="text-slate-500 hover:text-rentsure-blue">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6m-4-6h-4m4 0l-4-4m4 4l4-4m-4 4v12" />
                </svg>
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-500 hover:text-rentsure-blue">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </Button>
              <Button variant="ghost" size="icon" className="text-slate-500 hover:text-rose-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </Button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-hidden bg-slate-50">
            <ScrollArea className="h-full p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-slate-400">
                  <p>No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((message) => {
                  const isOwn = message.senderId === currentUserId;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] ${isOwn ? 'flex flex-col items-end' : 'flex flex-col items-start'}`}
                      >
                        {!isOwn && (
                          <div className="flex items-center gap-2 mb-1">
                            <Avatar className="w-6 h-6">
                              <AvatarImage src={message.senderAvatar || ''} alt={message.senderName} />
                              <AvatarFallback className="bg-slate-100 text-slate-600 text-xs">
                                {message.senderName.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs font-medium text-slate-600">{message.senderName}</span>
                            <Badge variant="outline" className="text-xs capitalize">
                              {message.senderRole.toLowerCase()}
                            </Badge>
                          </div>
                        )}
                        <div
                          className={`relative rounded-2xl px-4 py-2 ${
                            isOwn
                              ? 'bg-rentsure-blue text-white rounded-tr-sm'
                              : 'bg-white text-slate-900 rounded-tl-sm shadow-sm'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{message.content}</p>
                          {message.attachment && (
                            <div className="mt-2 p-2 bg-black/5 rounded-xl">
                              <a
                                href={message.attachment.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-sm text-rentsure-blue hover:underline"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                                </svg>
                                <span>{message.attachment.name}</span>
                              </a>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                          <time>{message.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
                          {isOwn && message.readAt && (
                            <svg className="w-4 h-4 text-rentsure-blue" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                            </svg>
                          )}
                          {isOwn && !message.readAt && (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </ScrollArea>
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-border bg-white">
            <form onSubmit={handleSendMessage} className="flex items-end gap-3">
              <div className="flex-1 relative">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="pr-12"
                  disabled={isSending}
                />
                <Button
                  type="submit"
                  size="icon"
                  className="absolute right-2 bottom-2 text-rentsure-blue hover:text-rentsure-blue/80"
                  disabled={!newMessage.trim() || isSending}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </Button>
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="text-slate-500 hover:text-rentsure-blue"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </Button>
            </form>
          </div>
        </main>
      </div>
    </MainLayout>
  );
}