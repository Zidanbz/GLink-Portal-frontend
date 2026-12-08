'use client';

import { useState, type SetStateAction } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { K3_ROLES, updateK3Personnel, type AppConfig, type K3Contact, type K3Role } from '@/lib/config';

export default function K3PersonnelEditor({ config, onChange }: { config: AppConfig; onChange: (update: SetStateAction<AppConfig>) => void }) {
  const [drafts, setDrafts] = useState<Record<K3Role, K3Contact>>({ koordinator: { nama: '', telepon: '' }, pengawas: { nama: '', telepon: '' }, hse: { nama: '', telepon: '' } });
  const [error, setError] = useState('');
  const update = (role: K3Role, change: (rows: K3Contact[]) => K3Contact[]) => onChange(prev => updateK3Personnel(prev, role, change(prev.dropdowns.k3_personnel[role])));
  const add = (role: K3Role) => {
    const person = { nama: drafts[role].nama.trim(), telepon: drafts[role].telepon.trim() };
    if (!person.nama || person.nama.length > 150 || !/^\+?[0-9][0-9 ()-]{5,24}$/.test(person.telepon)) { setError('Isi nama (maksimal 150 karakter) dan nomor telepon yang valid.'); return; }
    if (config.dropdowns.k3_personnel[role].some(row => row.nama.toLocaleLowerCase('id') === person.nama.toLocaleLowerCase('id'))) { setError('Nama tersebut sudah ada pada daftar petugas ini.'); return; }
    update(role, rows => [...rows, person]);
    setDrafts(prev => ({ ...prev, [role]: { nama: '', telepon: '' } }));
    setError('');
  };
  const inputClass = 'w-full min-w-0 rounded-lg border border-slate-300 bg-white p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';
  return <div className="space-y-5">
    <p className="text-sm text-slate-500">Pilih petugas default untuk formulir baru. Nomor telepon mengikuti nama yang dipilih. Buka kelola daftar untuk menambah atau memperbarui petugas.</p>
    {error && <p role="alert" className="rounded-lg bg-rose-50 text-rose-700 p-3 text-sm">{error}</p>}
    {K3_ROLES.map(role => {
      const rows = config.dropdowns.k3_personnel[role.id];
      return <section key={role.id} className="rounded-xl border border-slate-200 p-4 space-y-4">
        <h3 className="text-sm font-bold">{role.label}</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="text-xs font-semibold" htmlFor={`admin-k3-${role.id}`}>Nama {role.label}
            <select id={`admin-k3-${role.id}`} value={rows[0].nama} onChange={event => update(role.id, items => { const chosen = items.find(item => item.nama === event.target.value)!; return [chosen, ...items.filter(item => item !== chosen)]; })} className={`${inputClass} mt-1`}>
              {rows.map((row, index) => <option key={index} value={row.nama}>{row.nama}</option>)}
            </select>
          </label>
          <label className="text-xs font-semibold" htmlFor={`admin-k3-${role.id}-phone`}>Nomor telepon
            <input id={`admin-k3-${role.id}-phone`} value={rows[0].telepon} readOnly className={`${inputClass} mt-1 bg-slate-50`} />
          </label>
        </div>
        <details className="border-t border-slate-100 pt-3">
          <summary className="cursor-pointer text-xs font-semibold text-blue-700">Kelola daftar petugas ({rows.length})</summary>
          <div className="space-y-3 mt-4">
            {rows.map((person, index) => <div key={index} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_1fr_auto] gap-2 items-end rounded-lg bg-slate-50 p-3">
              <label className="text-xs font-medium col-span-2 sm:col-span-1">Nama<input aria-label={`Nama ${role.label} ${index + 1}`} maxLength={150} value={person.nama} onChange={event => update(role.id, items => items.map((item, i) => i === index ? { ...item, nama: event.target.value } : item))} className={`${inputClass} mt-1`} /></label>
              <label className="text-xs font-medium">Telepon<input aria-label={`Telepon ${role.label} ${index + 1}`} type="tel" maxLength={26} value={person.telepon} onChange={event => update(role.id, items => items.map((item, i) => i === index ? { ...item, telepon: event.target.value } : item))} className={`${inputClass} mt-1`} /></label>
              <button type="button" aria-label={`Hapus ${person.nama}`} title={rows.length === 1 ? 'Minimal satu petugas harus tersedia' : 'Hapus dari daftar'} disabled={rows.length === 1} onClick={() => update(role.id, items => items.filter((_, i) => i !== index))} className="p-2.5 rounded-lg text-rose-600 hover:bg-rose-50 disabled:opacity-30"><Trash2 className="size-4" /></button>
            </div>)}
            <div className="grid sm:grid-cols-[1fr_1fr_auto] gap-2 border-t border-slate-200 pt-4">
              <input aria-label={`Nama baru ${role.label}`} placeholder="Nama petugas baru" maxLength={150} value={drafts[role.id].nama} onChange={event => setDrafts(prev => ({ ...prev, [role.id]: { ...prev[role.id], nama: event.target.value } }))} className={inputClass} />
              <input aria-label={`Telepon baru ${role.label}`} placeholder="Nomor telepon" type="tel" maxLength={26} value={drafts[role.id].telepon} onChange={event => setDrafts(prev => ({ ...prev, [role.id]: { ...prev[role.id], telepon: event.target.value } }))} className={inputClass} />
              <button type="button" onClick={() => add(role.id)} className="rounded-lg bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 flex items-center justify-center gap-2"><Plus className="size-4" />Tambah</button>
            </div>
          </div>
        </details>
      </section>;
    })}
  </div>;
}
