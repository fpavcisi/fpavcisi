'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Cpu,
  Gauge,
  RotateCcw,
  Share2,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';
import { CategoryId, Product } from '@/data/types';
import { ALL_PRODUCTS, formatTRY, getBestOffer } from '@/lib/catalog';
import { buildOutboundUrl, trackStoreClick } from '@/lib/affiliate';

const BUDGET_PRESETS = [
  { amount: 30000, label: '30.000 TL', tag: 'F/P Giriş' },
  { amount: 45000, label: '45.000 TL', tag: '1080p Oyun' },
  { amount: 65000, label: '65.000 TL', tag: '2K Performans' },
  { amount: 90000, label: '90.000 TL', tag: 'Üst Seviye' },
];

function pickClosest(candidates: Product[], targetPrice: number): Product | undefined {
  if (candidates.length === 0) return undefined;
  const sorted = [...candidates].sort((a, b) => getBestOffer(a).price - getBestOffer(b).price);
  // Prefer the best product at or slightly under targetPrice; otherwise the closest above it
  const under = sorted.filter((p) => getBestOffer(p).price <= targetPrice * 1.12);
  if (under.length > 0) return under[under.length - 1];
  return sorted[0];
}

type PlatformMode = 'all' | 'amd' | 'intel';

function matchesPlatform(p: Product, platform: PlatformMode): boolean {
  if (platform === 'all') return true;
  const hay = `${p.brand} ${p.name} ${p.compatibility?.socket || ''} ${Object.values(p.specs).join(' ')}`.toLowerCase();
  if (p.category === 'cpu') {
    if (platform === 'amd') return /\b(amd|ryzen|am4|am5)\b/.test(hay);
    return /\b(intel|core|lga\s?1700|lga\s?1851|i3|i5|i7|i9)\b/.test(hay);
  }
  if (p.category === 'motherboard') {
    if (platform === 'amd') return /\b(am4|am5|a520|b550|x570|a620|b650|x670|b840|b850|x870)\b/.test(hay);
    return /\b(lga\s?1700|lga\s?1851|1700p|h610|b660|b760|z690|z790|h810|b860|z890)\b/.test(hay);
  }
  return true;
}

function buildSystemForBudget(
  budget: number,
  platform: PlatformMode = 'all'
): Partial<Record<CategoryId, string>> {
  const byCat = (cat: CategoryId) =>
    ALL_PRODUCTS.filter((p) => p.category === cat && matchesPlatform(p, platform));

  const gpu = pickClosest(byCat('gpu'), budget * 0.36);
  const cpu = pickClosest(byCat('cpu'), budget * 0.19);

  // Match motherboard socket to CPU if available
  const cpuSocket = cpu?.compatibility?.socket;
  const mbCandidates = byCat('motherboard');
  const compatibleMbs = cpuSocket
    ? mbCandidates.filter((m) => !m.compatibility?.socket || m.compatibility.socket === cpuSocket)
    : mbCandidates;
  const mb = pickClosest(compatibleMbs.length > 0 ? compatibleMbs : mbCandidates, budget * 0.12);

  // Match RAM type to motherboard if available
  const mbRamType = mb?.compatibility?.ramType;
  const ramCandidates = byCat('ram');
  const compatibleRams = mbRamType
    ? ramCandidates.filter((r) => !r.compatibility?.ramType || r.compatibility.ramType === mbRamType)
    : ramCandidates;
  const ram = pickClosest(compatibleRams.length > 0 ? compatibleRams : ramCandidates, budget * 0.09);

  const ssd = pickClosest(byCat('ssd'), budget * 0.07);
  const cooling = pickClosest(byCat('cooling'), budget * 0.05);
  const pcCase = pickClosest(byCat('case'), budget * 0.06);

  // Match PSU minimum wattage to GPU recommendation
  const minPsu = gpu?.compatibility?.recommendedPsu ?? 550;
  const psuCandidates = byCat('psu');
  const compatiblePsus = psuCandidates.filter(
    (p) => !p.compatibility?.wattage || p.compatibility.wattage >= minPsu
  );
  const psu = pickClosest(compatiblePsus.length > 0 ? compatiblePsus : psuCandidates, budget * 0.06);

  const result: Partial<Record<CategoryId, string>> = {};
  if (cpu) result.cpu = cpu.id;
  if (mb) result.motherboard = mb.id;
  if (gpu) result.gpu = gpu.id;
  if (ram) result.ram = ram.id;
  if (ssd) result.ssd = ssd.id;
  if (cooling) result.cooling = cooling.id;
  if (pcCase) result.case = pcCase.id;
  if (psu) result.psu = psu.id;
  return result;
}

