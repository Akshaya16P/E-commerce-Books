import { useEffect, useState, useCallback } from 'react';
import { supabase } from './supabase';
import type { Profile, College, Department, Book, SemesterPack, BookRequest, Conversation, Message, Notification, Transaction, Review } from './types';

// Reusable hook for Supabase queries with loading/error states
export function useQuery<T>(
  queryFn: () => Promise<{ data: T | null; error: { message: string } | null }>,
  deps: unknown[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: result, error: err } = await queryFn();
    if (err) setError(err.message);
    else setData(result);
    setLoading(false);
  }, deps);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

export async function fetchColleges(): Promise<College[]> {
  const { data, error } = await supabase.from('colleges').select('*').order('name');
  if (error) throw error;
  return data || [];
}

export async function fetchDepartments(collegeId?: string): Promise<Department[]> {
  let query = supabase.from('departments').select('*').order('name');
  if (collegeId) query = query.eq('college_id', collegeId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchBooks(filters?: {
  college?: string;
  department?: string;
  semester?: number;
  condition?: string;
  listingType?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{ books: Book[]; total: number }> {
  let query = supabase
    .from('books')
    .select('*, seller:profiles(*), college:colleges(*), department:departments(*), images:book_images(*)', { count: 'exact' })
    .is('deleted_at', null)
    .eq('is_available', true)
    .order('created_at', { ascending: false });

  if (filters?.college) query = query.eq('college_id', filters.college);
  if (filters?.department) query = query.eq('department_id', filters.department);
  if (filters?.semester) query = query.eq('semester', filters.semester);
  if (filters?.condition) query = query.eq('condition', filters.condition);
  if (filters?.listingType) query = query.eq('listing_type', filters.listingType);
  if (filters?.search) {
    query = query.or(`title.ilike.%${filters.search}%,author.ilike.%${filters.search}%,subject.ilike.%${filters.search}%`);
  }
  if (filters?.limit) query = query.limit(filters.limit);
  if (filters?.offset) query = query.range(filters.offset, filters.offset + (filters.limit || 20) - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  return { books: (data as Book[]) || [], total: count || 0 };
}

export async function fetchBookById(id: string): Promise<Book | null> {
  const { data, error } = await supabase
    .from('books')
    .select('*, seller:profiles(*), college:colleges(*), department:departments(*), images:book_images(*)')
    .eq('id', id)
    .is('deleted_at', null)
    .maybeSingle();
  if (error) throw error;
  return data as Book | null;
}

export async function fetchUserBooks(userId: string): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select('*, images:book_images(*)')
    .eq('seller_id', userId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as Book[]) || [];
}

export async function fetchSavedBooks(userId: string): Promise<Book[]> {
  const { data, error } = await supabase
    .from('bookmarks')
    .select('book:books(*, seller:profiles(*), images:book_images(*))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data?.map((d: any) => d.book).filter(Boolean) as Book[]) || [];
}

export async function toggleBookmark(userId: string, bookId: string): Promise<boolean> {
  const { data: existing } = await supabase
    .from('bookmarks')
    .select('id')
    .eq('user_id', userId)
    .eq('book_id', bookId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase.from('bookmarks').delete().eq('id', existing.id);
    if (error) throw error;
    return false;
  } else {
    const { error } = await supabase.from('bookmarks').insert({ user_id: userId, book_id: bookId });
    if (error) throw error;
    return true;
  }
}

export async function checkIsSaved(userId: string, bookId: string): Promise<boolean> {
  const { data } = await supabase
    .from('bookmarks')
    .select('id')
    .eq('user_id', userId)
    .eq('book_id', bookId)
    .maybeSingle();
  return !!data;
}

export async function insertBook(book: Partial<Book>): Promise<Book> {
  const { data, error } = await supabase.from('books').insert(book).select().single();
  if (error) throw error;
  return data as Book;
}

export async function updateBook(id: string, updates: Partial<Book>): Promise<Book> {
  const { data, error } = await supabase.from('books').update(updates).eq('id', id).select().single();
  if (error) throw error;
  return data as Book;
}

export async function softDeleteBook(id: string): Promise<void> {
  const { error } = await supabase.from('books').update({ deleted_at: new Date().toISOString(), is_available: false }).eq('id', id);
  if (error) throw error;
}

export async function fetchSemesterPacks(filters?: {
  department?: string;
  semester?: number;
}): Promise<SemesterPack[]> {
  let query = supabase
    .from('semester_packs')
    .select('*, seller:profiles(*), college:colleges(*), department:departments(*), pack_books:semester_pack_books(*)')
    .is('deleted_at', null)
    .eq('is_available', true)
    .order('created_at', { ascending: false });

  if (filters?.department) query = query.eq('department_id', filters.department);
  if (filters?.semester) query = query.eq('semester', filters.semester);

  const { data, error } = await query;
  if (error) throw error;
  return (data as SemesterPack[]) || [];
}

export async function fetchBookRequests(filters?: {
  department?: string;
  semester?: number;
  requesterId?: string;
}): Promise<BookRequest[]> {
  let query = supabase
    .from('book_requests')
    .select('*, requester:profiles(*), college:colleges(*), department:departments(*)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (filters?.department) query = query.eq('department_id', filters.department);
  if (filters?.semester) query = query.eq('semester', filters.semester);
  if (filters?.requesterId) query = query.eq('requester_id', filters.requesterId);

  const { data, error } = await query;
  if (error) throw error;
  return (data as BookRequest[]) || [];
}

export async function insertBookRequest(req: Partial<BookRequest>): Promise<BookRequest> {
  const { data, error } = await supabase.from('book_requests').insert(req).select().single();
  if (error) throw error;
  return data as BookRequest;
}

export async function fetchConversations(userId: string): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from('conversation_participants')
    .select('conversation:conversations(*, book:books(*), participants:conversation_participants(profile:profiles(*)), last_message:messages(content, created_at, sender_id))')
    .eq('user_id', userId)
    .order('conversation(updated_at)', { ascending: false });
  if (error) throw error;
  return (data?.map((d: any) => d.conversation).filter(Boolean) as Conversation[]) || [];
}

export async function fetchMessages(conversationId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*, sender:profiles(*)')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data as Message[]) || [];
}

export async function sendMessage(conversationId: string, senderId: string, content: string): Promise<Message> {
  const { data, error } = await supabase
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: senderId, content })
    .select('*, sender:profiles(*)')
    .single();
  if (error) throw error;
  return data as Message;
}

export async function createConversation(participantIds: string[], bookId?: string): Promise<Conversation> {
  const { data: conv, error: convError } = await supabase
    .from('conversations')
    .insert({ book_id: bookId || null })
    .select()
    .single();
  if (convError) throw convError;

  const participants = participantIds.map(uid => ({
    conversation_id: conv.id,
    user_id: uid,
  }));
  const { error: pError } = await supabase.from('conversation_participants').insert(participants);
  if (pError) throw pError;

  return conv as Conversation;
}

export async function fetchNotifications(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as Notification[]) || [];
}

export async function markNotificationRead(id: string): Promise<void> {
  const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
  if (error) throw error;
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const { error } = await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false);
  if (error) throw error;
}

export async function fetchUnreadNotificationCount(userId: string): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  if (error) throw error;
  return count || 0;
}

