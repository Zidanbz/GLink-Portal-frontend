'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, SlidersHorizontal } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await response.json();
      if (!response.ok) { setError(data.message || 'Login gagal. Silakan coba lagi.'); return; }
      window.location.replace('/admin');
    } catch { setError('Server belum dapat dihubungi. Silakan coba lagi.'); }
    finally { setPending(false); }
  }

  return (
    <main className="min-h-dvh bg-slate-50 text-slate-900 grid lg:grid-cols-[1.05fr_1fr]">
      <section className="hidden lg:flex relative overflow-hidden bg-[#101e38] text-white p-12 xl:p-16 flex-col justify-between">
        <div aria-hidden="true" className="absolute -right-32 top-20 size-96 rounded-full border border-white/10" />
        <div aria-hidden="true" className="absolute -right-12 top-40 size-56 rounded-full border border-cyan-300/20" />
        <div className="relative flex items-center gap-3">
          <div role="img" aria-label="Logo Globallink" className="size-12 rounded-xl bg-white bg-[url('/logo-mark.png')] bg-center bg-contain bg-no-repeat border-4 border-white" />
          <div><p className="font-bold tracking-tight text-xl">GLink Portal</p><p className="text-xs text-slate-400">PT Globallink Smart IT Solution</p></div>
        </div>
        <div className="relative max-w-md py-16">
          <div className="size-14 rounded-2xl bg-cyan-400/10 border border-cyan-300/20 flex items-center justify-center mb-8"><SlidersHorizontal className="size-6 text-cyan-300" /></div>
          <span className="text-xs font-semibold tracking-[0.22em] text-cyan-300 uppercase">Ruang pengelola</span>
          <h1 className="text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.15] mt-4">Satu tempat untuk<br />mengatur formulir.</h1>
          <p className="text-slate-300 text-sm leading-7 mt-6">Kelola judul, label, dan pilihan pengajuan agar setiap formulir sesuai kebutuhan tim.</p>
          <div className="mt-9 space-y-4 text-sm text-slate-200">
            {['Pengaturan empat menu pengajuan', 'Daftar atasan dan kategori terpusat', 'Konfigurasi tersimpan untuk seluruh tim'].map(text => <div key={text} className="flex items-center gap-3"><span className="size-5 rounded-full bg-cyan-300/10 flex items-center justify-center"><Check className="size-3 text-cyan-300" /></span>{text}</div>)}
          </div>
        </div>
        <p className="relative text-xs text-slate-400">Portal administrasi internal Globallink.</p>
      </section>

      <section className="flex min-h-dvh flex-col px-6 py-8 sm:px-12">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 self-start"><ArrowLeft className="size-4" />Kembali ke portal</Link>
        <div className="w-full max-w-sm mx-auto flex-1 flex flex-col justify-center py-14">
          <div className="size-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-7"><LockKeyhole className="size-5 text-blue-700" /></div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Admin GLink</p>
          <h2 className="text-3xl font-bold tracking-tight mt-2">Selamat datang kembali</h2>
          <p className="text-sm text-slate-500 leading-6 mt-3 mb-8">Masuk dengan akun admin untuk mengelola formulir dan data pilihan.</p>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-semibold mb-2">Email admin</label>
              <div className="relative"><Mail className="absolute left-3.5 top-3.5 size-4 text-slate-400" /><input id="admin-email" name="email" type="email" autoComplete="username" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} placeholder="Masukkan email admin" className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-50" /></div>
            </div>
            <div>
              <label htmlFor="admin-password" className="block text-sm font-semibold mb-2">Kata sandi</label>
              <div className="relative"><LockKeyhole className="absolute left-3.5 top-3.5 size-4 text-slate-400" /><input id="admin-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required maxLength={1024} value={password} onChange={e => setPassword(e.target.value)} placeholder="Masukkan kata sandi" className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-12 py-3 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-50" /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={showPassword} className="absolute right-2 top-2 p-1.5 rounded-md text-slate-400 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
            </div>
            {error && <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-xl p-3">{error}</p>}
            <button type="submit" disabled={pending} className="w-full flex items-center justify-center gap-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm px-5 py-3.5 shadow-sm disabled:opacity-60 transition-colors">{pending ? 'Sedang masuk…' : 'Masuk ke panel admin'}<ArrowRight className="size-4" /></button>
          </form>
          <div className="mt-7 flex items-center gap-2 justify-center text-xs text-slate-500"><ShieldCheck className="size-4 text-slate-400" />Akses khusus pengelola yang berwenang.</div>
        </div>
        <p className="text-center text-xs text-slate-400">GLink Portal · Administrasi Karyawan</p>
      </section>
    </main>
  );
}