const SLOTS: { key: CategoryId; label: string }[] = [
  { key: 'cpu', label: 'İşlemci (CPU)' },
  { key: 'motherboard', label: 'Anakart' },
  { key: 'gpu', label: 'Ekran Kartı (GPU)' },
  { key: 'ram', label: 'RAM Bellek' },
  { key: 'ssd', label: 'SSD Depolama' },
  { key: 'cooling', label: 'Soğutma Sistemi' },
  { key: 'case', label: 'Bilgisayar Kasası' },
  { key: 'psu', label: 'Güç Kaynağı (PSU)' },
];

function estimatePartWatt(p: Product): number {
  if (p.compatibility?.wattage) return p.compatibility.wattage;
  const n = p.name.toLowerCase();
  if (p.category === 'gpu') {
    if (/5090/.test(n)) return 575;
    if (/5080|4080/.test(n)) return 360;
    if (/5070\s*ti|9070\s*xt|7900/.test(n)) return 300;
    if (/5070|4070|9070|7800/.test(n)) return 240;
    if (/5060\s*ti|4060\s*ti|7700|9060/.test(n)) return 180;
    return 145;
  }
  if (p.category === 'cpu') {
    if (/9950|9900|14900|14700|285k|265k/.test(n)) return 170;
    if (/9800x3d|7800x3d|9700|7700|14600/.test(n)) return 115;
    return 75;
  }
  if (p.category === 'psu') {
    const m = p.name.match(/\b(\d{3,4})\s*W\b/i);
    return m ? Number(m[1]) : 650;
  }
  return 0;
}

function getBalanceVerdict(cpu?: Product, gpu?: Product): {
  level: 'good' | 'warn';
  title: string;
  detail: string;
} | null {
  if (!cpu || !gpu) return null;
  const cpuPrice = getBestOffer(cpu).price;
  const gpuPrice = getBestOffer(gpu).price;
  const gpuName = gpu.name.toLowerCase();
  const isHighGpu = /5090|5080|5070\s*ti|9070\s*xt|5070|9070/.test(gpuName);
  const isEntryCpu = /5500|5600|12100|12400|13100|13400/.test(cpu.name.toLowerCase());

  if (isHighGpu && isEntryCpu) {
    return {
      level: 'warn',
      title: '1080p Darboğaz Uyarısı',
      detail: 'Seçilen ekran kartı bu işlemciye göre çok güçlü. 2K/4K monitör kullanın veya işlemciyi Ryzen 5 7500F / Ryzen 7 7800X3D seviyesine yükseltin.',
    };
  }
  if (cpuPrice > gpuPrice * 1.15 && gpuPrice > 0) {
    return {
      level: 'warn',
      title: 'Oyun İçin Bütçe Dengesizliği',
      detail: 'İşlemci ekran kartından daha pahalı. Oyun odaklı sistemde bütçenin büyük kısmını ekran kartına ayırmak daha yüksek FPS verir.',
    };
  }
  const targetRes = isHighGpu ? '2K QHD / 4K Ultra' : '1080p Yüksek / 2K Dengeli';
  return {
    level: 'good',
    title: `Dengeli Sistem (${targetRes})`,
    detail: 'İşlemci ve ekran kartı eşleşmesi darboğaz olmadan yüksek akıcılık sunar.',
  };
}

