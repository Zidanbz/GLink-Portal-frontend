import { DEFAULT_FORM_LABELS } from './form-labels';

export const PEKERJAAN_DOCUMENT_NUMBER = '0089/FRM/K3/B/MJM/2026';

export interface AtasanItem {
  nama: string;
  jabatan: string;
}

export interface CutiTypeItem {
  key: string;
  desc: string;
}

export interface JsaPresetItem {
  label: string;
  aktivitas: string;
  potensi_bahaya: string;
  langkah_aman: string;
}

export interface K3Contact { nama: string; telepon: string; }
export type K3Role = 'koordinator' | 'pengawas' | 'hse';
export type K3Personnel = Record<K3Role, K3Contact[]>;
export const K3_ROLES = [
  { id: 'koordinator', label: 'Koordinator Lapangan', nameField: 'nama_koordinator_lap', phoneField: 'telp_koordinator_lap' },
  { id: 'pengawas', label: 'Pengawas Pekerjaan', nameField: 'pengawas', phoneField: 'telp_pengawas' },
  { id: 'hse', label: 'Petugas HSE (Ahli K3)', nameField: 'petugas_hse', phoneField: 'telp_petugas_hse' },
] as const;

export interface K3Officers {
  nama_koordinator_lap: string;
  telp_koordinator_lap: string;
  pengawas: string;
  telp_pengawas: string;
  petugas_hse: string;
  telp_petugas_hse: string;
  perusahaan_pemohon: string;
}

export interface AppConfig {
  labels: typeof DEFAULT_FORM_LABELS;
  headers: {
    portal_title: string;
    portal_subtitle: string;
    izin: {
      document_title: string;
      section_karyawan: string;
      section_detail: string;
      section_periode: string;
      section_atasan: string;
      section_lampiran: string;
      section_ttd: string;
    };
    cuti: {
      document_title: string;
      section_karyawan: string;
      section_kategori: string;
      section_periode: string;
      section_atasan: string;
      section_ttd: string;
    };
    dinas: {
      document_title: string;
      section_penerima: string;
      section_detail: string;
      section_jadwal: string;
      section_pemberi: string;
      section_anggaran: string;
      section_itinerary: string;
      section_ttd: string;
    };
    pekerjaan: {
      document_title: string;
      no_dok: string;
      no_rev: string;
      section_a: string;
      section_b: string;
      section_c: string;
      section_d: string;
      section_e: string;
      section_f: string;
    };
  };
  dropdowns: {
    daftar_atasan: AtasanItem[];
    jenis_izin: string[];
    jenis_cuti: CutiTypeItem[];
    jsa_presets: JsaPresetItem[];
    k3_officers: K3Officers;
    k3_personnel: K3Personnel;
  };
}

const DEFAULT_K3_OFFICERS: K3Officers = {
      nama_koordinator_lap: 'KAMARUDDIN',
      telp_koordinator_lap: '082359433336',
      pengawas: 'VIQI ZULFIKAR',
      telp_pengawas: '085216111809',
      petugas_hse: 'Viqi Zulfikar',
      telp_petugas_hse: '0895800710011',
      perusahaan_pemohon: 'PT Globallink Smart IT Solution'
    };

