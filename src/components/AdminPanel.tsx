import React, { useState } from 'react';
import { Match, Channel, VideoContent, Language } from '../types';
import { translations } from '../mockData';
import { 
  Settings2, Flame, Tv, Clapperboard, Monitor, Plus, Trash2, Edit2, 
  Activity, Radio, LogIn, ChevronRight, Send, HelpCircle, CheckCircle, Info, Globe
} from 'lucide-react';

interface AdminPanelProps {
  matches: Match[];
  channels: Channel[];
  moviesAndSeries: VideoContent[];
  lang: Language;
  onUpdateMatches: (newMatches: Match[]) => void;
  onUpdateChannels: (newChannels: Channel[]) => void;
  onUpdateVods: (newVods: VideoContent[]) => void;
  onNotify: (message: string) => void;
}

export default function AdminPanel({
  matches,
  channels,
  moviesAndSeries,
  lang,
  onUpdateMatches,
  onUpdateChannels,
  onUpdateVods,
  onNotify
}: AdminPanelProps) {
  const t = translations[lang];
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'matches' | 'channels' | 'movies' | 'series'>('overview');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form States
  const [matchForm, setMatchForm] = useState({
    team1Ar: '', team1En: '', team1Logo: '',
    team2Ar: '', team2En: '', team2Logo: '',
    team1Score: 0, team2Score: 0,
    tournamentAr: '', tournamentEn: '', tournamentLogo: '🏆',
    time: '21:00', date: '2026-05-23', status: 'upcoming' as 'live' | 'upcoming' | 'finished',
    minute: 0, streamUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8'
  });

  const [channelForm, setChannelForm] = useState({
    nameAr: '', nameEn: '', logo: '📺',
    category: 'sports' as 'sports' | 'news' | 'entertainment' | 'kids' | 'documentary',
    streamUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8',
    backupUrl: '', status: 'online' as 'online' | 'offline'
  });

  const [vodForm, setVodForm] = useState({
    titleAr: '', titleEn: '', type: 'movie' as 'movie' | 'series',
    poster: 'https://images.unsplash.com/photo-1540747737956-378724044432?w=500&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?w=1200&auto=format&fit=crop&q=80',
    categoryAr: '', categoryEn: '', rating: 4.5, year: 2025,
    duration: '2h 00m', descriptionAr: '', descriptionEn: '',
    streamUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8'
  });

  const [pushMsg, setPushMsg] = useState('');
  const [msgSuccess, setMsgSuccess] = useState(false);

  // Form Autofills for lazy, perfect evaluation
  const autofillMatch = () => {
    setMatchForm({
      team1Ar: 'بايرن ميونخ', team1En: 'Bayern Munich', team1Logo: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=150&auto=format&fit=crop&q=80',
      team2Ar: 'بورسيا دورتموند', team2En: 'Borussia Dortmund', team2Logo: 'https://images.unsplash.com/photo-1540747737956-378724044432?w=150&auto=format&fit=crop&q=80',
      team1Score: 0, team2Score: 0,
      tournamentAr: 'الدوري الألماني - دير كلاسيكر', tournamentEn: 'Bundesliga - Der Klassiker', tournamentLogo: '🇩🇪',
      time: '18:30', date: '2026-05-24', status: 'upcoming',
      minute: 0, streamUrl: 'https://test-streams.mux.dev/ptg/playlist.m3u8'
    });
  };

  const autofillChannel = () => {
    setChannelForm({
      nameAr: 'سكاي نيوز العربية', nameEn: 'Sky News Arabia HD', logo: '📰',
      category: 'news', streamUrl: 'https://test-streams.mux.dev/ptg/playlist.m3u8',
      backupUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8', status: 'online'
    });
  };

  const autofillVod = () => {
    setVodForm({
      titleAr: 'الأسطورة دييغو مارادونا: بطل الكأس',
      titleEn: 'Diego Maradona: The Ultimate Legend',
      type: 'movie',
      poster: 'https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=500&auto=format&fit=crop&q=80',
      backdrop: 'https://images.unsplash.com/photo-1431324155629-1a6edd1e1ece?w=1200&auto=format&fit=crop&q=80',
      categoryAr: 'سيرة ذاتية / شاشات', categoryEn: 'Biopic / Historical',
      rating: 4.8, year: 2024, duration: '1h 50m',
      descriptionAr: 'كواليس نادرة تستعرض رحلة العبقري مارادونا في نهائيات كأس العالم ومسيرته الملهمة مع نابولي الإيطالي.',
      descriptionEn: 'An intricate collection of archival footage sharing Maradona\'s World Cup achievements and visual legacy.',
      streamUrl: 'https://playertest.longtailvideo.com/adaptive/oceans/oceans.m3u8'
    });
  };

  // Submit operations
  const handleMatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchForm.team1Ar || !matchForm.team2Ar) return;

    if (editingId) {
      const updated = matches.map(m => m.id === editingId ? {
        ...m,
        team1: { nameAr: matchForm.team1Ar, nameEn: matchForm.team1En, logo: matchForm.team1Logo || 'https://images.unsplash.com/photo-1518063319789-7217e6706b04' },
        team2: { nameAr: matchForm.team2Ar, nameEn: matchForm.team2En, logo: matchForm.team2Logo || 'https://images.unsplash.com/photo-1579952365111-3958b8db916e' },
        team1Score: Number(matchForm.team1Score),
        team2Score: Number(matchForm.team2Score),
        tournamentAr: matchForm.tournamentAr,
        tournamentEn: matchForm.tournamentEn,
        tournamentLogo: matchForm.tournamentLogo,
        time: matchForm.time,
        date: matchForm.date,
        status: matchForm.status,
        minute: Number(matchForm.minute),
        servers: [{ name: 'Server 1 Override', url: matchForm.streamUrl }]
      } : m);
      onUpdateMatches(updated);
      setEditingId(null);
    } else {
      const newMatch: Match = {
        id: 'match_' + Date.now(),
        team1: { nameAr: matchForm.team1Ar, nameEn: matchForm.team1En, logo: matchForm.team1Logo || 'https://images.unsplash.com/photo-1518063319789-7217e6706b04' },
        team2: { nameAr: matchForm.team2Ar, nameEn: matchForm.team2En, logo: matchForm.team2Logo || 'https://images.unsplash.com/photo-1579952365111-3958b8db916e' },
        team1Score: Number(matchForm.team1Score),
        team2Score: Number(matchForm.team2Score),
        tournamentAr: matchForm.tournamentAr,
        tournamentEn: matchForm.tournamentEn,
        tournamentLogo: matchForm.tournamentLogo,
        time: matchForm.time,
        date: matchForm.date,
        status: matchForm.status,
        minute: Number(matchForm.minute) || undefined,
        servers: [{ name: 'Main VIP Stream', url: matchForm.streamUrl }]
      };
      onUpdateMatches([newMatch, ...matches]);
    }

    // Reset Form
    setMatchForm({
      team1Ar: '', team1En: '', team1Logo: '',
      team2Ar: '', team2En: '', team2Logo: '',
      team1Score: 0, team2Score: 0,
      tournamentAr: '', tournamentEn: '', tournamentLogo: '🏆',
      time: '21:00', date: '2026-05-23', status: 'upcoming',
      minute: 0, streamUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8'
    });
  };

  const deleteMatch = (id: string) => {
    onUpdateMatches(matches.filter(m => m.id !== id));
  };

  const handleChannelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelForm.nameAr || !channelForm.nameEn) return;

    if (editingId) {
      const updated = channels.map(c => c.id === editingId ? {
        ...c,
        nameAr: channelForm.nameAr,
        nameEn: channelForm.nameEn,
        logo: channelForm.logo,
        category: channelForm.category,
        streamUrl: channelForm.streamUrl,
        backupUrl: channelForm.backupUrl || undefined,
        status: channelForm.status
      } : c);
      onUpdateChannels(updated);
      setEditingId(null);
    } else {
      const newChan: Channel = {
        id: 'chan_' + Date.now(),
        nameAr: channelForm.nameAr,
        nameEn: channelForm.nameEn,
        logo: channelForm.logo || '📺',
        category: channelForm.category,
        streamUrl: channelForm.streamUrl,
        backupUrl: channelForm.backupUrl || undefined,
        status: channelForm.status
      };
      onUpdateChannels([newChan, ...channels]);
    }

    setChannelForm({
      nameAr: '', nameEn: '', logo: '📺', category: 'sports',
      streamUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8',
      backupUrl: '', status: 'online'
    });
  };

  const deleteChannel = (id: string) => {
    onUpdateChannels(channels.filter(c => c.id !== id));
  };

  const handleVodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vodForm.titleAr || !vodForm.titleEn) return;

    if (editingId) {
      const updated = moviesAndSeries.map(v => v.id === editingId ? {
        ...v,
        titleAr: vodForm.titleAr,
        titleEn: vodForm.titleEn,
        type: vodForm.type,
        poster: vodForm.poster,
        backdrop: vodForm.backdrop,
        categoryAr: vodForm.categoryAr,
        categoryEn: vodForm.categoryEn,
        rating: Number(vodForm.rating),
        year: Number(vodForm.year),
        duration: vodForm.type === 'movie' ? vodForm.duration : undefined,
        descriptionAr: vodForm.descriptionAr,
        descriptionEn: vodForm.descriptionEn,
        streamUrl: vodForm.type === 'movie' ? vodForm.streamUrl : undefined
      } : v);
      onUpdateVods(updated);
      setEditingId(null);
    } else {
      const newVod: VideoContent = {
        id: 'vod_' + Date.now(),
        titleAr: vodForm.titleAr,
        titleEn: vodForm.titleEn,
        type: vodForm.type,
        poster: vodForm.poster,
        backdrop: vodForm.backdrop,
        categoryAr: vodForm.categoryAr,
        categoryEn: vodForm.categoryEn,
        rating: Number(vodForm.rating),
        year: Number(vodForm.year),
        duration: vodForm.type === 'movie' ? vodForm.duration : undefined,
        descriptionAr: vodForm.descriptionAr,
        descriptionEn: vodForm.descriptionEn,
        streamUrl: vodForm.type === 'movie' ? vodForm.streamUrl : undefined,
        seasons: vodForm.type === 'series' ? [
          {
            id: 'ws_1',
            seasonNumber: 1,
            episodes: [
              { id: 'ep_1', titleAr: 'الحلقة الأولى التجريبية', titleEn: 'Pilot Episode 1', episodeNumber: 1, duration: '40m', streamUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8' }
            ]
          }
        ] : undefined
      };
      onUpdateVods([newVod, ...moviesAndSeries]);
    }

    setVodForm({
      titleAr: '', titleEn: '', type: 'movie',
      poster: 'https://images.unsplash.com/photo-1540747737956-378724044432?w=500&auto=format&fit=crop&q=80',
      backdrop: 'https://images.unsplash.com/photo-1518063319789-7217e6706b04?w=1200&auto=format&fit=crop&q=80',
      categoryAr: '', categoryEn: '', rating: 4.5, year: 2025,
      duration: '2h 00m', descriptionAr: '', descriptionEn: '',
      streamUrl: 'https://test-streams.mux.dev/x36xhg/main.m3u8'
    });
  };

  const deleteVod = (id: string) => {
    onUpdateVods(moviesAndSeries.filter(v => v.id !== id));
  };

  // Broadcast function
  const sendMarqueeMessage = () => {
    if (!pushMsg.trim()) return;
    onNotify(pushMsg);
    setMsgSuccess(true);
    setTimeout(() => setMsgSuccess(false), 4000);
    setPushMsg('');
  };

  return (
    <div className="w-full flex flex-col gap-6 font-sans" id="admin-panel-container">
      {/* Top title and diagnostic details */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-white/[0.04] gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <Settings2 className="text-brand-accent animate-spin-slow" size={24} />
            <span>{t.adminDashboard}</span>
          </h2>
          <p className="text-xs text-brand-accent font-sans mt-1">
            🛰️ بوابة تحكم ستاد المركزية // الجلسة نشطة ومؤمنة
          </p>
        </div>

        {/* Dashboard Tabs */}
        <div id="admin-tabs-wrapper" className="flex flex-wrap items-center gap-1.5 bg-brand-secondary/80 border border-white/[0.05] p-1.5 rounded-2xl shadow-lg shadow-black/40">
          {(['overview', 'matches', 'channels', 'movies'] as const).map((tab, idx) => (
            <button
              key={tab}
              id={`admin-tab-btn-${tab}`}
              onClick={() => { setActiveSubTab(tab); setEditingId(null); }}
              className={`px-4.5 py-2.5 text-xs font-heading font-extrabold rounded-xl transition-all duration-300 relative select-none active:scale-95 ${
                activeSubTab === tab 
                  ? 'bg-gradient-to-r from-brand-accent to-[#0099CC] text-brand-bg shadow-[0_0_20px_rgba(0,194,255,0.3)] font-black' 
                  : 'text-brand-muted hover:text-white hover:bg-white/[0.02]'
              }`}
            >
              {tab === 'overview' ? '🖥️ مراقبة الخوادم' :
               tab === 'matches' ? '⚽ إدارة المباريات' :
               tab === 'channels' ? '📡 إدارة القنوات' :
               '🎬 مكتبة الوسائط'}
            </button>
          ))}
        </div>
      </div>

      {/* SUB PAGE 1: OVERVIEW AND SYSTEM TELEMETRY */}
      {activeSubTab === 'overview' && (
        <div className="space-y-6">
          {/* Analytics statistics counters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-brand-card border border-white/[0.03] rounded-3xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-brand-muted uppercase font-bold">{t.analyticsTotalMatches}</span>
                <span className="text-2xl font-black text-white font-mono block mt-1">{matches.length}</span>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-brand-accent/10 text-brand-accent flex items-center justify-center">
                <Flame size={20} />
              </div>
            </div>

            <div className="bg-brand-card border border-white/[0.03] rounded-3xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-brand-muted uppercase font-bold">{t.analyticsTotalChannels}</span>
                <span className="text-2xl font-black text-white font-mono block mt-1">{channels.length}</span>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-brand-accent/10 text-brand-accent flex items-center justify-center">
                <Tv size={20} />
              </div>
            </div>

            <div className="bg-brand-card border border-white/[0.03] rounded-3xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-brand-muted uppercase font-bold">مواد ومحتوى السينما (VOD)</span>
                <span className="text-2xl font-black text-white font-mono block mt-1">{moviesAndSeries.length}</span>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-brand-accent/10 text-brand-accent flex items-center justify-center">
                <Clapperboard size={20} />
              </div>
            </div>

            <div className="bg-brand-card border border-white/[0.03] rounded-3xl p-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-brand-muted uppercase font-bold">خط اتصال البث الـ 10G</span>
                <span className="text-xs font-black text-emerald-400 block mt-2 animate-pulse">● متصل وبث نشط</span>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Globe size={20} />
              </div>
            </div>
          </div>

          {/* Broadcast controller notifier */}
          <div className="bg-brand-secondary border border-white/[0.04] p-6 rounded-[32px] space-y-4">
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <Send size={15} className="text-brand-accent" />
                <span>📡 {t.pushNotificationLabel}</span>
              </h3>
              <p className="text-xs text-brand-muted mt-1 leading-relaxed font-semibold">
                يقوم هذا الحقل بنشر رسالة بث متحركة حية (Marquee Message) تظهر لجميع مستخدمي التطبيق فوراً لحثهم على التفعيل أو الإعلان عن مباريات حاسمة حيوية.
              </p>
            </div>

            {msgSuccess && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/15 rounded-2xl flex items-start gap-2 text-emerald-400 text-xs">
                <CheckCircle size={15} className="mt-0.5 shrink-0" />
                <span>تم تحديث رسالة البث المباشرة لكافة مستخدمي التطبيق بنجاح!</span>
              </div>
            )}

            <div className="flex gap-2">
              <input 
                type="text" 
                value={pushMsg}
                onChange={(e) => setPushMsg(e.target.value)}
                placeholder="مثال: تفضلوا بكود التفعيل المجاني الجديد STAD-VIP-2026 لتفادي انقطاع المشاهدة ⚽"
                className="flex-1 text-xs font-semibold bg-brand-card border border-white/[0.03] text-white rounded-2xl px-4 py-3.5 outline-none focus:border-brand-accent transition"
              />
              <button 
                onClick={sendMarqueeMessage}
                className="px-6 py-3.5 bg-brand-accent hover:opacity-90 text-brand-bg font-black text-xs rounded-2xl transition flex items-center gap-2 shadow-[0_4px_12px_rgba(0,194,255,0.25)] glow-accent shrink-0"
              >
                <Send size={12} fill="currentColor" />
                <span>تحديث البث</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB PAGE 2: CRUD MATCHES */}
      {activeSubTab === 'matches' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Match Create/Edit Form */}
          <div className="bg-brand-secondary border border-white/[0.04] p-5 rounded-[32px] space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/[0.04]">
              <h3 className="text-xs font-black text-brand-accent uppercase tracking-wider">
                {editingId ? 'تعديل بيانات المباراة الحية ⚽' : 'تسجيل مباراة بث حي جديدة ⚽'}
              </h3>
              <button 
                type="button" 
                onClick={autofillMatch}
                className="px-2.5 py-1 bg-brand-card hover:bg-white/5 border border-white/5 text-[10px] rounded font-bold text-brand-accent transition"
              >
                ⚡ تعبئة تلقائية للمباراة
              </button>
            </div>

            <form onSubmit={handleMatchSubmit} className="space-y-4 text-xs font-semibold">
              {/* Teams Input */}
              <div className="grid grid-cols-2 gap-3.5">
                <div id="wrapper-team1-ar" className="space-y-1.5">
                  <label id="lbl-team1-ar" className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">الفريق الأول (عربي)</label>
                  <input 
                    type="text" required value={matchForm.team1Ar}
                    onChange={(e) => setMatchForm({...matchForm, team1Ar: e.target.value})}
                    placeholder="مثال: الهلال"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs placeholder-zinc-650"
                  />
                </div>
                <div id="wrapper-team1-en" className="space-y-1.5">
                  <label id="lbl-team1-en" className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">اسم الفريق الأول بالإنجليزية (مترجم)</label>
                  <input 
                    type="text" required value={matchForm.team1En}
                    onChange={(e) => setMatchForm({...matchForm, team1En: e.target.value})}
                    placeholder="Al Hilal"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs placeholder-zinc-650"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">رابط شعار لـ الفريق الأول</label>
                <input 
                  type="text" value={matchForm.team1Logo}
                  onChange={(e) => setMatchForm({...matchForm, team1Logo: e.target.value})}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs placeholder-zinc-650"
                />
              </div>

              {/* Second Team */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">الفريق الثاني (عربي)</label>
                  <input 
                    type="text" required value={matchForm.team2Ar}
                    onChange={(e) => setMatchForm({...matchForm, team2Ar: e.target.value})}
                    placeholder="مثال: النصر"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs placeholder-zinc-650"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">اسم الفريق الثاني بالإنجليزية (مترجم)</label>
                  <input 
                    type="text" required value={matchForm.team2En}
                    onChange={(e) => setMatchForm({...matchForm, team2En: e.target.value})}
                    placeholder="Al Nassr"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs placeholder-zinc-650"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">رابط شعار لـ الفريق الثاني</label>
                <input 
                  type="text" value={matchForm.team2Logo}
                  onChange={(e) => setMatchForm({...matchForm, team2Logo: e.target.value})}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs placeholder-zinc-650"
                />
              </div>

              {/* Scores & Minute */}
              <div className="grid grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">أهداف ف1</label>
                  <input 
                    type="number" min="0" value={matchForm.team1Score}
                    onChange={(e) => setMatchForm({...matchForm, team1Score: Number(e.target.value)})}
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">أهداف ف2</label>
                  <input 
                    type="number" min="0" value={matchForm.team2Score}
                    onChange={(e) => setMatchForm({...matchForm, team2Score: Number(e.target.value)})}
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">الدقيقة الحالية</label>
                  <input 
                    type="number" min="0" max="120" value={matchForm.minute}
                    onChange={(e) => setMatchForm({...matchForm, minute: Number(e.target.value)})}
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs"
                  />
                </div>
              </div>

              {/* Tournament */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">اسم البطولة (عربي)</label>
                  <input 
                    type="text" required value={matchForm.tournamentAr}
                    onChange={(e) => setMatchForm({...matchForm, tournamentAr: e.target.value})}
                    placeholder="مثال: دوري أبطال آسيا"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs placeholder-zinc-650"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">اسم البطولة بالإنجليزية (مترجم)</label>
                  <input 
                    type="text" required value={matchForm.tournamentEn}
                    onChange={(e) => setMatchForm({...matchForm, tournamentEn: e.target.value})}
                    placeholder="AFC Champions League"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs placeholder-zinc-650"
                  />
                </div>
              </div>

              {/* Details & Status selection */}
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label id="lbl-match-status" className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">حالة البث</label>
                  <select 
                    id="select-match-status"
                    value={matchForm.status}
                    onChange={(e) => setMatchForm({...matchForm, status: e.target.value as any})}
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-2.5 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-extrabold text-[11px] cursor-pointer"
                  >
                    <option value="live">🔴 مباشر الآن</option>
                    <option value="upcoming">⏳ قادمة قريباً</option>
                    <option value="finished">🏁 انتهت</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">الوقت</label>
                  <input 
                    type="text" value={matchForm.time}
                    onChange={(e) => setMatchForm({...matchForm, time: e.target.value})}
                    placeholder="20:00"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-2.5 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-mono text-center"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">التاريخ</label>
                  <input 
                    type="text" value={matchForm.date}
                    onChange={(e) => setMatchForm({...matchForm, date: e.target.value})}
                    placeholder="2026-05-24"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-2.5 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-mono text-center"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">رابط البث الحي (HLS / m3u8)</label>
                <input 
                  type="text" required value={matchForm.streamUrl}
                  onChange={(e) => setMatchForm({...matchForm, streamUrl: e.target.value})}
                  className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] font-mono text-[10px]"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-brand-accent hover:opacity-90 text-brand-bg font-black rounded-2xl block text-center shadow-[0_4px_12px_rgba(0,194,255,0.2)] transition"
              >
                {editingId ? '✓ حفظ عينة التحديث' : '+ إضافة المباراة لجدول البث المباشر'}
              </button>
            </form>
          </div>

          {/* List of matches for CRUD ops */}
          <div className="col-span-1 lg:col-span-2 space-y-3.5">
            <h4 id="matches-repo-header" className="text-xs font-heading font-extrabold text-brand-muted tracking-wider uppercase flex items-center gap-1.5 opacity-90">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
              <span>📁 أرشيف منصة المباريات المجدولة والموثقة:</span>
            </h4>
            
            <div className="space-y-2.5">
              {matches.map((item) => {
                const isLive = item.status === 'live';
                return (
                  <div 
                    key={item.id} 
                    className="bg-brand-card/30 border border-white/[0.03] rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-white/10 transition"
                  >
                    <div className="flex-1 truncate">
                      <div className="flex items-center gap-2">
                        {isLive ? (
                          <span className="bg-brand-live font-black text-white text-[9px] px-2 py-0.5 rounded-md animate-pulse">LIVE</span>
                        ) : (
                          <span className="bg-brand-bg border border-white/5 text-zinc-500 font-black text-[9px] px-2 py-0.5 rounded-md">SCHEDULE</span>
                        )}
                        <span className="text-xs text-brand-muted font-bold font-mono truncate">{item.tournamentEn}</span>
                      </div>
                      <h5 className="text-xs font-black text-white mt-1">
                        {item.team1.nameAr} ({item.team1Score}) vs {item.team2.nameAr} ({item.team2Score})
                      </h5>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button 
                        onClick={() => {
                          setEditingId(item.id);
                          setMatchForm({
                            team1Ar: item.team1.nameAr, team1En: item.team1.nameEn, team1Logo: item.team1.logo || '',
                            team2Ar: item.team2.nameAr, team2En: item.team2.nameEn, team2Logo: item.team2.logo || '',
                            team1Score: item.team1Score || 0, team2Score: item.team2Score || 0,
                            tournamentAr: item.tournamentAr, tournamentEn: item.tournamentEn, tournamentLogo: item.tournamentLogo,
                            time: item.time, date: item.date, status: item.status,
                            minute: item.minute || 0, streamUrl: item.servers[0]?.url || 'https://test-streams.mux.dev/x36xhg/main.m3u8'
                          });
                        }}
                        className="p-2 bg-brand-card hover:bg-brand-bg text-brand-accent rounded-xl border border-white/5 transition"
                      >
                        <Edit2 size={13} />
                      </button>

                      <button 
                        onClick={() => deleteMatch(item.id)}
                        className="p-2 bg-brand-card hover:bg-brand-live/15 hover:text-brand-live text-zinc-500 rounded-xl border border-white/5 transition"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB PAGE 3: CRUD CHANNELS */}
      {activeSubTab === 'channels' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Channel Form */}
          <div className="bg-brand-secondary border border-white/[0.04] p-5 rounded-[32px] space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/[0.04]">
              <h3 className="text-xs font-heading font-extrabold text-brand-accent uppercase tracking-wider">
                {editingId ? 'تعديل بيانات القناة 📡' : 'بث قناة IPTV جديدة ✨'}
              </h3>
              <button 
                type="button" 
                onClick={autofillChannel}
                className="px-2.5 py-1 bg-brand-card hover:bg-white/5 border border-white/5 text-[10px] rounded font-heading font-bold text-brand-accent transition"
              >
                ⚡ تعبئة نموذج تلقائي
              </button>
            </div>

            <form onSubmit={handleChannelSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3.5">
                <div id="wrapper-channel-ar" className="space-y-1.5">
                  <label id="lbl-channel-ar" className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">اسم القناة (عربي)</label>
                  <input 
                    type="text" required value={channelForm.nameAr}
                    onChange={(e) => setChannelForm({...channelForm, nameAr: e.target.value})}
                    placeholder="مثال: بي إن سبورتس 1"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs placeholder-zinc-650"
                  />
                </div>
                <div id="wrapper-channel-en" className="space-y-1.5">
                  <label id="lbl-channel-en" className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">اسم القناة بالإنجليزية (مترجم)</label>
                  <input 
                    type="text" required value={channelForm.nameEn}
                    onChange={(e) => setChannelForm({...channelForm, nameEn: e.target.value})}
                    placeholder="BeIN Sports 1"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-semibold text-xs placeholder-zinc-650"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">رابط شعار القناة (رابط صورة أو إيموجي)</label>
                  <input 
                    type="text" required value={channelForm.logo}
                    onChange={(e) => setChannelForm({...channelForm, logo: e.target.value})}
                    placeholder="https://example.com/logo.png"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-mono text-[10px]"
                  />
                </div>
                <div className="space-y-1">
                  <label id="lbl-channel-category" className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">تصنيف المجموعة</label>
                  <select 
                    id="select-channel-category"
                    value={channelForm.category}
                    onChange={(e) => setChannelForm({...channelForm, category: e.target.value as any})}
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-extrabold text-[11px] cursor-pointer"
                  >
                    <option value="sports">⚽ باقة الرياضة المباشرة</option>
                    <option value="news">📰 شبكة قنوات الأخبار</option>
                    <option value="entertainment">✨ قنوات الترفيه والدراما</option>
                    <option value="kids">👶 قنوات الأطفال والكرتون</option>
                    <option value="documentary">🐪 القنوات الوثائقية والثقافية</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">رابط البث الرئيسي (HLS / m3u8)</label>
                  <input 
                    type="text" required value={channelForm.streamUrl}
                    onChange={(e) => setChannelForm({...channelForm, streamUrl: e.target.value})}
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] font-mono text-[10px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">رابط بث احتياطي</label>
                  <input 
                    type="text" value={channelForm.backupUrl}
                    onChange={(e) => setChannelForm({...channelForm, backupUrl: e.target.value})}
                    placeholder="(HLS Server backup)"
                    className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] font-mono text-[10px]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 font-heading font-black text-[10.5px] uppercase tracking-wide block mb-1">حالة السيرفر</label>
                <select 
                  value={channelForm.status}
                  onChange={(e) => setChannelForm({...channelForm, status: e.target.value as any})}
                  className="w-full bg-brand-card/90 focus:bg-brand-card border border-white/[0.04] focus:border-brand-accent/55 text-white p-3 rounded-2xl outline-none focus:shadow-[0_0_20px_rgba(0,194,255,0.15)] transition-all duration-300 font-heading font-extrabold text-[11px] cursor-pointer"
                >
                  <option value="online">🟢 متصلة وبث سليم</option>
                  <option value="offline">🔴 متوقفة للصيانة</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-brand-accent hover:opacity-90 text-brand-bg font-black rounded-2xl block text-center shadow-[0_4px_12px_rgba(0,194,255,0.2)] transition"
              >
                {editingId ? '✓ حفظ عينة القناة' : '+ تسجيل وإطلاق القناة الجديدة'}
              </button>
            </form>
          </div>

          {/* List of channels */}
          <div className="col-span-1 lg:col-span-2 space-y-3.5">
            <h4 id="channels-repo-header" className="text-xs font-heading font-extrabold text-brand-muted tracking-wider uppercase flex items-center gap-1.5 opacity-90">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
              <span>📡 شبكة قنوات البث الحي النشطة:</span>
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {channels.map((chan) => (
                <div 
                  key={chan.id} 
                  className="bg-brand-card/30 border border-white/[0.03] rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-white/10 transition"
                >
                  <div className="flex items-center gap-3 truncate">
                    {chan.logo?.startsWith('http') || chan.logo?.startsWith('/') ? (
                      <img src={chan.logo} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-lg object-contain bg-white/10 shrink-0 shadow border border-white/5" />
                    ) : (
                      <span className="text-2xl shrink-0">{chan.logo}</span>
                    )}
                    <div className="truncate">
                      <h4 className="text-xs font-black text-white leading-tight truncate">{chan.nameAr}</h4>
                      <span className="text-[10px] text-brand-muted font-mono tracking-wider block mt-1 uppercase">{chan.category}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button 
                      onClick={() => {
                        setEditingId(chan.id);
                        setChannelForm({
                          nameAr: chan.nameAr, nameEn: chan.nameEn, logo: chan.logo,
                          category: chan.category, streamUrl: chan.streamUrl,
                          backupUrl: chan.backupUrl || '', status: chan.status
                        });
                      }}
                      className="p-2 bg-brand-card hover:bg-brand-bg text-brand-accent rounded-xl border border-white/5 transition"
                    >
                      <Edit2 size={13} />
                    </button>

                    <button 
                      onClick={() => deleteChannel(chan.id)}
                      className="p-2 bg-brand-card hover:bg-brand-live/15 hover:text-brand-live text-zinc-500 rounded-xl border border-white/5 transition"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB PAGE 4: CRUD VOD MOVIES/SERIES */}
      {activeSubTab === 'movies' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cinema form input */}
          <div className="bg-brand-secondary border border-white/[0.04] p-5 rounded-[32px] space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/[0.04]">
              <h3 className="text-xs font-black text-brand-accent uppercase tracking-wider">
                {editingId ? 'تعديل مواد السينما 🎬' : 'إضافة مواد سينما وفيديو (VOD) 🎬'}
              </h3>
              <button 
                type="button" 
                onClick={autofillVod}
                className="px-2.5 py-1 bg-brand-card hover:bg-white/5 border border-white/5 text-[10px] rounded font-bold text-brand-accent transition"
              >
                ⚡ تعبئة نموذج تلقائي
              </button>
            </div>

            <form onSubmit={handleVodSubmit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-brand-muted text-[10px] font-bold block">العنوان (عربي)</label>
                  <input 
                    type="text" required value={vodForm.titleAr}
                    onChange={(e) => setVodForm({...vodForm, titleAr: e.target.value})}
                    placeholder="رحلة مارادونا الأسطورية"
                    className="w-full bg-brand-card border border-white/[0.03] text-white p-2.5 rounded-xl outline-none focus:border-brand-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-brand-muted text-[10px] font-bold block">Title (English)</label>
                  <input 
                    type="text" required value={vodForm.titleEn}
                    onChange={(e) => setVodForm({...vodForm, titleEn: e.target.value})}
                    className="w-full bg-brand-card border border-white/[0.03] text-white p-2.5 rounded-xl outline-none focus:border-brand-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-brand-muted text-[10px] font-bold block">نوع الملف</label>
                  <select 
                    value={vodForm.type}
                    onChange={(e) => setVodForm({...vodForm, type: e.target.value as any})}
                    className="w-full bg-brand-card border border-white/[0.03] text-white p-2 rounded-xl outline-none focus:border-brand-accent"
                  >
                    <option value="movie">فيلم سينما</option>
                    <option value="series">مسلسل تلفزيوني</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-brand-muted text-[10px] font-bold block">التصنيف الفني</label>
                  <input 
                    type="text" required value={vodForm.categoryAr}
                    onChange={(e) => setVodForm({...vodForm, categoryAr: e.target.value, categoryEn: e.target.value})}
                    placeholder="وثائقي / تاريخي"
                    className="w-full bg-brand-card border border-white/[0.03] text-white p-2.5 rounded-xl outline-none focus:border-brand-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-brand-muted text-[10px] font-bold block">التقييم</label>
                  <input 
                    type="number" step="0.1" min="1" max="5" value={vodForm.rating}
                    onChange={(e) => setVodForm({...vodForm, rating: Number(e.target.value)})}
                    className="w-full bg-brand-card border border-white/[0.03] text-white p-2.5 rounded-xl outline-none focus:border-brand-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-brand-muted text-[10px] font-bold block">سنة الإنتاج</label>
                  <input 
                    type="number" value={vodForm.year}
                    onChange={(e) => setVodForm({...vodForm, year: Number(e.target.value)})}
                    className="w-full bg-brand-card border border-white/[0.03] text-white p-2.5 rounded-xl outline-none focus:border-brand-accent font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-brand-muted text-[10px] font-bold block">مدة العرض</label>
                  <input 
                    type="text" value={vodForm.duration}
                    onChange={(e) => setVodForm({...vodForm, duration: e.target.value})}
                    placeholder="2h 15m"
                    className="w-full bg-brand-card border border-white/[0.03] text-white p-2.5 rounded-xl outline-none focus:border-brand-accent font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-brand-muted text-[10px] font-bold block">رابط بوستر الغلاف</label>
                <input 
                  type="text" value={vodForm.poster}
                  onChange={(e) => setVodForm({...vodForm, poster: e.target.value})}
                  className="w-full bg-brand-card border border-white/[0.03] text-white p-2.5 rounded-xl outline-none focus:border-brand-accent font-mono text-[10px]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-brand-muted text-[10px] font-bold block">رابط البث الرئيسي لـ الحفلة</label>
                <input 
                  type="text" value={vodForm.streamUrl}
                  onChange={(e) => setVodForm({...vodForm, streamUrl: e.target.value})}
                  className="w-full bg-brand-card border border-white/[0.03] text-white p-2.5 rounded-xl outline-none focus:border-brand-accent font-mono text-[10px]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-brand-muted text-[10px] font-bold block">الوصف أو الملخص التاريخي (عربي)</label>
                <textarea 
                  rows={2} value={vodForm.descriptionAr}
                  onChange={(e) => setVodForm({...vodForm, descriptionAr: e.target.value})}
                  className="w-full bg-brand-card border border-white/[0.03] text-white p-2.5 rounded-xl outline-none focus:border-brand-accent resize-none"
                />
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-brand-accent hover:opacity-90 text-brand-bg font-black rounded-2xl block text-center shadow-[0_4px_12px_rgba(0,194,255,0.2)] transition"
              >
                {editingId ? '✓ حفظ عينة التدوير' : '+ دمج الفيلم لقاعدة أصول السينما'}
              </button>
            </form>
          </div>

          {/* List of VODs */}
          <div className="col-span-1 lg:col-span-2 space-y-3">
            <h4 className="text-xs font-black text-brand-muted font-mono tracking-wider uppercase">On-Demand VOD Cinema Library Archive:</h4>
            
            <div className="space-y-2.5">
              {moviesAndSeries.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-brand-card/30 border border-white/[0.03] rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-white/10 transition"
                >
                  <div className="flex items-center gap-3.5 truncate">
                    <img src={item.poster} alt="" className="w-9 h-12 object-cover rounded-xl bg-black shrink-0" />
                    <div className="truncate">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span className="bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-[9px] px-2 py-0.5 rounded font-mono uppercase">{item.type}</span>
                        <span className="text-[10px] text-zinc-500 font-mono">{item.year}</span>
                      </div>
                      <h4 className="text-xs font-black text-white mt-1.5 truncate max-w-[200px] md:max-w-none">{item.titleAr}</h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button 
                      onClick={() => {
                        setEditingId(item.id);
                        setVodForm({
                          titleAr: item.titleAr, titleEn: item.titleEn, type: item.type,
                          poster: item.poster, backdrop: item.backdrop || '',
                          categoryAr: item.categoryAr || '', categoryEn: item.categoryEn || '',
                          rating: item.rating || 4.5, year: item.year || 2024,
                          duration: item.duration || '2h 00m', descriptionAr: item.descriptionAr || '',
                          descriptionEn: item.descriptionEn || '', streamUrl: item.streamUrl || 'https://test-streams.mux.dev/x36xhg/main.m3u8'
                        });
                      }}
                      className="p-2 bg-brand-card hover:bg-brand-bg text-brand-accent rounded-xl border border-white/5 transition"
                    >
                      <Edit2 size={13} />
                    </button>

                    <button 
                      onClick={() => deleteVod(item.id)}
                      className="p-2 bg-brand-card hover:bg-brand-live/15 hover:text-brand-live text-zinc-500 rounded-xl border border-white/5 transition"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
