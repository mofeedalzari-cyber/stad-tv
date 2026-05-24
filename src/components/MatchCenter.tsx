import React, { useState, useEffect } from 'react';
import { Match, Language } from '../types';
import { translations } from '../mockData';
import { Flame, Clock, Award, Shield, Wifi, Play, ChevronRight, Activity, Bell, Info } from 'lucide-react';

interface MatchCenterProps {
  matches: Match[];
  lang: Language;
  onSelectMatch: (match: Match) => void;
  isVipUser: boolean;
}

export default function MatchCenter({
  matches,
  lang,
  onSelectMatch,
  isVipUser
}: MatchCenterProps) {
  const t = translations[lang];
  const [activeFilter, setActiveFilter] = useState<'all' | 'live' | 'upcoming' | 'finished'>('all');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [reminders, setReminders] = useState<string[]>([]); // list of match IDs with alerts toggled

  // Auto-advance simulated minutes for live matches
  const [liveMatches, setLiveMatches] = useState<Match[]>(matches);

  useEffect(() => {
    setLiveMatches(matches);
  }, [matches]);

  useEffect(() => {
    const minTimer = setInterval(() => {
      setLiveMatches(prev => 
         prev.map(m => {
          if (m.status === 'live' && m.minute && m.minute < 90) {
            return { ...m, minute: m.minute + 1 };
          }
           return m;
         })
      );
    }, 15000); // speed up slightly

    return () => clearInterval(minTimer);
  }, []);

  const filteredMatches = liveMatches.filter(m => {
    if (activeFilter === 'all') return true;
    return m.status === activeFilter;
  });

  const toggleReminder = (matchId: string) => {
    setReminders(prev => 
      prev.includes(matchId) ? prev.filter(id => id !== matchId) : [...prev, matchId]
    );
  };

  const isRtl = lang === 'ar';

  return (
    <div className="w-full flex flex-col gap-6" id="match-center">
      {/* Title with Flame and quick info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/[0.04]">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2.5 tracking-tight">
            <Flame className="text-brand-live animate-pulse" size={24} />
            <span>{t.matches}</span>
          </h2>
          <p className="text-xs text-brand-muted mt-1 font-semibold">
            🚩 {lang === 'ar' ? 'البث المباشر لأكبر ديربيات وبطولات كرة القدم العالمية' : 'Live streams for global derbies and premier league fixtures'}
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5 p-1 bg-brand-secondary border border-white/[0.04] rounded-2xl overflow-x-auto self-start md:self-auto max-w-full">
          {(['all', 'live', 'upcoming', 'finished'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap transition-all duration-300 ${
                activeFilter === filter
                  ? 'bg-brand-accent text-brand-bg font-black shadow-[0_4px_12px_rgba(0,194,255,0.25)]'
                  : 'text-brand-muted hover:text-white hover:bg-brand-card/40'
              }`}
            >
              {filter === 'all' ? (lang === 'ar' ? 'الكل' : 'All Matches') :
               filter === 'live' ? t.liveNow :
               filter === 'upcoming' ? t.upcoming :
               t.finished}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Matches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredMatches.length > 0 ? (
          filteredMatches.map((match) => {
            const isLive = match.status === 'live';
            const isUpcoming = match.status === 'upcoming';
            const isFinished = match.status === 'finished';
            const tournamentName = lang === 'ar' ? match.tournamentAr : match.tournamentEn;
            const team1Name = lang === 'ar' ? match.team1.nameAr : match.team1.nameEn;
            const team2Name = lang === 'ar' ? match.team2.nameAr : match.team2.nameEn;
            const hasReminder = reminders.includes(match.id);

            return (
              <div
                key={match.id}
                onClick={() => setSelectedMatch(match)}
                className={`relative bg-brand-card/50 hover:bg-brand-card border ${
                  isLive 
                    ? 'border-brand-live/40 bg-gradient-to-tr from-brand-live/[0.03] to-transparent shadow-[0_0_20px_rgba(255,59,48,0.04)]' 
                    : 'border-white/[0.04]'
                } rounded-3xl p-5 hover:border-brand-accent/20 transition-all duration-300 cursor-pointer group flex flex-col justify-between h-[200px]`}
              >
                {/* Header: Tournament & Alert */}
                <div className="flex items-center justify-between text-xs pb-3 border-b border-white/[0.03]">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{match.tournamentLogo}</span>
                    <span className="text-brand-muted font-bold">{tournamentName}</span>
                  </div>

                  {isLive && (
                    <span className="bg-brand-live text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 glow-live">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                      <span>{t.live} {match.minute}'</span>
                    </span>
                  )}
                  {isUpcoming && (
                    <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/15 font-bold px-2.5 py-1 rounded-full">
                      {match.time}
                    </span>
                  )}
                  {isFinished && (
                    <span className="text-[10px] bg-white/5 border border-white/5 text-zinc-400 font-bold px-2.5 py-1 rounded-full">
                      {t.finished}
                    </span>
                  )}
                </div>

                {/* Score / Teams Row */}
                <div className="flex items-center justify-between py-2.5">
                  {/* Team 1 */}
                  <div className="flex flex-col items-center gap-2 w-[35%] text-center">
                    <img 
                      src={match.team1.logo} 
                      alt={team1Name} 
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=100&auto=format&fit=crop&q=80'; }}
                      className="w-12 h-12 rounded-full object-cover bg-brand-bg/80 border border-white/5 shadow-inner"
                    />
                    <span className="text-xs font-bold text-white truncate w-full">{team1Name}</span>
                  </div>

                  {/* Score OR Time Center */}
                  <div className="flex flex-col items-center justify-center w-[30%]">
                    {isUpcoming ? (
                      <div className="text-center">
                        <span className="text-zinc-500 text-[9px] uppercase tracking-wider block mb-0.5">
                          {lang === 'ar' ? 'انطلاق اللقاء' : 'Countdown'}
                        </span>
                        <span className="text-sm font-black text-brand-accent font-mono tracking-wider">{match.time}</span>
                        <span className="text-[9px] text-brand-muted mt-1 block font-semibold">{match.date}</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-3">
                        <span className="text-2xl font-black text-white font-mono">{match.team1Score ?? 0}</span>
                        <span className="text-zinc-600 text-[10px] font-bold uppercase">{t.vs}</span>
                        <span className="text-2xl font-black text-white font-mono">{match.team2Score ?? 0}</span>
                      </div>
                    )}
                  </div>

                  {/* Team 2 */}
                  <div className="flex flex-col items-center gap-2 w-[35%] text-center">
                    <img 
                      src={match.team2.logo} 
                      alt={team2Name}
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1540747737956-378724044432?w=100&auto=format&fit=crop&q=80'; }}
                      className="w-12 h-12 rounded-full object-cover bg-brand-bg/80 border border-white/5 shadow-inner"
                    />
                    <span className="text-xs font-bold text-white truncate w-full">{team2Name}</span>
                  </div>
                </div>

                {/* Footer: Stream servers configuration check / action */}
                <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.03]">
                  <div className="text-[10px] text-brand-muted font-mono font-bold flex items-center gap-1.5">
                    <Wifi size={12} className={isLive ? 'text-brand-live animate-pulse' : 'text-brand-muted'} />
                    <span>
                      {lang === 'ar' ? `خوادم البث المتاحة: ${match.servers.length}` : `Online Servers: ${match.servers.length}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 animate-none" onClick={(e) => e.stopPropagation()}>
                    {isUpcoming && (
                      <button 
                        onClick={() => toggleReminder(match.id)}
                        className={`p-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all ${
                          hasReminder 
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                            : 'bg-brand-bg hover:bg-brand-card text-brand-muted border-white/[0.03]'
                        }`}
                      >
                        <Bell size={12} className={hasReminder ? 'animate-bounce text-amber-400' : ''} />
                        <span>
                          {hasReminder ? (lang === 'ar' ? 'مفعّل 🔔' : 'ON') : (lang === 'ar' ? 'تذكير' : 'Notify')}
                        </span>
                      </button>
                    )}

                    <button
                      onClick={() => onSelectMatch(match)}
                      className={`px-3.5 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 transition duration-300 ${
                        isLive 
                          ? 'bg-brand-live hover:bg-brand-live/90 text-white shadow-[0_4px_12px_rgba(255,59,48,0.25)] glow-live' 
                          : 'bg-brand-bg hover:bg-brand-card text-white border border-white/[0.04]'
                      }`}
                    >
                      <Play size={10} fill="currentColor" />
                      <span>{isLive ? t.playNow : t.details}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-1 md:col-span-2 bg-brand-card/30 rounded-3xl p-12 text-center border border-white/[0.03] glass-panel">
            <p className="text-brand-muted font-semibold italic">{t.noResults}</p>
          </div>
        )}
      </div>

      {/* MATCH PARAMETERS DRAWER SECTION */}
      {selectedMatch && (
        <div 
          className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 backdrop-blur-md transition-all duration-300"
          onClick={() => setSelectedMatch(null)}
        >
          <div 
            className="bg-brand-secondary border border-white/[0.05] rounded-[32px] p-6 w-full max-w-lg space-y-5 text-start text-white shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between pb-3.5 border-b border-white/[0.04]">
              <div>
                <span className="text-[10px] font-black tracking-wider bg-brand-live text-white px-2.5 py-1 rounded-md uppercase font-sans glow-live">
                  {selectedMatch.status === 'live' ? t.liveNow : selectedMatch.status === 'upcoming' ? t.upcoming : t.finished}
                </span>
                <h3 className="text-base font-black text-white mt-1.5">
                  {lang === 'ar' ? selectedMatch.tournamentAr : selectedMatch.tournamentEn}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedMatch(null)}
                className="w-8 h-8 rounded-xl bg-brand-card flex items-center justify-center text-brand-muted hover:text-white transition border border-white/[0.03]"
              >
                ✕
              </button>
            </div>

            {/* Scorecard large */}
            <div className="flex items-center justify-between py-2 bg-brand-card/45 p-4 rounded-2xl border border-white/[0.03] select-none">
              <div className="flex flex-col items-center text-center w-1/3 gap-1.5">
                <img 
                  src={selectedMatch.team1.logo} 
                  alt="" 
                  className="w-14 h-14 rounded-full object-cover border border-white/10 bg-brand-bg shadow-lg" 
                />
                <span className="text-xs font-black text-white">
                  {lang === 'ar' ? selectedMatch.team1.nameAr : selectedMatch.team1.nameEn}
                </span>
              </div>
              
              <div className="text-center w-1/3">
                {selectedMatch.status === 'upcoming' ? (
                  <span className="text-xl font-black text-brand-accent font-mono tracking-wider">{selectedMatch.time}</span>
                ) : (
                  <div className="text-2xl font-black text-white font-mono flex items-center justify-center gap-4">
                    <span>{selectedMatch.team1Score ?? 0}</span>
                    <span className="text-zinc-600 text-xs font-semibold">{t.vs}</span>
                    <span>{selectedMatch.team2Score ?? 0}</span>
                  </div>
                )}
                <span className="text-[9px] text-brand-muted font-bold tracking-wider mt-1 block">{selectedMatch.date}</span>
              </div>

              <div className="flex flex-col items-center text-center w-1/3 gap-1.5">
                <img 
                  src={selectedMatch.team2.logo} 
                  alt="" 
                  className="w-14 h-14 rounded-full object-cover border border-white/10 bg-brand-bg shadow-lg" 
                />
                <span className="text-xs font-black text-white">
                  {lang === 'ar' ? selectedMatch.team2.nameAr : selectedMatch.team2.nameEn}
                </span>
              </div>
            </div>

            {/* Statistics details */}
            {selectedMatch.statistics ? (
              <div className="space-y-4">
                <h4 className="text-xs font-black text-brand-muted font-mono tracking-wider uppercase flex items-center gap-1.5 border-b border-white/[0.03] pb-1.5">
                  <Activity size={13} className="text-brand-accent" />
                  <span>{t.liveMatchStats}</span>
                </h4>
                
                {/* Possession */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-zinc-300">
                    <span>{selectedMatch.statistics.possession[0]}%</span>
                    <span className="text-brand-muted font-semibold text-[11px]">{t.possession}</span>
                    <span>{selectedMatch.statistics.possession[1]}%</span>
                  </div>
                  <div className="flex h-2 bg-brand-bg rounded-full overflow-hidden border border-white/[0.02]">
                    <div className="bg-brand-accent glow-accent" style={{ width: `${selectedMatch.statistics.possession[0]}%` }} />
                    <div className="bg-brand-card" style={{ width: `${selectedMatch.statistics.possession[1]}%` }} />
                  </div>
                </div>

                {/* Shots on target */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-zinc-300">
                    <span>{selectedMatch.statistics.shotsOnTarget[0]}</span>
                    <span className="text-brand-muted font-semibold text-[11px]">{t.shotsOnTarget}</span>
                    <span>{selectedMatch.statistics.shotsOnTarget[1]}</span>
                  </div>
                  <div className="flex h-2 bg-brand-bg rounded-full overflow-hidden border border-white/[0.02]">
                    <div 
                      className="bg-brand-accent glow-accent" 
                      style={{ width: `${(selectedMatch.statistics.shotsOnTarget[0] / (selectedMatch.statistics.shotsOnTarget[0] + selectedMatch.statistics.shotsOnTarget[1] || 1)) * 100}%` }} 
                    />
                    <div className="bg-brand-card flex-1" />
                  </div>
                </div>

                {/* Fouls, yellow, red */}
                <div className="grid grid-cols-3 gap-3 pt-1 text-center">
                  <div className="bg-brand-card/40 p-3 rounded-2xl border border-white/[0.03]">
                    <span className="text-[10px] text-brand-muted font-bold block leading-tight">{t.fouls}</span>
                    <span className="text-sm font-black text-white mt-1 block">
                      {selectedMatch.statistics.fouls[0]} - {selectedMatch.statistics.fouls[1]}
                    </span>
                  </div>
                  <div className="bg-brand-card/40 p-3 rounded-2xl border border-white/[0.03]">
                    <span className="text-[10px] text-yellow-500 font-bold block leading-tight">
                      {lang === 'ar' ? 'بطاقات صفراء' : 'Yellow Card'}
                    </span>
                    <span className="text-sm font-black text-yellow-500 mt-1 block">
                      {selectedMatch.statistics.yellowCards[0]} - {selectedMatch.statistics.yellowCards[1]}
                    </span>
                  </div>
                  <div className="bg-brand-card/40 p-3 rounded-2xl border border-white/[0.03]">
                    <span className="text-[10px] text-brand-live font-bold block leading-tight">
                      {lang === 'ar' ? 'بطاقات حمراء' : 'Red Card'}
                    </span>
                    <span className="text-sm font-black text-brand-live mt-1 block">
                      {selectedMatch.statistics.redCards[0]} - {selectedMatch.statistics.redCards[1]}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-brand-card/30 p-4 rounded-2xl border border-white/[0.03] flex items-start gap-2 text-zinc-400 glass-panel">
                <Info size={16} className="text-amber-500 mt-0.5 shrink-0" />
                <p className="text-xs font-semibold leading-relaxed">
                  {lang === 'ar' 
                    ? 'إحصائيات تكتيكية كاملة (الاستحواذ، الأخطاء والبطاقات والتشكيل الفني) ستتوفر فور ركله ضربة البداية مباشرة.'
                    : 'Detailed tactical analytics and player performance indicators will activate automatically once kickoff is commenced.'}
                </p>
              </div>
            )}

            {/* Servers Action */}
            <div className="flex gap-3 pt-3.5 border-t border-white/[0.04]">
              <button 
                onClick={() => setSelectedMatch(null)}
                className="flex-1 py-3 text-xs font-bold bg-brand-card hover:bg-brand-bg text-brand-muted rounded-2xl transition border border-white/[0.03]"
              >
                {lang === 'ar' ? 'البقاء في المركز' : 'Back'}
              </button>

              <button 
                onClick={() => {
                  onSelectMatch(selectedMatch);
                  setSelectedMatch(null);
                }}
                className="flex-2 py-3 text-xs font-black bg-gradient-to-r from-brand-accent to-blue-600 text-brand-bg rounded-2xl transition text-center hover:opacity-95 shadow-[0_4px_15px_rgba(0,194,255,0.3)] glow-accent flex items-center justify-center gap-1.5"
              >
                <Play size={12} fill="currentColor" />
                <span>{selectedMatch.status === 'live' ? t.playNow : t.details}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