export const DEFAULT_APP_CONFIG: AppConfig = {
  labels: DEFAULT_FORM_LABELS,
  headers: {
    portal_title: 'Globallink Smart IT Solution',
    portal_subtitle: 'Portal Pengajuan Karyawan',
    izin: {
      document_title: 'SURAT IZIN',
      section_karyawan: 'Data Karyawan',
      section_detail: 'Detail Permohonan Izin',
      section_periode: 'Periode Izin',
      section_atasan: 'Atasan Langsung (Penyetuju)',
      section_lampiran: 'Lampiran Berkas Pendukung',
      section_ttd: 'Tanda Tangan Pemohon'
    },
    cuti: {
      document_title: 'FORMULIR PENGAJUAN CUTI',
      section_karyawan: 'Informasi Pemohon Cuti',
      section_kategori: 'Jenis & Alasan Cuti',
      section_periode: 'Jadwal & Periode Cuti',
      section_atasan: 'Pelimpahan Tugas & Atasan Langsung',
      section_ttd: 'Tanda Tangan Pemohon'
    },
    dinas: {
      document_title: 'SURAT TUGAS DINAS & NOTA',
      section_penerima: 'Data Penerima Tugas (Pelaksana)',
      section_detail: 'Detail & Tujuan Perjalanan Dinas',
      section_jadwal: 'Jadwal Waktu Pelaksanaan',
      section_pemberi: 'Pemberi Tugas (Atasan Penyetuju)',
      section_anggaran: 'Estimasi Anggaran Operasional Dinas',
      section_itinerary: 'Agenda / Itinerary Perjalanan Dinas',
      section_ttd: 'Tanda Tangan & Pengesahan'
    },
    pekerjaan: {
      document_title: 'SURAT IZIN PEKERJAAN',
      no_dok: PEKERJAAN_DOCUMENT_NUMBER,
      no_rev: '00',
      section_a: 'A. Klasifikasi Pekerjaan',
      section_b: 'B. Informasi Pekerjaan',
      section_c: 'C. Perlengkapan Kerja',
      section_d: 'D. Keselamatan Kerja (Job Safety Analysis)',
      section_e: 'E. Peralatan Keselamatan',
      section_f: 'F. Tanda Tangan Pemohon'
    }
  },
  dropdowns: {
    daftar_atasan: [
      { nama: 'ANDI TAKBIRAN', jabatan: 'Marketing Manager' },
      { nama: 'ANDI ULFA AIHSYA ARYANI', jabatan: 'Head Of Finance' },
      { nama: 'MUHAJIRIN', jabatan: 'HRD Manager' },
      { nama: 'ANDI RUDINI', jabatan: 'General Manager' },
      { nama: 'HASRULLAH', jabatan: 'Kordinator Field Operation' },
      { nama: 'KAMARUDDIN', jabatan: 'Kordinator Field Operation' },
      { nama: 'AKMI GUSNASARI', jabatan: 'Head Of Customer Service' },
      { nama: 'ROMANSYAH PUTRA', jabatan: 'Kordinator Field Operation' },
      { nama: 'LUKMAN', jabatan: 'Account Manager' },
      { nama: 'Aprisal Imran Haruna', jabatan: 'Account Manager' }
    ],
    jenis_izin: [
      'Izin Sakit',
      'Izin tidak masuk kerja'
    ],
    jenis_cuti: [
      { key: 'Cuti Tahunan', desc: 'Hak cuti tahunan reguler karyawan' },
      { key: 'Cuti Melahirkan', desc: 'Hak cuti melahirkan / persalinan' },
      { key: 'Cuti Menikah', desc: 'Hak cuti pernikahan karyawan' },
      { key: 'Cuti Khusus / Penting', desc: 'Keperluan mendesak / kemalangan keluarga' }
    ],
    jsa_presets: [
      {
        label: 'Bekerja di ketinggian atau memanjat tiang',
        aktivitas: 'Bekerja di ketinggian atau memanjat tiang',
        potensi_bahaya: 'Terjatuh, tangga tergelincir, tiang roboh, kehilangan keseimbangan, tertimpa peralatan.',
        langkah_aman: 'Menggunakan full body harness dan helm keselamatan; memeriksa kondisi tangga dan tiang sebelum digunakan; memastikan tangga berdiri stabil; menggunakan sistem pengaman jatuh; menghentikan pekerjaan saat cuaca buruk.'
      },
      {
        label: 'Bekerja di dekat jaringan listrik',
        aktivitas: 'Bekerja di dekat jaringan listrik',
        potensi_bahaya: 'Tersengat listrik, induksi listrik, korsleting, terkena kabel terbuka.',
        langkah_aman: 'Menjaga jarak aman dari jaringan listrik; menggunakan APD sesuai risiko; tidak menyentuh kabel yang tidak diketahui sumbernya; berkoordinasi dengan petugas PLN apabila pekerjaan berdekatan dengan jaringan listrik; menghentikan pekerjaan jika kondisi tidak aman.'
      },
      {
        label: 'Bekerja di pinggir jalan',
        aktivitas: 'Bekerja di pinggir jalan',
        potensi_bahaya: 'Tertabrak atau terserempet kendaraan, tertimpa kendaraan, kecelakaan akibat area kerja tidak memiliki pembatas.',
        langkah_aman: 'Menggunakan rompi keselamatan reflektif; memasang rambu peringatan dan traffic cone; menempatkan kendaraan operasional secara aman; memastikan area kerja memiliki pembatas dan pengaturan lalu lintas yang memadai.'
      },
      {
        label: 'Bekerja di manhole atau ruang terbatas',
        aktivitas: 'Bekerja di manhole atau ruang terbatas',
        potensi_bahaya: 'Kekurangan oksigen, paparan gas beracun, pingsan, terjebak, kesulitan evakuasi.',
        langkah_aman: 'Melakukan pengukuran kadar oksigen dan gas berbahaya sebelum masuk; menggunakan blower/ventilasi; menerapkan izin kerja ruang terbatas; menyediakan petugas pengawas di luar; menyiapkan sistem komunikasi dan evakuasi; menggunakan APD sesuai hasil identifikasi risiko.'
      },
      {
        label: 'Penggalian tanah',
        aktivitas: 'Penggalian tanah',
        potensi_bahaya: 'Tertimbun longsoran, terkena kabel listrik atau pipa bawah tanah, tertimpa material, terjatuh ke lubang galian.',
        langkah_aman: 'Memastikan identifikasi utilitas bawah tanah sebelum menggali; memasang pembatas dan rambu peringatan; memastikan dinding galian stabil atau menggunakan penahan tanah; menjauhkan material galian dari tepi lubang; menggunakan APD dan alat kerja yang sesuai.'
      },
      {
        label: 'Pengangkatan material berat',
        aktivitas: 'Pengangkatan material berat',
        potensi_bahaya: 'Cedera otot dan tulang, nyeri pinggang, terkilir, tertimpa material, tangan terjepit.',
        langkah_aman: 'Memastikan berat beban sesuai kemampuan; menggunakan teknik mengangkat yang benar dengan posisi punggung netral; menggunakan alat bantu angkat atau meminta bantuan rekan kerja; memastikan jalur pemindahan bebas hambatan; menggunakan sarung tangan dan sepatu keselamatan.'
      }
    ],
    k3_officers: DEFAULT_K3_OFFICERS,
    k3_personnel: Object.fromEntries(K3_ROLES.map(role => [role.id, [{ nama: DEFAULT_K3_OFFICERS[role.nameField], telepon: DEFAULT_K3_OFFICERS[role.phoneField] }]])) as K3Personnel
  }
};

