'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileCode2,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  MousePointerClick,
  Package,
  PieChart,
  Play,
  Plus,
  Radio,
  Search,
  Star,
  Store,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { XmlFeedConfig } from '@/data/types';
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
  sponsored: boolean;
}

export interface PriceBucketRow {
  label: string;
  count: number;
}

export interface AdminStats {
  totalProducts: number;
  totalOffers: number;
  totalStores: number;
  totalCategories: number;
  multiStoreProducts: number;
  sponsoredProducts: number;
  productsWithPhoto: number;
  lastUpdatedAt: string;
  categoryStats: CategoryStatRow[];
  storeStats: StoreStatRow[];
  priceBuckets: PriceBucketRow[];
  xmlFeeds: XmlFeedConfig[];
  gaConfigured: boolean;
  gaId: string;
  gscConfigured: boolean;
}

interface ClickLogEntry {
  store: string;
  productName: string;
  category: string;
  price: number;
  at: string;
}

interface AdminDashboardProps {
  stats: AdminStats;
}

const EXPECTED_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || '2026';
const DONUT_COLORS = ['#10b981', '#38bdf8', '#f59e0b', '#a855f7', '#f43f5e', '#14b8a6'];

type AdminTab = 'overview' | 'xml' | 'google';

export function AdminDashboard({ stats }: AdminDashboardProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [copiedSitemap, setCopiedSitemap] = useState(false);

  // Canlı ziyaretçi / Looker Studio embed + son tıklamalar
  const [lookerUrl, setLookerUrl] = useState('');
  const [lookerDraft, setLookerDraft] = useState('');
  const [clickLog, setClickLog] = useState<ClickLogEntry[]>([]);
  const [liveTime, setLiveTime] = useState('');

  // XML Feed Manager state
  const [feeds, setFeeds] = useState<XmlFeedConfig[]>(stats.xmlFeeds);
  const [storeName, setStoreName] = useState('');
  const [xmlUrl, setXmlUrl] = useState('');
  const [affiliateParam, setAffiliateParam] = useState('utm_source=fpavcisi&utm_medium=affiliate');
  const [sponsored, setSponsored] = useState(true);
  const [copiedJson, setCopiedJson] = useState(false);

  // GitHub direct publish state (optional PAT stored only in localStorage)
  const [ghToken, setGhToken] = useState('');
  const [syncStatus, setSyncStatus] = useState<{ type: 'idle' | 'loading' | 'ok' | 'err'; msg: string }>({
    type: 'idle',
    msg: '',
  });

  useEffect(() => {
    try {
      if (sessionStorage.getItem('fpavcisi_admin_auth') === 'ok') {
        setUnlocked(true);
      }
      const savedLooker = localStorage.getItem('fpavcisi_looker_url') || '';
      if (savedLooker) {
        setLookerUrl(savedLooker);
        setLookerDraft(savedLooker);
      }
      const savedToken = localStorage.getItem('fpavcisi_gh_pat') || '';
      if (savedToken) setGhToken(savedToken);

      const savedFeeds = localStorage.getItem('fpavcisi_xml_feeds_draft');
      if (savedFeeds) {
        const parsed = JSON.parse(savedFeeds);
        if (Array.isArray(parsed) && parsed.length > stats.xmlFeeds.length) {
          setFeeds(parsed);
        }
      }

      const rawClicks = JSON.parse(localStorage.getItem('fpavcisi_click_log') || '[]');
      if (Array.isArray(rawClicks)) setClickLog(rawClicks);
    } catch {
      // ignore
    }

    const tick = () => {
      setLiveTime(
        new Date().toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [stats.xmlFeeds.length]);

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

  const saveLookerUrl = (e: FormEvent) => {
    e.preventDefault();
    const clean = lookerDraft.trim();
    setLookerUrl(clean);
    try {
      if (clean) localStorage.setItem('fpavcisi_looker_url', clean);
      else localStorage.removeItem('fpavcisi_looker_url');
    } catch {
      // ignore
    }
  };

  const persistDraftFeeds = (next: XmlFeedConfig[]) => {
    setFeeds(next);
    try {
      localStorage.setItem('fpavcisi_xml_feeds_draft', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAddFeed = (e: FormEvent) => {
    e.preventDefault();
    const cleanStore = storeName.trim();
    const cleanUrl = xmlUrl.trim();
    if (!cleanStore || !cleanUrl.startsWith('http')) return;

    const newFeed: XmlFeedConfig = {
      id: `feed-${Date.now().toString(36)}`,
      storeName: cleanStore,
      xmlUrl: cleanUrl,
      affiliateParam: affiliateParam.trim() || undefined,
      sponsored,
      active: true,
      addedAt: new Date().toISOString(),
    };

    persistDraftFeeds([newFeed, ...feeds]);
    setStoreName('');
    setXmlUrl('');
    setSyncStatus({
      type: 'idle',
      msg: 'Liste güncellendi. Canlıya almak için "GitHub\'a Kaydet & Botu Çalıştır" butonunu kullanın.',
    });
  };

  const handleToggleFeed = (id: string) => {
    persistDraftFeeds(feeds.map((f) => (f.id === id ? { ...f, active: !f.active } : f)));
  };

  const handleToggleSponsored = (id: string) => {
    persistDraftFeeds(feeds.map((f) => (f.id === id ? { ...f, sponsored: !f.sponsored } : f)));
  };

  const handleDeleteFeed = (id: string) => {
    persistDraftFeeds(feeds.filter((f) => f.id !== id));
  };

  const copyFeedsJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(feeds, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSyncToGitHub = async () => {
    const token = ghToken.trim();
    if (!token) {
      setSyncStatus({
        type: 'err',
        msg: 'Önce GitHub Personal Access Token (PAT) girin veya aşağıdaki "JSON Kopyala" butonunu kullanın.',
      });
      return;
    }

    try {
      localStorage.setItem('fpavcisi_gh_pat', token);
    } catch {
      // ignore
    }

    setSyncStatus({ type: 'loading', msg: 'src/data/xml-feeds.json GitHub deposuna kaydediliyor...' });

    try {
      const apiBase = 'https://api.github.com/repos/fpavcisi/fpavcisi';
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
      };

      // 1. Mevcut dosyanın SHA değerini al
      const getRes = await fetch(`${apiBase}/contents/src/data/xml-feeds.json`, { headers });
      let sha: string | undefined;
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      }

      // 2. UTF-8 güvenli Base64 kodlama ile güncelle
      const jsonText = JSON.stringify(feeds, null, 2) + '\n';
      const bytes = new TextEncoder().encode(jsonText);
      let binary = '';
      bytes.forEach((b) => {
        binary += String.fromCharCode(b);
      });
      const contentBase64 = btoa(binary);

      const putRes = await fetch(`${apiBase}/contents/src/data/xml-feeds.json`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          message: 'chore(xml): update affiliate & sponsored XML feeds from admin panel',
          content: contentBase64,
          ...(sha ? { sha } : {}),
        }),
      });

      if (!putRes.ok) {
        const errBody = await putRes.json().catch(() => ({}));
        throw new Error(errBody.message || `GitHub HTTP ${putRes.status}`);
      }

      // 3. 6 saatlik tarama + XML botunu hemen tetikle
      const wfRes = await fetch(`${apiBase}/actions/workflows/update-prices.yml/dispatches`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ ref: 'main' }),
      });

      if (wfRes.ok) {
        setSyncStatus({
          type: 'ok',
          msg: 'XML listesi GitHub\'a kaydedildi ve tarama botu başlatıldı! Ürünler ~2 dakika içinde Sponsorlu Mağaza etiketiyle yayında olacak.',
        });
      } else {
        setSyncStatus({
          type: 'ok',
          msg: 'XML listesi GitHub\'a kaydedildi. Yeni ürünler sıradaki otomatik taramada (veya Actions sekmesinden manuel çalıştırdığınızda) eklenecek.',
        });
      }
    } catch (err) {
      setSyncStatus({
        type: 'err',
        msg: `Kaydetme hatası: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`,
      });
    }
  };

  // Chart calculations
  const maxCategoryProducts = useMemo(
    () => Math.max(1, ...stats.categoryStats.map((c) => c.productCount)),
    [stats.categoryStats]
  );

  const maxBucketCount = useMemo(
    () => Math.max(1, ...stats.priceBuckets.map((b) => b.count)),
    [stats.priceBuckets]
  );

  const donutSegments = useMemo(() => {
    const total = Math.max(1, stats.storeStats.reduce((s, r) => s + r.offerCount, 0));
    const circumference = 2 * Math.PI * 52;
    let offset = 0;
    return stats.storeStats.slice(0, 6).map((row, idx) => {
      const ratio = row.offerCount / total;
      const dash = ratio * circumference;
      const seg = {
        ...row,
        percent: Math.round(ratio * 100),
        color: DONUT_COLORS[idx % DONUT_COLORS.length],
        dasharray: `${dash} ${circumference - dash}`,
        dashoffset: -offset,
      };
      offset += dash;
      return seg;
    });
  }, [stats.storeStats]);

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
            Canlı ziyaretçi, grafikler ve XML mağaza yönetimi için erişim kodunu girin.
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
            Erişim kodu GitHub Variables (<code className="text-slate-300">NEXT_PUBLIC_ADMIN_PIN</code>) üzerinden yönetilir.
          </p>
        </div>
      </div>
    );
  }

  const photoCoveragePct = Math.round((stats.productsWithPhoto / Math.max(1, stats.totalProducts)) * 100);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Activity className="h-3.5 w-3.5" />
            fpavcisi.com Yönetim & Affiliate Merkezi
          </span>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-white">Admin Paneli</h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Son katalog taraması: <strong className="text-slate-200">{stats.lastUpdatedAt}</strong> (TSİ) •
            Canlı saat: <strong className="text-emerald-400 tabular-nums">{liveTime}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
          >
            Siteyi Gör
          </Link>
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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'overview'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Canlı Ziyaretçi & Grafikler
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('xml')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'xml'
              ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
              : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
          }`}
        >
          <FileCode2 className="h-4 w-4" />
          XML & Sponsorlu Mağazalar ({feeds.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('google')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'google'
              ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20'
              : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
          }`}
        >
          <Globe className="h-4 w-4" />
          Google & Bot Ayarları
        </button>
      </div>

      {/* TAB 1: OVERVIEW, LIVE VISITORS & CHARTS */}
      {activeTab === 'overview' && (
        <div className="space-y-7">
          {/* Top KPI Cards */}
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Canlı Ürün</span>
                <Package className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                {stats.totalProducts}
              </div>
              <div className="mt-1 text-[11px] text-emerald-400">%{photoCoveragePct} gerçek fotoğraflı</div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Doğrulanmış Teklif</span>
                <TrendingUp className="h-4 w-4 text-sky-400" />
              </div>
              <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                {stats.totalOffers}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">{stats.totalStores} aktif mağaza</div>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs text-amber-300">
                <span>Sponsorlu XML Ürün</span>
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              </div>
              <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                {stats.sponsoredProducts}
              </div>
              <div className="mt-1 text-[11px] text-amber-300/90">Aramalarda en üstte</div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Aktif Kategori</span>
                <BarChart3 className="h-4 w-4 text-purple-400" />
              </div>
              <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                {stats.totalCategories}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">{stats.multiStoreProducts} çoklu satıcı</div>
            </div>

            <div className="col-span-2 lg:col-span-1 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs text-emerald-300">
                <span>Mağaza Tıklaması</span>
                <MousePointerClick className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                {clickLog.length}
              </div>
              <div className="mt-1 text-[11px] text-emerald-300/90">Bu tarayıcıda + GA4 aktif</div>
            </div>
          </div>

          {/* Live Visitors & GA4 Realtime Panel */}
          <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/35 via-slate-900/90 to-slate-900 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <Radio className="h-4 w-4 text-emerald-400" />
                    Canlı Ziyaretçi & Gerçek Zamanlı Trafik (GA4)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Ölçüm Kimliği: <code className="text-emerald-300">{stats.gaId || 'Tanımlı Değil'}</code> —
                    Tüm ziyaretçiler ve <code>store_click</code> affiliate tıklamaları anlık izleniyor.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://analytics.google.com/analytics/web/#/realtime"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors"
                >
                  GA4 Canlı Ziyaretçileri Aç
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://lookerstudio.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
                >
                  Looker Studio
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Optional Looker Studio Embed for in-panel live GA4 charts */}
            <form onSubmit={saveLookerUrl} className="mt-4 flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={lookerDraft}
                onChange={(e) => setLookerDraft(e.target.value)}
                placeholder="İsteğe bağlı: GA4 Looker Studio gömme (embed) URL'sini yapıştırın, canlı grafik burada açılsın..."
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
              >
                Canlı Grafiği Bağla
              </button>
            </form>

            {lookerUrl && (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <iframe
                  src={lookerUrl}
                  title="GA4 Canlı Ziyaretçi Grafiği"
                  className="h-[420px] w-full border-0"
                  allowFullScreen
                />
              </div>
            )}

            {/* Recent Outbound Store Clicks */}
            {clickLog.length > 0 && (
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                <div className="text-xs font-bold text-slate-300 mb-2">
                  Son Mağaza Yönlendirmeleri (Bu Cihazda Test Edilenler)
                </div>
                <div className="space-y-1.5 max-h-36 overflow-y-auto text-xs">
                  {clickLog.slice(0, 8).map((c, i) => (
                    <div key={`${c.at}-${i}`} className="flex items-center justify-between gap-2 text-slate-400">
                      <span className="truncate text-slate-200">
                        <strong className="text-emerald-400">{c.store}</strong> — {c.productName}
                      </span>
                      <span className="shrink-0 tabular-nums text-slate-300">{formatTRY(c.price)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Visual Charts Grid (Donut + Price Segment Histogram) */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Store Share Donut Chart */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <PieChart className="h-4 w-4 text-emerald-400" />
                Mağaza Teklif Payı Grafiği
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Aktif tekliflerin ve en ucuz kazanımların mağazalara göre dağılımı
              </p>

              <div className="mt-5 flex flex-col sm:flex-row items-center gap-6">
                <div className="relative h-40 w-40 shrink-0">
                  <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                    <circle
                      cx="70"
                      cy="70"
                      r="52"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="18"
                    />
                    {donutSegments.map((seg) => (
                      <circle
                        key={seg.store}
                        cx="70"
                        cy="70"
                        r="52"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="18"
                        strokeDasharray={seg.dasharray}
                        strokeDashoffset={seg.dashoffset}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-extrabold text-white tabular-nums">
                      {stats.totalOffers}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">TOPLAM TEKLİF</span>
                  </div>
                </div>

                <div className="w-full space-y-2.5">
                  {donutSegments.map((seg) => (
                    <div key={seg.store} className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-3 w-3 rounded-sm shrink-0"
                          style={{ backgroundColor: seg.color }}
                        />
                        <span className="truncate font-semibold text-slate-200">{seg.store}</span>
                        {seg.sponsored && (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                            SPONSORLU
                          </span>
                        )}
                      </div>
                      <div className="shrink-0 tabular-nums text-slate-300">
                        <strong>%{seg.percent}</strong>{' '}
                        <span className="text-slate-500">({seg.offerCount})</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Price Segment Vertical Bar Chart */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <BarChart3 className="h-4 w-4 text-sky-400" />
                Fiyat Segment Dağılım Grafiği
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Katalogdaki ürünlerin en ucuz fiyat aralıklarına göre sayısı
              </p>

              <div className="mt-6 flex h-44 items-end justify-between gap-3 px-2">
                {stats.priceBuckets.map((b) => {
                  const pct = Math.max(8, Math.round((b.count / maxBucketCount) * 100));
                  return (
                    <div key={b.label} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
                      <span className="text-xs font-extrabold text-white tabular-nums">{b.count}</span>
                      <div className="w-full max-w-[54px] flex-1 flex items-end">
                        <div
                          className="w-full rounded-t-xl bg-gradient-to-t from-emerald-600 to-sky-400 transition-all"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400 text-center">
                        {b.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Category Horizontal Bar Chart + Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-extrabold text-white">Kategori Bazlı Ürün & Fiyat Grafiği</h2>
                <p className="text-xs text-slate-400">
                  Her kategorideki canlı ürün sayısı ve en düşük başlangıç fiyatı
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {stats.categoryStats.map((row) => {
                const widthPct = Math.max(6, Math.round((row.productCount / maxCategoryProducts) * 100));
                return (
                  <div key={row.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <Link
                        href={`/kategori/${row.id}/`}
                        className="font-bold text-slate-200 hover:text-emerald-400"
                      >
                        {row.label}
                      </Link>
                      <div className="flex items-center gap-3 tabular-nums">
                        <span className="text-slate-400">
                          <strong className="text-white">{row.productCount}</strong> ürün ({row.offerCount} teklif)
                        </span>
                        <span className="text-emerald-400 font-semibold hidden sm:inline">
                          Min: {formatTRY(row.minPrice)}
                        </span>
                      </div>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: XML & SPONSORED AFFILIATE MANAGER */}
      {activeTab === 'xml' && (
        <div className="space-y-6">
          {/* Add New XML Feed Form */}
          <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-slate-900/90 to-slate-900 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-base font-extrabold text-white">
              <FileCode2 className="h-5 w-5 text-amber-400" />
              Yeni Affiliate / Sponsorlu Mağaza XML Linki Ekle
            </div>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
              Affiliate anlaşması yaptığınız firmaların XML linkini (Google Merchant, Cimri, Akakçe, Ticimax, IdeaSoft, T-Soft formatları) buraya ekleyin. Eklenen firmaların ürünleri tüm aramalarda <strong>en üstte</strong> ve üzerinde{' '}
              <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                SPONSORLU MAĞAZA
              </span>{' '}
              etiketiyle otomatik listelenir.
            </p>

            <form onSubmit={handleAddFeed} className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Mağaza / Firma Adı *
                </label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Örn: İncehesap, Sinerji, Gaming.Gen.TR"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  XML Feed Linki (URL) *
                </label>
                <input
                  type="url"
                  required
                  value={xmlUrl}
                  onChange={(e) => setXmlUrl(e.target.value)}
                  placeholder="https://ornekfirma.com/feeds/urunler.xml"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Affiliate / Ref Parametresi (Opsiyonel)
                </label>
                <input
                  type="text"
                  value={affiliateParam}
                  onChange={(e) => setAffiliateParam(e.target.value)}
                  placeholder="utm_source=fpavcisi&ref=12345"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex items-end">
                <label className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-xs font-semibold text-slate-200">
                  <input
                    type="checkbox"
                    checked={sponsored}
                    onChange={(e) => setSponsored(e.target.checked)}
                    className="h-4 w-4 accent-amber-500"
                  />
                  <span>Aramalarda üstte &ldquo;Sponsorlu Mağaza&rdquo; olarak öne çıkar</span>
                </label>
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  XML Mağazasını Listeye Ekle
                </button>
              </div>
            </form>
          </div>

          {/* Configured XML Feeds List */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
            <div className="border-b border-slate-800 px-5 py-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-white">
                Kayıtlı XML Mağazaları ({feeds.length})
              </h2>
              <span className="text-xs text-slate-400">
                Her 6 saatte bir otomatik taranır
              </span>
            </div>

            {feeds.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                Henüz kayıtlı XML linki yok. Yukarıdaki formdan ilk affiliate mağazanızı ekleyin.
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {feeds.map((feed) => (
                  <div key={feed.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">{feed.storeName}</span>
                        {feed.sponsored && (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-500 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                            <Star className="h-3 w-3 fill-slate-950 stroke-[2]" />
                            SPONSORLU MAĞAZA
                          </span>
                        )}
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            feed.active
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {feed.active ? 'Aktif' : 'Pasif'}
                        </span>
                        {typeof feed.lastImportedCount === 'number' && (
                          <span className="text-[11px] text-slate-400">
                            {feed.lastImportedCount} ürün çekildi
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs text-sky-400">{feed.xmlUrl}</p>
                      {feed.affiliateParam && (
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Affiliate Param: <code className="text-slate-300">{feed.affiliateParam}</code>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleSponsored(feed.id)}
                        className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-amber-300 hover:border-amber-500/60"
                      >
                        {feed.sponsored ? 'Sponsorluğu Kaldır' : 'Sponsorlu Yap'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFeed(feed.id)}
                        className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-emerald-500/60"
                      >
                        {feed.active ? 'Durdur' : 'Aktifleştir'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFeed(feed.id)}
                        aria-label="Sil"
                        className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Publish / Sync to GitHub Box */}
          <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-extrabold text-white">
              <Play className="h-4 w-4 text-emerald-400" />
              XML Değişikliklerini Canlıya Al (GitHub Senkronizasyonu)
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Statik GitHub Pages altyapısında eklediğiniz XML linklerinin 6 saatlik bot tarafından çekilmesi için{' '}
              <code className="text-slate-200">src/data/xml-feeds.json</code> dosyasına kaydedilmesi gerekir. İsterseniz GitHub Token ile tek tıkla buradan kaydedip botu hemen çalıştırabilir, isterseniz JSON&apos;u kopyalayıp GitHub&apos;da yapıştırabilirsiniz.
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2 relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  value={ghToken}
                  onChange={(e) => setGhToken(e.target.value)}
                  placeholder="GitHub Personal Access Token (sadece tarayıcınızda saklanır)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-3.5 py-2.5 text-base sm:text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <button
                type="button"
                disabled={syncStatus.type === 'loading'}
                onClick={handleSyncToGitHub}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                {syncStatus.type === 'loading' ? 'Kaydediliyor...' : 'GitHub\'a Kaydet & Botu Çalıştır'}
              </button>
            </div>

            {syncStatus.msg && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  syncStatus.type === 'err'
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    : syncStatus.type === 'ok'
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-slate-700 bg-slate-950 text-slate-300'
                }`}
              >
                {syncStatus.msg}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={copyFeedsJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedJson ? 'JSON Kopyalandı!' : 'xml-feeds.json Kopyala'}
              </button>
              <a
                href="https://github.com/fpavcisi/fpavcisi/edit/main/src/data/xml-feeds.json"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-sky-400 hover:border-sky-500/50"
              >
                GitHub&apos;da xml-feeds.json Düzenle
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: GOOGLE & BOT SETTINGS */}
      {activeTab === 'google' && (
        <div className="grid gap-4 md:grid-cols-2">
          {/* Google Analytics */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-white">
                <Globe className="h-5 w-5 text-emerald-400" />
                Google Analytics (GA4)
              </div>
              {stats.gaConfigured ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Aktif ({stats.gaId})
                </span>
              ) : (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                  Kurulum Bekliyor
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Anlık ziyaretçi, trafik kaynakları ve <code className="text-slate-200">store_click</code> affiliate tıklamaları Google Analytics 4 üzerinden canlı takip edilir.
            </p>
            <a
              href="https://analytics.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400"
            >
              Google Analytics Aç
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Google Search Console */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-white">
                <Search className="h-5 w-5 text-sky-400" />
                Google Search Console & Sitemap
              </div>
              {stats.gscConfigured ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Doğrulandı
                </span>
              ) : (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                  Doğrulama Bekliyor
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Google arama performansı, tıklama oranı ve dizine eklenen sayfaları takip edin.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href="https://search.google.com/search-console"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-sky-400"
              >
                Search Console Aç
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={copySitemap}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedSitemap ? 'Kopyalandı!' : 'Sitemap Kopyala'}
              </button>
            </div>
          </div>

          {/* 6-Hour Automation Status */}
          <div className="md:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">
                  Otomatik 6 Saatlik Fiyat, XML & Telegram Botu
                </div>
                <div className="text-xs text-slate-400">
                  Türkiye saatiyle her gün 00:00, 06:00, 12:00 ve 18:00&apos;da çalışır.
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://github.com/fpavcisi/fpavcisi/actions"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50"
              >
                GitHub Actions Geçmişi
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://t.me/fpavcisi"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
              >
                Telegram (@fpavcisi)
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Store Performance Summary */}
          <div className="md:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
            <div className="border-b border-slate-800 px-5 py-3.5 flex items-center gap-2 text-sm font-bold text-white">
              <Store className="h-4 w-4 text-emerald-400" />
              Mağaza Performans Tablosu
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/60 text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Mağaza</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Aktif Teklif</th>
                    <th className="px-4 py-2.5 font-semibold text-right">En Ucuz Kazanım</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {stats.storeStats.map((row) => (
                    <tr key={row.store} className="hover:bg-slate-800/30">
                      <td className="px-4 py-2.5 font-semibold text-white">
                        {row.store}{' '}
                        {row.sponsored && (
                          <span className="ml-1.5 rounded bg-amber-500 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950">
                            SPONSORLU
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-slate-300">{row.offerCount}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-emerald-400 font-semibold">
                        {row.cheapestWins}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
