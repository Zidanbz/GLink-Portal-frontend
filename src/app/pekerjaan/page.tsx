'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { K3_ROLES, PEKERJAAN_DOCUMENT_NUMBER, type AppConfig, type K3Role } from '@/lib/config';
import { useAppConfig } from '@/lib/useAppConfig';
import SignaturePad from '@/components/SignaturePad';
import PekerjaanPreviewModal, { PekerjaanData } from '@/components/PekerjaanPreviewModal';
import {
  HardHat,
  ArrowLeft,
  FileCheck2,
  AlertCircle,
  Eye,
  Download,
  Plus,
  Trash2,
  CheckCircle2,
  Wrench,
  ShieldAlert,
  ClipboardList,
  PenTool,
  Users,
  MapPin,
  Briefcase
} from 'lucide-react';


export default function SuratIzinPekerjaanPage() {
  const { config, loading } = useAppConfig();
  if (loading) return <div className="p-8 text-slate-600" role="status">Memuat formulir pekerjaan…</div>;
  return <PekerjaanForm config={config} />;
}

function PekerjaanForm({ config }: { config: AppConfig }) {
  const configLoading = false;
  const JSA_PRESETS = config.dropdowns.jsa_presets;
  const [formData, setFormData] = useState<PekerjaanData>({
    nomor_surat: PEKERJAAN_DOCUMENT_NUMBER,
    nomor_rev: config.headers.pekerjaan.no_rev,
    tanggal_surat: '',
    halaman: '1 dari 1',
    klasifikasi_pekerjaan: {
      standar: true,
      kerja_panas: false,
      kerja_listrik: false,
      ketinggian: false,
      ruang_terbatas: false,
      galian: false
    },
    pekerjaan: '',
    lokasi: '',
    nama_koordinator_lap: config.dropdowns.k3_officers.nama_koordinator_lap,
    telp_koordinator_lap: config.dropdowns.k3_officers.telp_koordinator_lap,
    nama_pemohon: '',
    telp_pemohon: '',
    pengawas: config.dropdowns.k3_officers.pengawas,
    telp_pengawas: config.dropdowns.k3_officers.telp_pengawas,
    petugas_hse: config.dropdowns.k3_officers.petugas_hse,
    telp_petugas_hse: config.dropdowns.k3_officers.telp_petugas_hse,
    perusahaan_pemohon: config.dropdowns.k3_officers.perusahaan_pemohon,
    teknisi_jumlah: '',
    teknisi_nama: '',
    driver_jumlah: '',
    driver_nama: '',
    perlengkapan_items: [
      { alat: '', alat_jumlah: '', mesin: '', mesin_jumlah: '', material: '', material_jumlah: '', alat_berat: '', alat_berat_jumlah: '' },
      { alat: '', alat_jumlah: '', mesin: '', mesin_jumlah: '', material: '', material_jumlah: '', alat_berat: '', alat_berat_jumlah: '' },
      { alat: '', alat_jumlah: '', mesin: '', mesin_jumlah: '', material: '', material_jumlah: '', alat_berat: '', alat_berat_jumlah: '' }
    ],
    keselamatan_items: config.dropdowns.jsa_presets.slice(0, 4).map((row, index) => ({ no: index + 1, aktivitas: row.aktivitas, potensi_bahaya: row.potensi_bahaya, langkah_aman: row.langkah_aman })),
    peralatan_keselamatan: {
      helm: true,
      kacamata: false,
      sarung_katun: true,
      sarung_karet: false,
      sarung_kulit: false,
      sarung_las: false,
      sabuk_keselamatan: false,
      full_body_harness: false,
      sepatu_keselamatan: true,
      safety_vest: true,
      lainnya: false,
      lainnya_text: '',
      radio_telekomunikasi: false,
      rambu_keselamatan: true,
      jaring_tali_keselamatan: false,
      alat_lainnya: false,
      alat_lainnya_text: ''
    },
    pemohon_nama: '',
    pemohon_tanda_tangan: '',
    hse_nama: config.dropdowns.k3_personnel.hse[0].nama,
    hse_jabatan: 'PLT HSE',
    hse_tanda_tangan: '',
    field_operation_nama: config.dropdowns.k3_personnel.koordinator[0].nama,
    field_operation_jabatan: 'Field Operation',
    field_operation_tanda_tangan: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      tanggal_surat: prev.tanggal_surat || new Date().toISOString().split('T')[0]
    }));
  }, []);

  const selectOfficer = (role: K3Role, nama: string) => {
    const fields = K3_ROLES.find(item => item.id === role)!;
    const contact = config.dropdowns.k3_personnel[role].find(item => item.nama === nama);
    if (!contact) return;
    setFormData(prev => ({ ...prev, [fields.nameField]: contact.nama, [fields.phoneField]: contact.telepon,
      ...(role === 'hse' ? { hse_nama: contact.nama } : {}),
      ...(role === 'koordinator' ? { field_operation_nama: contact.nama } : {})
    }));
  };

  // Toggle Klasifikasi Pekerjaan
  const toggleKlasifikasi = (key: keyof NonNullable<PekerjaanData['klasifikasi_pekerjaan']>) => {
    setFormData(prev => ({
      ...prev,
      klasifikasi_pekerjaan: {
        ...prev.klasifikasi_pekerjaan,
        [key]: !prev.klasifikasi_pekerjaan?.[key]
      }
    }));
  };

  // Toggle Peralatan Keselamatan
  const toggleApd = (key: keyof NonNullable<PekerjaanData['peralatan_keselamatan']>) => {
    setFormData(prev => ({
      ...prev,
      peralatan_keselamatan: {
        ...prev.peralatan_keselamatan,
        [key]: !prev.peralatan_keselamatan?.[key]
      }
    }));
  };

  // Manage Perlengkapan Rows
  const updatePerlengkapan = (index: number, field: string, value: string) => {
    setFormData(prev => {
      const items = [...(prev.perlengkapan_items || [])];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, perlengkapan_items: items };
    });
  };

  const addPerlengkapanRow = () => {
    setFormData(prev => ({
      ...prev,
      perlengkapan_items: [
        ...(prev.perlengkapan_items || []),
        { alat: '', alat_jumlah: '', mesin: '', mesin_jumlah: '', material: '', material_jumlah: '', alat_berat: '', alat_berat_jumlah: '' }
      ]
    }));
  };

  const removePerlengkapanRow = (index: number) => {
    setFormData(prev => {
      const items = (prev.perlengkapan_items || []).filter((_, i) => i !== index);
      return { ...prev, perlengkapan_items: items };
    });
  };

  // Manage Keselamatan (JSA) Rows
  const updateKeselamatan = (index: number, field: string, value: string) => {
    setFormData(prev => {
      const items = [...(prev.keselamatan_items || [])];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, keselamatan_items: items };
    });
  };

  const addKeselamatanRow = () => {
    setFormData(prev => {
      const items = [...(prev.keselamatan_items || [])];
      items.push({
        no: items.length + 1,
        aktivitas: '',
        potensi_bahaya: '',
        langkah_aman: ''
      });
      return { ...prev, keselamatan_items: items };
    });
  };

  const removeKeselamatanRow = (index: number) => {
    setFormData(prev => {
      const items = (prev.keselamatan_items || [])
        .filter((_, i) => i !== index)
        .map((row, i) => ({ ...row, no: i + 1 }));
      return { ...prev, keselamatan_items: items };
    });
  };

  const handlePresetSelect = (index: number, selectedAktivitas: string) => {
    if (selectedAktivitas === 'custom') {
      setFormData(prev => {
        const items = [...(prev.keselamatan_items || [])];
        items[index] = {
          ...items[index],
          aktivitas: '',
          potensi_bahaya: '',
          langkah_aman: ''
        };
        return { ...prev, keselamatan_items: items };
      });
      return;
    }
    const preset = JSA_PRESETS.find(p => p.aktivitas === selectedAktivitas);
    if (preset) {
      setFormData(prev => {
        const items = [...(prev.keselamatan_items || [])];
        items[index] = {
          ...items[index],
          aktivitas: preset.aktivitas,
          potensi_bahaya: preset.potensi_bahaya,
          langkah_aman: preset.langkah_aman
        };
        return { ...prev, keselamatan_items: items };
      });
    }
  };

  // Handle Generate & Download PDF
  const handleGeneratePdf = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!formData.pekerjaan?.trim()) {
      setError('Deskripsi Pekerjaan wajib diisi.');
      return;
    }
    if (!formData.lokasi?.trim()) {
      setError('Lokasi Pekerjaan wajib diisi.');
      return;
    }
    if (!formData.nama_pemohon?.trim()) {
      setError('Nama Pemohon wajib diisi.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...formData,
        pemohon_nama: formData.nama_pemohon
      };

      // 1. Simpan ke Database
      try {
        await fetch('/api/pengajuan-pekerjaan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (saveErr) {
        console.warn('Gagal menyimpan ke database, tetap melanjutkan generate PDF:', saveErr);
      }

      // 2. Request file PDF untuk di-download
      const res = await fetch('/api/pengajuan-pekerjaan/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        let errMsg = 'Gagal membuat file PDF Izin Pekerjaan.';
        try {
          const errJson = await res.json();
          errMsg = errJson.message || errMsg;
        } catch { }
        throw new Error(errMsg);
      }

      const blob = await res.blob();
      const safeJob = (formData.pekerjaan || 'pekerjaan').slice(0, 30).replace(/[^a-zA-Z0-9]/g, '_');
      const filename = `Surat_Izin_Pekerjaan_${safeJob}.pdf`;

      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);

      setSuccessMessage(`Berhasil! Dokumen PDF "${filename}" telah di-generate dan otomatis diunduh ke perangkat Anda.`);
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan sistem saat membuat file PDF.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col justify-between">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-1 shadow-xs hover:border-amber-400 transition-colors"
            >
              <img src="/logo-mark.png" alt="Globallink" className="w-full h-full object-contain" />
            </Link>
            <div>
              <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                {config.headers.portal_title}
              </h1>
              <p className="text-xs text-slate-500">Formulir Surat Izin Pekerjaan & Keselamatan Kerja (K3)</p>
            </div>
          </div>

          <Link
            href="/"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white shadow-xs hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Portal</span>
          </Link>
        </div>
      </header>

      {/* Main Content Form */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 w-full space-y-6">

        {/* Banner Hero */}
        <div className="bg-gradient-to-r from-amber-900 via-stone-900 to-slate-900 text-white rounded-2xl p-5 sm:p-7 shadow-md relative overflow-hidden">
          <div className="relative z-10 space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-semibold border border-amber-400/30">
              <HardHat className="w-3.5 h-3.5" />
              <span>Standar Keselamatan Kerja K3</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {config.headers.pekerjaan.document_title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Lengkapi formulir permohonan izin kerja di bawah ini untuk mencetak dokumen resmi berstandar K3 dengan output PDF siap cetak.
            </p>
          </div>
          <div className="absolute right-0 top-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Notifications */}
        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleGeneratePdf} className="space-y-6">
          <fieldset disabled={configLoading} className="contents">

          {/* ================= SECTION 0: DOKUMEN CONTROL ================= */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <ClipboardList className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">{config.labels.pekerjaan.informasi_dokumen}</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.no_dokumen}</label>
                <input
                  type="text"
                  value={formData.nomor_surat}
                  readOnly
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.no_revisi}</label>
                <input
                  type="text"
                  value={formData.nomor_rev}
                  readOnly
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.tanggal_surat}</label>
                <input
                  type="date"
                  value={formData.tanggal_surat}
                  onChange={e => setFormData(prev => ({ ...prev, tanggal_surat: e.target.value }))}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.halaman}</label>
                <input
                  type="text"
                  value={formData.halaman}
                  readOnly
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* ================= SECTION A: KLASIFIKASI PEKERJAAN ================= */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">{config.headers.pekerjaan.section_a}</h3>
              <span className="text-xs text-slate-500 font-normal">(Pilih klasifikasi yang sesuai)</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {[
                { key: 'standar', label: 'Standar' },
                { key: 'kerja_panas', label: 'Kerja Panas' },
                { key: 'kerja_listrik', label: 'Kerja Listrik' },
                { key: 'ketinggian', label: 'Ketinggian' },
                { key: 'ruang_terbatas', label: 'Ruang Terbatas' },
                { key: 'galian', label: 'Galian' },
              ].map(item => {
                const isChecked = Boolean(formData.klasifikasi_pekerjaan?.[item.key as keyof NonNullable<PekerjaanData['klasifikasi_pekerjaan']>]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleKlasifikasi(item.key as keyof NonNullable<PekerjaanData['klasifikasi_pekerjaan']>)}
                    className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all text-left ${isChecked
                        ? 'bg-amber-50/80 border-amber-400 text-amber-900 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold ${isChecked ? 'bg-amber-600 border-amber-600 text-white' : 'border-slate-400 bg-white'
                      }`}>
                      {isChecked ? '✓' : ''}
                    </div>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================= SECTION B: INFORMASI PEKERJAAN ================= */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Briefcase className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">{config.headers.pekerjaan.section_b}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Kolom Kiri */}
              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {config.labels.pekerjaan.deskripsi_pekerjaan} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.pekerjaan}
                    onChange={e => setFormData(prev => ({ ...prev, pekerjaan: e.target.value }))}
                    placeholder="Contoh: Instalasi Kabel Drop Core & Perbaikan Tiang"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {config.labels.pekerjaan.lokasi_pekerjaan} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lokasi}
                    onChange={e => setFormData(prev => ({ ...prev, lokasi: e.target.value }))}
                    placeholder="Contoh: Jl. Urip Sumoharjo KM. 4, Gedung Menara Lt. 3"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.koordinator_lapangan}</label>
                    <select id="k3-koordinator" name="nama_koordinator_lap" aria-label="Nama Koordinator Lapangan" value={formData.nama_koordinator_lap} onChange={e => selectOfficer('koordinator', e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900">
                      {config.dropdowns.k3_personnel.koordinator.map(person => <option key={person.nama} value={person.nama}>{person.nama}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.telp_koordinator_lap}</label>
                    <input
                      type="text"
                      value={formData.telp_koordinator_lap}
                      id="k3-koordinator-phone" name="telp_koordinator_lap" readOnly aria-label="Nomor telepon koordinator" title="Nomor telepon mengikuti petugas yang dipilih"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {config.labels.pekerjaan.nama_pemohon_pic} <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.nama_pemohon}
                      onChange={e => setFormData(prev => ({ ...prev, nama_pemohon: e.target.value }))}
                      placeholder="Nama teknisi / pemohon"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.telp_pemohon}</label>
                    <input
                      type="text"
                      value={formData.telp_pemohon}
                      onChange={e => setFormData(prev => ({ ...prev, telp_pemohon: e.target.value }))}
                      placeholder="0812xxxxxxxx"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.nama_pengawas}</label>
                    <select id="k3-pengawas" name="pengawas" aria-label="Nama Pengawas Pekerjaan" value={formData.pengawas} onChange={e => selectOfficer('pengawas', e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900">
                      {config.dropdowns.k3_personnel.pengawas.map(person => <option key={person.nama} value={person.nama}>{person.nama}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.telp_pengawas}</label>
                    <input
                      type="text"
                      value={formData.telp_pengawas}
                      id="k3-pengawas-phone" name="telp_pengawas" readOnly aria-label="Nomor telepon pengawas" title="Nomor telepon mengikuti petugas yang dipilih"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Kolom Kanan */}
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.petugas_hse}</label>
                    <select id="k3-hse" name="petugas_hse" aria-label="Nama Petugas HSE (Ahli K3)" value={formData.petugas_hse} onChange={e => selectOfficer('hse', e.target.value)} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900">
                      {config.dropdowns.k3_personnel.hse.map(person => <option key={person.nama} value={person.nama}>{person.nama}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.telp_petugas_hse}</label>
                    <input
                      type="text"
                      value={formData.telp_petugas_hse}
                      id="k3-hse-phone" name="telp_petugas_hse" readOnly aria-label="Nomor telepon hse" title="Nomor telepon mengikuti petugas yang dipilih"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{config.labels.pekerjaan.perusahaan_pemohon}</label>
                  <input
                    type="text"
                    value={formData.perusahaan_pemohon}
                    onChange={e => setFormData(prev => ({ ...prev, perusahaan_pemohon: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>

                {/* Sub-Card Daftar Pekerja */}
                <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Users className="w-4 h-4 text-amber-600" />
                    <span>Daftar Pekerja & Personil</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-1">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">{config.labels.pekerjaan.jumlah_teknisi}</label>
                      <input
                        type="text"
                        value={formData.teknisi_jumlah}
                        onChange={e => setFormData(prev => ({ ...prev, teknisi_jumlah: e.target.value }))}
                        placeholder="Contoh: 3 Orang"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">{config.labels.pekerjaan.nama_nama_teknisi}</label>
                      <input
                        type="text"
                        value={formData.teknisi_nama}
                        onChange={e => setFormData(prev => ({ ...prev, teknisi_nama: e.target.value }))}
                        placeholder="Ahmad, Budi, Rudi"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-1">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">{config.labels.pekerjaan.jumlah_driver}</label>
                      <input
                        type="text"
                        value={formData.driver_jumlah}
                        onChange={e => setFormData(prev => ({ ...prev, driver_jumlah: e.target.value }))}
                        placeholder="Contoh: 1 Orang"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">{config.labels.pekerjaan.nama_driver}</label>
                      <input
                        type="text"
                        value={formData.driver_nama}
                        onChange={e => setFormData(prev => ({ ...prev, driver_nama: e.target.value }))}
                        placeholder="Hendra"
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ================= SECTION C: PERLENGKAPAN KERJA ================= */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">{config.headers.pekerjaan.section_c}</h3>
                <span className="text-xs text-slate-500 font-normal">(Alat, Mesin, Material, Alat Berat)</span>
              </div>
              <button
                type="button"
                onClick={addPerlengkapanRow}
                className="text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Baris</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs min-w-[700px]">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-2 text-left w-[18%]">Alat</th>
                    <th className="p-2 text-center w-[7%]">Qty</th>
                    <th className="p-2 text-left w-[18%]">Mesin</th>
                    <th className="p-2 text-center w-[7%]">Qty</th>
                    <th className="p-2 text-left w-[18%]">Material</th>
                    <th className="p-2 text-center w-[7%]">Qty</th>
                    <th className="p-2 text-left w-[18%]">Alat Berat</th>
                    <th className="p-2 text-center w-[7%]">Qty</th>
                    <th className="p-2 text-center w-[4%]"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {formData.perlengkapan_items?.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-1">
                        <input
                          type="text"
                          value={item.alat || ''}
                          onChange={e => updatePerlengkapan(idx, 'alat', e.target.value)}
                          placeholder="Nama alat"
                          className="w-full px-2 py-1 text-xs border border-slate-200 rounded bg-white text-slate-900"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          value={item.alat_jumlah || ''}
                          onChange={e => updatePerlengkapan(idx, 'alat_jumlah', e.target.value)}
                          placeholder="Qty"
                          className="w-full px-1.5 py-1 text-xs border border-slate-200 rounded text-center bg-white text-slate-900"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          value={item.mesin || ''}
                          onChange={e => updatePerlengkapan(idx, 'mesin', e.target.value)}
                          placeholder="Nama mesin"
                          className="w-full px-2 py-1 text-xs border border-slate-200 rounded bg-white text-slate-900"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          value={item.mesin_jumlah || ''}
                          onChange={e => updatePerlengkapan(idx, 'mesin_jumlah', e.target.value)}
                          placeholder="Qty"
                          className="w-full px-1.5 py-1 text-xs border border-slate-200 rounded text-center bg-white text-slate-900"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          value={item.material || ''}
                          onChange={e => updatePerlengkapan(idx, 'material', e.target.value)}
                          placeholder="Nama material"
                          className="w-full px-2 py-1 text-xs border border-slate-200 rounded bg-white text-slate-900"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          value={item.material_jumlah || ''}
                          onChange={e => updatePerlengkapan(idx, 'material_jumlah', e.target.value)}
                          placeholder="Qty"
                          className="w-full px-1.5 py-1 text-xs border border-slate-200 rounded text-center bg-white text-slate-900"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          value={item.alat_berat || ''}
                          onChange={e => updatePerlengkapan(idx, 'alat_berat', e.target.value)}
                          placeholder="Alat berat"
                          className="w-full px-2 py-1 text-xs border border-slate-200 rounded bg-white text-slate-900"
                        />
                      </td>
                      <td className="p-1">
                        <input
                          type="text"
                          value={item.alat_berat_jumlah || ''}
                          onChange={e => updatePerlengkapan(idx, 'alat_berat_jumlah', e.target.value)}
                          placeholder="Qty"
                          className="w-full px-1.5 py-1 text-xs border border-slate-200 rounded text-center bg-white text-slate-900"
                        />
                      </td>
                      <td className="p-1 text-center">
                        {(formData.perlengkapan_items?.length || 0) > 1 && (
                          <button
                            type="button"
                            onClick={() => removePerlengkapanRow(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ================= SECTION D: KESELAMATAN KERJA (JSA) ================= */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">{config.headers.pekerjaan.section_d}</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-slate-200 text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <th className="p-2 border-r border-slate-200 w-12 text-center">No</th>
                    <th className="p-2 border-r border-slate-200 w-[28%] text-left">Aktivitas</th>
                    <th className="p-2 border-r border-slate-200 w-[33%] text-left">Potensi Bahaya</th>
                    <th className="p-2 border-r border-slate-200 w-[35%] text-left">Langkah Aman Pekerjaan</th>
                    <th className="p-2 w-12 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {formData.keselamatan_items?.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="p-2 border-r border-slate-200 text-center font-bold text-slate-700 align-top pt-3">
                        {idx + 1}
                      </td>
                      <td className="p-2 border-r border-slate-200 align-top">
                        <select
                          value={row.aktivitas || ''}
                          onChange={e => handlePresetSelect(idx, e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
                        >
                          <option value="">-- Pilih Aktivitas --</option>
                          {JSA_PRESETS.map((preset, pIdx) => (
                            <option key={pIdx} value={preset.aktivitas}>
                              {preset.label}
                            </option>
                          ))}
                        </select>
                        {row.aktivitas && !JSA_PRESETS.some(p => p.aktivitas === row.aktivitas) && (
                          <input
                            type="text"
                            value={row.aktivitas}
                            onChange={e => updateKeselamatan(idx, 'aktivitas', e.target.value)}
                            placeholder="Nama aktivitas kustom"
                            className="w-full mt-1.5 px-2 py-1 text-xs bg-white border border-slate-300 rounded-md"
                          />
                        )}
                      </td>
                      <td className="p-2 border-r border-slate-200 align-top">
                        <textarea
                          readOnly
                          rows={3}
                          value={row.potensi_bahaya || ''}
                          placeholder="- Otomatis terisi sesuai aktivitas -"
                          className="w-full px-2.5 py-1.5 text-xs bg-slate-100/80 border border-slate-200 rounded-lg text-slate-700 resize-none leading-relaxed cursor-not-allowed select-text focus:outline-hidden"
                        />
                      </td>
                      <td className="p-2 border-r border-slate-200 align-top">
                        <textarea
                          readOnly
                          rows={3}
                          value={row.langkah_aman || ''}
                          placeholder="- Otomatis terisi sesuai aktivitas -"
                          className="w-full px-2.5 py-1.5 text-xs bg-slate-100/80 border border-slate-200 rounded-lg text-slate-700 resize-none leading-relaxed cursor-not-allowed select-text focus:outline-hidden"
                        />
                      </td>
                      <td className="p-2 text-center align-top pt-3">
                        {(formData.keselamatan_items?.length || 0) > 1 && (
                          <button
                            type="button"
                            onClick={() => removeKeselamatanRow(idx)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors rounded-md hover:bg-rose-50"
                            title="Hapus baris"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Button Tambah Langkah JSA di bagian bawah */}
            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={addKeselamatanRow}
                className="text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Langkah JSA</span>
              </button>
            </div>
          </div>

          {/* ================= SECTION E: PERALATAN KESELAMATAN ================= */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <HardHat className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">{config.headers.pekerjaan.section_e}</h3>
              <span className="text-xs text-slate-500 font-normal">(Centang APD & perlengkapan yang digunakan)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Alat Pelindung Diri */}
              <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/60 space-y-2.5">
                <span className="text-xs font-bold text-slate-800 block border-b border-slate-200 pb-1.5">
                  Alat Pelindung Diri (APD)
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { key: 'helm', label: 'Helm' },
                    { key: 'kacamata', label: 'Kacamata' },
                    { key: 'sarung_katun', label: 'Sarung Tangan Katun' },
                    { key: 'sarung_karet', label: 'Sarung Tangan Karet' },
                    { key: 'sarung_kulit', label: 'Sarung Kulit' },
                    { key: 'sarung_las', label: 'Sarung Tangan Las' },
                    { key: 'sabuk_keselamatan', label: 'Sabuk Keselamatan' },
                    { key: 'full_body_harness', label: 'Full Body Harness' },
                    { key: 'sepatu_keselamatan', label: 'Sepatu Keselamatan' },
                    { key: 'safety_vest', label: 'Safety Vest' },
                  ].map(item => {
                    const isChecked = Boolean(formData.peralatan_keselamatan?.[item.key as keyof NonNullable<PekerjaanData['peralatan_keselamatan']>]);
                    return (
                      <label key={item.key} className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleApd(item.key as keyof NonNullable<PekerjaanData['peralatan_keselamatan']>)}
                          className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-3.5 h-3.5 cursor-pointer"
                        />
                        <span className="text-slate-700">{item.label}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="pt-2 border-t border-slate-200/60 flex items-center gap-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none shrink-0">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.peralatan_keselamatan?.lainnya)}
                      onChange={() => toggleApd('lainnya')}
                      className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-3.5 h-3.5 cursor-pointer"
                    />
                    <span className="text-xs text-slate-700">{config.labels.pekerjaan.lainnya}</span>
                  </label>
                  <input
                    type="text"
                    value={formData.peralatan_keselamatan?.lainnya_text || ''}
                    onChange={e => setFormData(prev => ({
                      ...prev,
                      peralatan_keselamatan: { ...prev.peralatan_keselamatan, lainnya_text: e.target.value }
                    }))}
                    placeholder="Sebutkan APD tambahan..."
                    className="flex-1 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              {/* Perlengkapan Keselamatan */}
              <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/60 space-y-2.5">
                <span className="text-xs font-bold text-slate-800 block border-b border-slate-200 pb-1.5">
                  Perlengkapan Keselamatan Lapangan
                </span>
                <div className="space-y-2 text-xs">
                  {[
                    { key: 'radio_telekomunikasi', label: 'Radio Telekomunikasi' },
                    { key: 'rambu_keselamatan', label: 'Rambu / Tanda Keselamatan' },
                    { key: 'jaring_tali_keselamatan', label: 'Jaring / Tali Keselamatan (Safety Net/Life Line)' },
                  ].map(item => {
                    const isChecked = Boolean(formData.peralatan_keselamatan?.[item.key as keyof NonNullable<PekerjaanData['peralatan_keselamatan']>]);
                    return (
                      <label key={item.key} className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleApd(item.key as keyof NonNullable<PekerjaanData['peralatan_keselamatan']>)}
                          className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-3.5 h-3.5 cursor-pointer"
                        />
                        <span className="text-slate-700">{item.label}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="pt-2 border-t border-slate-200/60 flex items-center gap-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none shrink-0">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.peralatan_keselamatan?.alat_lainnya)}
                      onChange={() => toggleApd('alat_lainnya')}
                      className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-3.5 h-3.5 cursor-pointer"
                    />
                    <span className="text-xs text-slate-700">{config.labels.pekerjaan.lainnya}</span>
                  </label>
                  <input
                    type="text"
                    value={formData.peralatan_keselamatan?.alat_lainnya_text || ''}
                    onChange={e => setFormData(prev => ({
                      ...prev,
                      peralatan_keselamatan: { ...prev.peralatan_keselamatan, alat_lainnya_text: e.target.value }
                    }))}
                    placeholder="Sebutkan perlengkapan lain..."
                    className="flex-1 px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg text-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ================= SECTION F: TANDA TANGAN PEMOHON ================= */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-r from-amber-50 to-orange-50/50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                  F
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {config.headers.pekerjaan.section_f}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Bubuhkan tanda tangan digital Anda untuk pengesahan formulir izin pekerjaan
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <SignaturePad
                onSave={signatureDataUrl => setFormData(prev => ({ ...prev, pemohon_tanda_tangan: signatureDataUrl }))}
                label={`${config.headers.pekerjaan.section_f} ${formData.nama_pemohon ? `(${formData.nama_pemohon})` : ''}`}
                initialValue={formData.pemohon_tanda_tangan}
              />
            </div>
          </div>

          {/* ================= ACTION BUTTONS ================= */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
            {/* Preview Button */}
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="px-6 py-3 text-xs sm:text-sm font-bold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <Eye className="w-4 h-4 text-slate-500" />
              <span>Preview Dokumen</span>
            </button>

            {/* Generate PDF Button */}
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-700 hover:to-orange-800 rounded-xl shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2.5 transition-all disabled:opacity-50 active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                  <span>Membuat & Mengunduh PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Generate PDF</span>
                </>
              )}
            </button>
          </div>

        </fieldset>
        </form>
      </main>

      {/* Preview Modal */}
      {isPreviewOpen && (
        <PekerjaanPreviewModal
          data={formData}
          onClose={() => setIsPreviewOpen(false)}
          onDownloadPdf={() => {
            setIsPreviewOpen(false);
            handleGeneratePdf();
          }}
        />
      )}
    </div>
  );
}