const STORAGE_KEY = 'glink_portal_app_config_v1';

// Merge per form so older saved settings retain newly introduced labels.
export function normalizeConfig(value: unknown): AppConfig {
  const raw = value && typeof value === 'object' ? value as Partial<AppConfig> : {};
  const result = structuredClone(DEFAULT_APP_CONFIG);
  const text = (defaults: Record<string, string>, saved: unknown) => {
    const source = saved && typeof saved === 'object' ? saved as Record<string, unknown> : {};
    return Object.fromEntries(Object.entries(defaults).map(([key, fallback]) =>
      [key, typeof source[key] === 'string' && source[key].trim() ? source[key] : fallback]));
  };
  for (const mod of ['izin', 'cuti', 'dinas', 'pekerjaan'] as const) {
    Object.assign(result.headers[mod], text(result.headers[mod], raw.headers?.[mod]));
    Object.assign(result.labels[mod], text(result.labels[mod], raw.labels?.[mod]));
  }
  for (const key of ['portal_title', 'portal_subtitle'] as const) {
    if (typeof raw.headers?.[key] === 'string' && raw.headers[key].trim()) result.headers[key] = raw.headers[key];
  }
  const lists = raw.dropdowns;
  if (Array.isArray(lists?.daftar_atasan) && lists.daftar_atasan.every(x => x && typeof x.nama === 'string' && typeof x.jabatan === 'string')) result.dropdowns.daftar_atasan = lists.daftar_atasan;
  if (Array.isArray(lists?.jenis_izin) && lists.jenis_izin.length && lists.jenis_izin.every(x => typeof x === 'string')) result.dropdowns.jenis_izin = lists.jenis_izin;
  if (Array.isArray(lists?.jenis_cuti) && lists.jenis_cuti.length && lists.jenis_cuti.every(x => x && typeof x.key === 'string' && typeof x.desc === 'string')) result.dropdowns.jenis_cuti = lists.jenis_cuti;
  if (Array.isArray(lists?.jsa_presets) && lists.jsa_presets.every(x => x && ['label', 'aktivitas', 'potensi_bahaya', 'langkah_aman'].every(k => typeof x[k as keyof JsaPresetItem] === 'string'))) result.dropdowns.jsa_presets = lists.jsa_presets;
  result.dropdowns.k3_officers = text(result.dropdowns.k3_officers as unknown as Record<string, string>, lists?.k3_officers) as unknown as K3Officers;
  for (const role of K3_ROLES) {
    const rows = lists?.k3_personnel?.[role.id];
    result.dropdowns.k3_personnel[role.id] = Array.isArray(rows) && rows.length > 0 && rows.every(row => row && typeof row.nama === 'string' && row.nama.trim() && typeof row.telepon === 'string' && row.telepon.trim())
      ? rows.map(row => ({ nama: row.nama.trim(), telepon: row.telepon.trim() }))
      : [{ nama: result.dropdowns.k3_officers[role.nameField], telepon: result.dropdowns.k3_officers[role.phoneField] }];
    const first = result.dropdowns.k3_personnel[role.id][0];
    result.dropdowns.k3_officers[role.nameField] = first.nama;
    result.dropdowns.k3_officers[role.phoneField] = first.telepon;
  }
  return result;
}

