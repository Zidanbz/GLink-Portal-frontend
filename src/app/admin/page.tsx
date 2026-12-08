'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import {
  Settings,
  ArrowUpRight,
  Menu,
  LogOut,
  ChevronRight,
  Briefcase,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  FileText,
  CalendarDays,
  HardHat,
  Plus,
  Trash2,
  Edit2,
  Search,
  X
} from 'lucide-react';
import K3PersonnelEditor from '@/components/K3PersonnelEditor';
import { DEFAULT_FORM_LABELS, EDITABLE_HEADERS } from '@/lib/form-labels';
import { useAppConfig } from '@/lib/useAppConfig';
import { AppConfig, DEFAULT_APP_CONFIG, AtasanItem, JsaPresetItem } from '@/lib/config';

const HEADER_LABELS: Record<string, string> = {
  document_title: 'Judul formulir', section_karyawan: 'Bagian identitas karyawan',
  section_detail: 'Bagian detail pengajuan', section_periode: 'Bagian periode tanggal',
  section_atasan: 'Bagian atasan / pelimpahan tugas', section_lampiran: 'Bagian lampiran',
  section_ttd: 'Bagian tanda tangan', section_kategori: 'Bagian jenis pengajuan',
  section_penerima: 'Nama penerima tugas', section_jadwal: 'Tanggal mulai dinas',
  section_pemberi: 'Nama pemberi tugas', section_anggaran: 'Bagian anggaran',
  section_itinerary: 'Bagian agenda perjalanan', section_a: 'Bagian klasifikasi pekerjaan',
  section_b: 'Bagian informasi pekerjaan', section_c: 'Bagian perlengkapan kerja',
  section_d: 'Bagian analisis keselamatan', section_e: 'Bagian peralatan keselamatan',
  section_f: 'Bagian tanda tangan', no_dok: 'Nomor dokumen awal', no_rev: 'Nomor revisi awal',
};

type FeatureType = 'izin' | 'cuti' | 'dinas' | 'pekerjaan';
type TabType = 'umum' | 'headers' | 'atasan' | 'jsa' | 'kategori' | 'k3';

const HEADER_ITEM = { id: 'headers', label: 'Header & Label Field', description: 'Sesuaikan judul dan label pada formulir fitur ini.' } as const;
const ATASAN_ITEM = { id: 'atasan', label: 'Atasan & Penyetuju', description: 'Daftar atasan digunakan bersama oleh pengajuan izin, cuti, dan dinas.' } as const;
const NAV_GROUPS = [
  { id: 'izin', label: 'Pengajuan Izin', icon: FileText, items: [HEADER_ITEM, { id: 'kategori', label: 'Jenis Izin', description: 'Kelola pilihan jenis izin karyawan.' }, ATASAN_ITEM] },
  { id: 'cuti', label: 'Pengajuan Cuti', icon: CalendarDays, items: [HEADER_ITEM, { id: 'kategori', label: 'Jenis Cuti', description: 'Kelola pilihan kategori cuti karyawan.' }, ATASAN_ITEM] },
  { id: 'dinas', label: 'Pengajuan Dinas', icon: Briefcase, items: [HEADER_ITEM, ATASAN_ITEM] },
  { id: 'pekerjaan', label: 'Izin Pekerjaan / K3', icon: HardHat, items: [HEADER_ITEM, { id: 'jsa', label: 'Aktivitas JSA', description: 'Kelola aktivitas, potensi bahaya, dan langkah aman.' }, { id: 'k3', label: 'Pejabat & Dokumen K3', description: 'Kelola data awal petugas dan informasi dokumen pekerjaan.' }] },
] as const;