export default function PcBuilderPage() {
  const [platform, setPlatform] = useState<PlatformMode>('all');
  const [selected, setSelected] = useState<Partial<Record<CategoryId, string>>>(() =>
    buildSystemForBudget(45000, 'all')
  );
  const [activeBudget, setActiveBudget] = useState<number | null>(45000);
  const [copied, setCopied] = useState(false);

  const handlePlatformChange = (nextPlatform: PlatformMode) => {
    setPlatform(nextPlatform);
    const targetBudget = activeBudget ?? 45000;
    setSelected(buildSystemForBudget(targetBudget, nextPlatform));
    setActiveBudget(targetBudget);
  };

  // Paylaşılan URL parametrelerinden sistemi otomatik yükle (?cpu=...&gpu=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl: Partial<Record<CategoryId, string>> = {};
      let foundAny = false;
      for (const slot of SLOTS) {
        const val = params.get(slot.key);
        if (val && ALL_PRODUCTS.some((p) => p.id === val)) {
          fromUrl[slot.key] = val;
          foundAny = true;
        }
      }
      if (foundAny) {
        setSelected(fromUrl);
        setActiveBudget(null);
      }
    } catch {}
  }, []);

  const handleCopyShareLink = async () => {
    try {
      const params = new URLSearchParams();
      for (const slot of SLOTS) {
        if (selected[slot.key]) params.set(slot.key, selected[slot.key]!);
      }
      const shareUrl = `${window.location.origin}/pc-topla/?${params.toString()}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  const handleApplyBudget = (amount: number) => {
    setSelected(buildSystemForBudget(amount, platform));
    setActiveBudget(amount);
  };

  const selectedProducts = useMemo(() => {
    const map: Partial<Record<CategoryId, Product>> = {};
    for (const slot of SLOTS) {
      const id = selected[slot.key];
      if (id) {
        const found = ALL_PRODUCTS.find((p) => p.id === id);
        if (found) map[slot.key] = found;
      }
    }
    return map;
  }, [selected]);

  const compatibilityIssues = useMemo(() => {
    const issues: string[] = [];
    const cpu = selectedProducts.cpu;
    const mb = selectedProducts.motherboard;
    const ram = selectedProducts.ram;
    const gpu = selectedProducts.gpu;
    const psu = selectedProducts.psu;

    if (cpu?.compatibility?.socket && mb?.compatibility?.socket) {
      if (cpu.compatibility.socket !== mb.compatibility.socket) {
        issues.push(
          `Soket uyumsuzluğu: ${cpu.name} (${cpu.compatibility.socket}) ile ${mb.name} (${mb.compatibility.socket}) uyumlu değil.`
        );
      }
    }

    if (mb?.compatibility?.ramType && ram?.compatibility?.ramType) {
      if (mb.compatibility.ramType !== ram.compatibility.ramType) {
        issues.push(
          `RAM uyumsuzluğu: Anakart ${mb.compatibility.ramType} destekliyor, seçilen RAM ${ram.compatibility.ramType}.`
        );
      }
    }

    if (gpu?.compatibility?.recommendedPsu && psu?.compatibility?.wattage) {
      if (psu.compatibility.wattage < gpu.compatibility.recommendedPsu) {
        issues.push(
          `Güç kaynağı uyarısı: ${gpu.name} için önerilen minimum PSU ${gpu.compatibility.recommendedPsu}W, seçilen PSU ${psu.compatibility.wattage}W.`
        );
      }
    }

    return issues;
  }, [selectedProducts]);

  const totals = useMemo(() => {
    const picked = Object.values(selectedProducts).filter((p): p is Product => Boolean(p));
    if (picked.length === 0) {
      return { bestTotal: 0, marketTotal: 0, savings: 0, estWatt: 0, recPsu: 0, selectedPsuWatt: 0, count: 0 };
    }
    let bestTotal = 0;
    let marketTotal = 0;
    let estWatt = 75; // anakart, ram, ssd, fanlar
    let selectedPsuWatt = 0;
    for (const p of picked) {
      bestTotal += getBestOffer(p).price;
      marketTotal += p.marketAvgPrice;
      if (p.category === 'psu') {
        selectedPsuWatt = estimatePartWatt(p);
      } else {
        estWatt += estimatePartWatt(p);
      }
    }
    const rawRec = Math.ceil((estWatt * 1.35) / 50) * 50;
    const recPsu = Math.max(550, rawRec);
    return {
      bestTotal,
      marketTotal,
      savings: Math.max(0, marketTotal - bestTotal),
      estWatt,
      recPsu,
      selectedPsuWatt,
      count: picked.length,
    };
  }, [selectedProducts]);

  const balanceVerdict = useMemo(
    () => getBalanceVerdict(selectedProducts.cpu, selectedProducts.gpu),
    [selectedProducts.cpu, selectedProducts.gpu]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Wrench className="h-3.5 w-3.5" />
            Uyumluluk Kontrollü F/P PC Toplama
          </span>
          <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">
            En Ucuz Mağazalardan PC Topla
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Parçalarını seç; soket, RAM ve güç kaynağı uyumluluğunu otomatik kontrol edip en ucuz toplam fiyatı hesaplayalım.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareLink}
            disabled={totals.count === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-40 transition-colors"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
            {copied ? 'Sistem Linki Kopyalandı!' : 'Sistemi Paylaş'}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelected({});
              setActiveBudget(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Listeyi Sıfırla
          </button>
        </div>
      </div>

      {/* Platform Selector: AMD Sistem Topla / Intel Sistem Topla */}
      <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => handlePlatformChange('amd')}
          className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all ${
            platform === 'amd'
              ? 'border-rose-500/70 bg-rose-500/15 text-white shadow-md shadow-rose-950/30'
              : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-rose-500/40 hover:text-white'
          }`}
        >
          <div>
            <div className="text-sm font-extrabold">AMD Sistem Topla</div>
            <div className="text-[11px] text-slate-400">Ryzen İşlemci + AM4 / AM5 Anakart</div>
          </div>
          <span className="rounded-lg bg-rose-500/20 border border-rose-500/35 px-2 py-0.5 text-[10px] font-extrabold text-rose-300">
            AMD
          </span>
        </button>

        <button
          type="button"
          onClick={() => handlePlatformChange('intel')}
          className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all ${
            platform === 'intel'
              ? 'border-sky-500/70 bg-sky-500/15 text-white shadow-md shadow-sky-950/30'
              : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-sky-500/40 hover:text-white'
          }`}
        >
          <div>
            <div className="text-sm font-extrabold">Intel Sistem Topla</div>
            <div className="text-[11px] text-slate-400">Core İşlemci + LGA1700 / 1851 Anakart</div>
          </div>
          <span className="rounded-lg bg-sky-500/20 border border-sky-500/35 px-2 py-0.5 text-[10px] font-extrabold text-sky-300">
            INTEL
          </span>
        </button>

        <button
          type="button"
          onClick={() => handlePlatformChange('all')}
          className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all ${
            platform === 'all'
              ? 'border-emerald-500/70 bg-emerald-500/15 text-white shadow-md shadow-emerald-950/30'
              : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-emerald-500/40 hover:text-white'
          }`}
        >
          <div>
            <div className="text-sm font-extrabold">Tüm Platformlar</div>
            <div className="text-[11px] text-slate-400">AMD &amp; Intel serbest seçim</div>
          </div>
          <span className="rounded-lg bg-emerald-500/20 border border-emerald-500/35 px-2 py-0.5 text-[10px] font-extrabold text-emerald-300">
            TÜMÜ
          </span>
        </button>
      </div>

      {/* Budget Auto-Recommender */}
      <div className="mt-6 rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-slate-900/90 to-slate-900/80 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            Bütçene Göre Otomatik Sistem Diz
          </div>
          <span className="text-[11px] text-slate-400">
            Canlı stoktaki en uyumlu parçalar tek tıkla seçilir
          </span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {BUDGET_PRESETS.map((preset) => {
            const isActive = activeBudget === preset.amount;
            return (
              <button
                key={preset.amount}
                type="button"
                onClick={() => handleApplyBudget(preset.amount)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                  isActive
                    ? 'border-emerald-400 bg-emerald-500/20 text-white shadow-sm shadow-emerald-500/20'
                    : 'border-slate-800 bg-slate-950/70 text-slate-300 hover:border-emerald-500/50 hover:text-white'
                }`}
              >
                <div className="text-sm font-extrabold tabular-nums">{preset.label}</div>
                <div className="text-[11px] text-slate-400">{preset.tag}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Compatibility Banner */}
      <div className="mt-6">
        {totals.count === 0 ? (
          <div className="flex items-center gap-2.5 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm text-slate-300">
            <Wrench className="h-5 w-5 text-slate-400 shrink-0" />
            <span>Başlamak için aşağıdan parçalarınızı seçin.</span>
          </div>
        ) : compatibilityIssues.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
            <span>Seçtiğiniz tüm parçalar birbiriyle uyumlu görünüyor.</span>
          </div>
        ) : (
          <div className="space-y-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            {compatibilityIssues.map((issue) => (
              <div key={issue} className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                <span>{issue}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Part Selectors */}
        <div className="min-w-0 lg:col-span-2 space-y-4">
          {SLOTS.map((slot) => {
            const options = ALL_PRODUCTS.filter(
              (p) => p.category === slot.key && matchesPlatform(p, platform)
            );
            const chosen = selectedProducts[slot.key];
            const best = chosen ? getBestOffer(chosen) : null;

            return (
              <div
                key={slot.key}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <label htmlFor={`slot-${slot.key}`} className="text-sm font-bold text-white">
                    {slot.label}
                  </label>
                  {best && chosen && (
                    <a
                      href={buildOutboundUrl(best.url, best.store)}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      onClick={() =>
                        trackStoreClick({
                          store: best.store,
                          productName: chosen.name,
                          category: chosen.category,
                          price: best.price,
                          url: best.url,
                        })
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                    >
                      {best.store} — {formatTRY(best.price)}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <select
                  id={`slot-${slot.key}`}
                  value={selected[slot.key] ?? ''}
                  onChange={(e) => {
                    setActiveBudget(null);
                    setSelected((prev) => ({
                      ...prev,
                      [slot.key]: e.target.value || undefined,
                    }));
                  }}
                  className="w-full max-w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
                >
                  <option value="">— Parça Seçin —</option>
                  {options.map((opt) => {
                    const optBest = getBestOffer(opt);
                    return (
                      <option key={opt.id} value={opt.id}>
                        {opt.name} ({formatTRY(optBest.price)} — {optBest.store})
                      </option>
                    );
                  })}
                </select>
              </div>
            );
          })}
        </div>

        {/* Summary Card (sticky only on desktop lg+ to prevent mobile scroll jitter) */}
        <div className="h-fit lg:sticky lg:top-24 rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="flex items-center gap-2 text-base font-bold text-white">
            <Cpu className="h-5 w-5 text-emerald-400" />
            Sistem Özeti
          </div>

          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Piyasa Ortalaması</span>
              <span className="line-through tabular-nums">{formatTRY(totals.marketTotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-400 font-semibold">
              <span>F/P Avcısı Tasarrufu</span>
              <span className="tabular-nums">-{formatTRY(totals.savings)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Zap className="h-4 w-4 text-amber-400" />
                Tahmini Güç / Önerilen PSU
              </span>
              <span className="font-semibold text-slate-200 tabular-nums">
                ~{totals.estWatt}W / min {totals.recPsu}W
              </span>
            </div>
            {totals.selectedPsuWatt > 0 && totals.selectedPsuWatt < totals.recPsu && (
              <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                Seçilen PSU ({totals.selectedPsuWatt}W), önerilen {totals.recPsu}W değerinin altında!
              </div>
            )}
          </div>

          {balanceVerdict && (
            <div
              className={`mt-4 rounded-xl border p-3 text-xs leading-relaxed ${
                balanceVerdict.level === 'good'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-amber-500/35 bg-amber-500/10 text-amber-200'
              }`}
            >
              <div className="flex items-center gap-1.5 font-extrabold mb-1">
                <Gauge className="h-3.5 w-3.5 shrink-0" />
                {balanceVerdict.title}
              </div>
              <p>{balanceVerdict.detail}</p>
            </div>
          )}

          <div className="mt-5 border-t border-slate-800 pt-4">
            <div className="text-xs text-slate-400">En Ucuz Mağazalar Toplamı</div>
            <div className="mt-1 text-3xl font-extrabold text-white tabular-nums">
              {formatTRY(totals.bestTotal)}
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs text-amber-200 leading-relaxed">
            <strong>İpucu:</strong> Tek tek parça toplamak yerine{' '}
            <Link href="/kategori/prebuilt/" className="underline font-bold text-amber-300">
              Hazır Sistemler
            </Link>{' '}
            kategorisinde benzer donanımı daha ucuza yakalayabilirsin.
          </div>
        </div>
      </div>
    </div>
  );
}
