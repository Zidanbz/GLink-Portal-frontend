'use client';

import React from 'react';
import { PEKERJAAN_DOCUMENT_NUMBER } from '@/lib/config';
import { X, Printer, Download, HardHat } from 'lucide-react';

export interface PekerjaanData {
  nomor_surat?: string;
  nomor_rev?: string;
  tanggal_surat?: string;
  halaman?: string;
  klasifikasi_pekerjaan?: {
    standar?: boolean;
    kerja_panas?: boolean;
    kerja_listrik?: boolean;
    ketinggian?: boolean;
    ruang_terbatas?: boolean;
    galian?: boolean;
  };
  pekerjaan?: string;
  lokasi?: string;
  nama_koordinator_lap?: string;
  telp_koordinator_lap?: string;
  nama_pemohon?: string;
  telp_pemohon?: string;
  pengawas?: string;
  telp_pengawas?: string;
  petugas_hse?: string;
  telp_petugas_hse?: string;
  perusahaan_pemohon?: string;
  teknisi_jumlah?: string;
  teknisi_nama?: string;
  driver_jumlah?: string;
  driver_nama?: string;
  perlengkapan_items?: Array<{
    alat?: string; alat_jumlah?: string;
    mesin?: string; mesin_jumlah?: string;
    material?: string; material_jumlah?: string;
    alat_berat?: string; alat_berat_jumlah?: string;
  }>;
  keselamatan_items?: Array<{
    no?: number | string;
    aktivitas?: string;
    potensi_bahaya?: string;
    langkah_aman?: string;
  }>;
  peralatan_keselamatan?: {
    helm?: boolean;
    kacamata?: boolean;
    sarung_katun?: boolean;
    sarung_karet?: boolean;
    sarung_kulit?: boolean;
    sarung_las?: boolean;
    sabuk_keselamatan?: boolean;
    full_body_harness?: boolean;
    sepatu_keselamatan?: boolean;
    safety_vest?: boolean;
    lainnya?: boolean;
    lainnya_text?: string;
    radio_telekomunikasi?: boolean;
    rambu_keselamatan?: boolean;
    jaring_tali_keselamatan?: boolean;
    alat_lainnya?: boolean;
    alat_lainnya_text?: string;
  };
  pemohon_nama?: string;
  pemohon_tanda_tangan?: string;
  hse_nama?: string;
  hse_jabatan?: string;
  hse_tanda_tangan?: string;
  field_operation_nama?: string;
  field_operation_jabatan?: string;
  field_operation_tanda_tangan?: string;
}

interface PekerjaanPreviewModalProps {
  data: PekerjaanData;
  onClose: () => void;
  onDownloadPdf?: () => void;
}

