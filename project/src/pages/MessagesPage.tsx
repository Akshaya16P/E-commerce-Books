import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { fetchConversations, fetchMessages, sendMessage, createConversation, fetchBookById, formatRelativeTime } from '../lib/hooks';
import { useToast } from '../lib/toast';
import {
  Send,
  Search,
  MoreVertical,
  ArrowLeft,
  CheckCheck,
  MessageCircle,
  Loader2,
} from 'lucide-react';
import type { Conversation, Message } from '../lib/types';

interface ConversationWithMeta extends Conversation {
  userName?: string;
  userInitial?: string;
  isOnline?: boolean;
  lastMessage?: string;
  bookTitle?: string;
  gradientFrom?: string;
  gradientTo?: string;
}

export default function MessagesPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageText, setMessageText] = useState('');
  const [conversations, setConversations] = useState<ConversationWithMeta[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [messageSending, setMessageSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch conversations on mount and when user changes
  useEffect(() => {
    if (user?.id) {
      loadConversations();
    }
  }, [user?.id]);

  // Fetch messages when conversation changes
  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation);
    }
  }, [selectedConversation]);

  // Auto scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const bookIdParam = searchParams.get('book_id');
  const userIdParam = searchParams.get('user_id');

  // Handle URL query parameters to automatically start/select conversation
  useEffect(() => {
    if (loading || !user?.id) return;

    const handleQueryParams = async () => {
      if (bookIdParam) {
        // Find existing conversation with this book
        const existing = conversations.find(c => c.book_id === bookIdParam);
        if (existing) {
          setSelectedConversation(existing.id);
          searchParams.delete('book_id');
          searchParams.delete('action');
          setSearchParams(searchParams);
        } else {
          try {
            setLoading(true);
            const book = await fetchBookById(bookIdParam);
            if (book && book.seller_id) {
              if (book.seller_id === user.id) {
                addToast('error', "You cannot start a conversation with yourself");
              } else {
                const newConv = await createConversation([user.id, book.seller_id], bookIdParam);
                await loadConversations();
                setSelectedConversation(newConv.id);
              }
            } else {
              addToast('error', 'Book details not found');
            }
          } catch (err) {
            console.error('Error starting conversation from book_id:', err);
            addToast('error', 'Failed to start conversation');
          } finally {
            searchParams.delete('book_id');
            searchParams.delete('action');
            setSearchParams(searchParams);
            setLoading(false);
          }
        }
      } else if (userIdParam) {
        if (userIdParam === user.id) {
          addToast('error', "You cannot start a conversation with yourself");
          searchParams.delete('user_id');
          setSearchParams(searchParams);
          return;
        }
        // Find existing conversation with this user that doesn't have a book_id (direct chat)
        const existing = conversations.find(c => 
          !c.book_id && c.participants?.some(p => p.user_id === userIdParam)
        );
        if (existing) {
          setSelectedConversation(existing.id);
          searchParams.delete('user_id');
          setSearchParams(searchParams);
        } else {
          try {
            setLoading(true);
            const newConv = await createConversation([user.id, userIdParam]);
            await loadConversations();
            setSelectedConversation(newConv.id);
          } catch (err) {
            console.error('Error starting conversation from user_id:', err);
            addToast('error', 'Failed to start conversation');
          } finally {
            searchParams.delete('user_id');
            setSearchParams(searchParams);
            setLoading(false);
          }
        }
      }
    };

    handleQueryParams();
  }, [loading, bookIdParam, userIdParam, user?.id, conversations.length]);

  const loadConversations = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const data = await fetchConversations(user.id);

      const enriched = data.map((conv: Conversation) => {
        const otherParticipant = conv.participants?.find(p => p.user_id !== user.id);
        const profile = otherParticipant?.profile;
        return {
          ...conv,
          userName: profile?.full_name || 'Unknown User',
          userInitial: (profile?.full_name || 'U').charAt(0).toUpperCase(),
          isOnline: true,
          lastMessage: conv.last_message?.content || 'No messages yet',
          bookTitle: conv.book?.title || 'Book Discussion',
          gradientFrom: 'from-blue-400',
          gradientTo: 'to-blue-600',
        };
      });
      setConversations(enriched);
    } catch (err) {
      console.error('Error fetching conversations:', err);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const data = await fetchMessages(conversationId);
      setMessages(data);
    } catch (err) {
      console.error('Error fetching messages:', err);
      addToast('error', 'Failed to load messages');
      setMessages([]);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedConversation || !user?.id) return;

    try {
      setMessageSending(true);
      const newMessage = await sendMessage(selectedConversation, user.id, messageText);
      setMessages(prev => [...prev, newMessage]);
      setMessageText('');
    } catch (err) {
      console.error('Error sending message:', err);
      addToast('error', 'Failed to send message');
    } finally {
      setMessageSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleResize = () => {
    setIsMobileView(window.innerWidth < 768);
  };

  useEffect(() => {
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const filteredConversations = conversations.filter((conv) =>
    (conv.userName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (conv.bookTitle || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedConvData = selectedConversation
    ? conversations.find((c) => c.id === selectedConversation)
    : null;

  const showChatArea = !isMobileView || selectedConversation;
  const showConversationList = !isMobileView || !selectedConversation;

  const formatTime = (dateStr: string) => {
    try {
      return formatRelativeTime(dateStr);
    } catch {
      return 'just now';
    }
  };

  const formatMessageTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    } catch {
      return '';
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex overflow-hidden">

      {/* Left Panel - Conversation List */}
      {showConversationList && (
        <div
          className={`${
            isMobileView ? 'w-full' : 'w-1/3'
          } bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden`}
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Messages</h1>

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center flex-1">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto mb-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400">Loading conversations...</p>
              </div>
            </div>
          )}

          {/* Conversation List */}
          {!loading && (
            <div className="flex-1 overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <MessageCircle className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-600 dark:text-gray-400 font-medium">
                      No conversations yet
                    </p>
                  </div>
                </div>
              ) : (
                filteredConversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation.id)}
                    className={`w-full p-3 sm:p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left ${
                      selectedConversation === conversation.id
                        ? 'bg-gray-100 dark:bg-gray-700'
                        : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className="relative flex-shrink-0">
                        <div
                          className={`w-12 h-12 rounded-full bg-gradient-to-br ${conversation.gradientFrom} ${conversation.gradientTo} flex items-center justify-center text-white font-bold text-sm`}
                        >
                          {conversation.userInitial}
                        </div>
                        {/* Online Indicator */}
                        {conversation.isOnline && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                            {conversation.userName}
                          </h3>
                          <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0 ml-2">
                            {conversation.created_at ? formatTime(conversation.created_at) : 'just now'}
                          </span>
                        </div>

                        {/* Book Title */}
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 truncate">
                          Re: {conversation.bookTitle}
                        </p>

                        {/* Last Message */}
                        <p className="text-sm text-gray-600 dark:text-gray-300 truncate">
                          {conversation.lastMessage}
                        </p>
                      </div>

                      {/* Unread Badge */}
                      {conversation.unread_count && conversation.unread_count > 0 && (
                        <div className="flex-shrink-0 ml-2">
                          <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {conversation.unread_count}
                          </div>
                        </div>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Right Panel - Chat Area */}
      {showChatArea && selectedConvData && (
        <div className="w-full md:w-2/3 bg-white dark:bg-gray-800 flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="border-b border-gray-200 dark:border-gray-700 p-4 sm:p-5 bg-white dark:bg-gray-800">
            <div className="flex items-start justify-between gap-4">
              {/* Left Section */}
              <div className="flex items-start gap-3 flex-1 min-w-0">
                {/* Back Button (Mobile) */}
                {isMobileView && (
                  <button
                    onClick={() => setSelectedConversation(null)}
                    className="flex-shrink-0 mt-1 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-6 h-6" />
                  </button>
                )}

                {/* Avatar & User Info */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-12 h-12 rounded-full bg-gradient-to-br ${selectedConvData.gradientFrom} ${selectedConvData.gradientTo} flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}
                  >
                    {selectedConvData.userInitial}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-gray-900 dark:text-white truncate">
                      {selectedConvData.userName}
                    </h2>
                    <p className={`text-sm ${
                      selectedConvData.isOnline
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {selectedConvData.isOnline ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Book Reference Card */}
            <div className="mt-3 p-3 bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 rounded-lg flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">Re:</p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {selectedConvData.bookTitle}
                </p>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-gray-50 dark:bg-gray-900/50">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <MessageCircle className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">No messages yet. Start the conversation!</p>
                </div>
              </div>
            ) : (
              <>
                {/* Today Separator */}
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2">Today</span>
                  <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
                </div>

                {/* Messages */}
                {messages.map((message) => {
                  const isCurrentUser = message.sender_id === user?.id;

                  if (message.message_type === 'system') {
                    return (
                      <div key={message.id} className="flex justify-center">
                        <div className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-full text-xs text-gray-600 dark:text-gray-300 font-medium">
                          {message.content}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={message.id}
                      className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs sm:max-w-md lg:max-w-lg px-4 py-2 rounded-lg ${
                          isCurrentUser
                            ? 'bg-primary-600 dark:bg-primary-700 text-white rounded-br-none'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-none'
                        }`}
                      >
                        <p className="text-sm break-words">{message.content}</p>
                        <div
                          className={`flex items-center justify-between gap-2 mt-1 text-xs ${
                            isCurrentUser
                              ? 'text-white/70'
                              : 'text-gray-500 dark:text-gray-400'
                          }`}
                        >
                          <span>{formatMessageTime(message.created_at)}</span>
                          {isCurrentUser && message.is_read && (
                            <CheckCheck className="w-4 h-4" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 sm:p-5">
            <div className="flex items-end gap-3">
              {/* Text Input */}
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Type a message..."
                disabled={messageSending}
                className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none disabled:opacity-50"
              />

              {/* Send Button */}
              <button
                onClick={handleSendMessage}
                disabled={messageSending || !messageText.trim()}
                className="flex-shrink-0 p-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {messageSending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty State (Mobile) */}
      {showChatArea && !selectedConvData && (
        <div className="w-full h-full flex items-center justify-center bg-gray-50 dark:bg-gray-900/50">
          <div className="text-center">
            <MessageCircle className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">
              Select a conversation to start messaging
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
