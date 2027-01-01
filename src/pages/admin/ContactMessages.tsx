import React, { useDeferredValue, useState } from 'react';
import { Mail, Trash2, Eye, RefreshCw, Loader2, MailOpen, CheckCheck, Clock, Search } from 'lucide-react';
import { keepPreviousData, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import TablePagination from '../../components/ui/TablePagination';
import type { ContactMessage, PaginatedResponse } from '../../types';

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  unread: {
    label: 'Belum Dibaca',
    color: 'bg-champagne-gold/20 text-on-surface border-champagne-gold/40',
    icon: <Mail className="w-3 h-3" />,
  },
  read: {
    label: 'Sudah Dibaca',
    color: 'bg-surface-subtle text-on-surface-muted border-outline-subtle',
    icon: <MailOpen className="w-3 h-3" />,
  },
  replied: {
    label: 'Sudah Dibalas',
    color: 'bg-primary-tint text-primary border-primary-border',
    icon: <CheckCheck className="w-3 h-3" />,
  },
};

export default function ContactMessages() {
  const queryClient = useQueryClient();
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const search = useDeferredValue(searchTerm);

  const { data: messagesData, isLoading } = useQuery<PaginatedResponse<ContactMessage>>({
    queryKey: ['admin-messages', filterStatus, search, page, perPage],
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const response = await api.get('/contact-messages', {
        params: { status: filterStatus, search: search || undefined, page, per_page: perPage },
      });
      return response.data;
    },
  });

  const { data: unreadCountData } = useQuery<number>({
    queryKey: ['admin-messages-unread-count'],
    queryFn: async () => {
      const response = await api.get('/contact-messages/unread-count');
      return response.data.count;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.patch(`/contact-messages/${id}/status`, { status }),
    onSuccess: (res) => {
      setSelectedMessage(res.data.data ?? res.data);
      queryClient.invalidateQueries({ queryKey: ['admin-messages'] });
      queryClient.invalidateQueries({ queryKey: ['admin-messages-unread-count'] });
    },
  });

  const viewMutation = useMutation({
    mutationFn: (id: number) => api.get(`/contact-messages/${id}`),
    onSuccess: (res) => {
      setSelectedMessage(res.data);
      queryClient.invalidateQueries({ queryKey: ['admin-messages'] });
      queryClient.invalidateQueries({ queryKey: ['admin-messages-unread-count'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/contact-messages/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-messages'] });
      queryClient.invalidateQueries({ queryKey: ['admin-messages-unread-count'] });
      setSelectedMessage(null);
    },
  });

  const handleView = (msg: ContactMessage) => {
    if (msg.status === 'unread') {
      viewMutation.mutate(msg.id);
    } else {
      setSelectedMessage(msg);
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm('Hapus pesan ini secara permanen?')) return;
    deleteMutation.mutate(id);
  };

  const messages = messagesData?.data ?? [];
  const meta = messagesData?.meta;
  const unreadCount = unreadCountData || 0;
  const isDeleting = deleteMutation.isPending;

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-outline-subtle pb-6">
        <div>
          <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
            Pusat Pesan Kontak
          </h1>
          <p className="text-sm text-on-surface-muted mt-1">
            Kelola aspirasi, pertanyaan, dan masukan dari pengunjung portal
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {unreadCount > 0 && (
            <div className="flex items-center gap-2 bg-primary text-on-primary px-4 py-1.5 rounded-full text-xs font-medium">
              <span className="w-1.5 h-1.5 bg-champagne-gold rounded-full" />
              {unreadCount} Pesan Baru
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              queryClient.invalidateQueries({ queryKey: ['admin-messages'] });
              queryClient.invalidateQueries({ queryKey: ['admin-messages-unread-count'] });
            }}
            className="p-2.5 bg-surface border border-outline-subtle rounded-full text-on-surface-muted hover:text-primary transition-colors"
            title="Refresh Pesan"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-[360px] flex flex-col gap-4">
          <div className="bg-surface border border-outline-subtle rounded-2xl p-4 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari pengirim..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 bg-surface-subtle/50 border border-outline-subtle rounded-full text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {['all', 'unread', 'read', 'replied'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setFilterStatus(s);
                    setPage(1);
                  }}
                  className={`py-2 rounded-full text-xs font-medium transition-colors border ${
                    filterStatus === s
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-subtle/50 text-on-surface-muted border-outline-subtle hover:text-on-surface'
                  }`}
                >
                  {s === 'all' ? 'Semua' : statusConfig[s]?.label.split(' ')[1]}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-outline-subtle rounded-2xl overflow-hidden flex-1 min-h-[460px]">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                <p className="text-xs font-medium text-on-surface-muted">Memuat pesan...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-on-surface-muted text-center px-6">
                <Mail className="w-10 h-10 opacity-25 mb-3" />
                <p className="text-sm font-medium">Tidak ada pesan ditemukan</p>
              </div>
            ) : (
              <div className="divide-y divide-outline-subtle max-h-[560px] overflow-y-auto custom-scrollbar">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    onClick={() => handleView(msg)}
                    className={`p-4 cursor-pointer transition-colors hover:bg-surface-subtle/50 relative ${
                      selectedMessage?.id === msg.id ? 'bg-primary-tint/50' : ''
                    }`}
                  >
                    {selectedMessage?.id === msg.id && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                    )}
                    <div className="flex justify-between items-start mb-1">
                      <span
                        className={`text-sm truncate ${
                          msg.status === 'unread' ? 'font-semibold text-on-surface' : 'text-on-surface-muted'
                        }`}
                      >
                        {msg.name}
                      </span>
                      <span className="text-[11px] text-on-surface-muted whitespace-nowrap ml-2 tabular-nums">
                        {new Date(msg.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-muted truncate">{msg.subject || 'Tanpa Subjek'}</p>

                    <div className="mt-2.5 flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-medium ${
                          statusConfig[msg.status]?.color
                        }`}
                      >
                        {statusConfig[msg.status]?.icon}
                        {statusConfig[msg.status]?.label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {meta && meta.total > 0 && (
            <TablePagination
              currentPage={meta.current_page}
              lastPage={meta.last_page}
              total={meta.total}
              perPage={perPage}
              onPageChange={setPage}
              onPerPageChange={setPerPage}
            />
          )}
        </div>

        <div className="flex-1">
          {selectedMessage ? (
            <div className="bg-surface border border-outline-subtle rounded-2xl overflow-hidden flex flex-col h-full">
              <div className="p-6 border-b border-outline-subtle flex justify-between items-start gap-4">
                <div className="space-y-2 max-w-2xl">
                  <h2 className="font-title text-lg font-semibold text-on-surface">
                    {selectedMessage.subject || '(Tanpa Subjek)'}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-primary">{selectedMessage.name}</span>
                    <span className="text-on-surface-muted">•</span>
                    <span className="text-on-surface-muted">{selectedMessage.email}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-on-surface-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(selectedMessage.created_at).toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(selectedMessage.id)}
                  disabled={isDeleting}
                  className="p-2.5 text-on-surface-muted hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  title="Hapus Pesan"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 flex-1 bg-surface-subtle/30">
                <div className="bg-surface border border-outline-subtle rounded-xl p-6 text-on-surface text-sm leading-relaxed whitespace-pre-wrap min-h-[260px]">
                  {selectedMessage.message}
                </div>
              </div>

              <div className="p-6 border-t border-outline-subtle bg-surface flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject || 'Pesan Anda'}`)}`}
                  className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-on-primary px-6 py-2.5 rounded-full text-xs font-semibold transition-colors"
                >
                  <Mail className="w-4 h-4" /> Balas Pesan
                </a>

                <div className="flex items-center gap-2 sm:ml-auto">
                  {selectedMessage.status !== 'replied' && (
                    <button
                      type="button"
                      onClick={() =>
                        updateStatusMutation.mutate({ id: selectedMessage.id, status: 'replied' })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface border border-outline-subtle text-on-surface rounded-full text-xs font-medium hover:bg-primary-tint hover:text-primary transition-colors"
                    >
                      <CheckCheck className="w-3.5 h-3.5 text-primary" /> Tandai Dibalas
                    </button>
                  )}
                  {selectedMessage.status !== 'unread' && (
                    <button
                      type="button"
                      onClick={() =>
                        updateStatusMutation.mutate({ id: selectedMessage.id, status: 'unread' })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface border border-outline-subtle text-on-surface rounded-full text-xs font-medium hover:bg-surface-subtle transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" /> Belum Baca
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface border border-outline-subtle rounded-2xl flex flex-col items-center justify-center py-36 text-center px-8 h-full">
              <div className="w-16 h-16 bg-surface-subtle rounded-full flex items-center justify-center mb-4">
                <Eye className="w-7 h-7 text-on-surface-muted/40" />
              </div>
              <h3 className="font-title text-base font-semibold text-on-surface">Pilih Pesan</h3>
              <p className="text-sm text-on-surface-muted mt-1 max-w-xs">
                Pilih pesan dari daftar di samping untuk melihat isi lengkap dan membalasnya.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
