import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Send,
  Image as ImageIcon,
  Search,
  MoreVertical,
  ArrowLeft,
  Paperclip,
  CheckCheck,
  MessageCircle,
  Phone,
  Video,
} from 'lucide-react';

interface Conversation {
  id: string;
  userId: string;
  userName: string;
  userInitial: string;
  userAvatar: string;
  lastMessage: string;
  timestamp: Date;
  unreadCount: number;
  isOnline: boolean;
  bookTitle: string;
  bookPrice: string;
  gradientFrom: string;
  gradientTo: string;
}

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  type: 'text' | 'system' | 'image';
  imageUrl?: string;
}

export default function MessagesPage() {
  const { profile } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock conversations data
  const mockConversations: Conversation[] = [
    {
      id: '1',
      userId: 'user1',
      userName: 'Priya Sharma',
      userInitial: 'P',
      userAvatar: 'PS',
      lastMessage: 'Are you still interested in the database book?',
      timestamp: new Date(Date.now() - 2 * 60 * 1000),
      unreadCount: 2,
      isOnline: true,
      bookTitle: 'Database System Concepts',
      bookPrice: '₹350',
      gradientFrom: 'from-blue-400',
      gradientTo: 'to-blue-600',
    },
    {
      id: '2',
      userId: 'user2',
      userName: 'Arjun Mehta',
      userInitial: 'A',
      userAvatar: 'AM',
      lastMessage: 'Thanks for the quick response!',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
      unreadCount: 0,
      isOnline: true,
      bookTitle: 'Introduction to Algorithms',
      bookPrice: '₹450',
      gradientFrom: 'from-purple-400',
      gradientTo: 'to-purple-600',
    },
    {
      id: '3',
      userId: 'user3',
      userName: 'Neha Gupta',
      userInitial: 'N',
      userAvatar: 'NG',
      lastMessage: 'When can we meet for the exchange?',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
      unreadCount: 1,
      isOnline: false,
      bookTitle: 'Data Structures',
      bookPrice: '₹280',
      gradientFrom: 'from-pink-400',
      gradientTo: 'to-pink-600',
    },
    {
      id: '4',
      userId: 'user4',
      userName: 'Rajesh Kumar',
      userInitial: 'R',
      userAvatar: 'RK',
      lastMessage: 'Perfect! See you tomorrow',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
      unreadCount: 0,
      isOnline: true,
      bookTitle: 'Operating Systems',
      bookPrice: '₹380',
      gradientFrom: 'from-green-400',
      gradientTo: 'to-green-600',
    },
    {
      id: '5',
      userId: 'user5',
      userName: 'Anjali Patel',
      userInitial: 'A',
      userAvatar: 'AP',
      lastMessage: 'Thanks for the book! Really helpful',
      timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      unreadCount: 0,
      isOnline: false,
      bookTitle: 'Discrete Mathematics',
      bookPrice: '₹320',
      gradientFrom: 'from-yellow-400',
      gradientTo: 'to-yellow-600',
    },
    {
      id: '6',
      userId: 'user6',
      userName: 'Vikram Singh',
      userInitial: 'V',
      userAvatar: 'VS',
      lastMessage: 'Is the book in good condition?',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      unreadCount: 0,
      isOnline: false,
      bookTitle: 'Web Development Essentials',
      bookPrice: '₹400',
      gradientFrom: 'from-red-400',
      gradientTo: 'to-red-600',
    },
  ];

  // Mock messages for each conversation
  const mockMessagesMap: { [key: string]: Message[] } = {
    '1': [
      {
        id: 'm1',
        senderId: 'user1',
        senderName: 'Priya Sharma',
        content: 'Hi! I saw your listing for Database System Concepts',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm2',
        senderId: profile?.id || 'me',
        senderName: 'You',
        content: 'Yes! Great condition, barely used',
        timestamp: new Date(Date.now() - 25 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm3',
        senderId: 'system',
        senderName: 'System',
        content: 'Exchange request sent',
        timestamp: new Date(Date.now() - 20 * 60 * 1000),
        isRead: true,
        type: 'system',
      },
      {
        id: 'm4',
        senderId: 'user1',
        senderName: 'Priya Sharma',
        content: 'Perfect! Can we meet this weekend?',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm5',
        senderId: profile?.id || 'me',
        senderName: 'You',
        content: 'Saturday afternoon works for me. How about 3 PM at the cafe near campus?',
        timestamp: new Date(Date.now() - 10 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm6',
        senderId: 'user1',
        senderName: 'Priya Sharma',
        content: 'Great! Sounds perfect',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm7',
        senderId: 'user1',
        senderName: 'Priya Sharma',
        content: 'Are you still interested in the database book?',
        timestamp: new Date(Date.now() - 2 * 60 * 1000),
        isRead: false,
        type: 'text',
      },
      {
        id: 'm8',
        senderId: 'user1',
        senderName: 'Priya Sharma',
        content: 'Just confirming for Saturday',
        timestamp: new Date(Date.now() - 1 * 60 * 1000),
        isRead: false,
        type: 'text',
      },
    ],
    '2': [
      {
        id: 'm1',
        senderId: 'user2',
        senderName: 'Arjun Mehta',
        content: 'Hey, I\'m interested in the Algorithms book',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm2',
        senderId: profile?.id || 'me',
        senderName: 'You',
        content: 'Hi Arjun! Yes, it\'s available',
        timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm3',
        senderId: 'user2',
        senderName: 'Arjun Mehta',
        content: 'What\'s the condition like?',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm4',
        senderId: profile?.id || 'me',
        senderName: 'You',
        content: 'Excellent condition, no markings or damage',
        timestamp: new Date(Date.now() - 45 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm5',
        senderId: 'user2',
        senderName: 'Arjun Mehta',
        content: 'Thanks for the quick response!',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
    ],
    '3': [
      {
        id: 'm1',
        senderId: 'user3',
        senderName: 'Neha Gupta',
        content: 'Hi! I have the Data Structures book you\'re looking for',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm2',
        senderId: profile?.id || 'me',
        senderName: 'You',
        content: 'Oh great! I\'ve been looking for it',
        timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm3',
        senderId: 'user3',
        senderName: 'Neha Gupta',
        content: 'When can we meet for the exchange?',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
        isRead: false,
        type: 'text',
      },
    ],
    '4': [
      {
        id: 'm1',
        senderId: 'user4',
        senderName: 'Rajesh Kumar',
        content: 'Hi, interested in your Operating Systems book',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm2',
        senderId: profile?.id || 'me',
        senderName: 'You',
        content: 'Hi! Yes, it\'s still available',
        timestamp: new Date(Date.now() - 5.5 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm3',
        senderId: 'user4',
        senderName: 'Rajesh Kumar',
        content: 'Can we meet tomorrow evening?',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm4',
        senderId: profile?.id || 'me',
        senderName: 'You',
        content: 'Sure! How about 6 PM?',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm5',
        senderId: 'user4',
        senderName: 'Rajesh Kumar',
        content: 'Perfect! See you tomorrow',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
    ],
    '5': [
      {
        id: 'm1',
        senderId: 'user5',
        senderName: 'Anjali Patel',
        content: 'Thanks for the book! Really helpful',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm2',
        senderId: profile?.id || 'me',
        senderName: 'You',
        content: 'Happy to help! Glad you\'re enjoying it',
        timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
    ],
    '6': [
      {
        id: 'm1',
        senderId: 'user6',
        senderName: 'Vikram Singh',
        content: 'Hi, is the Web Development book available?',
        timestamp: new Date(Date.now() - 2.5 * 24 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm2',
        senderId: profile?.id || 'me',
        senderName: 'You',
        content: 'Yes! It\'s in perfect condition',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        isRead: true,
        type: 'text',
      },
      {
        id: 'm3',
        senderId: 'user6',
        senderName: 'Vikram Singh',
        content: 'Is the book in good condition?',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        isRead: false,
        type: 'text',
      },
    ],
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [selectedConversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const formatMessageTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const formatLastSeenTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const handleSendMessage = () => {
    if (messageText.trim() && selectedConversation) {
      setMessageText('');
      scrollToBottom();
    }
  };

  const selectedConvData = selectedConversation
    ? mockConversations.find((c) => c.id === selectedConversation)
    : null;
  const selectedMessages = selectedConversation ? mockMessagesMap[selectedConversation] : [];

  const filteredConversations = mockConversations.filter((conv) =>
    conv.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.bookTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const showChatArea = !isMobileView || selectedConversation;
  const showConversationList = !isMobileView || !selectedConversation;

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

          {/* Conversation List */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.map((conversation) => (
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
                        {formatTime(conversation.timestamp)}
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
                  {conversation.unreadCount > 0 && (
                    <div className="flex-shrink-0 ml-2">
                      <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {conversation.unreadCount}
                      </div>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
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
                      {selectedConvData.isOnline
                        ? 'Online'
                        : `Last seen ${formatLastSeenTime(selectedConvData.timestamp)}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400">
                  <Phone className="w-5 h-5" />
                </button>
                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400">
                  <Video className="w-5 h-5" />
                </button>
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
              <p className="text-lg font-bold text-primary-600 dark:text-primary-400">
                {selectedConvData.bookPrice}
              </p>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-gray-50 dark:bg-gray-900/50">
            {/* Today Separator */}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2">Today</span>
              <div className="flex-1 h-px bg-gray-300 dark:bg-gray-600"></div>
            </div>

            {/* Messages */}
            {selectedMessages.map((message, index) => {
              const isCurrentUser = message.senderId === profile?.id || message.senderId === 'me';

              if (message.type === 'system') {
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
                      <span>{formatMessageTime(message.timestamp)}</span>
                      {isCurrentUser && message.isRead && (
                        <CheckCheck className="w-4 h-4" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 sm:p-5">
            <div className="flex items-end gap-3">
              {/* Attachment Button */}
              <button className="flex-shrink-0 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-400">
                <Paperclip className="w-5 h-5" />
              </button>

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
                className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              />

              {/* Send Button */}
              <button
                onClick={handleSendMessage}
                className="flex-shrink-0 p-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors flex items-center justify-center"
              >
                <Send className="w-5 h-5" />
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
