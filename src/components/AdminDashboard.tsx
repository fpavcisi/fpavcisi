'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  FileCode2,
  KeyRound,
  Link2,
  Lock,
  LogOut,
  Package,
  PieChart,
  Plus,
  Radio,
  Star,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { AffiliateRule, XmlFeedConfig } from '@/data/types';
import { formatTRY } from '@/lib/catalog';
import { fetchAbacusValue, getVisitorBucketKeys } from '@/components/VisitorTracker';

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
const DONUT_COLORS = ['#10b981', '#38bdf8', '#f59e0b', '#a855f7', '#f43f5e', '#14b8a6'];

type AdminTab = 'overview' | 'xml' | 'affiliate';

async function pushFileToGitHub(params: {
  token: string;
  filePath: string;
  contentObj: unknown;
  commitMessage: string;
  triggerWorkflow?: boolean;
}) {
  const apiBase = 'https://api.github.com/repos/fpavcisi/fpavcisi';
  const headers = {
    Authorization: `Bearer ${params.token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };

  const getRes = await fetch(`${apiBase}/contents/${params.filePath}`, { headers });
  let sha: string | undefined;
  if (getRes.ok) {
    const meta = await getRes.json();
    sha = meta.sha;
  }

  const jsonText = JSON.stringify(params.contentObj, null, 2) + '\n';
  const bytes = new TextEncoder().encode(jsonText);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });

  const putRes = await fetch(`${apiBase}/contents/${params.filePath}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: params.commitMessage,
      content: btoa(binary),
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errBody = await putRes.json().catch(() => ({}));
    throw new Error(errBody.message || `GitHub HTTP ${putRes.status}`);
  }

  if (params.triggerWorkflow) {
    await fetch(`${apiBase}/actions/workflows/update-prices.yml/dispatches`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ref: 'main' }),
    }).catch(() => {});
  }
}