export default function AdminPanelPage() {
  const { config: serverConfig, loading, saving, loadError, updateConfig } = useAppConfig();
  const menuDialog = useRef<HTMLDialogElement>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('headers');
  const [activeFeature, setActiveFeature] = useState<FeatureType>('izin');
  const [draft, setDraft] = useState<AppConfig | null>(null);
  const localConfig = draft ?? serverConfig;
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const editConfig = (update: React.SetStateAction<AppConfig>) => {
    setDraft(prev => typeof update === 'function' ? update(prev ?? serverConfig) : update);
  };

  // Search filter states
  const [searchAtasan, setSearchAtasan] = useState('');
  const [searchJsa, setSearchJsa] = useState('');

  // Modals for adding/editing
  const [modalAtasan, setModalAtasan] = useState<{ isOpen: boolean; index: number | null; data: AtasanItem }>({
    isOpen: false,
    index: null,
    data: { nama: '', jabatan: '' }
  });

  const [modalJsa, setModalJsa] = useState<{ isOpen: boolean; index: number | null; data: JsaPresetItem }>({
    isOpen: false,
    index: null,
    data: { label: '', aktivitas: '', potensi_bahaya: '', langkah_aman: '' }
  });

  const [newJenisIzin, setNewJenisIzin] = useState('');
  const [newJenisCuti, setNewJenisCuti] = useState<{ key: string; desc: string }>({ key: '', desc: '' });

  // Handle Save
  const handleSave = async () => {
    if (loading || loadError || saving) return;
    setStatusMessage(null);
    const result = await updateConfig(localConfig);
    if (result.success) {
      setDraft(null);
      setStatusMessage({ type: 'success', text: 'Perubahan konfigurasi berhasil disimpan ke sistem!' });
    } else {
      setStatusMessage({ type: 'error', text: result.message || 'Gagal menyimpan perubahan.' });
    }
    setTimeout(() => setStatusMessage(null), 4000);
  };

  // Handle Reset
  const handleReset = () => {
    if (window.confirm('Apakah Anda yakin ingin mengembalikan seluruh header dan dropdown ke pengaturan awal (default pabrik)?')) {
      editConfig(JSON.parse(JSON.stringify(DEFAULT_APP_CONFIG)));
      setStatusMessage({ type: 'success', text: 'Konfigurasi telah direset ke default. Klik "Simpan Perubahan" untuk menerapkan permanen.' });
      setTimeout(() => setStatusMessage(null), 5000);
    }
  };

  // ATASAN Handlers
  const handleSaveAtasanModal = () => {
    if (!modalAtasan.data.nama.trim() || !modalAtasan.data.jabatan.trim()) {
      alert('Nama dan jabatan atasan wajib diisi.');
      return;
    }
    if (localConfig.dropdowns.daftar_atasan.some((x, i) => i !== modalAtasan.index && x.nama.toLowerCase() === modalAtasan.data.nama.trim().toLowerCase())) { alert('Nama atasan sudah ada.'); return; }
    editConfig(prev => {
      const list = [...prev.dropdowns.daftar_atasan];
      if (modalAtasan.index !== null) {
        list[modalAtasan.index] = { ...modalAtasan.data };
      } else {
        list.push({ ...modalAtasan.data });
      }
      return {
        ...prev,
        dropdowns: { ...prev.dropdowns, daftar_atasan: list }
      };
    });
    setModalAtasan({ isOpen: false, index: null, data: { nama: '', jabatan: '' } });
  };

  const handleDeleteAtasan = (idx: number) => {
    if (window.confirm(`Hapus atasan "${localConfig.dropdowns.daftar_atasan[idx]?.nama}" dari dropdown?`)) {
      editConfig(prev => ({
        ...prev,
        dropdowns: {
          ...prev.dropdowns,
          daftar_atasan: prev.dropdowns.daftar_atasan.filter((_, i) => i !== idx)
        }
      }));
    }
  };

  // JSA Handlers
  const handleSaveJsaModal = () => {
    if (!modalJsa.data.aktivitas.trim()) {
      alert('Nama aktivitas JSA wajib diisi.');
      return;
    }
    if (localConfig.dropdowns.jsa_presets.some((x, i) => i !== modalJsa.index && x.aktivitas.toLowerCase() === modalJsa.data.aktivitas.trim().toLowerCase())) { alert('Aktivitas JSA sudah ada.'); return; }
    const label = modalJsa.data.label.trim() || modalJsa.data.aktivitas.trim();
    editConfig(prev => {
      const list = [...prev.dropdowns.jsa_presets];
      if (modalJsa.index !== null) {
        list[modalJsa.index] = { ...modalJsa.data, label };
      } else {
        list.push({ ...modalJsa.data, label });
      }
      return {
        ...prev,
        dropdowns: { ...prev.dropdowns, jsa_presets: list }
      };
    });
    setModalJsa({ isOpen: false, index: null, data: { label: '', aktivitas: '', potensi_bahaya: '', langkah_aman: '' } });
  };

  const handleDeleteJsa = (idx: number) => {
    if (window.confirm(`Hapus aktivitas JSA "${localConfig.dropdowns.jsa_presets[idx]?.label}" dari dropdown?`)) {
      editConfig(prev => ({
        ...prev,
        dropdowns: {
          ...prev.dropdowns,
          jsa_presets: prev.dropdowns.jsa_presets.filter((_, i) => i !== idx)
        }
      }));
    }
  };

  // Jenis Izin & Cuti Handlers
  const handleAddJenisIzin = () => {
    if (!newJenisIzin.trim()) return;
    if (localConfig.dropdowns.jenis_izin.includes(newJenisIzin.trim())) {
      alert('Jenis izin ini sudah ada.');
      return;
    }
    editConfig(prev => ({
      ...prev,
      dropdowns: {
        ...prev.dropdowns,
        jenis_izin: [...prev.dropdowns.jenis_izin, newJenisIzin.trim()]
      }
    }));
    setNewJenisIzin('');
  };

  const handleDeleteJenisIzin = (name: string) => {
    if (window.confirm(`Hapus jenis izin "${name}"?`)) {
      editConfig(prev => ({
        ...prev,
        dropdowns: {
          ...prev.dropdowns,
          jenis_izin: prev.dropdowns.jenis_izin.filter(x => x !== name)
        }
      }));
    }
  };

  const handleAddJenisCuti = () => {
    if (!newJenisCuti.key.trim()) return;
    if (localConfig.dropdowns.jenis_cuti.some(x => x.key.toLowerCase() === newJenisCuti.key.trim().toLowerCase())) { alert('Jenis cuti sudah ada.'); return; }
    editConfig(prev => ({
      ...prev,
      dropdowns: {
        ...prev.dropdowns,
        jenis_cuti: [
          ...prev.dropdowns.jenis_cuti,
          { key: newJenisCuti.key.trim(), desc: newJenisCuti.desc.trim() || 'Kategori hak cuti' }
        ]
      }
    }));
    setNewJenisCuti({ key: '', desc: '' });
  };

  const handleDeleteJenisCuti = (idx: number) => {
    if (window.confirm(`Hapus jenis cuti "${localConfig.dropdowns.jenis_cuti[idx]?.key}"?`)) {
      editConfig(prev => ({
        ...prev,
        dropdowns: {
          ...prev.dropdowns,
          jenis_cuti: prev.dropdowns.jenis_cuti.filter((_, i) => i !== idx)
        }
      }));
    }
  };

  const filteredAtasan = localConfig.dropdowns.daftar_atasan.filter(a =>
    a.nama.toLowerCase().includes(searchAtasan.toLowerCase()) ||
    a.jabatan.toLowerCase().includes(searchAtasan.toLowerCase())
  );

  const filteredJsa = localConfig.dropdowns.jsa_presets.filter(j =>
    j.label.toLowerCase().includes(searchJsa.toLowerCase()) ||
    j.aktivitas.toLowerCase().includes(searchJsa.toLowerCase())
  );

  const currentGroup = NAV_GROUPS.find(group => group.id === activeFeature)!;
  const currentItem = activeTab === 'umum'
    ? { label: 'Pengaturan Portal', description: 'Kelola nama dan subjudul portal karyawan.' }
    : currentGroup.items.find(item => item.id === activeTab)!;
  const handleLogout = async () => {
    if (draft && !window.confirm('Perubahan belum disimpan. Keluar dari panel admin?')) return;
    setLoggingOut(true);
    try {
      const response = await fetch('/api/admin/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Logout gagal');
      window.location.replace('/admin/login');
    } catch {
      setStatusMessage({ type: 'error', text: 'Belum dapat keluar. Silakan coba lagi.' });
      setLoggingOut(false);
    }
  };
  const sidebarContent = <>
    <div className="flex items-center gap-3 px-6 py-7 border-b border-white/10">
      <div role="img" aria-label="Logo Globallink" className="size-10 shrink-0 rounded-xl bg-white bg-[url('/logo-mark.png')] bg-center bg-contain bg-no-repeat border-4 border-white" />
      <div><p className="text-white font-bold tracking-tight">GLink Portal</p><p className="text-xs text-slate-400 mt-0.5">Administrator</p></div>
    </div>
    <div className="p-4 flex-1 overflow-y-auto">
      <button type="button" aria-current={activeTab === 'umum' ? 'page' : undefined} onClick={() => { setActiveTab('umum'); menuDialog.current?.close(); }} className={`w-full flex items-center gap-3 rounded-xl px-3 py-3 mb-6 text-sm font-medium ${activeTab === 'umum' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}><Settings className="size-4" />Pengaturan Portal</button>
      <p className="px-3 text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase mb-3">Fitur pengajuan</p>
      <nav aria-label="Menu pengaturan admin" className="space-y-2">
        {NAV_GROUPS.map(group => {
          const Icon = group.icon;
          const expanded = activeTab !== 'umum' && activeFeature === group.id;
          return <div key={group.id}>
            <button type="button" aria-expanded={expanded} aria-controls={`menu-${group.id}`} onClick={() => { setActiveFeature(group.id); setActiveTab('headers'); }} className={`w-full rounded-xl px-3 py-3 text-left text-sm font-semibold flex items-center gap-3 transition-colors ${expanded ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}><Icon className="size-4 shrink-0" /><span className="flex-1">{group.label}</span><ChevronRight className={`size-3.5 transition-transform ${expanded ? 'rotate-90' : ''}`} /></button>
            {expanded && <div id={`menu-${group.id}`} className="ml-5 mt-1 mb-3 pl-3 border-l border-white/15 space-y-1">
              {group.items.map(item => <button key={item.id} type="button" aria-current={activeTab === item.id ? 'page' : undefined} onClick={() => { setActiveFeature(group.id); setActiveTab(item.id); menuDialog.current?.close(); }} className={`w-full px-3 py-2.5 rounded-lg text-left text-xs font-medium transition-colors ${activeTab === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>{item.label}</button>)}
            </div>}
          </div>;
        })}
      </nav>
      <div className="mt-8 px-3 py-4 border-t border-white/10"><Link href="/" className="flex items-center gap-3 text-sm text-slate-400 hover:text-white"><ArrowUpRight className="size-4" />Buka portal karyawan</Link></div>
    </div>
    <div className="p-4 border-t border-white/10">
      <div className="flex items-center gap-3 px-3 mb-4"><span className="size-9 rounded-full bg-white/10 text-blue-200 flex items-center justify-center"><Settings className="size-4" /></span><div><p className="text-sm font-semibold text-white">Admin Globallink</p><p className="text-xs text-slate-400">Pengelola formulir</p></div></div>
      <button type="button" disabled={loggingOut || saving} onClick={handleLogout} className="flex items-center gap-3 w-full p-3 text-sm text-slate-300 hover:text-white hover:bg-white/5 rounded-xl disabled:opacity-50"><LogOut className="size-4" />{loggingOut ? 'Sedang keluar…' : 'Keluar akun'}</button>
    </div>
  </>;

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 lg:pl-72">
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-72 bg-[#101e38] flex-col z-40">{sidebarContent}</aside>
      <dialog ref={menuDialog} aria-label="Navigasi admin" className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-slate-950/50 lg:hidden" onClick={event => { if (event.target === event.currentTarget) menuDialog.current?.close(); }}>
        <div className="h-full w-72 max-w-[85vw] bg-[#101e38] flex flex-col relative">
          <button type="button" aria-label="Tutup menu" onClick={() => menuDialog.current?.close()} className="absolute right-2 top-2 p-2 rounded-lg text-slate-400 hover:text-white"><X className="size-4" /></button>
          {sidebarContent}
        </div>
      </dialog>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Buka menu admin" onClick={() => menuDialog.current?.showModal()} className="lg:hidden p-2 rounded-lg border border-slate-200"><Menu className="size-5" /></button>
            <div><p className="text-[11px] text-slate-400 mb-1">Admin <span className="mx-1">/</span> {activeTab === 'umum' ? 'Portal' : currentGroup.label}</p><h1 className="font-bold text-lg tracking-tight">{currentItem.label}</h1></div>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            {draft && <span className="hidden xl:inline text-xs text-amber-700 mr-2">Perubahan belum disimpan</span>}
            <button type="button" onClick={handleReset} disabled={saving || loading || !!loadError} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"><RotateCcw className="size-3.5" /><span>Reset Default</span></button>
            <button type="button" onClick={handleSave} disabled={saving || loading || !!loadError} className="flex items-center gap-2 rounded-xl bg-blue-700 hover:bg-blue-800 px-4 py-2.5 text-xs font-semibold text-white shadow-sm disabled:opacity-50"><Save className="size-3.5" />{saving ? 'Menyimpan…' : 'Simpan Perubahan'}</button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        <div><p className="text-xs uppercase tracking-[0.15em] text-blue-700 font-semibold mb-2">Konfigurasi portal</p><h2 className="text-2xl font-bold tracking-tight">{currentItem.label}</h2><p className="text-sm text-slate-500 mt-2">{currentItem.description}</p></div>
        <fieldset disabled={loading || saving || !!loadError} className="space-y-6 min-w-0">
        {/* Status Toast / Alert */}
        {statusMessage && (
          <div
            className={`p-4 rounded-xl border flex items-center justify-between shadow-xs transition-all animate-in fade-in ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="p-1 rounded-md hover:bg-black/5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: TEKS HEADER & JUDUL FIELD */}
        {loadError && <p role="alert" className="p-4 bg-rose-50 text-rose-800 rounded-xl">{loadError}</p>}
        {loading && <p role="status">Memuat pengaturan server…</p>}
        {activeTab === 'umum' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 grid sm:grid-cols-2 gap-4">
              {(['portal_title', 'portal_subtitle'] as const).map(key => (
                <label key={key} className="text-sm font-semibold">{key === 'portal_title' ? 'Nama portal' : 'Subjudul portal'}
                  <input value={localConfig.headers[key]} onChange={e => editConfig(prev => ({ ...prev, headers: { ...prev.headers, [key]: e.target.value } }))} className="mt-1 w-full border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg p-2 font-normal" />
                </label>
              ))}
            </div>
        )}
        {activeTab === 'headers' && (
          <div className="space-y-5">
            <p className="p-4 rounded-xl bg-blue-50 text-blue-900 text-sm">Pengaturan ini mengubah teks pada halaman formulir. Format dan teks template PDF tetap mengikuti dokumen resmi. Klik Simpan Perubahan untuk menerapkan ke semua pengguna.</p>
            {[activeFeature].map(mod => (
              <section key={mod} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h2 className="font-bold">{currentGroup.label}</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {EDITABLE_HEADERS[mod].map(key => (
                    <label key={key} className="text-xs font-semibold">{HEADER_LABELS[key] || key}
                      <input value={(localConfig.headers[mod] as Record<string, string>)[key]} onChange={e => editConfig(prev => ({ ...prev, headers: { ...prev.headers, [mod]: { ...prev.headers[mod], [key]: e.target.value } } }))} className="mt-1 w-full border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg p-2 text-sm font-normal" />
                    </label>
                  ))}
                  {Object.entries(DEFAULT_FORM_LABELS[mod]).map(([key, label]) => (
                    <label key={key} className="text-xs font-semibold">{label}
                      <input value={(localConfig.labels[mod] as Record<string, string>)[key]} onChange={e => editConfig(prev => ({ ...prev, labels: { ...prev.labels, [mod]: { ...prev.labels[mod], [key]: e.target.value } } }))} className="mt-1 w-full border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg p-2 text-sm font-normal" />
                    </label>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {activeTab === 'atasan' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Daftar Atasan & Penyetuju (Dropdown)</h3>
                  <p className="text-xs text-slate-500">
                    Data atasan ini digunakan secara bersamaan pada formulir <strong>Pengajuan Izin</strong>, <strong>Pengajuan Cuti</strong>, dan <strong>Pengajuan Dinas</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalAtasan({ isOpen: true, index: null, data: { nama: '', jabatan: '' } })}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-2xs self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Atasan Baru</span>
                </button>
              </div>

              {/* Search Bar */}
              <div className="pt-4 pb-2">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchAtasan}
                    onChange={e => setSearchAtasan(e.target.value)}
                    placeholder="Cari nama atasan atau jabatan..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Table Atasan */}
              <div className="overflow-x-auto mt-2">
                <table className="w-full border-collapse border border-slate-200 text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 text-left">
                      <th className="p-2.5 border-r border-slate-200 w-12 text-center">No</th>
                      <th className="p-2.5 border-r border-slate-200 w-1/2">Nama Atasan / Pejabat</th>
                      <th className="p-2.5 border-r border-slate-200 w-1/3">Jabatan</th>
                      <th className="p-2.5 text-center w-28">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredAtasan.map((item, idx) => {
                      const realIndex = localConfig.dropdowns.daftar_atasan.findIndex(x => x.nama === item.nama && x.jabatan === item.jabatan);
                      return (
                        <tr key={idx} className="hover:bg-slate-50/70">
                          <td className="p-2.5 border-r border-slate-200 text-center font-bold text-slate-600">
                            {idx + 1}
                          </td>
                          <td className="p-2.5 border-r border-slate-200 font-semibold text-slate-900">
                            {item.nama}
                          </td>
                          <td className="p-2.5 border-r border-slate-200 text-slate-600">
                            <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded-md font-medium border border-slate-200">
                              {item.jabatan}
                            </span>
                          </td>
                          <td className="p-2.5 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => setModalAtasan({ isOpen: true, index: realIndex, data: { ...item } })}
                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit atasan"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteAtasan(realIndex)}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                title="Hapus atasan"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DROPDOWN JSA (K3 PEKERJAAN) */}
        {activeTab === 'jsa' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Preset Aktivitas JSA (Job Safety Analysis)</h3>
                  <p className="text-xs text-slate-500">
                    Data aktivitas ini otomatis mengisi kolom <strong>Potensi Bahaya</strong> dan <strong>Langkah Aman</strong> saat dipilih pada formulir Surat Izin Pekerjaan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalJsa({ isOpen: true, index: null, data: { label: '', aktivitas: '', potensi_bahaya: '', langkah_aman: '' } })}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-2xs self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Aktivitas JSA Baru</span>
                </button>
              </div>

              {/* Search Bar */}
              <div className="pt-4 pb-2">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchJsa}
                    onChange={e => setSearchJsa(e.target.value)}
                    placeholder="Cari aktivitas atau langkah aman JSA..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              {/* List JSA Presets */}
              <div className="space-y-3 mt-2">
                {filteredJsa.map((item, idx) => {
                  const realIndex = localConfig.dropdowns.jsa_presets.findIndex(x => x.aktivitas === item.aktivitas);
                  return (
                    <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white transition-all space-y-2.5 shadow-2xs">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="text-sm font-bold text-slate-900">
                            {item.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setModalJsa({ isOpen: true, index: realIndex, data: { ...item } })}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit JSA"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteJsa(realIndex)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Hapus JSA"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                        <div className="p-2.5 bg-amber-50/50 rounded-lg border border-amber-200/70">
                          <span className="font-bold text-amber-900 block mb-1">⚠️ Potensi Bahaya (Otomatis):</span>
                          <p className="text-slate-700 leading-relaxed">{item.potensi_bahaya}</p>
                        </div>
                        <div className="p-2.5 bg-emerald-50/50 rounded-lg border border-emerald-200/70">
                          <span className="font-bold text-emerald-900 block mb-1">🛡️ Langkah Aman Pekerjaan (Otomatis):</span>
                          <p className="text-slate-700 leading-relaxed">{item.langkah_aman}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DROPDOWN JENIS IZIN & CUTI */}
        {activeTab === 'kategori' && (
          <div className="space-y-6">
            {activeFeature === 'izin' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <FileText className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Pilihan Jenis Izin (/izin)</h3>
              </div>

              {/* Add Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newJenisIzin}
                  onChange={e => setNewJenisIzin(e.target.value)}
                  placeholder="Nama jenis izin baru..."
                  className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddJenisIzin}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center gap-1 transition-colors shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah</span>
                </button>
              </div>

              {/* List */}
              <div className="space-y-2">
                {localConfig.dropdowns.jenis_izin.map((name, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{name}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteJenisIzin(name)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            )}
            {activeFeature === 'cuti' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <CalendarDays className="w-4 h-4 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">Pilihan Kategori Cuti (/cuti)</h3>
              </div>

              {/* Add Input */}
              <div className="space-y-2">
                <input
                  type="text"
                  value={newJenisCuti.key}
                  onChange={e => setNewJenisCuti(prev => ({ ...prev, key: e.target.value }))}
                  placeholder="Kategori Cuti (contoh: Cuti Umroh / Ibadah)..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newJenisCuti.desc}
                    onChange={e => setNewJenisCuti(prev => ({ ...prev, desc: e.target.value }))}
                    placeholder="Deskripsi singkat..."
                    className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={handleAddJenisCuti}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1 transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>
              </div>

              {/* List */}
              <div className="space-y-2">
                {localConfig.dropdowns.jenis_cuti.map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 block">{item.key}</span>
                      <span className="text-[11px] text-slate-500">{item.desc}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteJenisCuti(idx)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            )}
          </div>
        )}

        {/* TAB 5: PEJABAT & DOKUMEN K3 */}
        {activeTab === 'k3' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Pejabat Lapangan & Pengesahan K3</h3>
              <p className="text-xs text-slate-500">
                Data default yang tercetak pada formulir Surat Izin Pekerjaan dan dokumen kontrol K3.
              </p>
            </div>

            <K3PersonnelEditor config={localConfig} onChange={editConfig} />
            <div className="text-xs">
              <div className="md:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Nama Perusahaan Pemohon</label>
                <input
                  type="text"
                  value={localConfig.dropdowns.k3_officers.perusahaan_pemohon}
                  onChange={e => editConfig(prev => ({
                    ...prev,
                    dropdowns: {
                      ...prev.dropdowns,
                      k3_officers: { ...prev.dropdowns.k3_officers, perusahaan_pemohon: e.target.value }
                    }
                  }))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900"
                />
              </div>
            </div>
          </div>
        )}

      </fieldset>
      </main>

      {/* MODAL EDIT/TAMBAH ATASAN */}
      {modalAtasan.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {modalAtasan.index !== null ? 'Edit Atasan' : 'Tambah Atasan Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalAtasan({ isOpen: false, index: null, data: { nama: '', jabatan: '' } })}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Atasan / Pejabat *</label>
                <input
                  type="text"
                  value={modalAtasan.data.nama}
                  onChange={e => setModalAtasan(prev => ({ ...prev, data: { ...prev.data, nama: e.target.value } }))}
                  placeholder="Contoh: ANDI RUDINI"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Jabatan *</label>
                <input
                  type="text"
                  value={modalAtasan.data.jabatan}
                  onChange={e => setModalAtasan(prev => ({ ...prev, data: { ...prev.data, jabatan: e.target.value } }))}
                  placeholder="Contoh: General Manager"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalAtasan({ isOpen: false, index: null, data: { nama: '', jabatan: '' } })}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveAtasanModal}
                className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl"
              >
                Simpan Atasan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDIT/TAMBAH JSA PRESET */}
      {modalJsa.isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {modalJsa.index !== null ? 'Edit Aktivitas JSA' : 'Tambah Aktivitas JSA Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalJsa({ isOpen: false, index: null, data: { label: '', aktivitas: '', potensi_bahaya: '', langkah_aman: '' } })}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Aktivitas Pekerjaan *</label>
                <input
                  type="text"
                  value={modalJsa.data.aktivitas}
                  onChange={e => setModalJsa(prev => ({
                    ...prev,
                    data: { ...prev.data, aktivitas: e.target.value, label: e.target.value }
                  }))}
                  placeholder="Contoh: Pengelasan tiang di area publik"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Potensi Bahaya (Default Otomatis) *</label>
                <textarea
                  rows={3}
                  value={modalJsa.data.potensi_bahaya}
                  onChange={e => setModalJsa(prev => ({ ...prev, data: { ...prev.data, potensi_bahaya: e.target.value } }))}
                  placeholder="Contoh: Percikan api, kebakaran, sengatan listrik..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Langkah Aman Pekerjaan (Default Otomatis) *</label>
                <textarea
                  rows={3}
                  value={modalJsa.data.langkah_aman}
                  onChange={e => setModalJsa(prev => ({ ...prev, data: { ...prev.data, langkah_aman: e.target.value } }))}
                  placeholder="Contoh: Sediakan APAR, gunakan sarung tangan las dan kedok las..."
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 resize-none leading-relaxed"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalJsa({ isOpen: false, index: null, data: { label: '', aktivitas: '', potensi_bahaya: '', langkah_aman: '' } })}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveJsaModal}
                className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl"
              >
                Simpan JSA
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