export default function PekerjaanPreviewModal({ data, onClose, onDownloadPdf }: PekerjaanPreviewModalProps) {
  const klas = data.klasifikasi_pekerjaan || {};
  const apd = data.peralatan_keselamatan || {};
  const perlengkapan = data.perlengkapan_items && data.perlengkapan_items.length > 0
    ? data.perlengkapan_items
    : [
        { alat: '', alat_jumlah: '', mesin: '', mesin_jumlah: '', material: '', material_jumlah: '', alat_berat: '', alat_berat_jumlah: '' },
        { alat: '', alat_jumlah: '', mesin: '', mesin_jumlah: '', material: '', material_jumlah: '', alat_berat: '', alat_berat_jumlah: '' },
        { alat: '', alat_jumlah: '', mesin: '', mesin_jumlah: '', material: '', material_jumlah: '', alat_berat: '', alat_berat_jumlah: '' },
        { alat: '', alat_jumlah: '', mesin: '', mesin_jumlah: '', material: '', material_jumlah: '', alat_berat: '', alat_berat_jumlah: '' },
      ];

  const keselamatan = data.keselamatan_items && data.keselamatan_items.length > 0
    ? data.keselamatan_items
    : [
        {
          no: 1,
          aktivitas: 'Bekerja di ketinggian atau memanjat tiang',
          potensi_bahaya: 'Terjatuh, tangga tergelincir, tiang roboh, kehilangan keseimbangan, tertimpa peralatan.',
          langkah_aman: 'Menggunakan full body harness dan helm keselamatan; memeriksa kondisi tangga dan tiang sebelum digunakan; memastikan tangga berdiri stabil; menggunakan sistem pengaman jatuh; menghentikan pekerjaan saat cuaca buruk.'
        },
        {
          no: 2,
          aktivitas: 'Bekerja di dekat jaringan listrik',
          potensi_bahaya: 'Tersengat listrik, induksi listrik, korsleting, terkena kabel terbuka.',
          langkah_aman: 'Menjaga jarak aman dari jaringan listrik; menggunakan APD sesuai risiko; tidak menyentuh kabel yang tidak diketahui sumbernya; berkoordinasi dengan petugas PLN apabila pekerjaan berdekatan dengan jaringan listrik; menghentikan pekerjaan jika kondisi tidak aman.'
        },
        {
          no: 3,
          aktivitas: 'Bekerja di pinggir jalan',
          potensi_bahaya: 'Tertabrak atau terserempet kendaraan, tertimpa kendaraan, kecelakaan akibat area kerja tidak memiliki pembatas.',
          langkah_aman: 'Menggunakan rompi keselamatan reflektif; memasang rambu peringatan dan traffic cone; menempatkan kendaraan operasional secara aman; memastikan area kerja memiliki pembatas dan pengaturan lalu lintas yang memadai.'
        },
        {
          no: 4,
          aktivitas: 'Bekerja di manhole atau ruang terbatas',
          potensi_bahaya: 'Kekurangan oksigen, paparan gas beracun, pingsan, terjebak, kesulitan evakuasi.',
          langkah_aman: 'Melakukan pengukuran kadar oksigen dan gas berbahaya sebelum masuk; menggunakan blower/ventilasi; menerapkan izin kerja ruang terbatas; menyediakan petugas pengawas di luar; menyiapkan sistem komunikasi dan evakuasi; menggunakan APD sesuai hasil identifikasi risiko.'
        }
      ];

  const formatDateIndo = (dateStr?: string) => {
    if (!dateStr) return new Date().toLocaleDateString('id-ID');
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('id-ID');
    } catch {
      return dateStr;
    }
  };

  const CheckboxIcon = ({ checked }: { checked?: boolean }) => (
    <span className="inline-flex items-center justify-center w-3.5 h-3.5 border border-black font-bold text-[10px] mr-1.5 align-middle leading-none bg-white">
      {checked ? '✓' : ''}
    </span>
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white">
      <div className="bg-white rounded-2xl w-full max-w-[850px] shadow-2xl overflow-hidden flex flex-col max-h-[95vh] print:max-h-none print:shadow-none print:rounded-none">
        {/* Modal Header Controls (Hidden on Print) */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50 print:hidden">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
              <HardHat className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Preview Formulir Izin Pekerjaan (K3)</h3>
              <p className="text-xs text-slate-500">Tampilan dokumen resmi berstandar K3 Globallink</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak</span>
            </button>
            {onDownloadPdf && (
              <button
                type="button"
                onClick={onDownloadPdf}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh PDF</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Document Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-200/50 print:p-0 print:bg-white flex justify-center">
          <div className="bg-white w-full max-w-[760px] p-6 sm:p-8 border border-slate-300 print:border-none shadow-md print:shadow-none text-[11px] leading-tight text-black font-sans flex flex-col justify-between min-h-[1050px]">
            
            <div>
            {/* Top Kop Surat Banner */}
            <div className="flex justify-end mb-2">
              <img
                src="/assets/header.png"
                alt="Globallink Header"
                className="w-[280px] sm:w-[420px] h-auto object-contain"
              />
            </div>

            {/* Document Header Box */}
            <div className="border border-black grid grid-cols-12 mb-2">
              {/* Logo K3 */}
              <div className="col-span-2 border-r border-black p-2 flex flex-col items-center justify-center text-center">
                <img
                  src="/assets/k3_logo.png"
                  alt="Logo K3"
                  className="w-12 h-12 object-contain mb-1"
                />
                <span className="text-[9px] font-bold text-green-700 leading-tight">Ahli K3 Umum</span>
              </div>

              {/* Title */}
              <div className="col-span-7 border-r border-black flex items-center justify-center p-2 text-center">
                <h2 className="text-base sm:text-lg font-bold tracking-wider uppercase">SURAT IZIN PEKERJAAN</h2>
              </div>

              {/* Doc Control Meta */}
              <div className="col-span-3 text-[10px] divide-y divide-black">
                <div className="flex">
                  <span className="w-14 font-bold border-r border-black px-1.5 py-0.5">No Dok</span>
                  <span className="px-1.5 py-0.5 flex-1">{PEKERJAAN_DOCUMENT_NUMBER}</span>
                </div>
                <div className="flex">
                  <span className="w-14 font-bold border-r border-black px-1.5 py-0.5">No Rev</span>
                  <span className="px-1.5 py-0.5 flex-1">{data.nomor_rev || '00'}</span>
                </div>
                <div className="flex">
                  <span className="w-14 font-bold border-r border-black px-1.5 py-0.5">Tgl</span>
                  <span className="px-1.5 py-0.5 flex-1">{formatDateIndo(data.tanggal_surat)}</span>
                </div>
                <div className="flex">
                  <span className="w-14 font-bold border-r border-black px-1.5 py-0.5">Hal</span>
                  <span className="px-1.5 py-0.5 flex-1">{data.halaman || '1 dari 1'}</span>
                </div>
              </div>
            </div>

            {/* A. KLASIFIKASI PEKERJAAN */}
            <div className="bg-slate-200 border border-black font-bold px-2 py-0.5 uppercase text-[11px]">
              A. KLASIFIKASI PEKERJAAN
            </div>
            <div className="border border-t-0 border-black grid grid-cols-2 sm:grid-cols-6 divide-x divide-black text-[10px] p-0 mb-2">
              <div className="p-1 flex items-center"><CheckboxIcon checked={klas.standar} /> Standar</div>
              <div className="p-1 flex items-center"><CheckboxIcon checked={klas.kerja_panas} /> Kerja Panas</div>
              <div className="p-1 flex items-center"><CheckboxIcon checked={klas.kerja_listrik} /> Kerja Listrik</div>
              <div className="p-1 flex items-center"><CheckboxIcon checked={klas.ketinggian} /> Ketinggian</div>
              <div className="p-1 flex items-center"><CheckboxIcon checked={klas.ruang_terbatas} /> Ruang Terbatas</div>
              <div className="p-1 flex items-center"><CheckboxIcon checked={klas.galian} /> Galian</div>
            </div>

            {/* B. INFORMASI PEKERJAAN */}
            <div className="bg-slate-200 border border-black font-bold px-2 py-0.5 uppercase text-[11px]">
              B. INFORMASI PEKERJAAN
            </div>
            <div className="border border-t-0 border-black grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-black text-[10px] mb-2">
              {/* Kolom Kiri */}
              <div className="divide-y divide-black">
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Pekerjaan</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.pekerjaan || '-'}</span>
                </div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Lokasi</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.lokasi || '-'}</span>
                </div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Nama Koordinator Lap</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.nama_koordinator_lap || 'KAMARUDDIN'}</span>
                </div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Telp Koordinator Lap</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.telp_koordinator_lap || '082359433336'}</span>
                </div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Nama Pemohon</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.nama_pemohon || '-'}</span>
                </div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Telp Pemohon</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.telp_pemohon || '-'}</span>
                </div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Pengawas</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.pengawas || 'VIQI ZULFIKAR'}</span>
                </div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Telp Pengawas</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.telp_pengawas || '085216111809'}</span>
                </div>
              </div>

              {/* Kolom Kanan */}
              <div className="divide-y divide-black">
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Petugas HSE</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.petugas_hse || 'Viqi Zulfikar'}</span>
                </div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Telp Petugas HSE</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.telp_petugas_hse || '0895800710011'}</span>
                </div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-5 font-bold">Perusahaan Pemohon</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-6">{data.perusahaan_pemohon || 'PT Globallink Smart IT Solution'}</span>
                </div>
                <div className="bg-slate-100 font-bold p-1 text-center">Daftar Pekerja & Jumlah</div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-4 font-bold">Teknisi</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-7">
                    {data.teknisi_jumlah ? `(${data.teknisi_jumlah}) ` : ''}{data.teknisi_nama || '-'}
                  </span>
                </div>
                <div className="grid grid-cols-12 p-1">
                  <span className="col-span-4 font-bold">Driver</span>
                  <span className="col-span-1">:</span>
                  <span className="col-span-7">
                    {data.driver_jumlah ? `(${data.driver_jumlah}) ` : ''}{data.driver_nama || '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* C. PERLENGKAPAN KERJA */}
            <div className="bg-slate-200 border border-black font-bold px-2 py-0.5 uppercase text-[11px]">
              C. PERLENGKAPAN KERJA
            </div>
            <table className="w-full border-collapse border border-black text-[9.5px] mb-2">
              <thead>
                <tr className="bg-slate-100 font-bold text-center border-b border-black">
                  <th className="border-r border-black p-1 w-[18%]">ALAT</th>
                  <th className="border-r border-black p-1 w-[7%]">JUMLAH</th>
                  <th className="border-r border-black p-1 w-[18%]">MESIN</th>
                  <th className="border-r border-black p-1 w-[7%]">JUMLAH</th>
                  <th className="border-r border-black p-1 w-[18%]">MATERIAL</th>
                  <th className="border-r border-black p-1 w-[7%]">JUMLAH</th>
                  <th className="border-r border-black p-1 w-[18%]">ALAT BERAT</th>
                  <th className="p-1 w-[7%]">JUMLAH</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {perlengkapan.map((item, idx) => (
                  <tr key={idx} className="divide-x divide-black">
                    <td className="p-1">{item.alat || ''}</td>
                    <td className="p-1 text-center">{item.alat_jumlah || ''}</td>
                    <td className="p-1">{item.mesin || ''}</td>
                    <td className="p-1 text-center">{item.mesin_jumlah || ''}</td>
                    <td className="p-1">{item.material || ''}</td>
                    <td className="p-1 text-center">{item.material_jumlah || ''}</td>
                    <td className="p-1">{item.alat_berat || ''}</td>
                    <td className="p-1 text-center">{item.alat_berat_jumlah || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* D. KESELAMATAN KERJA (JSA) */}
            <div className="bg-slate-200 border border-black font-bold px-2 py-0.5 uppercase text-[11px]">
              D. KESELAMATAN KERJA
            </div>
            <table className="w-full border-collapse border border-black text-[9.5px] mb-2">
              <thead>
                <tr className="bg-slate-100 font-bold text-center border-b border-black">
                  <th className="border-r border-black p-1 w-[6%]">No</th>
                  <th className="border-r border-black p-1 w-[31%]">Aktivitas</th>
                  <th className="border-r border-black p-1 w-[31%]">Potensi Bahaya</th>
                  <th className="p-1 w-[32%]">Langkah Aman Pekerjaan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {keselamatan.map((row, idx) => (
                  <tr key={idx} className="divide-x divide-black">
                    <td className="p-1 text-center font-semibold">{row.no || idx + 1}</td>
                    <td className="p-1">{row.aktivitas || ''}</td>
                    <td className="p-1">{row.potensi_bahaya || ''}</td>
                    <td className="p-1">{row.langkah_aman || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* E. PERALATAN KESELAMATAN */}
            <div className="bg-slate-200 border border-black font-bold px-2 py-0.5 uppercase text-[11px]">
              E. PERALATAN KESELAMATAN
            </div>
            <table className="w-full border-collapse border border-black text-[9.5px] mb-2">
              <thead>
                <tr className="bg-slate-100 font-bold text-center border-b border-black">
                  <th colSpan={3} className="border-r border-black p-1 w-[65%]">Alat Pelindung Diri</th>
                  <th className="p-1 w-[35%]">Perlengkapan Keselamatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                <tr className="divide-x divide-black">
                  <td className="p-1"><CheckboxIcon checked={apd.helm} /> Helm</td>
                  <td className="p-1"><CheckboxIcon checked={apd.sarung_katun} /> Sarung Tangan Katun</td>
                  <td className="p-1"><CheckboxIcon checked={apd.sarung_kulit} /> Sarung Kulit</td>
                  <td className="p-1"><CheckboxIcon checked={apd.radio_telekomunikasi} /> Radio Telekomunikasi</td>
                </tr>
                <tr className="divide-x divide-black">
                  <td className="p-1"><CheckboxIcon checked={apd.kacamata} /> Kacamata</td>
                  <td className="p-1"><CheckboxIcon checked={apd.sarung_karet} /> Sarung Tangan Karet</td>
                  <td className="p-1"><CheckboxIcon checked={apd.sarung_las} /> Sarung Tangan Las</td>
                  <td className="p-1"><CheckboxIcon checked={apd.rambu_keselamatan} /> Rambu/Tanda Keselamatan</td>
                </tr>
                <tr className="divide-x divide-black">
                  <td className="p-1"><CheckboxIcon checked={apd.sabuk_keselamatan} /> Sabuk Keselamatan</td>
                  <td className="p-1"><CheckboxIcon checked={apd.full_body_harness} /> Full Body Harness</td>
                  <td className="p-1"><CheckboxIcon checked={apd.sepatu_keselamatan} /> Sepatu Keselamatan</td>
                  <td className="p-1"><CheckboxIcon checked={apd.jaring_tali_keselamatan} /> Jaring/Tali Keselamatan</td>
                </tr>
                <tr className="divide-x divide-black">
                  <td className="p-1"><CheckboxIcon checked={apd.safety_vest} /> Safety Vest</td>
                  <td colSpan={2} className="p-1"><CheckboxIcon checked={apd.lainnya} /> Lainnya: {apd.lainnya_text || ''}</td>
                  <td className="p-1"><CheckboxIcon checked={apd.alat_lainnya} /> Lainnya: {apd.alat_lainnya_text || ''}</td>
                </tr>
              </tbody>
            </table>

            {/* F. TANDA TANGAN / PENGESAHAN */}
            <div className="border border-black grid grid-cols-3 divide-x divide-black text-center text-[10px]">
              {/* Diajukan Oleh */}
              <div className="p-2 flex flex-col justify-between min-h-[90px]">
                <div className="font-bold">Diajukan Oleh</div>
                <div className="h-12 flex items-center justify-center my-1">
                  {data.pemohon_tanda_tangan ? (
                    <img src={data.pemohon_tanda_tangan} alt="TTD Pemohon" className="max-h-12 max-w-full object-contain" />
                  ) : (
                    <span className="text-slate-300 italic text-[9px]">(Tanda Tangan)</span>
                  )}
                </div>
                <div className="font-bold border-t border-slate-300 pt-1">
                  Nama: {data.pemohon_nama || data.nama_pemohon || '( .................................... )'}
                </div>
              </div>

              {/* Disetujui Oleh */}
              <div className="p-2 flex flex-col justify-between min-h-[90px]">
                <div>
                  <div className="font-bold">Disetujui Oleh</div>
                  <div className="text-[9px] text-slate-600">PLT HSE</div>
                </div>
                <div className="h-12 flex items-center justify-center my-1">
                  {data.hse_tanda_tangan ? (
                    <img src={data.hse_tanda_tangan} alt="TTD HSE" className="max-h-12 max-w-full object-contain" />
                  ) : (
                    <span className="text-slate-300 italic text-[9px]">(Tanda Tangan)</span>
                  )}
                </div>
                <div className="font-bold border-t border-slate-300 pt-1">
                  Nama: {data.hse_nama || 'Viqi Zulfikar'}
                </div>
              </div>

              {/* Diketahui Oleh */}
              <div className="p-2 flex flex-col justify-between min-h-[90px]">
                <div>
                  <div className="font-bold">Diketahui oleh</div>
                  <div className="text-[9px] text-slate-600">Field Operation</div>
                </div>
                <div className="h-12 flex items-center justify-center my-1">
                  {data.field_operation_tanda_tangan ? (
                    <img src={data.field_operation_tanda_tangan} alt="TTD FO" className="max-h-12 max-w-full object-contain" />
                  ) : (
                    <span className="text-slate-300 italic text-[9px]">(Tanda Tangan)</span>
                  )}
                </div>
                <div className="font-bold border-t border-slate-300 pt-1">
                  Nama: {data.field_operation_nama || 'Kamaruddin'}
                </div>
              </div>
            </div>

            </div>

            {/* Bottom Footer Banner - flush edge to edge at bottom */}
            <div className="mt-8 -mx-6 sm:-mx-8 -mb-6 sm:-mb-8">
              <img
                src="/assets/footer.png"
                alt="Globallink Footer"
                className="w-full h-auto block"
              />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
