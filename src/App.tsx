import React, { useState, useEffect } from 'react';
import { Match, Channel, VideoContent, HomepageSlider, ContinueWatching, User, Language } from './types';
import { 
  translations, 
  INITIAL_MATCHES, 
  INITIAL_CHANNELS, 
  INITIAL_VIDEOCONTENT, 
  INITIAL_SLIDERS, 
  INITIAL_CONTINUE_WATCHING,
  getLocalStorageData,
  saveLocalStorageData
} from './mockData';

// Components
import Sidebar from './components/Sidebar';
import BottomNavBar from './components/BottomNavBar';
import VideoPlayer from './components/VideoPlayer';
import MatchCenter from './components/MatchCenter';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';

// Icons
import { 
  Search, Heart, Tv, Flame, Clapperboard, Monitor, Star, User as UserIcon, Globe, 
  Play, Plus, Bell, ChevronLeft, ChevronRight, Share2, Info, Eye, CheckCircle, Wifi, Clock
} from 'lucide-react';

export default function App() {
  // 1. Core States with automated LocalStorage integration
  const [lang, setLang] = useState<Language>('ar');
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [user, setUser] = useState<User>(() => getLocalStorageData<User>('stad_user', {
    username: 'zarymofeed',
    email: 'zarymofeed@gmail.com',
    isVip: true,
    activationCode: 'STAD-VIP-2026',
    expiryDate: '2027-05-23'
  }));

  const [matches, setMatches] = useState<Match[]>(() => getLocalStorageData<Match[]>('stad_matches', INITIAL_MATCHES));
  const [channels, setChannels] = useState<Channel[]>(() => getLocalStorageData<Channel[]>('stad_channels', INITIAL_CHANNELS));
  const [vods, setVods] = useState<VideoContent[]>(() => getLocalStorageData<VideoContent[]>('stad_vods', INITIAL_VIDEOCONTENT));
  const [sliders, setSliders] = useState<HomepageSlider[]>(() => getLocalStorageData<HomepageSlider[]>('stad_sliders', INITIAL_SLIDERS));
  const [continueWatching, setContinueWatching] = useState<ContinueWatching[]>(() => getLocalStorageData<ContinueWatching[]>('stad_continue', INITIAL_CONTINUE_WATCHING));
  const [favorites, setFavorites] = useState<string[]>(() => getLocalStorageData<string[]>('stad_favorites', ['m1', 'c1', 'v1']));

  // Player State
  const [activePlayer, setActivePlayer] = useState<{
    streamUrl: string;
    title: string;
    isLive: boolean;
    category?: string;
    servers?: { name: string; url: string }[];
    epg?: { time: string; titleAr: string; titleEn: string }[];
  } | null>(null);

  // Search, UI Modals
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChannelCat, setActiveChannelCat] = useState<'all' | 'sports' | 'news' | 'entertainment' | 'kids' | 'documentary'>('all');
  const [activeCinemaCat, setActiveCinemaCat] = useState<'all' | 'movie' | 'series'>('all');
  const [selectedVod, setSelectedVod] = useState<VideoContent | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [activeSliderIdx, setActiveSliderIdx] = useState(0);

  // Marquee Broadcast state
  const [adminBroadcast, setAdminBroadcast] = useState<string | null>(
    getLocalStorageData<string | null>('stad_broadcast', 'مرحباً بك في STAD TV! تطبيق مشاهدة مجاني بالكامل بدون أي اشتراكات أو قيود أو أكواد تفعيل ⚽')
  );

  // Admin Authorization check
  const isUserAdmin = user && (
    user.email?.toLowerCase() === 'zarymofeed@gmail.com' ||
    user.email?.toLowerCase().includes('admin') ||
    user.username?.toLowerCase() === 'admin' ||
    user.isAdmin === true
  );

  useEffect(() => {
    if (currentTab === 'admin' && !isUserAdmin) {
      setCurrentTab('home');
    }
  }, [currentTab, isUserAdmin]);

  // Force VIP status to always be true for free viewing
  useEffect(() => {
    if (!user.isVip) {
      setUser(prev => ({
        ...prev,
        isVip: true,
        expiryDate: '2035-12-31'
      }));
    }
  }, [user.isVip]);

  // Backups and persistence loops
  useEffect(() => {
    saveLocalStorageData('stad_lang', lang);
  }, [lang]);

  useEffect(() => {
    saveLocalStorageData('stad_user', user);
  }, [user]);

  useEffect(() => {
    saveLocalStorageData('stad_matches', matches);
  }, [matches]);

  useEffect(() => {
    saveLocalStorageData('stad_channels', channels);
  }, [channels]);

  useEffect(() => {
    saveLocalStorageData('stad_vods', vods);
  }, [vods]);

  useEffect(() => {
    saveLocalStorageData('stad_sliders', sliders);
  }, [sliders]);

  useEffect(() => {
    saveLocalStorageData('stad_continue', continueWatching);
  }, [continueWatching]);

  useEffect(() => {
    saveLocalStorageData('stad_favorites', favorites);
  }, [favorites]);

  useEffect(() => {
    saveLocalStorageData('stad_broadcast', adminBroadcast);
  }, [adminBroadcast]);

  // Rotates Homepage Slide Banner nicely
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setSliders(currentSliders => {
        if (currentSliders.length > 0) {
          setActiveSliderIdx(prev => (prev + 1) % currentSliders.length);
        }
        return currentSliders;
      });
    }, 8000);
    return () => clearInterval(slideInterval);
  }, []);

  const t = translations[lang];

  // Toggle favorite trigger
  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fId => fId !== id) : [...prev, id]
    );
  };

  // Trigger stream play
  const triggerPlay = (item: {
    titleAr: string;
    titleEn: string;
    streamUrl?: string;
    categoryAr?: string;
    categoryEn?: string;
    seasons?: any[];
  }, isLiveItem: boolean = false, customServers: { name: string; url: string }[] = [], epgData: any[] = []) => {
    const url = item.streamUrl || 'https://test-streams.mux.dev/x36xhg/main.m3u8';
    
    // Save to Continue Watching
    const isChannel = !item.streamUrl && isLiveItem;
    if (!isChannel) {
      const existing = continueWatching.find(cw => cw.titleAr === item.titleAr);
      if (!existing) {
        const newRecord: ContinueWatching = {
          id: 'cw_' + Date.now(),
          contentId: 'simulated_id',
          titleAr: item.titleAr,
          titleEn: item.titleEn,
          poster: 'https://images.unsplash.com/photo-1540747737956-378724044432?w=300&auto=format&fit=crop&q=80',
          type: item.seasons ? 'series' : 'movie',
          progress: 10,
          timeString: '05:00'
        };
        setContinueWatching([newRecord, ...continueWatching.slice(0, 4)]);
      }
    }

    setActivePlayer({
      streamUrl: url,
      title: lang === 'ar' ? item.titleAr : item.titleEn,
      isLive: isLiveItem,
      category: lang === 'ar' ? (item.categoryAr || 'رياضة') : (item.categoryEn || 'Sports'),
      servers: customServers.length > 0 ? customServers : [{ name: 'Default FHD Tunnel', url }],
      epg: epgData
    });

    // Scroll smoothly to top player viewport
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Global Broadcast event triggered by admin console
  const handleAdminNotificationMsg = (msg: string) => {
    setAdminBroadcast(msg);
  };

  const currentSlider = sliders[activeSliderIdx] || null;
  const isRtl = lang === 'ar';

  return (
    <div 
      className={`min-h-screen bg-brand-bg text-white font-sans selection:bg-brand-accent selection:text-brand-bg pb-20 md:pb-6 ${
        isRtl ? 'rtl' : 'ltr'
      }`}
      style={{
        direction: isRtl ? 'rtl' : 'ltr'
      }}
      id="stad-main-wrapper"
    >
      {/* 1. STICKY TOP BROADCAST MARQUEE BAR: Sleek carbon style with brand-accent text alert */}
      {adminBroadcast && (
        <div className="bg-brand-secondary/95 border-b border-white/[0.04] px-4 py-2 text-xs flex items-center justify-between z-50 sticky top-0 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2 overflow-hidden flex-1">
            <Bell size={13} className="text-brand-accent animate-bounce shrink-0" />
            <marquee className="font-bold text-brand-accent/90 whitespace-nowrap scroll-smooth">
              {adminBroadcast}
            </marquee>
          </div>
          <button 
            onClick={() => setAdminBroadcast(null)}
            className="text-[10px] text-brand-muted hover:text-white px-2 py-0.5 rounded bg-brand-bg hover:bg-brand-card shrink-0 ml-3 transition border border-white/5"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. MAIN LAYOUT CONTAINER */}
      <div className="max-w-[1500px] mx-auto flex">
        {/* Sidebar Component */}
        <Sidebar 
          currentTab={currentTab} 
          setCurrentTab={(tab) => {
            setCurrentTab(tab);
            setActivePlayer(null);
            setSelectedVod(null);
          }}
          lang={lang}
          setLang={setLang}
          user={user}
          setShowAuthModal={setShowAuthModal}
        />

        {/* Dynamic Screen View Canvas */}
        <main className={`flex-1 min-h-screen overflow-x-hidden w-full max-w-full p-4 md:p-6 lg:p-8 ${isRtl ? 'md:mr-64 font-sans' : 'md:ml-64'}`}>
          
          {/* TOP BANNER WITH USER PROFILE/LANG TRIGGERS */}
          <header className="flex items-center justify-between gap-4 pb-6 border-b border-white/[0.04] mb-6">
            <div className="flex items-center gap-3">
              {/* Responsive Logo for Mobile UI */}
              <div className="flex items-center gap-2 md:hidden select-none">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-accent to-blue-600 flex items-center justify-center font-black shadow-md shadow-brand-accent/20 text-sm">
                  S
                </div>
                <span className="text-lg font-black tracking-wider text-white italic">STAD TV</span>
              </div>
              <span className="hidden md:block text-xs font-mono text-brand-muted tracking-widest uppercase">
                ⚙️ {lang === 'ar' ? 'إشارة البث: آمنة ومثبتة قريباً من السيرفر' : 'STREAM PIPELINE SECURED'}
              </span>
            </div>

            {/* Quick Actions profile right */}
            <div className="flex items-center gap-2">
              <div 
                className="px-3 py-1.5 rounded-xl bg-brand-card border border-white/[0.03] text-xs font-bold text-emerald-400 flex items-center gap-1.5 select-none"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                <span className="text-[10px] font-bold">اتصال آمن 10G</span>
              </div>

              <button 
                onClick={() => setShowAuthModal(true)}
                className="px-3.5 py-1.5 rounded-xl bg-brand-accent/10 border border-brand-accent/20 hover:border-brand-accent/40 text-xs font-bold text-brand-accent hover:text-white transition flex items-center gap-1.5"
              >
                <UserIcon size={12} />
                <span className="max-w-[90px] truncate">{user.username || t.login}</span>
              </button>
            </div>
          </header>

          {/* 3. ACTIVE STREAM PLAYER VIEW (Shows docked player on top of screen if selected) */}
          {activePlayer && (
            <div className="mb-8 p-1.5 bg-brand-secondary border border-white/[0.04] rounded-[32px] overflow-hidden shadow-2xl relative">
              <VideoPlayer 
                streamUrl={activePlayer.streamUrl}
                title={activePlayer.title}
                categoryName={activePlayer.category}
                servers={activePlayer.servers}
                epg={activePlayer.epg}
                lang={lang}
                onBack={() => setActivePlayer(null)}
              />
            </div>
          )}

          {/* TAB 1: HOME PAGE */}
          {currentTab === 'home' && !selectedVod && (
            <div className="space-y-8" id="home-view">
              
              {/* HERO FEATURED SLIDER */}
              {currentSlider && (
                <div className="relative aspect-video md:aspect-[21/9] rounded-[32px] overflow-hidden border border-white/[0.04] shadow-2xl group">
                  <img 
                    src={currentSlider.image} 
                    alt="" 
                    className="absolute inset-0 w-full h-full object-cover transition duration-1000 scale-100 group-hover:scale-[1.02] filter brightness-50"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-bg via-brand-bg/30 to-transparent flex flex-col justify-end p-6 md:p-10 text-start">
                    <div className="space-y-3 max-w-2xl">
                      <span className="bg-brand-live text-white font-sans font-black text-[10px] px-3 py-1 rounded-full uppercase tracking-wider animate-pulse glow-live">
                        ⭐ {t.featured}
                      </span>
                      <h2 className="text-xl md:text-3xl font-black text-white leading-tight">
                        {lang === 'ar' ? currentSlider.titleAr : currentSlider.titleEn}
                      </h2>
                      <p className="text-xs md:text-sm text-brand-muted leading-relaxed font-semibold">
                        {lang === 'ar' ? currentSlider.subtitleAr : currentSlider.subtitleEn}
                      </p>

                      <div className="flex items-center gap-3 pt-2">
                        <button 
                          onClick={() => {
                            if (currentSlider.type === 'match') {
                              const matchObj = matches.find(m => m.id === currentSlider.targetId);
                              if (matchObj) {
                                triggerPlay({ titleAr: matchObj.team1.nameAr + ' vs ' + matchObj.team2.nameAr, titleEn: matchObj.team1.nameEn + ' vs ' + matchObj.team2.nameEn, streamUrl: matchObj.servers[0]?.url }, true, matchObj.servers);
                              }
                            } else if (currentSlider.type === 'channel') {
                              const chanObj = channels.find(c => c.id === currentSlider.targetId);
                              if (chanObj) {
                                triggerPlay({ titleAr: chanObj.nameAr, titleEn: chanObj.nameEn, streamUrl: chanObj.streamUrl }, true, [{ name: 'Server 1', url: chanObj.streamUrl }], chanObj.epg);
                              }
                            } else {
                              const vodObj = vods.find(v => v.id === currentSlider.targetId);
                              if (vodObj) {
                                setSelectedVod(vodObj);
                              }
                            }
                          }}
                          className="px-6 py-3.5 bg-brand-accent hover:opacity-90 text-brand-bg text-xs font-black rounded-2xl flex items-center gap-2 transition max-w-xs shadow-[0_4px_15px_rgba(0,194,255,0.3)] glow-accent"
                        >
                          <Play size={13} fill="currentColor" />
                          <span>{t.playNow}</span>
                        </button>
                        
                        {/* Slide Indicator circles */}
                        <div className="flex gap-1.5 ml-4">
                          {sliders.map((_, idx) => (
                            <button 
                              key={idx}
                              onClick={() => setActiveSliderIdx(idx)}
                              className={`w-2.5 h-2.5 rounded-full transition-all ${activeSliderIdx === idx ? 'bg-brand-accent w-6' : 'bg-brand-card'}`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
                               {/* 1. مباشر الآن */}
              <div className="space-y-4" id="section-live-now">
                <div className="flex items-center justify-between pb-1 border-b border-white/[0.03]">
                  <h3 className="text-base font-heading text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full animate-ping shrink-0 glow-live" style={{ backgroundColor: '#FF3B30' }} />
                    <span className="text-white">مباشر الآن</span>
                  </h3>
                  <div className="text-[10px] text-brand-muted font-bold font-mono">LIVE OPTICAL NETWORK</div>
                </div>

                {/* Show currently live matches */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {matches.filter(m => m.status === 'live').length > 0 ? (
                    matches.filter(m => m.status === 'live').map((match) => {
                      const title = match.team1.nameAr + ' ضد ' + match.team2.nameAr;
                      return (
                        <div 
                          key={match.id}
                          onClick={() => triggerPlay({ titleAr: title, titleEn: match.team1.nameEn + ' vs ' + match.team2.nameEn, streamUrl: match.servers[0]?.url }, true, match.servers, match.epg)}
                          className="bg-brand-card/70 hover:bg-brand-card border border-brand-live/40 rounded-3xl p-5 cursor-pointer hover:border-brand-accent/30 transition-all duration-300 relative glow-live animate-none"
                        >
                          <div className="flex items-center justify-between text-[10px] text-brand-muted pb-2 border-b border-white/[0.04] mb-3 font-semibold">
                            <span className="text-brand-accent font-bold">⚽ {match.tournamentAr}</span>
                            <span className="bg-brand-live/15 text-brand-live text-[9px] px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-brand-live animate-pulse" />
                              <span>{match.minute}' دقيقة</span>
                            </span>
                          </div>
                          <div className="flex justify-between items-center py-2.5">
                            <div className="flex flex-col items-center gap-1.5 w-1/3">
                              <img src={match.team1.logo} alt="" className="w-10 h-10 rounded-full object-cover border border-white/5 bg-brand-bg/90 shadow-inner" />
                              <span className="text-xs font-bold text-white truncate max-w-[90px]">{match.team1.nameAr}</span>
                            </div>
                            <div className="text-center w-1/3">
                              <span className="text-2xl font-black text-white font-mono">{match.team1Score} - {match.team2Score}</span>
                              <span className="text-[9px] text-zinc-500 font-bold uppercase block mt-1">بث رياضي فائق</span>
                            </div>
                            <div className="flex flex-col items-center gap-1.5 w-1/3">
                              <img src={match.team2.logo} alt="" className="w-10 h-10 rounded-full object-cover border border-white/5 bg-brand-bg/90 shadow-inner" />
                              <span className="text-xs font-bold text-white truncate max-w-[90px]">{match.team2.nameAr}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    /* Fallback: Live Premium IPTV Channels */
                    <div className="col-span-1 md:col-span-3 bg-brand-card/40 border border-white/[0.02] rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-zinc-300">لا توجد مباريات جارية حالياً للبث في هذه اللحظة.</p>
                        <p className="text-[11px] text-brand-muted mt-1">تصفّح القنوات الرياضية المباشرة 24/7 لمتابعة التحليلات والبرامج الجارية.</p>
                      </div>
                      <button 
                        onClick={() => setCurrentTab('channels')}
                        className="px-4 py-2 bg-brand-accent/10 hover:bg-brand-accent/20 border border-brand-accent/25 text-brand-accent hover:text-white rounded-xl text-xs font-bold transition shrink-0"
                      >
                        فتح دليل القنوات المباشرة 📡
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. مباريات اليوم */}
              <div className="space-y-4" id="section-today-matches">
                <div className="flex items-center justify-between pb-1 border-b border-white/[0.03]">
                  <h3 className="text-base font-heading text-white flex items-center gap-2">
                    <Clock size={16} className="text-brand-accent animate-pulse" />
                    <span>مباريات اليوم</span>
                  </h3>
                  <button 
                    onClick={() => setCurrentTab('matches')} 
                    className="text-xs text-brand-accent hover:underline font-bold"
                  >
                    عرض الجدول الكامل 🡡
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matches.slice(0, 4).map((match) => {
                    const isUpcoming = match.status === 'upcoming';
                    const isFinished = match.status === 'finished';
                    const isLive = match.status === 'live';
                    return (
                      <div 
                        key={match.id}
                        onClick={() => {
                          if (isLive || isFinished) {
                            triggerPlay({ titleAr: match.team1.nameAr + ' ضد ' + match.team2.nameAr, titleEn: match.team1.nameEn + ' vs ' + match.team2.nameEn, streamUrl: match.servers[0]?.url }, isLive, match.servers, match.epg)
                          } else {
                            setCurrentTab('matches');
                          }
                        }}
                        className="bg-brand-card/55 hover:bg-brand-card border border-white/[0.03] hover:border-brand-accent/15 rounded-3xl p-4.5 flex items-center justify-between transition-all duration-300 cursor-pointer group"
                      >
                        <div className="flex items-center gap-3.5 flex-1 overflow-hidden">
                          <div className="flex items-center -space-x-2 rtl:space-x-reverse shrink-0">
                            <img src={match.team1.logo} alt="" className="w-9 h-9 rounded-full border-2 border-brand-card object-cover bg-brand-bg shadow" />
                            <img src={match.team2.logo} alt="" className="w-9 h-9 rounded-full border-2 border-brand-card object-cover bg-brand-bg shadow" />
                          </div>
                          <div className="truncate flex-1">
                            <h4 className="text-xs font-bold text-white truncate leading-tight">
                              {match.team1.nameAr} <span className="text-brand-accent/80 font-normal">ضد</span> {match.team2.nameAr}
                            </h4>
                            <span className="text-[10px] text-brand-muted mt-1 block font-semibold truncate">🏆 {match.tournamentAr}</span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          {isUpcoming && (
                            <span className="text-xs font-black text-brand-accent font-mono bg-brand-accent/10 px-2.5 py-1 rounded-xl border border-brand-accent/15">
                              {match.time}
                            </span>
                          )}
                          {isFinished && (
                            <span className="text-xs font-black text-white/50 font-mono bg-white/5 px-2.5 py-1 rounded-xl">
                              {match.team1Score} - {match.team2Score}
                            </span>
                          )}
                          {isLive && (
                            <span className="text-xs font-black text-brand-live font-mono bg-brand-live/15 px-2.5 py-1 rounded-xl border border-brand-live/20 animate-pulse">
                              {match.team1Score} - {match.team2Score}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. أكمل المشاهدة */}
              {continueWatching.length > 0 && (
                <div className="space-y-4" id="section-continue-watching">
                  <h3 className="text-base font-heading text-white flex items-center gap-2">
                    <span className="text-brand-accent">⌛</span>
                    <span>أكمل المشاهدة</span>
                  </h3>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {continueWatching.map((item) => (
                      <div 
                        key={item.id}
                        onClick={() => {
                          const original = vods.find(v => v.id === item.contentId) || {
                            titleAr: item.titleAr,
                            titleEn: item.titleEn,
                            streamUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8'
                          };
                          triggerPlay(original);
                        }}
                        className="bg-brand-card/50 hover:bg-brand-card border border-white/[0.03] rounded-3xl p-3 flex flex-col justify-between cursor-pointer hover:border-brand-accent/25 hover:shadow-[0_0_20px_rgba(0,194,255,0.05)] transition-all duration-300 relative group"
                      >
                        <div className="flex gap-3">
                          <img 
                            src={item.poster} 
                            alt="" 
                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1540747737956-378724044432?w=300&auto=format&fit=crop&q=80'; }}
                            className="w-11 h-15 rounded-xl object-cover bg-black shrink-0 shadow-md"
                          />
                          <div className="truncate flex-grow">
                            <span className="text-[9px] text-brand-accent font-black uppercase tracking-wider block">{item.type === 'movie' ? 'فيلم سينما' : 'مسلسل'}</span>
                            <h4 className="text-xs font-heading text-white leading-tight truncate mt-1">
                              {item.titleAr}
                            </h4>
                            <p className="text-[10px] text-brand-muted mt-1 font-mono">{item.timeString}</p>
                          </div>
                        </div>

                        {/* Slide Progress */}
                        <div className="mt-3 bg-brand-bg rounded-full overflow-hidden h-1">
                          <div className="bg-brand-accent h-full glow-accent" style={{ width: `${item.progress}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. القنوات الرياضية */}
              <div className="space-y-4" id="section-sports-channels">
                <div className="flex items-center justify-between pb-1 border-b border-white/[0.03]">
                  <h3 className="text-base font-heading text-white flex items-center gap-2">
                    <span className="text-brand-accent">⚽</span>
                    <span>القنوات الرياضية</span>
                  </h3>
                  <button onClick={() => { setCurrentTab('channels'); setActiveChannelCat('sports'); }} className="text-xs text-brand-accent hover:underline font-bold">
                    عرض الكل 🡡
                  </button>
                </div>

                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4">
                  {channels.filter(c => c.category === 'sports').slice(0, 5).map((chan) => (
                    <div 
                      key={chan.id}
                      onClick={() => triggerPlay({ titleAr: chan.nameAr, titleEn: chan.nameEn, streamUrl: chan.streamUrl }, true, [{ name: 'خادم VIP 1', url: chan.streamUrl }, { name: 'خادم احتياطي HD', url: chan.backupUrl || chan.streamUrl }], chan.epg)}
                      className="group bg-[#111625]/90 border border-white/[0.05] hover:border-brand-accent/40 rounded-[28px] p-3 pb-5 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_12px_30px_rgba(0,194,255,0.15)] relative h-full"
                    >
                      <div className="relative aspect-square w-full rounded-2xl md:rounded-[22px] overflow-hidden bg-gradient-to-br from-[#161f33] to-[#0d1424] shadow-inner border border-white/[0.04]">
                        {chan.logo?.startsWith('http') || chan.logo?.startsWith('/') ? (
                          <img 
                            src={chan.logo} 
                            alt="" 
                            referrerPolicy="no-referrer" 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none" 
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-3 relative bg-[#1c273e]/40">
                            <div className="absolute w-20 h-20 rounded-full bg-brand-accent/5 blur-xl pointer-events-none" />
                            <span className="text-4xl filter drop-shadow-[0_4px_10px_rgba(0,194,255,0.25)] transition-transform duration-300 group-hover:scale-110 z-10">{chan.logo}</span>
                            <span className="text-[9px] text-brand-muted font-bold tracking-widest mt-2 z-10 uppercase font-mono">STAD TV</span>
                          </div>
                        )}
                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />

                        {/* Favorite button */}
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(chan.id); }}
                          className="absolute top-2.5 right-2.5 text-white/70 hover:text-brand-live bg-[#090d16]/75 hover:bg-[#090d16]/95 hover:scale-115 p-2 rounded-xl border border-white/5 shadow-md active:scale-95 transition duration-300 z-10"
                        >
                          <Heart size={12} fill={favorites.includes(chan.id) ? '#ff3b30' : 'none'} className={favorites.includes(chan.id) ? 'text-brand-live' : ''} />
                        </button>
                      </div>

                      <div className="mt-3.5 space-y-1">
                        <h4 className="text-sm font-black text-white text-center tracking-wide leading-tight truncate w-full px-1">
                          {chan.nameAr}
                        </h4>
                        <span className="text-[10px] sm:text-xs font-mono font-bold tracking-wider text-brand-accent/90 text-center uppercase block truncate w-full px-1">
                          {chan.nameEn}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. القنوات الترفيهية */}
              <div className="space-y-4" id="section-entertainment-channels">
                <div className="flex items-center justify-between pb-1 border-b border-white/[0.03]">
                  <h3 className="text-base font-heading text-white flex items-center gap-2">
                    <span className="text-brand-accent">✨</span>
                    <span>القنوات الترفيهية</span>
                  </h3>
                  <button onClick={() => { setCurrentTab('channels'); setActiveChannelCat('entertainment'); }} className="text-xs text-brand-accent hover:underline font-bold">
                    عرض الكل 🡡
                  </button>
                </div>

                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4">
                  {channels.filter(c => c.category === 'entertainment').slice(0, 5).map((chan) => (
                    <div 
                      key={chan.id}
                      onClick={() => triggerPlay({ titleAr: chan.nameAr, titleEn: chan.nameEn, streamUrl: chan.streamUrl }, true, [{ name: 'البث الرئيسي VIP', url: chan.streamUrl }], chan.epg)}
                      className="group bg-[#111625]/90 border border-white/[0.05] hover:border-brand-accent/40 rounded-[28px] p-3 pb-5 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_12px_30px_rgba(0,194,255,0.15)] relative h-full"
                    >
                      <div className="relative aspect-square w-full rounded-2xl md:rounded-[22px] overflow-hidden bg-gradient-to-br from-[#161f33] to-[#0d1424] shadow-inner border border-white/[0.04]">
                        {chan.logo?.startsWith('http') || chan.logo?.startsWith('/') ? (
                          <img 
                            src={chan.logo} 
                            alt="" 
                            referrerPolicy="no-referrer" 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none" 
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-3 relative bg-[#1c273e]/40">
                            <div className="absolute w-20 h-20 rounded-full bg-brand-accent/5 blur-xl pointer-events-none" />
                            <span className="text-4xl filter drop-shadow-[0_4px_10px_rgba(0,194,255,0.25)] transition-transform duration-300 group-hover:scale-110 z-10">{chan.logo}</span>
                            <span className="text-[9px] text-brand-muted font-bold tracking-widest mt-2 z-10 uppercase font-mono">STAD TV</span>
                          </div>
                        )}
                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />

                        {/* Favorite button */}
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(chan.id); }}
                          className="absolute top-2.5 right-2.5 text-white/70 hover:text-brand-live bg-[#090d16]/75 hover:bg-[#090d16]/95 hover:scale-115 p-2 rounded-xl border border-white/5 shadow-md active:scale-95 transition duration-300 z-10"
                        >
                          <Heart size={12} fill={favorites.includes(chan.id) ? '#ff3b30' : 'none'} className={favorites.includes(chan.id) ? 'text-brand-live' : ''} />
                        </button>
                      </div>

                      <div className="mt-3.5 space-y-1">
                        <h4 className="text-sm font-black text-white text-center tracking-wide leading-tight truncate w-full px-1">
                          {chan.nameAr}
                        </h4>
                        <span className="text-[10px] sm:text-xs font-mono font-bold tracking-wider text-brand-accent/90 text-center uppercase block truncate w-full px-1">
                          {chan.nameEn}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6. الأفلام */}
              <div className="space-y-4" id="section-movies">
                <div className="flex items-center justify-between pb-1 border-b border-white/[0.03]">
                  <h3 className="text-base font-heading text-white flex items-center gap-2">
                    <span className="text-brand-accent">🎬</span>
                    <span>الأفلام السينمائية</span>
                  </h3>
                  <button onClick={() => { setCurrentTab('movies'); setActiveCinemaCat('movie'); }} className="text-xs text-brand-accent hover:underline font-bold">
                    عرض جميع الأفلام 🡡
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {vods.filter(v => v.type === 'movie').slice(0, 4).map((vod) => (
                    <div 
                      key={vod.id}
                      onClick={() => setSelectedVod(vod)}
                      className="bg-brand-card/45 hover:bg-brand-card border border-white/[0.03] rounded-3xl p-3.5 flex flex-col justify-between cursor-pointer hover:border-brand-accent/25 hover:shadow-2xl transition duration-300 group animate-none"
                    >
                      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-3.5 bg-brand-bg">
                        <img 
                          src={vod.poster} 
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1540747737956-378724044432?w=500&auto=format&fit=crop&q=80'; }}
                          alt="" 
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <div className="absolute top-2.5 right-2 bg-black/85 border border-white/10 px-2.5 py-0.5 rounded text-[10px] text-amber-400 font-bold flex items-center gap-0.5">
                          ★ {vod.rating}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] text-brand-accent font-bold uppercase tracking-widest font-mono block">
                          فيلم • {vod.year} • {vod.duration}
                        </span>
                        <h4 className="text-xs font-heading text-white leading-snug truncate mt-1">
                          {vod.titleAr}
                        </h4>
                        <p className="text-[10px] text-brand-muted mt-1 truncate">
                          {vod.descriptionAr}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 7. المسلسلات */}
              <div className="space-y-4" id="section-series">
                <div className="flex items-center justify-between pb-1 border-b border-white/[0.03]">
                  <h3 className="text-base font-heading text-white flex items-center gap-2">
                    <span className="text-brand-accent">📺</span>
                    <span>المسلسلات الحصرية</span>
                  </h3>
                  <button onClick={() => { setCurrentTab('movies'); setActiveCinemaCat('series'); }} className="text-xs text-brand-accent hover:underline font-bold">
                    عرض جميع المسلسلات 🡡
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {vods.filter(v => v.type === 'series').slice(0, 4).map((vod) => (
                    <div 
                      key={vod.id}
                      onClick={() => setSelectedVod(vod)}
                      className="bg-brand-card/45 hover:bg-brand-card border border-white/[0.03] rounded-3xl p-3.5 flex flex-col justify-between cursor-pointer hover:border-brand-accent/25 hover:shadow-2xl transition duration-300 group animate-none"
                    >
                      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-3.5 bg-brand-bg">
                        <img 
                          src={vod.poster} 
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1540747737956-378724044432?w=500&auto=format&fit=crop&q=80'; }}
                          alt="" 
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <div className="absolute top-2.5 right-2 bg-black/85 border border-white/10 px-2.5 py-0.5 rounded text-[10px] text-amber-400 font-bold flex items-center gap-0.5">
                          ★ {vod.rating}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] text-brand-accent font-bold uppercase tracking-widest font-mono block">
                          مسلسل • {vod.year} • {vod.seasons?.length} مواسم
                        </span>
                        <h4 className="text-xs font-heading text-white leading-snug truncate mt-1">
                          {vod.titleAr}
                        </h4>
                        <p className="text-[10px] text-brand-muted mt-1 truncate">
                          {vod.descriptionAr}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MATCH CENTER */}
          {currentTab === 'matches' && (
            <MatchCenter 
              matches={matches} 
              lang={lang} 
              onSelectMatch={(match) => triggerPlay({ titleAr: match.team1.nameAr + ' vs ' + match.team2.nameAr, titleEn: match.team1.nameEn + ' vs ' + match.team2.nameEn, streamUrl: match.servers[0]?.url }, match.status === 'live', match.servers)}
              isVipUser={user.isVip}
            />
          )}

          {/* TAB 3: LIVE TV CHANNELS (GROUPED CATEGORIES) */}
          {currentTab === 'channels' && (
            <div className="space-y-6" id="channels-view">
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-white/[0.04] gap-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-white">📡 {t.channels}</h2>
                  <p className="text-xs text-brand-muted font-semibold mt-1">
                    {lang === 'ar' ? 'بث قنوات روتانا، الـ MBC، الجزيرة، والـ bein بجودات ممتازة' : 'Seamless OTT channels streaming globally with redundant sources'}
                  </p>
                </div>

                {/* Categories */}
                <div className="flex items-center gap-1 bg-brand-secondary border border-white/[0.04] p-1 rounded-2xl overflow-x-auto scrollbar-none self-start md:self-auto max-w-full flex-nowrap">
                  {(['all', 'sports', 'news', 'entertainment', 'kids', 'documentary'] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveChannelCat(cat)}
                      className={`px-3.5 py-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 transition ${
                        activeChannelCat === cat ? 'bg-brand-accent text-brand-bg font-black shadow' : 'text-brand-muted hover:text-white'
                      }`}
                    >
                      {t.categories[cat]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-5">
                {channels
                  .filter(c => activeChannelCat === 'all' || c.category === activeChannelCat)
                  .map((chan) => (
                    <div 
                      key={chan.id}
                      onClick={() => triggerPlay({ titleAr: chan.nameAr, titleEn: chan.nameEn, streamUrl: chan.streamUrl }, true, [{ name: 'البث الرئيسي FHD', url: chan.streamUrl }, { name: 'المصدر الاحتياطي HD', url: chan.backupUrl || chan.streamUrl }], chan.epg)}
                      className="group bg-[#111625]/90 border border-white/[0.05] hover:border-brand-accent/40 rounded-[28px] p-2.5 pb-4 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_12px_30px_rgba(0,194,255,0.15)] relative h-full"
                    >
                      <div className="relative aspect-square w-full rounded-2xl md:rounded-[22px] overflow-hidden bg-gradient-to-br from-[#161f33] to-[#0d1424] shadow-inner border border-white/[0.04]">
                        {chan.logo?.startsWith('http') || chan.logo?.startsWith('/') ? (
                          <img 
                            src={chan.logo} 
                            alt="" 
                            referrerPolicy="no-referrer" 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none" 
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-3 relative bg-[#1c273e]/40">
                            <div className="absolute w-20 h-20 rounded-full bg-brand-accent/5 blur-xl pointer-events-none" />
                            <span className="text-4xl filter drop-shadow-[0_4px_10px_rgba(0,194,255,0.25)] transition-transform duration-300 group-hover:scale-110 z-10">{chan.logo}</span>
                            <span className="text-[9px] text-brand-muted font-bold tracking-widest mt-2 z-10 uppercase">STAD NETWORK</span>
                          </div>
                        )}
                        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />

                        {/* Favorite Heart Button Overlaid inside poster wrapper */}
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(chan.id); }}
                          className="absolute top-2 right-2 text-white/70 hover:text-brand-live bg-[#090d16]/75 hover:bg-[#090d16]/95 hover:scale-115 p-1.5 rounded-lg border border-white/5 shadow-md active:scale-95 transition duration-300 z-10"
                        >
                          <Heart size={11} fill={favorites.includes(chan.id) ? '#ff3b30' : 'none'} className={favorites.includes(chan.id) ? 'text-brand-live' : ''} />
                        </button>
                      </div>

                      <div className="mt-2.5">
                        <h4 className="text-[12px] sm:text-[14px] md:text-base font-black text-white text-center leading-snug w-full px-0.5 select-none">
                          {lang === 'ar' ? chan.nameAr : chan.nameEn}
                        </h4>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* TAB 4: MOVIES & SERIES */}
          {currentTab === 'movies' && !selectedVod && (
            <div className="space-y-6" id="vods-view">
              <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-white/[0.04] gap-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-white">🎬 {t.moviesTitle} ({vods.length})</h2>
                  <p className="text-xs mt-1 font-semibold text-brand-muted">
                    {lang === 'ar' ? 'تشكيلة وثائقية حصرية ومحتوى فيني مميز ملائم للاستخدام' : 'Extensive on-demand high-definition catalogs indexed natively'}
                  </p>
                </div>

                {/* VOD Categories switcher */}
                <div className="flex items-center gap-1.5 bg-brand-secondary border border-white/[0.04] p-1 rounded-2xl">
                  {([
                    { id: 'all', label: lang === 'ar' ? 'الكل' : 'All Cinema' },
                    { id: 'movie', label: lang === 'ar' ? 'أفلام سينما' : 'Films' },
                    { id: 'series', label: lang === 'ar' ? 'مسلسلات تلفزيونية' : 'TV Shows' }
                  ] as const).map(item => (
                    <button
                      key={item.id}
                      onClick={() => setActiveCinemaCat(item.id)}
                      className={`px-3.5 py-2 text-xs font-bold rounded-xl transition ${
                        activeCinemaCat === item.id ? 'bg-brand-accent text-brand-bg font-black shadow' : 'text-brand-muted hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Movie Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4">
                {vods
                  .filter(v => activeCinemaCat === 'all' || v.type === activeCinemaCat)
                  .map((vod) => (
                    <div 
                      key={vod.id}
                      onClick={() => setSelectedVod(vod)}
                      className="bg-brand-card/45 hover:bg-brand-card border border-white/[0.03] rounded-3xl p-3.5 flex flex-col justify-between cursor-pointer hover:border-brand-accent/20 transition duration-300 group"
                    >
                      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-3 bg-brand-bg">
                        <img 
                          src={vod.poster} 
                          onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1540747737956-378724044432?w=500&auto=format&fit=crop&q=80'; }}
                          alt="" 
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                        />
                        <div className="absolute top-2.5 right-2 bg-black/85 border border-white/5 px-2 py-0.5 rounded text-[10px] text-amber-400 font-bold flex items-center gap-0.5">
                          ★ {vod.rating}
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] text-brand-accent font-bold uppercase tracking-widest font-mono block">
                          {vod.type} • {vod.year}
                        </span>
                        <h4 className="text-xs font-black text-white leading-tight truncate mt-1">
                          {lang === 'ar' ? vod.titleAr : vod.titleEn}
                        </h4>
                        <p className="text-[10px] text-brand-muted mt-1 truncate">
                          {lang === 'ar' ? vod.descriptionAr : vod.descriptionEn}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* SELECTED VOD DETAIL VIEW COMPONENT */}
          {selectedVod && (
            <div className="bg-brand-secondary rounded-[32px] overflow-hidden border border-white/[0.04] p-5 md:p-8 space-y-6" id="vod-detail-view">
              {/* Back Button */}
              <button 
                onClick={() => setSelectedVod(null)}
                className="px-4 py-2 rounded-xl bg-brand-card border border-white/[0.03] text-xs font-bold text-zinc-300 hover:text-white hover:bg-white/5 transition flex items-center gap-1.5"
              >
                🡐 {lang === 'ar' ? 'الرجوع للسينما' : 'Back to Listings'}
              </button>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 pt-2">
                {/* Poster */}
                <div className="col-span-1 rounded-2xl overflow-hidden border border-white/[0.04] aspect-[3/4] bg-brand-bg">
                  <img 
                    src={selectedVod.poster} 
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1540747737956-378724044432?w=500&auto=format&fit=crop&q=80'; }}
                    alt="" 
                    className="w-full h-full object-cover" 
                  />
                </div>

                {/* Info Deck */}
                <div className="col-span-1 md:col-span-2 space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs bg-brand-accent/10 text-brand-accent font-bold px-3 py-1 rounded-full border border-brand-accent/20 inline-block uppercase tracking-wider font-mono">
                      {selectedVod.type}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-black text-white mt-2 leading-snug">
                      {lang === 'ar' ? selectedVod.titleAr : selectedVod.titleEn}
                    </h2>
                    <p className="text-xs text-brand-accent font-bold font-mono tracking-wider mt-1.5">
                      ⚽ {lang === 'ar' ? selectedVod.categoryAr : selectedVod.categoryEn}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono font-bold text-brand-muted">
                    <span className="flex items-center gap-1 text-amber-400">★ {selectedVod.rating} / 5</span>
                    <span>•</span>
                    <span>{selectedVod.year}</span>
                    {selectedVod.duration && (
                      <>
                        <span>•</span>
                        <span>{selectedVod.duration}</span>
                      </>
                    )}
                  </div>

                  {/* Summary */}
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-brand-muted uppercase tracking-widest font-mono">{t.description}</h4>
                    <p className="text-xs font-semibold text-zinc-300 leading-relaxed max-w-xl">
                      {lang === 'ar' ? selectedVod.descriptionAr : selectedVod.descriptionEn}
                    </p>
                  </div>

                  {/* Actions */}
                  {selectedVod.type === 'movie' && (
                    <div className="pt-2">
                      <button 
                        onClick={() => {
                          triggerPlay(selectedVod);
                          setSelectedVod(null);
                        }}
                        className="px-8 py-3.5 bg-brand-accent text-brand-bg hover:opacity-90 transition duration-200 font-black text-xs rounded-2xl flex items-center gap-2 shadow-[0_4px_15px_rgba(0,194,255,0.3)] glow-accent"
                      >
                        <Play size={13} fill="currentColor" />
                        <span>{t.playNow} ({selectedVod.duration})</span>
                      </button>
                    </div>
                  )}

                  {/* TV Series Season details */}
                  {selectedVod.type === 'series' && selectedVod.seasons && (
                    <div className="space-y-4 pt-3 border-t border-white/[0.04]">
                      <h4 className="text-xs font-black text-brand-muted uppercase tracking-widest font-mono">
                        📺 {t.seasonsLabel} ({selectedVod.seasons.length})
                      </h4>

                      <div className="space-y-2">
                        {selectedVod.seasons[0]?.episodes.map(ep => (
                          <div 
                            key={ep.id}
                            onClick={() => {
                              triggerPlay({
                                titleAr: `${selectedVod.titleAr} - ${ep.titleAr}`,
                                titleEn: `${selectedVod.titleEn} - ${ep.titleEn}`,
                                streamUrl: ep.streamUrl,
                                categoryAr: selectedVod.categoryAr,
                                categoryEn: selectedVod.categoryEn
                              });
                              setSelectedVod(null);
                            }}
                            className="bg-brand-card hover:bg-brand-card/85 p-4 border border-white/[0.03] rounded-2xl flex items-center justify-between cursor-pointer transition select-none hover:border-brand-accent/20"
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-8 h-8 rounded-lg bg-brand-bg border border-white/5 flex items-center justify-center text-xs font-bold text-brand-accent font-mono">
                                {ep.episodeNumber}
                              </span>
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-white leading-snug">
                                  {lang === 'ar' ? ep.titleAr : ep.titleEn}
                                </span>
                                <span className="text-[9px] text-brand-muted font-mono mt-0.5">{ep.duration}</span>
                              </div>
                            </div>
                            <div className="py-1.5 px-3 rounded-xl bg-brand-bg text-brand-accent font-bold text-[10px] uppercase font-mono border border-brand-accent/20">
                              {t.playNow}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: DYNAMIC TARGET ARCHIVE SEARCH */}
          {currentTab === 'search' && (
            <div className="space-y-6" id="search-view">
              <div className="pb-4 border-b border-white/[0.04]">
                <h2 className="text-xl md:text-2xl font-black text-white">🔍 {t.searchTitle}</h2>
                <p className="text-xs text-brand-muted font-semibold mt-1">Search live streams, matches, and movie catalogs</p>
              </div>

              {/* Input box */}
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full text-xs font-semibold bg-brand-card border border-white/[0.03] focus:border-brand-accent text-white pl-11 pr-4 py-3.5 rounded-2xl outline-none transition"
                />
              </div>

              {/* Dynamic Matches results */}
              {searchQuery && (
                <div className="space-y-6">
                  {/* Matching Channels */}
                  {channels.filter(c => 
                    c.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    c.nameEn.toLowerCase().includes(searchQuery.toLowerCase())
                  ).length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-black text-brand-muted uppercase tracking-widest font-mono">📺 القنوات الفضائية المطابقة للبحث</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {channels
                          .filter(c => c.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) || c.nameEn.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map(chan => (
                            <div 
                              key={chan.id}
                              onClick={() => triggerPlay({ titleAr: chan.nameAr, titleEn: chan.nameEn, streamUrl: chan.streamUrl }, true, [{ name: 'البث الرئيسي FHD', url: chan.streamUrl }], chan.epg)}
                              className="bg-brand-card/45 hover:bg-brand-card border border-white/[0.03] p-3.5 rounded-2xl text-center cursor-pointer hover:border-brand-accent/20 transition-all duration-300"
                            >
                              <div className="w-10 h-10 rounded-full bg-brand-bg/85 border border-white/5 flex items-center justify-center text-2xl mx-auto mb-1.5 overflow-hidden">
                                {chan.logo?.startsWith('http') || chan.logo?.startsWith('/') ? (
                                  <img src={chan.logo} alt="" referrerPolicy="no-referrer" className="w-full h-full object-contain p-1.5" />
                                ) : (
                                  chan.logo
                                )}
                              </div>
                              <span className="text-xs font-bold text-white block truncate leading-tight">{lang === 'ar' ? chan.nameAr : chan.nameEn}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Matching Vods */}
                  {vods.filter(v => 
                    v.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    v.titleEn.toLowerCase().includes(searchQuery.toLowerCase())
                  ).length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-black text-brand-muted uppercase tracking-widest font-mono">🎬 Matching Cinema VODs</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {vods
                          .filter(v => v.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) || v.titleEn.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map(vod => (
                            <div 
                              key={vod.id}
                              onClick={() => setSelectedVod(vod)}
                              className="bg-brand-card/45 hover:bg-brand-card border border-white/[0.03] p-3 rounded-2xl cursor-pointer hover:border-brand-accent/20 transition-all duration-300 flex items-center gap-3"
                            >
                              <img src={vod.poster} alt="" className="w-9 h-12 object-cover rounded bg-black" />
                              <div className="truncate">
                                <span className="text-[9px] text-brand-accent block uppercase font-mono font-bold">{vod.type}</span>
                                <h4 className="text-xs font-bold text-white leading-tight truncate">{lang === 'ar' ? vod.titleAr : vod.titleEn}</h4>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Empty state */}
                  {channels.filter(c => c.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) || c.nameEn.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 &&
                   vods.filter(v => v.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) || v.titleEn.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                    <div className="bg-brand-secondary p-8 rounded-3xl border border-white/[0.04] text-center text-brand-muted italic font-medium">
                      {t.noResults} "{searchQuery}"
                    </div>
                  )}
                </div>
              )}

              {/* Pre-fill query tags */}
              {!searchQuery && (
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold text-brand-muted uppercase tracking-widest font-mono">🔥 Trending Searches</h4>
                  <div className="flex flex-wrap gap-2">
                    {['Premium 1', 'real madrid', 'صلاح', 'نهائي لوسيل', 'الهلال', 'documentary'].map(tag => (
                      <button
                        key={tag}
                        onClick={() => setSearchQuery(tag)}
                        className="px-3.5 py-1.5 text-xs font-bold bg-brand-card hover:bg-brand-bg hover:text-white rounded-xl text-brand-muted border border-white/[0.04] transition"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: SAVED FAVORITES */}
          {currentTab === 'favorites' && (
            <div className="space-y-6" id="favorites-view">
              <div className="pb-4 border-b border-white/[0.04]">
                <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
                  <Heart className="text-brand-live fill-brand-live" size={22} />
                  <span>{t.favorites}</span>
                </h2>
                <p className="text-xs text-brand-muted font-semibold mt-1">قنواتك التلفزيونية وموادك المفضلة المحفوظة محلياً في ذاكرة التصفح الفوري</p>
              </div>

              {favorites.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {/* Channels block */}
                  {channels
                    .filter(c => favorites.includes(c.id))
                    .map((chan) => (
                      <div 
                        key={chan.id}
                        onClick={() => triggerPlay({ titleAr: chan.nameAr, titleEn: chan.nameEn, streamUrl: chan.streamUrl }, true, [{ name: 'البث الرئيسي FHD', url: chan.streamUrl }], chan.epg)}
                        className="bg-brand-card/45 hover:bg-brand-card border border-white/[0.04] rounded-3xl p-4 text-center cursor-pointer hover:border-brand-accent/20 transition-all duration-300 relative flex flex-col justify-between h-[155px]"
                      >
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(chan.id); }}
                          className="absolute top-2.5 right-2 text-brand-live bg-brand-bg p-1.5 rounded-lg border border-white/5"
                        >
                          <Heart size={12} fill="#ff3b30" />
                        </button>
                        <div className="w-12 h-12 rounded-full bg-brand-bg flex items-center justify-center text-3xl mx-auto mb-2 border border-white/5 overflow-hidden">
                          {chan.logo?.startsWith('http') || chan.logo?.startsWith('/') ? (
                            <img src={chan.logo} alt="" referrerPolicy="no-referrer" className="w-full h-full object-contain p-2" />
                          ) : (
                            chan.logo
                          )}
                        </div>
                        <h4 className="text-xs font-bold text-white truncate max-w-[130px] mx-auto leading-tight">{lang === 'ar' ? chan.nameAr : chan.nameEn}</h4>
                        <span className="text-[9px] text-brand-muted font-mono tracking-wider block mt-1 uppercase">بث مباشر حي</span>
                      </div>
                    ))}

                  {/* Movies block */}
                  {vods
                    .filter(v => favorites.includes(v.id))
                    .map((vod) => (
                      <div 
                        key={vod.id}
                        onClick={() => setSelectedVod(vod)}
                        className="bg-brand-card/45 hover:bg-brand-card border border-white/[0.04] rounded-3xl p-3 flex flex-col justify-between cursor-pointer hover:border-brand-accent/20 transition duration-300 h-[155px]"
                      >
                        <div className="flex gap-2 text-left">
                          <img src={vod.poster} alt="" className="w-10 h-14 object-cover rounded-xl bg-black shrink-0" />
                          <div className="truncate flex-1">
                            <span className="text-[9px] text-brand-accent font-mono font-bold uppercase">{vod.type}</span>
                            <h4 className="text-xs font-bold text-white leading-tight truncate mt-0.5">{lang === 'ar' ? vod.titleAr : vod.titleEn}</h4>
                            <p className="text-[10px] text-amber-500 font-mono mt-1">★ {vod.rating}</p>
                          </div>
                        </div>
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleFavorite(vod.id); }}
                          className="w-full py-1.5 bg-brand-bg hover:bg-brand-card border border-white/5 text-brand-live hover:text-white rounded-xl text-[10px] font-bold text-center transition"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="bg-brand-secondary rounded-3xl p-12 text-center border border-white/[0.04] text-brand-muted italic font-medium">
                  Bookmark live events and matches to display them dynamically in this locker.
                </div>
              )}
            </div>
          )}

          {/* TAB 7: ADMIN DASHBOARD PANEL */}
          {currentTab === 'admin' && isUserAdmin && (
            <AdminPanel 
              matches={matches} 
              channels={channels}
              moviesAndSeries={vods}
              lang={lang}
              onUpdateMatches={setMatches}
              onUpdateChannels={setChannels}
              onUpdateVods={setVods}
              onNotify={handleAdminNotificationMsg}
            />
          )}

        </main>
      </div>

      {/* 4. MODALS AND MOBILE BOTTOM BAR */}
      {showAuthModal && (
        <AuthModal 
          user={user} 
          setUser={setUser} 
          lang={lang} 
          onClose={() => setShowAuthModal(false)} 
        />
      )}

      {/* Persistent Bottom Bar for Mobile Viewports */}
      <BottomNavBar 
        currentTab={currentTab} 
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          setActivePlayer(null);
          setSelectedVod(null);
        }}
        lang={lang}
        user={user}
      />
    </div>
  );
}
