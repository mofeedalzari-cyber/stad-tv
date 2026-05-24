import React from 'react';
import { Home, Tv, Search, Heart, Settings, User, Globe, Flame, Clapperboard, Monitor, CheckCircle } from 'lucide-react';
import { Language, User as UserType } from '../types';
import { translations } from '../mockData';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  user: UserType;
  setShowAuthModal: (show: boolean) => void;
  className?: string;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  lang,
  setLang,
  user,
  setShowAuthModal,
  className = ''
}: SidebarProps) {
  const t = translations[lang];

  const isAdmin = user && (
    user.email?.toLowerCase() === 'zarymofeed@gmail.com' ||
    user.email?.toLowerCase().includes('admin') ||
    user.username?.toLowerCase() === 'admin' ||
    user.isAdmin === true
  );

  const menuItems = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'matches', label: t.matches, icon: Flame },
    { id: 'channels', label: t.channels, icon: Tv },
    { id: 'movies', label: t.movies, icon: Clapperboard },
    { id: 'series', label: t.series, icon: Monitor },
    { id: 'search', label: t.searchTitle, icon: Search },
    { id: 'favorites', label: t.favorites, icon: Heart },
    ...(isAdmin ? [{ id: 'admin', label: t.adminPanel, icon: Settings }] : []),
  ];

  const isRtl = lang === 'ar';

  return (
    <aside
      className={`fixed top-0 ${isRtl ? 'right-0 border-l' : 'left-0 border-r'} h-full w-64 bg-brand-secondary border-white/[0.04] flex flex-col justify-between p-5 z-40 hidden md:flex transition-all duration-350 shadow-2xl ${className}`}
      id="stad-sidebar"
    >
      <div>
        {/* Brand Logo with Premium Cyan glow & Smooth OTT aesthetic */}
        <div className="flex flex-col items-center justify-center py-5 border-b border-white/[0.04] mb-6 px-1">
          <div className="flex items-center gap-2.5 mb-1 select-none">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-tr from-brand-accent to-blue-600 shadow-[0_0_15px_rgba(0,194,255,0.4)]">
              <span className="text-white font-black text-lg font-mono">ST</span>
              <div className="absolute inset-0 rounded-full border border-brand-accent animate-ping opacity-20 pointer-events-none" />
            </div>
            <span className="text-2xl font-black tracking-wider bg-gradient-to-r from-white via-zinc-200 to-brand-accent bg-clip-text text-transparent italic font-sans">
              STAD TV
            </span>
          </div>
          <p className="text-[10px] text-brand-accent/80 font-semibold tracking-wider uppercase text-center mt-1">
            {lang === 'ar' ? 'المنصة الرياضية الممتازة' : 'Premium OTT Sports Gateway'}
          </p>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            
            // RTL alignment for active accent bar
            const activeBorderClass = isActive 
              ? (isRtl ? 'border-r-2 border-brand-accent' : 'border-l-2 border-brand-accent')
              : '';

            return (
              <button
                key={item.id}
                id={`btn-tab-${item.id}`}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all duration-300 ${
                  isActive
                    ? `bg-brand-accent/10 text-brand-accent ${activeBorderClass} shadow-[0_0_15px_rgba(0,194,255,0.08)]`
                    : 'text-brand-muted hover:text-white hover:bg-brand-card/45'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-brand-accent' : 'text-brand-muted'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / User Hub */}
      <div className="space-y-4 pt-4 border-t border-white/[0.04]">
        {/* VIP Status Display */}
        <div 
          onClick={() => setShowAuthModal(true)}
          className="cursor-pointer bg-brand-card/40 hover:bg-brand-card/75 border border-white/[0.04] rounded-2xl p-3 flex flex-col gap-1 transition-all duration-350"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-brand-muted font-bold tracking-wider uppercase">
              {lang === 'ar' ? 'نوع الباقة' : 'Subscription Type'}
            </span>
            <span className="bg-emerald-500/10 text-emerald-400 text-[9px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1.5 border border-emerald-500/15">
              <CheckCircle size={10} /> {lang === 'ar' ? 'مفتوح مجاني' : 'FREE PRO'}
            </span>
          </div>
          <p className="text-xs text-white font-bold truncate mt-0.5">
            {user.username || t.login}
          </p>
          <p className="text-[9px] text-emerald-400 mt-1 flex items-center gap-1 font-bold">
            <span className="text-brand-accent">✨</span> {lang === 'ar' ? 'نشط مدى الحياة مجاناً' : 'Lifetime Free Access'}
          </p>
        </div>

        {/* Global Protection Scan Indicator */}
        <div className="flex items-center justify-between text-[10px] text-brand-muted/70 px-2 select-none">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            STAD OTT SECURED
          </span>
          <span className="font-mono text-[9px]">v3.0</span>
        </div>

        {/* Server Health Status Widget */}
        <div className="flex justify-between items-center gap-2">
          <div className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold bg-brand-accent/10 border border-brand-accent/20 text-brand-accent rounded-xl select-none shadow-[0_0_12px_rgba(0,194,255,0.05)]">
            <Globe size={13} className="text-brand-accent shrink-0 animate-spin-slow" />
            <span>السيرفر الرياضي: ممتاز (100%)</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
