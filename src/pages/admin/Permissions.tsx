import React, { useEffect } from 'react';
import { Info, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { useAuthStore } from '../../store/authStore';

export default function Permissions() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { isAdmin } = useAuthStore();

  const { data: matrix = {}, isLoading } = useQuery<Record<string, Record<string, boolean>>>({
    queryKey: ['admin-permissions'],
    queryFn: async () => {
      const response = await api.get('/permissions');
      return response.data.matrix;
    },
    enabled: isAdmin(),
  });

  useEffect(() => {
    if (!isAdmin()) {
      navigate('/admin/dashboard');
    }
  }, [isAdmin, navigate]);

  const roles = [
    { id: 'admin', name: 'Administrator', desc: 'Akses penuh ke semua fitur.', accent: 'bg-primary' },
    { id: 'editor', name: 'Editor', desc: 'Mengelola konten (Pos, Laman, Media).', accent: 'bg-champagne-gold' },
    { id: 'author', name: 'Penulis', desc: 'Menulis dan mengelola pos sendiri.', accent: 'bg-on-surface-muted' },
  ];

  const menuGroups = [
    {
      group: 'KONTEN',
      items: [
        { id: 'posts', label: 'Berita / Pos' },
        { id: 'pengumumans', label: 'Pengumuman' },
        { id: 'agendas', label: 'Agenda' },
        { id: 'videos', label: 'Video Kegiatan' },
        { id: 'media', label: 'Media Lab' },
        { id: 'pages', label: 'Laman Statis' },
      ],
    },
    {
      group: 'TAMPILAN',
      items: [
        { id: 'header', label: 'Header & Logo' },
        { id: 'hero', label: 'Spanduk Utama' },
      ],
    },
    {
      group: 'SISTEM',
      items: [
        { id: 'users', label: 'Manajemen Pengguna' },
        { id: 'permissions', label: 'Izin & Peran' },
        { id: 'settings', label: 'Pengaturan Global' },
      ],
    },
  ];

  const toggleMutation = useMutation({
    mutationFn: ({ role, menu, can_access }: { role: string; menu: string; can_access: boolean }) =>
      api.post('/permissions', { role, menu, can_access }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-permissions'] });
    },
    onError: () => alert('Gagal memperbarui izin.'),
  });

  const handleToggle = (role: string, menu: string, currentVal: boolean) => {
    if (role === 'admin') return;
    toggleMutation.mutate({ role, menu, can_access: !currentVal });
  };

  return (
    <div className="max-w-7xl space-y-6">
      <div className="border-b border-outline-subtle pb-6">
        <h1 className="font-headline text-2xl font-semibold text-on-surface tracking-tight">
          Izin &amp; Peran Pengguna
        </h1>
        <p className="text-sm text-on-surface-muted mt-1">
          Kelola hak akses menu dan otoritas fungsional untuk setiap level staf pesantren
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {roles.map((role) => (
          <div
            key={role.id}
            className="bg-surface border border-outline-subtle p-6 rounded-2xl shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] relative overflow-hidden"
          >
            <div className={`absolute top-0 left-0 w-1 h-full ${role.accent}`} />
            <h3 className="font-title font-semibold text-on-surface text-base mb-1.5">{role.name}</h3>
            <p className="text-xs text-on-surface-muted leading-relaxed">{role.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface border border-outline-subtle shadow-[0_8px_30px_-12px_rgba(29,29,31,0.05)] rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center flex flex-col items-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-primary" />
            <span className="text-on-surface-muted text-sm font-medium">Sinkronisasi matriks izin...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-subtle/60 border-b border-outline-subtle">
                <tr>
                  <th className="px-6 py-4 text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">
                    Modul / Navigasi
                  </th>
                  {roles.map((role) => (
                    <th
                      key={role.id}
                      className="px-6 py-4 text-center text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider"
                    >
                      {role.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle">
                {menuGroups.map((group) => (
                  <React.Fragment key={group.group}>
                    <tr className="bg-primary-tint/50">
                      <td colSpan={4} className="px-6 py-2.5 text-[11px] font-semibold text-primary tracking-wider">
                        {group.group}
                      </td>
                    </tr>
                    {group.items.map((item) => (
                      <tr key={item.id} className="hover:bg-surface-subtle/40 transition-colors">
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-on-surface">{item.label}</span>
                        </td>
                        {roles.map((role) => {
                          const hasPerm =
                            role.id === 'admin' ? true : matrix[item.id] ? matrix[item.id][role.id] : false;
                          return (
                            <td key={role.id} className="px-6 py-4 text-center">
                              <div className="flex justify-center">
                                <label className="relative inline-flex items-center cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={hasPerm}
                                    onChange={() => handleToggle(role.id, item.id, hasPerm)}
                                    className="sr-only peer"
                                    disabled={role.id === 'admin'}
                                  />
                                  <div
                                    className={`w-11 h-6 bg-surface-subtle border border-outline rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-outline after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${
                                      role.id === 'admin'
                                        ? 'peer-checked:bg-primary/40 opacity-50 cursor-not-allowed'
                                        : 'peer-checked:bg-primary peer-checked:border-primary'
                                    }`}
                                  />
                                </label>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-surface-subtle/70 border border-outline-subtle p-6 rounded-2xl flex items-start gap-4">
        <div className="bg-surface p-2.5 rounded-xl border border-outline-subtle text-primary shrink-0">
          <Info className="w-5 h-5" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-on-surface">Panduan Keamanan Akses</p>
          <ul className="text-xs text-on-surface-muted leading-relaxed space-y-1.5 list-disc pl-4 marker:text-primary">
            <li>Administrator (Master) memiliki akses penuh yang tidak dapat diubah.</li>
            <li>Perubahan izin berdampak langsung pada menu navigasi pengguna terkait.</li>
            <li>Status izin tersimpan otomatis setiap kali toggle diaktifkan atau dimatikan.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
