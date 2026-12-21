import { CategoryId } from '@/data/types';

interface CategoryThumbnailProps {
  category: CategoryId;
}

export function CategoryThumbnail({ category }: CategoryThumbnailProps) {
  switch (category) {
    case 'gpu':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-gpu" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#064e3b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-gpu)" />
          <rect x="10" y="23" width="60" height="32" rx="6" fill="#0f172a" stroke="#34d399" strokeWidth="2.2" />
          <circle cx="28" cy="39" r="10" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
          <circle cx="28" cy="39" r="3" fill="#34d399" />
          <circle cx="52" cy="39" r="10" fill="#1e293b" stroke="#10b981" strokeWidth="2" />
          <circle cx="52" cy="39" r="3" fill="#34d399" />
          <rect x="18" y="55" width="30" height="5" rx="1.5" fill="#fbbf24" />
          <rect x="52" y="55" width="10" height="5" rx="1.5" fill="#fbbf24" />
          <rect x="15" y="18" width="18" height="3.5" rx="1.5" fill="#34d399" opacity="0.85" />
        </svg>
      );

    case 'cpu':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-cpu" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-cpu)" />
          <g stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round">
            <line x1="28" y1="12" x2="28" y2="19" />
            <line x1="40" y1="12" x2="40" y2="19" />
            <line x1="52" y1="12" x2="52" y2="19" />
            <line x1="28" y1="61" x2="28" y2="68" />
            <line x1="40" y1="61" x2="40" y2="68" />
            <line x1="52" y1="61" x2="52" y2="68" />
            <line x1="12" y1="28" x2="19" y2="28" />
            <line x1="12" y1="40" x2="19" y2="40" />
            <line x1="12" y1="52" x2="19" y2="52" />
            <line x1="61" y1="28" x2="68" y2="28" />
            <line x1="61" y1="40" x2="68" y2="40" />
            <line x1="61" y1="52" x2="68" y2="52" />
          </g>
          <rect x="20" y="20" width="40" height="40" rx="7" fill="#0f172a" stroke="#60a5fa" strokeWidth="2.4" />
          <rect x="29" y="29" width="22" height="22" rx="4" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
          <circle cx="40" cy="40" r="3.5" fill="#34d399" />
        </svg>
      );

    case 'motherboard':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-mb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#312e81" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-mb)" />
          <rect x="14" y="14" width="52" height="52" rx="6" fill="#0f172a" stroke="#818cf8" strokeWidth="2.2" />
          <rect x="22" y="22" width="18" height="18" rx="3" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
          <rect x="46" y="20" width="4" height="22" rx="1.5" fill="#a78bfa" />
          <rect x="53" y="20" width="4" height="22" rx="1.5" fill="#a78bfa" />
          <rect x="22" y="48" width="35" height="4.5" rx="2" fill="#38bdf8" />
          <rect x="22" y="56" width="24" height="4" rx="2" fill="#64748b" />
        </svg>
      );

    case 'ram':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-ram" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#581c87" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-ram)" />
          <rect x="12" y="22" width="56" height="14" rx="3.5" fill="#0f172a" stroke="#c084fc" strokeWidth="2" />
          <rect x="16" y="24" width="48" height="3" rx="1.5" fill="#34d399" />
          <rect x="12" y="43" width="56" height="14" rx="3.5" fill="#0f172a" stroke="#c084fc" strokeWidth="2" />
          <rect x="16" y="45" width="48" height="3" rx="1.5" fill="#f59e0b" />
          <rect x="18" y="57" width="16" height="4" rx="1" fill="#fbbf24" />
          <rect x="42" y="57" width="20" height="4" rx="1" fill="#fbbf24" />
        </svg>
      );

    case 'ssd':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-ssd" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f766e" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-ssd)" />
          <rect x="12" y="28" width="56" height="24" rx="4" fill="#0f172a" stroke="#2dd4bf" strokeWidth="2.2" />
          <rect x="18" y="34" width="12" height="12" rx="2" fill="#1e293b" stroke="#34d399" strokeWidth="1.8" />
          <rect x="34" y="34" width="14" height="12" rx="2" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" />
          <rect x="52" y="34" width="10" height="12" rx="2" fill="#fbbf24" />
        </svg>
      );

    case 'psu':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-psu" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-psu)" />
          <rect x="14" y="18" width="52" height="44" rx="6" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.2" />
          <circle cx="34" cy="40" r="13" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="34" cy="40" r="4" fill="#fbbf24" />
          <path d="M56 30 L51 41 H56 L53 50 L61 38 H56 Z" fill="#34d399" />
        </svg>
      );

    case 'case':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-case" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-case)" />
          <rect x="20" y="12" width="40" height="56" rx="5" fill="#0f172a" stroke="#94a3b8" strokeWidth="2.2" />
          <rect x="24" y="16" width="14" height="48" rx="2" fill="#1e293b" />
          <circle cx="31" cy="25" r="5" fill="#0f172a" stroke="#34d399" strokeWidth="1.8" />
          <circle cx="31" cy="40" r="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
          <circle cx="31" cy="55" r="5" fill="#0f172a" stroke="#a78bfa" strokeWidth="1.8" />
          <rect x="42" y="18" width="14" height="32" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1.4" />
          <rect x="42" y="54" width="14" height="8" rx="1.5" fill="#334155" />
        </svg>
      );

    case 'cooling':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-cool" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0e7490" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-cool)" />
          <rect x="11" y="15" width="58" height="28" rx="5" fill="#0f172a" stroke="#22d3ee" strokeWidth="2.2" />
          <circle cx="27" cy="29" r="9" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" />
          <circle cx="27" cy="29" r="2.8" fill="#22d3ee" />
          <circle cx="53" cy="29" r="9" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.8" />
          <circle cx="53" cy="29" r="2.8" fill="#22d3ee" />
          <path d="M26 43 C26 55, 34 55, 36 55" fill="none" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M54 43 C54 55, 46 55, 44 55" fill="none" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="40" cy="57" r="9" fill="#0f172a" stroke="#34d399" strokeWidth="2.2" />
          <circle cx="40" cy="57" r="3.5" fill="#34d399" />
        </svg>
      );

    case 'monitor':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-mon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-mon)" />
          <rect x="12" y="16" width="56" height="36" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
          <rect x="17" y="21" width="46" height="26" rx="2.5" fill="#1e293b" />
          <path d="M24 38 L34 29 L43 35 L55 25" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="36" y="52" width="8" height="8" fill="#64748b" />
          <rect x="26" y="60" width="28" height="4" rx="2" fill="#94a3b8" />
        </svg>
      );

    case 'keyboard':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-kb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4c1d95" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-kb)" />
          <rect x="10" y="25" width="60" height="30" rx="5" fill="#0f172a" stroke="#a78bfa" strokeWidth="2.2" />
          <rect x="16" y="31" width="8" height="6" rx="1.5" fill="#34d399" />
          <rect x="27" y="31" width="8" height="6" rx="1.5" fill="#38bdf8" />
          <rect x="38" y="31" width="8" height="6" rx="1.5" fill="#c084fc" />
          <rect x="49" y="31" width="15" height="6" rx="1.5" fill="#fbbf24" />
          <rect x="16" y="41" width="11" height="6" rx="1.5" fill="#64748b" />
          <rect x="30" y="41" width="22" height="6" rx="1.5" fill="#34d399" />
          <rect x="55" y="41" width="9" height="6" rx="1.5" fill="#64748b" />
        </svg>
      );

    case 'mouse':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-mouse" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#065f46" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-mouse)" />
          <rect x="24" y="14" width="32" height="52" rx="16" fill="#0f172a" stroke="#34d399" strokeWidth="2.4" />
          <line x1="40" y1="14" x2="40" y2="35" stroke="#34d399" strokeWidth="1.8" opacity="0.7" />
          <rect x="37.5" y="21" width="5" height="10" rx="2.5" fill="#38bdf8" />
          <circle cx="40" cy="48" r="3" fill="#34d399" />
        </svg>
      );

    case 'headset':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-headset" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9f1239" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-headset)" />
          <path d="M18 42 C18 22, 62 22, 62 42" fill="none" stroke="#fb7185" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="13" y="38" width="12" height="22" rx="5" fill="#0f172a" stroke="#fda4af" strokeWidth="2.2" />
          <rect x="55" y="38" width="12" height="22" rx="5" fill="#0f172a" stroke="#fda4af" strokeWidth="2.2" />
          <path d="M22 57 C26 65, 36 66, 44 65" fill="none" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="45" cy="65" r="2.6" fill="#34d399" />
        </svg>
      );

    case 'laptop':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-lap" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1d4ed8" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-lap)" />
          <rect x="17" y="18" width="46" height="32" rx="4" fill="#0f172a" stroke="#60a5fa" strokeWidth="2.2" />
          <rect x="22" y="23" width="36" height="22" rx="2" fill="#1e293b" />
          <circle cx="40" cy="34" r="6" fill="#10b981" opacity="0.85" />
          <path d="M10 54 H70 L66 61 H14 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.6" />
        </svg>
      );

    case 'prebuilt':
      return (
        <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="bg-pre" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="80" height="80" rx="14" fill="url(#bg-pre)" />
          <rect x="22" y="12" width="36" height="56" rx="6" fill="#0f172a" stroke="#34d399" strokeWidth="2.2" />
          <circle cx="40" cy="27" r="7" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="40" cy="44" r="7" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
          <rect x="28" y="57" width="24" height="4.5" rx="2" fill="#f59e0b" />
        </svg>
      );
  }
}
