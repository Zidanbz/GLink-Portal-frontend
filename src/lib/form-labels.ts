// Stable keys keep presentation labels separate from submitted data fields.
export const DEFAULT_FORM_LABELS = {
  "izin": {
    "nama": "NAMA",
    "id_karyawan": "ID KARYAWAN",
    "jabatan": "JABATAN",
    "ketentuan_izin_karyawan": "Ketentuan Izin Karyawan",
    "alasan": "ALASAN",
    "deskripsi_alasan_lengkap": "Deskripsi Alasan Lengkap",
    "tanggal_mulai": "TANGGAL MULAI",
    "tanggal_selesai": "TANGGAL SELESAI",
    "masuk_kembali": "MASUK KEMBALI",
    "format_pdf_jpg_png_maksimal_2mb": "Format PDF, JPG, PNG (Maksimal 2MB)"
  },
  "cuti": {
    "nama_lengkap_pemohon": "Nama Lengkap Pemohon *",
    "id_karyawan": "ID Karyawan *",
    "jabatan_pemohon": "Jabatan Pemohon *",
    "atasan_langsung_penyetuju": "Atasan Langsung (Penyetuju) *",
    "jabatan_atasan": "Jabatan Atasan",
    "pilih_kategori_jenis_cuti": "Pilih Kategori Jenis Cuti *",
    "alasan_pengajuan_cuti": "Alasan Pengajuan Cuti *",
    "tanggal_mulai_cuti": "Tanggal Mulai Cuti *",
    "tanggal_selesai_cuti": "Tanggal Selesai Cuti *",
    "masuk_kembali_tanggal": "Masuk Kembali Tanggal *",
    "nama_rekan_kerja_penerima_amanah": "Nama Rekan Kerja Penerima Amanah *",
    "jabatan_rekan_kerja_penerima_amanah": "Jabatan Rekan Kerja Penerima Amanah *"
  },
  "dinas": {
    "nomor_surat_tugas_std": "Nomor Surat Tugas (STD)",
    "nomor_nota_anggaran_dinas": "Nomor Nota Anggaran Dinas",
    "tanggal_surat_dibuat": "Tanggal Surat Dibuat",
    "jabatan_pemberi_tugas": "Jabatan Pemberi Tugas",
    "otomatis_terisi": "Otomatis terisi",
    "id_karyawan": "ID Karyawan",
    "jabatan": "Jabatan *",
    "kota_lokasi_tujuan": "Kota / Lokasi Tujuan *",
    "tanggal_selesai_dinas": "Tanggal Selesai Dinas *",
    "preview_surat_tugas_dinas_resmi": "Preview Surat Tugas Dinas Resmi"
  },
  "pekerjaan": {
    "informasi_dokumen": "Informasi Dokumen",
    "no_dokumen": "No Dokumen",
    "no_revisi": "No Revisi",
    "tanggal_surat": "Tanggal Surat",
    "halaman": "Halaman",
    "deskripsi_pekerjaan": "Deskripsi Pekerjaan",
    "lokasi_pekerjaan": "Lokasi Pekerjaan",
    "koordinator_lapangan": "Koordinator Lapangan",
    "telp_koordinator_lap": "Telp Koordinator Lap",
    "nama_pemohon_pic": "Nama Pemohon (PIC)",
    "telp_pemohon": "Telp Pemohon",
    "nama_pengawas": "Nama Pengawas",
    "telp_pengawas": "Telp Pengawas",
    "petugas_hse": "Petugas HSE",
    "telp_petugas_hse": "Telp Petugas HSE",
    "perusahaan_pemohon": "Perusahaan Pemohon",
    "jumlah_teknisi": "Jumlah Teknisi",
    "nama_nama_teknisi": "Nama-Nama Teknisi",
    "jumlah_driver": "Jumlah Driver",
    "nama_driver": "Nama Driver",
    "lainnya": "Lainnya:"
  }
};

export const EDITABLE_HEADERS = {
  "izin": [
    "document_title",
    "section_karyawan",
    "section_atasan",
    "section_detail",
    "section_periode",
    "section_lampiran",
    "section_ttd"
  ],
  "cuti": [
    "document_title",
    "section_karyawan",
    "section_kategori",
    "section_periode",
    "section_atasan",
    "section_ttd"
  ],
  "dinas": [
    "document_title",
    "section_pemberi",
    "section_penerima",
    "section_detail",
    "section_jadwal",
    "section_itinerary",
    "section_anggaran",
    "section_ttd"
  ],
  "pekerjaan": [
    "document_title",
    "section_a",
    "section_b",
    "section_c",
    "section_d",
    "section_e",
    "section_f",
    "no_dok",
    "no_rev"
  ]
} as const;