export async function fetchTransactions(userId: string): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*, book:books(*), buyer:profiles!transactions_buyer_id_fkey(*), seller:profiles!transactions_seller_id_fkey(*)')
    .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as Transaction[]) || [];
}

export async function fetchReviews(userId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, reviewer:profiles(*)')
    .eq('reviewee_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as Review[]) || [];
}

export async function fetchProfile(usernameOrId: string): Promise<Profile | null> {
  const isUuid = usernameOrId.length > 20;
  const query = isUuid
    ? supabase.from('profiles').select('*, college:colleges(*), department:departments(*)').eq('id', usernameOrId).maybeSingle()
    : supabase.from('profiles').select('*, college:colleges(*), department:departments(*)').eq('username', usernameOrId).maybeSingle();
  const { data, error } = await query;
  if (error) throw error;
  return data as Profile | null;
}

export async function updateProfile(id: string, updates: Partial<Profile>): Promise<Profile> {
  const { data, error } = await supabase.from('profiles').update(updates).eq('id', id).select('*, college:colleges(*), department:departments(*)').single();
  if (error) throw error;
  return data as Profile;
}

export async function insertReport(report: Partial<Report>): Promise<Report> {
  const { data, error } = await supabase.from('reports').insert(report).select().single();
  if (error) throw error;
  return data as Report;
}

export function getConditionColor(condition: string): string {
  switch (condition) {
    case 'new': return 'badge-success';
    case 'like_new': return 'badge-accent';
    case 'good': return 'badge-primary';
    case 'fair': return 'badge-warning';
    case 'poor': return 'badge-error';
    default: return 'badge-primary';
  }
}

export function getConditionLabel(condition: string): string {
  switch (condition) {
    case 'new': return 'New';
    case 'like_new': return 'Like New';
    case 'good': return 'Good';
    case 'fair': return 'Fair';
    case 'poor': return 'Poor';
    default: return condition;
  }
}

export function getTrustColor(level: string): string {
  switch (level) {
    case 'bronze': return 'text-amber-700 dark:text-amber-400';
    case 'silver': return 'text-gray-400 dark:text-gray-300';
    case 'gold': return 'text-yellow-500 dark:text-yellow-400';
    case 'platinum': return 'text-cyan-500 dark:text-cyan-400';
    default: return 'text-gray-500';
  }
}

export function getTrustBg(level: string): string {
  switch (level) {
    case 'bronze': return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
    case 'silver': return 'bg-gray-200 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300';
    case 'gold': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300';
    case 'platinum': return 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300';
    default: return 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400';
  }
}

export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  if (diffDay < 30) return `${Math.floor(diffDay / 7)}w ago`;
  return date.toLocaleDateString();
}

export function formatPrice(price: number): string {
  return `₹${price.toLocaleString('en-IN')}`;
}