export function AdminDashboard({ stats }: AdminDashboardProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Canlı ziyaretçi sayıları
  const [liveStats, setLiveStats] = useState({
    online: 0,
    today: 0,
    total: 0,
    clicks: 0,
    loading: true,
  });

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

  // Tek seferlik otomatik kayıt anahtarı (GitHub PAT)
  const [ghToken, setGhToken] = useState('');
  const [showTokenBox, setShowTokenBox] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('fpavcisi_admin_auth') === 'ok') setUnlocked(true);
      const savedToken = localStorage.getItem('fpavcisi_gh_pat') || '';
      if (savedToken) setGhToken(savedToken);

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
    } catch {
      // ignore
    }

    const loadLiveCounts = async () => {
      const { liveKey, dayKey, totalKey, clicksKey } = getVisitorBucketKeys();
      const [online, today, total, clicks] = await Promise.all([
        fetchAbacusValue(liveKey),
        fetchAbacusValue(dayKey),
        fetchAbacusValue(totalKey),
        fetchAbacusValue(clicksKey),
      ]);
      setLiveStats({ online, today, total, clicks, loading: false });
    };

    loadLiveCounts();
    const poll = setInterval(loadLiveCounts, 15000);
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

  const saveToken = (val: string) => {
    setGhToken(val);
    try {
      if (val.trim()) localStorage.setItem('fpavcisi_gh_pat', val.trim());
      else localStorage.removeItem('fpavcisi_gh_pat');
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

    const token = ghToken.trim();
    if (!token) {
      setShowTokenBox(true);
      setXmlMsg({
        type: 'err',
        text: 'Eklendi! Otomatik çekilmesi için aşağıdan 1 kez GitHub anahtarınızı girin veya JSON kopyalayın.',
      });
      return;
    }

    setXmlMsg({ type: 'loading', text: 'Kaydediliyor ve XML çekme botu başlatılıyor...' });
    try {
      await pushFileToGitHub({
        token,
        filePath: 'src/data/xml-feeds.json',
        contentObj: next,
        commitMessage: 'chore(xml): update XML stores from admin panel',
        triggerWorkflow: true,
      });
      setXmlMsg({
        type: 'ok',
        text: 'Kaydedildi ve bot başlatıldı! Ürünler ~2 dk içinde Sponsorlu Mağaza olarak yayında olacak.',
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

    const token = ghToken.trim();
    if (!token) {
      setShowTokenBox(true);
      setAffMsg({
        type: 'err',
        text: 'Eklendi! Canlıya alınması için aşağıdan 1 kez GitHub anahtarınızı girin veya JSON kopyalayın.',
      });
      return;
    }

    setAffMsg({ type: 'loading', text: 'Affiliate linki kaydediliyor ve site güncelleniyor...' });
    try {
      await pushFileToGitHub({
        token,
        filePath: 'src/data/affiliate-links.json',
        contentObj: next,
        commitMessage: 'chore(affiliate): update store affiliate links from admin panel',
        triggerWorkflow: false,
      });
      setAffMsg({
        type: 'ok',
        text: 'Kaydedildi! 1-2 dakika içinde bu mağazanın tüm "Mağazaya Git" butonları affiliate linkinizle çalışacak.',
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

  const copyJson = async (key: string, data: unknown) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore
    }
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
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8 space-y-6">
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

            <form onSubmit={handleAddXml} className="mt-4 grid gap-3 sm:grid-cols-12">
              <input
                type="text"
                required
                value={xmlStoreName}
                onChange={(e) => setXmlStoreName(e.target.value)}
                placeholder="Mağaza Adı (ör: İncehesap)"
                className="sm:col-span-4 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <input
                type="url"
                required
                value={xmlUrl}
                onChange={(e) => setXmlUrl(e.target.value)}
                placeholder="XML Linki (https://...xml)"
                className="sm:col-span-5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={xmlMsg.type === 'loading'}
                className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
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

            <form onSubmit={handleAddAffiliate} className="mt-4 grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <input
                  type="text"
                  list="store-suggestions"
                  required
                  value={affStore}
                  onChange={(e) => setAffStore(e.target.value)}
                  placeholder="Mağaza Adı (ör: Vatan Bilgisayar)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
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
                className="sm:col-span-5 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={affMsg.type === 'loading'}
                className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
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

      {/* Collapsible 1-Time Auto-Save Connection Drawer (only shown on XML / Affiliate tabs) */}
      {(activeTab === 'xml' || activeTab === 'affiliate') && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50">
          <button
            type="button"
            onClick={() => setShowTokenBox((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-xs font-semibold text-slate-400 hover:text-slate-200"
          >
            <span className="inline-flex items-center gap-2">
              <KeyRound className="h-3.5 w-3.5 text-emerald-400" />
              Otomatik Kayıt Bağlantısı ({ghToken ? 'Bağlı ✓' : 'Tek Seferlik Ayar'})
            </span>
            <ChevronDown className={`h-4 w-4 transition-transform ${showTokenBox ? 'rotate-180' : ''}`} />
          </button>

          {showTokenBox && (
            <div className="border-t border-slate-800 px-4 py-4 space-y-3">
              <input
                type="password"
                value={ghToken}
                onChange={(e) => saveToken(e.target.value)}
                placeholder="GitHub Token (1 kez girin, her eklemede otomatik kaydeder ve botu çalıştırır)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() =>
                    copyJson(
                      activeTab,
                      activeTab === 'xml' ? feeds : affiliateRules
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-slate-300 hover:border-emerald-500/50"
                >
                  <Copy className="h-3 w-3" />
                  {copiedKey === activeTab ? 'Kopyalandı!' : 'JSON Kopyala'}
                </button>
                <a
                  href={`https://github.com/fpavcisi/fpavcisi/edit/main/src/data/${
                    activeTab === 'xml' ? 'xml-feeds.json' : 'affiliate-links.json'
                  }`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                >
                  GitHub&apos;da Aç <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