export function updateK3Personnel(config: AppConfig, role: K3Role, rows: K3Contact[]): AppConfig {
  const fields = K3_ROLES.find(item => item.id === role)!;
  return { ...config, dropdowns: { ...config.dropdowns,
    k3_personnel: { ...config.dropdowns.k3_personnel, [role]: rows },
    k3_officers: { ...config.dropdowns.k3_officers, [fields.nameField]: rows[0]?.nama || '', [fields.phoneField]: rows[0]?.telepon || '' }
  } };
}

export function getCachedConfig(): AppConfig {
  if (typeof window === 'undefined') return structuredClone(DEFAULT_APP_CONFIG);
  try { return normalizeConfig(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')); }
  catch { return structuredClone(DEFAULT_APP_CONFIG); }
}

export function saveCachedConfig(config: AppConfig): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    window.dispatchEvent(new Event('glink_config_updated'));
  } catch { /* Server persistence remains authoritative when browser storage is full. */ }
}

export async function fetchAppConfig(): Promise<AppConfig> {
  const res = await fetch('/api/config', { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.message || 'Konfigurasi server belum dapat dimuat.');
  const config = normalizeConfig(data.config);
  saveCachedConfig(config);
  return config;
}

export async function persistAppConfig(config: AppConfig): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch('/api/config', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config)
    });
    const data = await res.json();
    if (!res.ok || !data.success) return { success: false, message: data.message || 'Gagal menyimpan konfigurasi ke server.' };
    saveCachedConfig(config);
    return { success: true };
  } catch {
    return { success: false, message: 'Server tidak dapat dihubungi. Perubahan belum disimpan; silakan coba lagi.' };
  }
}
