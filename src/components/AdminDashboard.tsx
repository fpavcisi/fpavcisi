'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  LogOut,
  Package,
  Search,
  Store,
  TrendingUp,
} from 'lucide-react';
import { formatTRY } from '@/lib/catalog';

export interface CategoryStatRow {
  id: string;
  label: string;
  productCount: number;
  offerCount: number;
  minPrice: number;
  avgPrice: number;
}

export interface StoreStatRow {
  store: string;
  offerCount: number;
  cheapestWins: number;
}

export interface AdminStats {
  totalProducts: number;
  totalOffers: number;
  totalStores: number;
  totalCategories: number;
  multiStoreProducts: number;
  lastUpdatedAt: string;
  categoryStats: CategoryStatRow[];
  storeStats: StoreStatRow[];
  gaConfigured: boolean;
  gaId: string;
  gscConfigured: boolean;
}

interface AdminDashboardProps {
  stats: AdminStats;
}

const EXPECTED_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || '2026';

export function AdminDashboard({ stats }: AdminDashboardProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [copiedSitemap, setCopiedSitemap] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('fpavcisi_admin_auth') === 'ok') {
        setUnlocked(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (pin.trim() === EXPECTED_PIN) {
      setUnlocked(true);
      setError('');
      try {
        sessionStorage.setItem('fpavcisi_admin_auth', 'ok');
      } catch {
        // ignore
      }
    } else {
      setError('Hatalı erişim kodu.');
    }
  };

  const handleLogout = () => {
    setUnlocked(false);
    setPin('');
    try {
      sessionStorage.removeItem('fpavcisi_admin_auth');
    } catch {
      // ignore
    }
  };

  const copySitemap = async () => {
    try {
      await navigator.clipboard.writeText('https://fpavcisi.com/sitemap.xml');
      setCopiedSitemap(true);
      setTimeout(() => setCopiedSitemap(false), 2000);
    } catch {
      // ignore
    }
  };

  if (!unlocked) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4 py-12">
        <div className="w-full rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-center text-xl font-extrabold text-white">
            F/P Avcısı Yönetim Paneli
          </h1>
          <p className="mt-1 text-center text-xs text-slate-400">
            Katalog, mağaza ve Google istatistiklerini görmek için erişim kodunu girin.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-pin" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Erişim Kodu (PIN)
              </label>
              <input
                id="admin-pin"
                type="password"
                autoComplete="current-password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white tracking-widest focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {error && <p className="text-xs font-semibold text-rose-400">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              Giriş Yap
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] text-slate-500">
            Varsayılan PIN GitHub Variables üzerinden (<code className="text-slate-300">NEXT_PUBLIC_ADMIN_PIN</code>) değiştirilebilir.
          </p>
        </div>
      </div>
    );
  }

  const maxCatCount = Math.max(...stats.categoryStats.map((c) => c.productCount), 1);
  const maxStoreOffers = Math.max(...stats.storeStats.map((s) => s.offerCount), 1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Activity className="h-3.5 w-3.5" />
            fpavcisi.com Yönetim & İstatistik Paneli
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
            Genel Bakış & Google Entegrasyonu
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="https://github.com/fpavcisi/fpavcisi/actions"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/60"
          >
            GitHub Bot Logları
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Çıkış
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Canlı Stoktaki Ürün</span>
            <Package className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-white tabular-nums">
            {stats.totalProducts}
          </div>
          <div className="mt-1 text-xs text-emerald-400">
            {stats.totalCategories} aktif kategoride
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Doğrulanmış Mağaza Teklifi</span>
            <Store className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-white tabular-nums">
            {stats.totalOffers}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {stats.totalStores} aktif mağaza • {stats.multiStoreProducts} çoklu kıyaslama
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Otomatik Tarama Döngüsü</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-xl font-extrabold text-white">6 Saatte Bir</div>
          <div className="mt-1 text-xs text-slate-400">
            00:00 • 06:00 • 12:00 • 18:00 (TSİ)
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Son Fiyat Güncellemesi</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-lg font-extrabold text-white tabular-nums">
            {stats.lastUpdatedAt}
          </div>
          <div className="mt-1 text-xs text-emerald-400">Otomatik GitHub Actions</div>
        </div>
      </div>

      {/* Google Analytics & Search Console Card */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-amber-400" />
              Google Analytics 4 (GA4)
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                stats.gaConfigured
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              }`}
            >
              {stats.gaConfigured ? `Aktif (${stats.gaId})` : 'Kurulum Bekliyor'}
            </span>
          </div>

          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            Canlı ziyaretçi sayısı, en çok bakılan ürünler ve trafik kaynaklarını görmek için GA4 Ölçüm Kimliğini (<code className="text-slate-200">G-XXXXXXXXXX</code>) GitHub repo değişkenine eklemen yeterli.
          </p>

          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs text-slate-300 space-y-1.5">
            <div>1. <strong className="text-white">analytics.google.com</strong> → Web Akışı oluştur → <code className="text-emerald-400">G-XXXX...</code> kodunu al.</div>
            <div>2. GitHub Repo → <strong>Settings → Secrets and variables → Actions → Variables</strong></div>
            <div>3. Yeni variable ekle: Ad = <code className="text-emerald-400">NEXT_PUBLIC_GA_ID</code>, Değer = <code className="text-amber-300">G-XXXXXXXXXX</code></div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <a
              href="https://analytics.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              Google Analytics’i Aç
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://github.com/fpavcisi/fpavcisi/settings/variables/actions"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
            >
              GitHub Variables Ayarı
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Search className="h-5 w-5 text-sky-400" />
              Google Search Console (SEO)
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                stats.gscConfigured
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              }`}
            >
              {stats.gscConfigured ? 'Doğrulama Etiketi Aktif' : 'Doğrulama Bekliyor'}
            </span>
          </div>

          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            Google aramalarında hangi kelimelerden tıklandığını görmek ve 390+ ürün sayfasını hızlı indeksletmek için Search Console’a <code className="text-emerald-400">sitemap.xml</code> adresini ekle.
          </p>

          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs text-slate-300 space-y-1.5">
            <div>1. <strong className="text-white">search.google.com/search-console</strong> → <code className="text-emerald-400">https://fpavcisi.com</code> ekle.</div>
            <div>2. HTML Etiketi yönteminden <code className="text-amber-300">content=&quot;...&quot;</code> değerini kopyalayıp GitHub Variable: <code className="text-emerald-400">NEXT_PUBLIC_GSC_VERIFICATION</code> olarak ekle.</div>
            <div>3. Doğrulama sonrası <strong>Site Haritaları</strong> bölümüne aşağıdaki sitemap URL’sini gönder:</div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={copySitemap}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
            >
              {copiedSitemap ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Kopyalandı!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  sitemap.xml Kopyala
                </>
              )}
            </button>
            <a
              href="https://search.google.com/search-console"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
            >
              Search Console’u Aç
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Category & Store Analytics */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Category Distribution */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-base font-extrabold text-white mb-4 flex items-center gap-2">
            <Globe className="h-4 w-4 text-emerald-400" />
            Kategori Bazlı Ürün & Fiyat Dağılımı
          </h2>
          <div className="space-y-3">
            {stats.categoryStats.map((cat) => {
              const pct = Math.round((cat.productCount / maxCatCount) * 100);
              return (
                <div key={cat.id} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <Link
                      href={`/kategori/${cat.id}/`}
                      className="font-bold text-white hover:text-emerald-400"
                    >
                      {cat.label}
                    </Link>
                    <div className="flex items-center gap-3 tabular-nums text-slate-400">
                      <span><strong className="text-slate-200">{cat.productCount}</strong> ürün</span>
                      <span>Min: <strong className="text-emerald-400">{formatTRY(cat.minPrice)}</strong></span>
                      <span>Ort: <strong className="text-slate-200">{formatTRY(cat.avgPrice)}</strong></span>
                    </div>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Store Distribution */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <h2 className="text-base font-extrabold text-white mb-4 flex items-center gap-2">
            <Store className="h-4 w-4 text-sky-400" />
            Mağaza Performansı
          </h2>
          <div className="space-y-3.5">
            {stats.storeStats.map((st) => {
              const pct = Math.round((st.offerCount / maxStoreOffers) * 100);
              return (
                <div key={st.store} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{st.store}</span>
                    <span className="font-semibold text-emerald-400 tabular-nums">
                      {st.offerCount} teklif
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    En ucuz olduğu ürün sayısı: <strong className="text-slate-200">{st.cheapestWins}</strong>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-sky-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
