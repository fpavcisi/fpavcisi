'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BarChart3,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileCode2,
  Link2,
  Lock,
  LogOut,
  Package,
  PieChart,
  Plus,
  Radio,
  Search,
  Star,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { AffiliateRule, XmlFeedConfig } from '@/data/types';
import { slugifyStoreKey } from '@/lib/affiliate';
import { formatTRY } from '@/lib/catalog';
import {
  fetchAbacusBatch,
  getDateRangeBuckets,
  getLast7DayBuckets,
  getTodayIsoTr,
  getVisitorBucketKeys,
} from '@/components/VisitorTracker';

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
  affiliateRules: AffiliateRule[];
  gaConfigured: boolean;
  gaId: string;
  gscConfigured: boolean;
}

interface AdminDashboardProps {
  stats: AdminStats;
}

const EXPECTED_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || '2026';
const ADMIN_API_URL = process.env.NEXT_PUBLIC_ADMIN_API_URL || '';
const DONUT_COLORS = ['#10b981', '#38bdf8', '#f59e0b', '#a855f7', '#f43f5e', '#14b8a6'];

type AdminTab = 'overview' | 'xml' | 'affiliate';

async function syncViaAdminApi(params: {
  pin: string;
  type: 'xml' | 'affiliate';
  data: unknown;
}) {
  const res = await fetch(ADMIN_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Sunucu hatası (${res.status})`);
  }
  return body;
}

export function AdminDashboard({ stats }: AdminDashboardProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Canlı + günlük / haftalık / aylık ziyaretçi sayıları
  const [liveStats, setLiveStats] = useState({
    online: 0,
    today: 0,
    weekly: 0,
    monthly: 0,
    total: 0,
    clicks: 0,
    last7Days: [] as { label: string; count: number }[],
    storeClicks: [] as { store: string; clicks: number; hasAffiliate: boolean }[],
    recentClicks: [] as { store: string; productName: string; category: string; price: number; at: string }[],
    loading: true,
  });

  // Tarih aralığı ziyaretçi sorgusu
  const [rangeStart, setRangeStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return getTodayIsoTr(d);
  });
  const [rangeEnd, setRangeEnd] = useState(() => getTodayIsoTr());
  const [rangeResult, setRangeResult] = useState<{
    loading: boolean;
    total: number;
    days: { label: string; count: number }[];
    error: string;
  } | null>(null);

  const handleRangeQuery = async (e: FormEvent) => {
    e.preventDefault();
    const buckets = getDateRangeBuckets(rangeStart, rangeEnd);
    if (buckets.length === 0) {
      setRangeResult({
        loading: false,
        total: 0,
        days: [],
        error: 'Başlangıç tarihi bitiş tarihinden büyük olamaz.',
      });
      return;
    }
    setRangeResult({ loading: true, total: 0, days: [], error: '' });
    const counts = await fetchAbacusBatch(
      buckets.map((b) => b.key),
      4,
      140
    );
    const days = buckets.map((b, i) => ({ label: b.label, count: counts[i] ?? 0 }));
    const total = days.reduce((s, d) => s + d.count, 0);
    setRangeResult({ loading: false, total, days, error: '' });
  };

  // XML Mağaza state (sadece Mağaza Adı + XML Linki)
  const [feeds, setFeeds] = useState<XmlFeedConfig[]>(stats.xmlFeeds);
  const [xmlStoreName, setXmlStoreName] = useState('');
  const [xmlUrl, setXmlUrl] = useState('');
  const [xmlMsg, setXmlMsg] = useState<{ type: 'idle' | 'loading' | 'ok' | 'err'; text: string }>({
    type: 'idle',
    text: '',
  });

  // Affiliate Linkleri state (sadece Mağaza Adı + Affiliate Linki/Kodu)
  const [affiliateRules, setAffiliateRules] = useState<AffiliateRule[]>(stats.affiliateRules);
  const [affStore, setAffStore] = useState('');
  const [affValue, setAffValue] = useState('');
  const [affMsg, setAffMsg] = useState<{ type: 'idle' | 'loading' | 'ok' | 'err'; text: string }>({
    type: 'idle',
    text: '',
  });

  useEffect(() => {
    try {
      if (sessionStorage.getItem('fpavcisi_admin_auth') === 'ok') setUnlocked(true);

      const savedFeeds = localStorage.getItem('fpavcisi_xml_feeds_draft');
      if (savedFeeds) {
        const parsed = JSON.parse(savedFeeds);
        if (Array.isArray(parsed) && parsed.length > stats.xmlFeeds.length) setFeeds(parsed);
      }

      const savedAff = localStorage.getItem('fpavcisi_aff_rules_draft');
      if (savedAff) {
        const parsed = JSON.parse(savedAff);
        if (Array.isArray(parsed) && parsed.length > stats.affiliateRules.length) {
          setAffiliateRules(parsed);
        }
      }
      const cachedStats = localStorage.getItem('fpavcisi_admin_stats_cache');
      if (cachedStats) {
        const parsed = JSON.parse(cachedStats);
        if (parsed && typeof parsed.total === 'number') {
          setLiveStats((prev) => ({ ...prev, ...parsed, loading: false }));
        }
      }
    } catch {
      // ignore
    }

    const loadLiveCounts = async (includeStores = true) => {
      const { liveKey, monthKey, totalKey, clicksKey } = getVisitorBucketKeys();
      const sevenDays = getLast7DayBuckets();

      const storeNames = Array.from(
        new Set([
          ...stats.storeStats.map((s) => s.store),
          ...stats.affiliateRules.filter((r) => r.active).map((r) => r.storeName),
        ])
      );

      // 429 rate-limit engellemek için 4'lü küçük gruplar halinde çek
      const coreResults = await fetchAbacusBatch([liveKey, monthKey, totalKey, clicksKey], 4, 150);
      const dayResults = await fetchAbacusBatch(
        sevenDays.map((d) => d.key),
        4,
        150
      );
      const storeClickResults = includeStores
        ? await fetchAbacusBatch(
            storeNames.map((name) => `store-click-${slugifyStoreKey(name)}`),
            3,
            180
          )
        : null;

      let recentClicks: { store: string; productName: string; category: string; price: number; at: string }[] = [];
      try {
        const rawLog = JSON.parse(localStorage.getItem('fpavcisi_click_log') || '[]');
        if (Array.isArray(rawLog)) recentClicks = rawLog.slice(0, 8);
      } catch {}

      const activeAffStores = new Set(
        stats.affiliateRules.filter((r) => r.active).map((r) => r.storeName.trim().toLowerCase())
      );

      setLiveStats((prev) => {
        const online = coreResults[0] !== null ? coreResults[0] : prev.online;
        const monthRaw = coreResults[1] !== null ? coreResults[1] : prev.monthly;
        const total = coreResults[2] !== null ? Math.max(coreResults[2], prev.total) : prev.total;
        const clicks = coreResults[3] !== null ? Math.max(coreResults[3], prev.clicks) : prev.clicks;

        const last7Days = sevenDays.map((d, idx) => {
          const prevDay = prev.last7Days.find((p) => p.label === d.label)?.count ?? 0;
          const fresh = dayResults[idx];
          return {
            label: d.label,
            count: fresh !== null ? fresh : prevDay,
          };
        });

        const today = last7Days[last7Days.length - 1]?.count ?? prev.today;
        const weekly = last7Days.reduce((sum, item) => sum + item.count, 0);
        const monthly = Math.max(monthRaw, weekly);

        const storeClicks = storeClickResults
          ? storeNames
              .map((store, idx) => {
                const prevStore = prev.storeClicks.find((s) => s.store === store)?.clicks ?? 0;
                const fresh = storeClickResults[idx];
                return {
                  store,
                  clicks: fresh !== null ? Math.max(fresh, prevStore) : prevStore,
                  hasAffiliate: activeAffStores.has(store.trim().toLowerCase()),
                };
              })
              .sort((a, b) => b.clicks - a.clicks || a.store.localeCompare(b.store))
          : prev.storeClicks;

        const nextState = {
          online,
          today,
          weekly,
          monthly,
          total,
          clicks,
          last7Days,
          storeClicks,
          recentClicks,
          loading: false,
        };

        try {
          localStorage.setItem('fpavcisi_admin_stats_cache', JSON.stringify(nextState));
        } catch {}

        return nextState;
      });
    };

    loadLiveCounts(true);
    const poll = setInterval(() => loadLiveCounts(false), 45000);
    return () => clearInterval(poll);
  }, [stats.xmlFeeds.length, stats.affiliateRules.length]);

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

  const saveXmlFeeds = async (next: XmlFeedConfig[]) => {
    setFeeds(next);
    try {
      localStorage.setItem('fpavcisi_xml_feeds_draft', JSON.stringify(next));
    } catch {
      // ignore
    }

    if (!ADMIN_API_URL) {
      setXmlMsg({
        type: 'ok',
        text: 'Listeye eklendi. Otomatik bulut senkronizasyonu (Worker) bağlandığında bot anında çekecek.',
      });
      return;
    }

    setXmlMsg({ type: 'loading', text: 'Kaydediliyor ve XML çekme botu başlatılıyor...' });
    try {
      await syncViaAdminApi({ pin: EXPECTED_PIN, type: 'xml', data: next });
      setXmlMsg({
        type: 'ok',
        text: 'Otomatik kaydedildi ve bot başlatıldı! Ürünler ~2 dk içinde Sponsorlu Mağaza olarak yayında olacak.',
      });
    } catch (err) {
      setXmlMsg({
        type: 'err',
        text: `Kayıt hatası: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`,
      });
    }
  };

  const handleAddXml = async (e: FormEvent) => {
    e.preventDefault();
    const s = xmlStoreName.trim();
    const u = xmlUrl.trim();
    if (!s || !u.startsWith('http')) return;

    const next: XmlFeedConfig[] = [
      {
        id: `feed-${Date.now().toString(36)}`,
        storeName: s,
        xmlUrl: u,
        sponsored: true,
        active: true,
        addedAt: new Date().toISOString(),
      },
      ...feeds,
    ];
    setXmlStoreName('');
    setXmlUrl('');
    await saveXmlFeeds(next);
  };

  const saveAffiliateRules = async (next: AffiliateRule[]) => {
    setAffiliateRules(next);
    try {
      localStorage.setItem('fpavcisi_aff_rules_draft', JSON.stringify(next));
    } catch {
      // ignore
    }

    if (!ADMIN_API_URL) {
      setAffMsg({
        type: 'ok',
        text: 'Listeye eklendi. Otomatik bulut senkronizasyonu (Worker) bağlandığında tüm butonlara yansıyacak.',
      });
      return;
    }

    setAffMsg({ type: 'loading', text: 'Affiliate linki kaydediliyor ve site güncelleniyor...' });
    try {
      await syncViaAdminApi({ pin: EXPECTED_PIN, type: 'affiliate', data: next });
      setAffMsg({
        type: 'ok',
        text: 'Otomatik kaydedildi! 1-2 dakika içinde bu mağazanın tüm "Mağazaya Git" butonları affiliate linkinizle çalışacak.',
      });
    } catch (err) {
      setAffMsg({
        type: 'err',
        text: `Kayıt hatası: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`,
      });
    }
  };

  const handleAddAffiliate = async (e: FormEvent) => {
    e.preventDefault();
    const s = affStore.trim();
    const v = affValue.trim();
    if (!s || !v) return;

    // Aynı mağaza zaten varsa güncelle, yoksa ekle
    const filtered = affiliateRules.filter(
      (r) => r.storeName.trim().toLowerCase() !== s.toLowerCase()
    );
    const next: AffiliateRule[] = [
      {
        id: `aff-${Date.now().toString(36)}`,
        storeName: s,
        affiliateValue: v,
        active: true,
        addedAt: new Date().toISOString(),
      },
      ...filtered,
    ];
    setAffStore('');
    setAffValue('');
    await saveAffiliateRules(next);
  };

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

  const suggestedStores = useMemo(() => {
    const base = ['Vatan Bilgisayar', 'N11', 'İtopya', 'Hepsiburada', 'Trendyol', 'Amazon TR', 'İncehesap', 'Sinerji', 'Gaming.Gen.TR'];
    const all = new Set([...stats.storeStats.map((s) => s.store), ...feeds.map((f) => f.storeName), ...base]);
    return Array.from(all);
  }, [stats.storeStats, feeds]);

  if (!unlocked) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4 py-12">
        <div className="w-full rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-center text-xl font-extrabold text-white">Yönetim Paneli</h1>
          <p className="mt-1 text-center text-xs text-slate-400">Devam etmek için şifrenizi girin.</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              id="admin-pin"
              type="password"
              autoComplete="current-password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white tracking-widest focus:border-emerald-500 focus:outline-none"
            />
            {error && <p className="text-xs font-semibold text-rose-400">{error}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              Giriş Yap
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl overflow-x-hidden px-4 py-7 sm:px-6 lg:px-8 space-y-6">
      {/* Compact Header + Quick Links */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-400" />
            F/P Avcısı Admin
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Son tarama: {stats.lastUpdatedAt} • {stats.totalProducts} ürün / {stats.totalOffers} teklif
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <a
            href="https://analytics.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-white"
          >
            Analytics <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-sky-500/50 hover:text-white"
          >
            Console <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://github.com/fpavcisi/fpavcisi/actions"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-white"
          >
            Bot <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href="https://t.me/fpavcisi"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-emerald-500/50 hover:text-white"
          >
            Telegram <ExternalLink className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut className="h-3 w-3" />
            Çıkış
          </button>
        </div>
      </div>

      {/* 3 Simple Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'overview'
              ? 'bg-emerald-500 text-slate-950'
              : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:text-white'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Genel Bakış & Grafikler
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('xml')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'xml'
              ? 'bg-amber-500 text-slate-950'
              : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:text-white'
          }`}
        >
          <FileCode2 className="h-4 w-4" />
          XML Mağaza Ekle ({feeds.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('affiliate')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'affiliate'
              ? 'bg-sky-500 text-slate-950'
              : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:text-white'
          }`}
        >
          <Link2 className="h-4 w-4" />
          Affiliate Linkleri ({affiliateRules.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW & CHARTS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Direct Live Visitor Numbers */}
          <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/35 via-slate-900/90 to-slate-900 p-5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-white">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <Radio className="h-4 w-4 text-emerald-400" />
              Canlı Ziyaretçi
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-emerald-500/30 bg-slate-950/70 p-4">
                <div className="text-[11px] font-semibold text-emerald-300">Şu An Sitede</div>
                <div className="mt-1 text-3xl font-extrabold text-white tabular-nums">
                  {liveStats.loading ? '...' : liveStats.online}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="text-[11px] font-semibold text-slate-400">Bugünkü Ziyaretçi</div>
                <div className="mt-1 text-3xl font-extrabold text-white tabular-nums">
                  {liveStats.loading ? '...' : liveStats.today}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="text-[11px] font-semibold text-slate-400">Toplam Ziyaret</div>
                <div className="mt-1 text-3xl font-extrabold text-white tabular-nums">
                  {liveStats.loading ? '...' : liveStats.total}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="text-[11px] font-semibold text-slate-400">Mağazaya Giden</div>
                <div className="mt-1 text-3xl font-extrabold text-emerald-400 tabular-nums">
                  {liveStats.loading ? '...' : liveStats.clicks}
                </div>
              </div>
            </div>
          </div>

          {/* Günlük / Haftalık / Aylık Ziyaretçi İstatistikleri */}
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <BarChart3 className="h-4 w-4 shrink-0 text-sky-400" />
                <span>Ziyaretçi İstatistikleri (Günlük / Haftalık / Aylık)</span>
              </div>
              <span className="text-[11px] text-slate-400">24 saatte 1 tekil cihaz</span>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-950/70 p-3 sm:p-4">
                <div className="text-[11px] font-semibold text-emerald-400">Günlük</div>
                <div className="mt-1 text-xl sm:text-3xl font-extrabold text-white tabular-nums">
                  {liveStats.loading ? '...' : liveStats.today}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500">Bugün</div>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-950/70 p-3 sm:p-4">
                <div className="text-[11px] font-semibold text-sky-400">Haftalık</div>
                <div className="mt-1 text-xl sm:text-3xl font-extrabold text-white tabular-nums">
                  {liveStats.loading ? '...' : liveStats.weekly}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500">Son 7 gün</div>
              </div>

              <div className="min-w-0 rounded-xl border border-slate-800 bg-slate-950/70 p-3 sm:p-4">
                <div className="text-[11px] font-semibold text-purple-400">Aylık</div>
                <div className="mt-1 text-xl sm:text-3xl font-extrabold text-white tabular-nums">
                  {liveStats.loading ? '...' : liveStats.monthly}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-500">Bu ay</div>
              </div>
            </div>

            {/* Son 7 Gün Mini Çubuk Grafiği */}
            {liveStats.last7Days.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-slate-400 mb-2.5">
                  Son 7 Günlük Ziyaretçi Grafiği
                </div>
                <div className="flex h-28 items-end justify-between gap-2 px-1">
                  {(() => {
                    const maxDay = Math.max(1, ...liveStats.last7Days.map((d) => d.count));
                    return liveStats.last7Days.map((day, idx) => {
                      const pct = Math.max(8, Math.round((day.count / maxDay) * 100));
                      const isToday = idx === liveStats.last7Days.length - 1;
                      return (
                        <div key={day.label} className="flex flex-1 flex-col items-center gap-1 h-full justify-end">
                          <span className="text-[11px] font-bold text-slate-200 tabular-nums">{day.count}</span>
                          <div className="w-full max-w-[36px] flex-1 flex items-end">
                            <div
                              className={`w-full rounded-t-md ${
                                isToday
                                  ? 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                                  : 'bg-gradient-to-t from-sky-700 to-sky-400/80'
                              }`}
                              style={{ height: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-medium text-slate-400 text-center">
                            {day.label}
                          </span>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}

            {/* Özel Tarih Aralığı Ziyaretçi Sorgulama */}
            <div className="border-t border-slate-800 pt-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 mb-3">
                <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                Tarih Aralığına Göre Ziyaretçi Sorgula
              </div>

              <form onSubmit={handleRangeQuery} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 items-end">
                <div className="min-w-0 sm:col-span-4">
                  <label className="block text-[11px] text-slate-400 mb-1">Başlangıç</label>
                  <input
                    type="date"
                    required
                    value={rangeStart}
                    onChange={(e) => setRangeStart(e.target.value)}
                    style={{ colorScheme: 'dark' }}
                    className="block w-full min-w-0 max-w-full appearance-none box-border rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm sm:text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="min-w-0 sm:col-span-4">
                  <label className="block text-[11px] text-slate-400 mb-1">Bitiş</label>
                  <input
                    type="date"
                    required
                    value={rangeEnd}
                    onChange={(e) => setRangeEnd(e.target.value)}
                    style={{ colorScheme: 'dark' }}
                    className="block w-full min-w-0 max-w-full appearance-none box-border rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm sm:text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={rangeResult?.loading}
                  className="w-full sm:col-span-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 sm:py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                >
                  <Search className="h-3.5 w-3.5" />
                  {rangeResult?.loading ? 'Sorgulanıyor...' : 'Tarihi Göster'}
                </button>
              </form>

              {rangeResult && !rangeResult.loading && (
                <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  {rangeResult.error ? (
                    <p className="text-xs font-semibold text-rose-400">{rangeResult.error}</p>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-slate-400">
                          Seçilen aralık (<strong className="text-slate-200">{rangeResult.days.length} gün</strong>) toplam ziyaretçi:
                        </span>
                        <span className="text-lg font-extrabold text-emerald-400 tabular-nums">
                          {rangeResult.total} kişi
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                        {rangeResult.days.map((d) => (
                          <span
                            key={d.label}
                            className="rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 tabular-nums"
                          >
                            {d.label}: <strong className="text-white">{d.count}</strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* En Çok Tıklanan Mağazalar & Affiliate Dönüşüm Raporu */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                <span>En Çok Tıklanan Mağazalar &amp; Affiliate Dönüşüm</span>
              </div>
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-300 tabular-nums">
                Dönüşüm:{' '}
                {liveStats.total > 0
                  ? `%${((liveStats.clicks / liveStats.total) * 100).toFixed(1)}`
                  : '%0.0'}
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {liveStats.storeClicks.map((row) => {
                const maxC = Math.max(1, ...liveStats.storeClicks.map((r) => r.clicks));
                const barPct = row.clicks > 0 ? Math.max(8, Math.round((row.clicks / maxC) * 100)) : 0;
                return (
                  <div
                    key={row.store}
                    className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="truncate text-xs font-bold text-white">{row.store}</span>
                        {row.hasAffiliate && (
                          <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-300 border border-amber-500/30">
                            AFFILIATE
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 text-sm font-extrabold text-emerald-400 tabular-nums">
                        {row.clicks}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {liveStats.recentClicks.length > 0 && (
              <div className="pt-2 border-t border-slate-800/80">
                <div className="text-[11px] font-semibold text-slate-400 mb-2">
                  Son Tıklanan Ürünler (Bu Tarayıcı / Test)
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {liveStats.recentClicks.map((c, i) => (
                    <div
                      key={`${c.at}-${i}`}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-1.5 text-xs"
                    >
                      <span className="truncate text-slate-200 font-medium">{c.productName}</span>
                      <span className="shrink-0 text-[11px] font-bold text-emerald-400 tabular-nums">
                        {c.store} • {formatTRY(c.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Compact Catalog Summary */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Canlı Ürün</span>
                <Package className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-1.5 text-2xl font-extrabold text-white tabular-nums">{stats.totalProducts}</div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Toplam Teklif</span>
                <TrendingUp className="h-4 w-4 text-sky-400" />
              </div>
              <div className="mt-1.5 text-2xl font-extrabold text-white tabular-nums">{stats.totalOffers}</div>
            </div>
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
              <div className="flex items-center justify-between text-xs text-amber-300">
                <span>Sponsorlu Ürün</span>
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              </div>
              <div className="mt-1.5 text-2xl font-extrabold text-white tabular-nums">{stats.sponsoredProducts}</div>
            </div>
            <div className="rounded-2xl border border-sky-500/30 bg-sky-500/5 p-4">
              <div className="flex items-center justify-between text-xs text-sky-300">
                <span>Affiliate Mağaza</span>
                <Link2 className="h-4 w-4 text-sky-400" />
              </div>
              <div className="mt-1.5 text-2xl font-extrabold text-white tabular-nums">{affiliateRules.length}</div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid gap-5 lg:grid-cols-2">
            {/* Store Share Donut */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <PieChart className="h-4 w-4 text-emerald-400" />
                Mağaza Payı Grafiği
              </div>
              <div className="mt-4 flex flex-col sm:flex-row items-center gap-5">
                <div className="relative h-36 w-36 shrink-0">
                  <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                    <circle cx="70" cy="70" r="52" fill="none" stroke="#1e293b" strokeWidth="18" />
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
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-extrabold text-white tabular-nums">{stats.totalOffers}</span>
                    <span className="text-[10px] text-slate-400">TEKLİF</span>
                  </div>
                </div>
                <div className="w-full space-y-2">
                  {donutSegments.map((seg) => (
                    <div key={seg.store} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ backgroundColor: seg.color }} />
                        <span className="truncate font-semibold text-slate-200">{seg.store}</span>
                      </div>
                      <span className="tabular-nums text-slate-300 font-semibold">%{seg.percent}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Price Segment Bar Chart */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <BarChart3 className="h-4 w-4 text-sky-400" />
                Fiyat Dağılım Grafiği
              </div>
              <div className="mt-5 flex h-40 items-end justify-between gap-2.5 px-1">
                {stats.priceBuckets.map((b) => {
                  const pct = Math.max(8, Math.round((b.count / maxBucketCount) * 100));
                  return (
                    <div key={b.label} className="flex flex-1 flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-xs font-bold text-white tabular-nums">{b.count}</span>
                      <div className="w-full max-w-[48px] flex-1 flex items-end">
                        <div
                          className="w-full rounded-t-lg bg-gradient-to-t from-emerald-600 to-sky-400"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-slate-400 text-center">{b.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Category Horizontal Bar Chart */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h2 className="text-sm font-extrabold text-white mb-4">Kategori Ürün Grafiği</h2>
            <div className="space-y-2.5">
              {stats.categoryStats.map((row) => {
                const widthPct = Math.max(6, Math.round((row.productCount / maxCategoryProducts) * 100));
                return (
                  <div key={row.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <Link href={`/kategori/${row.id}/`} className="font-bold text-slate-200 hover:text-emerald-400">
                        {row.label}
                      </Link>
                      <span className="tabular-nums text-slate-400">
                        <strong className="text-white">{row.productCount}</strong> ürün • Min {formatTRY(row.minPrice)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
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

      {/* TAB 2: SIMPLE XML STORE ADDER */}
      {activeTab === 'xml' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-5 sm:p-6">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <FileCode2 className="h-5 w-5 text-amber-400" />
              XML Mağaza Ekle
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Mağaza adını ve XML linkini yazın; sistem ürünleri otomatik çeker ve aramalarda en üstte{' '}
              <strong className="text-amber-300">★ SPONSORLU MAĞAZA</strong> olarak gösterir.
            </p>

            <form onSubmit={handleAddXml} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <input
                type="text"
                required
                value={xmlStoreName}
                onChange={(e) => setXmlStoreName(e.target.value)}
                placeholder="Mağaza Adı (ör: İncehesap)"
                className="w-full min-w-0 max-w-full sm:col-span-4 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="url"
                required
                value={xmlUrl}
                onChange={(e) => setXmlUrl(e.target.value)}
                placeholder="XML Linki (https://...xml)"
                className="w-full min-w-0 max-w-full sm:col-span-5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={xmlMsg.type === 'loading'}
                className="w-full sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                {xmlMsg.type === 'loading' ? 'Çekiliyor...' : 'Ekle & Çek'}
              </button>
            </form>

            {xmlMsg.text && (
              <p
                className={`mt-3 text-xs font-semibold ${
                  xmlMsg.type === 'err' ? 'text-rose-300' : 'text-emerald-400'
                }`}
              >
                {xmlMsg.text}
              </p>
            )}
          </div>

          {/* XML List */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 divide-y divide-slate-800">
            {feeds.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">Henüz XML mağazası eklenmedi.</div>
            ) : (
              feeds.map((feed) => (
                <div key={feed.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">{feed.storeName}</span>
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                        <Star className="h-2.5 w-2.5 fill-slate-950" />
                        SPONSORLU MAĞAZA
                      </span>
                      {typeof feed.lastImportedCount === 'number' && (
                        <span className="text-[11px] text-emerald-400">{feed.lastImportedCount} ürün</span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-slate-400">{feed.xmlUrl}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveXmlFeeds(feeds.filter((f) => f.id !== feed.id))}
                    aria-label="Sil"
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: DEDICATED AFFILIATE LINK MANAGER */}
      {activeTab === 'affiliate' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-sky-500/30 bg-slate-900/80 p-5 sm:p-6">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Link2 className="h-5 w-5 text-sky-400" />
              Affiliate Linki Ekle (Satıştan Kazanç)
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Firmadan veya affiliate ağından aldığınız linki/kodu ekleyin. O mağazadaki tüm{' '}
              <strong className="text-slate-200">Mağazaya Git</strong> butonları otomatik olarak sizin affiliate linkinize yönlenir.
            </p>

            <form onSubmit={handleAddAffiliate} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="min-w-0 sm:col-span-4">
                <input
                  type="text"
                  list="store-suggestions"
                  required
                  value={affStore}
                  onChange={(e) => setAffStore(e.target.value)}
                  placeholder="Mağaza Adı (ör: Vatan Bilgisayar)"
                  className="w-full min-w-0 max-w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
                />
                <datalist id="store-suggestions">
                  {suggestedStores.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
              <input
                type="text"
                required
                value={affValue}
                onChange={(e) => setAffValue(e.target.value)}
                placeholder="Affiliate linki (https://...) veya kodu (ref=fpavcisi / tag=...)"
                className="w-full min-w-0 max-w-full sm:col-span-5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={affMsg.type === 'loading'}
                className="w-full sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                {affMsg.type === 'loading' ? 'Kaydediliyor...' : 'Affiliate Kaydet'}
              </button>
            </form>

            {affMsg.text && (
              <p
                className={`mt-3 text-xs font-semibold ${
                  affMsg.type === 'err' ? 'text-rose-300' : 'text-emerald-400'
                }`}
              >
                {affMsg.text}
              </p>
            )}
          </div>

          {/* Affiliate Rules List */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 divide-y divide-slate-800">
            {affiliateRules.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Henüz affiliate linki eklenmedi. Yukarıdan mağaza seçip linkinizi yapıştırın.
              </div>
            ) : (
              affiliateRules.map((rule) => (
                <div key={rule.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{rule.storeName}</span>
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" />
                        Aktif
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-sky-400">{rule.affiliateValue}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveAffiliateRules(affiliateRules.filter((r) => r.id !== rule.id))}
                    aria-label="Sil"
                    className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
