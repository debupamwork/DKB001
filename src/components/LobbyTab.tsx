import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Game, UserProfile, Transaction } from '../types';
import { Play, Heart, Flame, ShieldCheck, HelpCircle, Trophy, Users, Zap, ExternalLink, Activity, Lock, ArrowDownCircle, ArrowUpCircle, Wallet, Check, Clock, TrendingUp, Sparkles, Gift } from 'lucide-react';
import { playClick, playHover, playWin } from '../utils/audio';

interface LobbyTabProps {
  games: Game[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onSelectGame: (game: Game) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  user: UserProfile;
  onNavigateBank?: (tab: 'deposit' | 'withdraw') => void;
  transactions?: Transaction[];
  onEnterSportsbook?: () => void;
  onUpdateUser?: (updated: UserProfile) => void;
  onAddTransaction?: (tx: Transaction) => void;
  globalSettings?: any;
}

export default function LobbyTab({
  games,
  selectedCategory,
  onSelectCategory,
  onSelectGame,
  favorites,
  onToggleFavorite,
  user,
  onNavigateBank,
  transactions,
  onEnterSportsbook,
  onUpdateUser,
  onAddTransaction,
  globalSettings
}: LobbyTabProps) {
  // Find last deposit and last withdrawal
  const lastDeposit = transactions?.find(tx => tx.type === 'deposit' && tx.status === 'SUCCESS')?.amount ?? 50000;
  const lastWithdrawalTx = transactions?.find(tx => tx.type === 'withdraw');
  const lastWithdrawal = lastWithdrawalTx?.amount ?? 12000;

  // Selected top featured games for the interactive slider
  const slideGames = games.filter(g => ['aviator'].includes(g.id));
  const [currentSlide, setCurrentSlide] = useState(0);

  // States for dynamic switcher buttons
  const [lobbySubView, setLobbySubView] = useState<'all_games' | 'sports_betting'>('all_games');
  const [activeSelectMatch, setActiveSelectMatch] = useState<any | null>(null);
  const [selectedOddType, setSelectedOddType] = useState<'team1' | 'draw' | 'team2' | null>(null);
  const [lobbyBetStake, setLobbyBetStake] = useState<string>('1000');
  const [lobbyBetPlacedMessage, setLobbyBetPlacedMessage] = useState<string | null>(null);

  // Animating/increasing Jackpot Counter following video level (1,081,585 starting)
  const [jackpot, setJackpot] = useState<number>(1082255);
  const [liveTicker, setLiveTicker] = useState<{ name: string; game: string; prize: number } | null>(null);

  // Live winners dictionary to rotate ticker
  const tickers = [
    { name: 'Rudra_KingPin', game: 'Aviator', prize: 125000 },
    { name: 'Ananya_Boss', game: 'Aviator', prize: 50000 },
    { name: 'VIP_Gamer77', game: 'Aviator', prize: 84000 },
    { name: 'TeenPatti_Don', game: 'Aviator', prize: 200000 },
    { name: 'Aman_ProPlayer', game: 'Aviator', prize: 154000 }
  ];

  useEffect(() => {
    // Steadily tick the Mega Jackpot up just like the video simulation rate
    const interval = setInterval(() => {
      setJackpot((v) => v + Math.floor(Math.random() * 24) + 6);
    }, 4500);

    // Dynamic live ticker changing smoothly
    let idx = 0;
    setLiveTicker(tickers[0]);
    const tickerInterval = setInterval(() => {
      idx = (idx + 1) % tickers.length;
      setLiveTicker(tickers[idx]);
    }, 5000);

    // Automatic slide rotation every 4.5 seconds
    const slideInterval = setInterval(() => {
      if (slideGames.length > 0) {
        setCurrentSlide((prev) => (prev + 1) % slideGames.length);
      }
    }, 4500);

    return () => {
      clearInterval(interval);
      clearInterval(tickerInterval);
      clearInterval(slideInterval);
    };
  }, [slideGames.length]);

  const filteredGames = games.filter((g) => g.category !== 'sports');

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Function to smoothly scroll container back to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-5 select-none relative pb-10">



      {/* 2. DYNAMIC SEGMENTED VIEWS: CASINO VS SPORTS */}
      <section className="space-y-4 pb-2 pt-2">
        {/* Dynamic Flash Bet placed overlay banner */}
        <AnimatePresence>
          {lobbyBetPlacedMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              className="p-4 bg-emerald-950/90 border border-emerald-500/40 rounded-2xl flex flex-col gap-1.5 shadow-[0_12px_24px_rgba(0,0,0,0.5)] relative select-none"
            >
              <div className="flex items-center gap-2 text-emerald-400 font-sans font-black text-[12px] uppercase tracking-wider">
                <Check className="w-4 h-4 text-emerald-400" /> PREDICTION CONFIRMED
              </div>
              <p className="text-[10.5px] text-zinc-100 font-medium font-sans leading-relaxed">
                {lobbyBetPlacedMessage}
              </p>
              <div className="absolute right-3 top-3 text-[10px] text-emerald-400 animate-pulse font-sans font-black">
                ₹ LIVE
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View 1: Classic casino games grid */}
        {lobbySubView === 'all_games' && (
          /* Game card grid: Equal spacing (20px), responsive 2-column mobile layout */
          <div className="grid grid-cols-2 min-[480px]:grid-cols-3 gap-5 py-1.5 animate-fadeIn">
              {filteredGames.map((game) => {
                // Get premium badge mappings
                const getGameBadge = (id: string, name: string) => {
                  const lowerId = id.toLowerCase();
                  const lowerName = name.toLowerCase();
                  if (lowerId.includes('aviator') || lowerName.includes('aviator')) {
                    return { icon: '✈', text: 'Aviator', color: 'text-red-500' };
                  }
                  if (lowerId.includes('patti') || lowerName.includes('patti')) {
                    return { icon: '♠', text: 'Teen Patti', color: 'text-amber-500' };
                  }
                  if (lowerId.includes('mine') || lowerName.includes('mine')) {
                    return { icon: '💎', text: 'Mines', color: 'text-cyan-400' };
                  }
                  if (lowerId.includes('slot') || lowerName.includes('slot')) {
                    return { icon: '🎰', text: 'Slots', color: 'text-fuchsia-400' };
                  }
                  if (lowerId.includes('roulette') || lowerName.includes('roulette')) {
                    return { icon: '🎲', text: 'Roulette', color: 'text-emerald-400' };
                  }
                  if (lowerId.includes('wingo') || lowerName.includes('wingo')) {
                    return { icon: '🚀', text: 'Wingo', color: 'text-blue-400' };
                  }
                  if (lowerId.includes('rose') || lowerName.includes('rose')) {
                    return { icon: '🌹', text: 'Rose', color: 'text-rose-500' };
                  }
                  return { icon: '🎮', text: name, color: 'text-[#39FF14]' };
                };

                const badge = getGameBadge(game.id, game.name);

                return (
                  <div
                    key={game.id}
                    className="group relative flex flex-col justify-between bg-[#07112A]/40 backdrop-blur-md rounded-[22px] overflow-hidden border border-[#39FF14]/15 hover:border-[#39FF14]/50 shadow-[0_12px_36px_rgba(4,11,29,0.7),_inset_0_1px_1px_rgba(255,255,255,0.05)] hover:shadow-[0_22px_45px_rgba(57,255,20,0.18),_0_0_30px_rgba(57,255,20,0.08)] transition-all duration-300 ease-out select-none hover:-translate-y-[6px] transform-gpu p-2.5 gap-3.5"
                  >
                    {/* Game Image Banner: height slightly increased, cinematic layout */}
                    <div className="relative h-[135px] bg-neutral-955 overflow-hidden rounded-[16px] border border-white/5">
                      {/* Premium Floating Badge (Top-Left) */}
                      <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-[14px] bg-black/60 backdrop-blur-md border border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.3)]">
                        <span className={`${badge.color} text-[11px] leading-none`}>{badge.icon}</span>
                        <span className="text-white text-[9.5px] font-black uppercase tracking-widest font-sans">{badge.text}</span>
                      </div>

                      <img
                        src={game.image}
                        alt={game.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {/* Vignette effect */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.5)_100%)] pointer-events-none" />
                      {/* Dark gradient overlay at bottom */}
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#07112A] via-[#07112A]/20 to-transparent pointer-events-none" />
                    </div>

                    {/* Play Button: Full-width premium button with glows, 18px radius, inner shadow */}
                    <button
                      onClick={() => {
                        playClick();
                        onSelectGame(game);
                      }}
                      onMouseEnter={() => playHover()}
                      className="w-full py-3.5 rounded-[18px] text-[11px] uppercase font-black tracking-[0.12em] text-black bg-gradient-to-r from-[#39FF14] to-[#00C853] hover:from-[#4dfc2d] hover:to-[#02db5c] flex items-center justify-center gap-1.5 cursor-pointer transition-all duration-300 border-none shadow-[inset_0_2px_4px_rgba(255,255,255,0.5),_0_6px_20px_rgba(57,255,20,0.35)] group-hover:shadow-[inset_0_2px_4px_rgba(255,255,255,0.6),_0_12px_28px_rgba(57,255,20,0.6)] active:scale-95 active:duration-75"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> PLAY LIVE
                    </button>
                  </div>
                );
              })}
            </div>
        )}

        {/* View 2: High-impact inline multiple matches list for sports betting */}
        {lobbySubView === 'sports_betting' && (
          <div className="space-y-3.5 animate-fadeIn">
            {/* Header with active counters */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
                <h3 className="font-orbitron font-extrabold text-[10px] tracking-widest text-white uppercase">
                  LIVE & UPCOMING prediction EVENTS
                </h3>
              </div>
              <span className="text-[8px] font-sans text-neutral-400 font-bold uppercase shrink-0">
                4 Matches Available
              </span>
            </div>

            {/* List of multiple matches */}
            <div className="space-y-3">
              {[
                {
                  id: 'match-1',
                  sport: 'Cricket',
                  league: 'ICC MEN\'S T20 WORLD CUP',
                  team1: 'India',
                  team1Flag: '🇮🇳',
                  team2: 'Australia',
                  team2Flag: '🇦🇺',
                  status: 'LIVE - OVER 18.2',
                  score: 'IND 172/4 v AUS 158/6',
                  odds1: 1.65,
                  oddsDraw: 4.20,
                  odds2: 2.20,
                  isLive: true,
                },
                {
                  id: 'match-2',
                  sport: 'Cricket',
                  league: 'BILATERAL ODI SERIES',
                  team1: 'England',
                  team1Flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
                  team2: 'West Indies',
                  team2Flag: '🌴',
                  status: 'EST. STARTS IN 15 MINS',
                  score: 'Live Booster: 1.85x Match Runs',
                  odds1: 1.80,
                  oddsDraw: 5.10,
                  odds2: 2.10,
                  isLive: false,
                },
                {
                  id: 'match-3',
                  sport: 'Soccer',
                  league: 'LA LIGA CHAMPIONSHIP',
                  team1: 'Real Madrid',
                  team1Flag: '🇪🇸',
                  team2: 'Barcelona',
                  team2Flag: '⚽',
                  status: 'LIVE - 72ND MIN',
                  score: 'RMA 2 - 1 BAR',
                  odds1: 1.95,
                  oddsDraw: 3.60,
                  odds2: 2.60,
                  isLive: true,
                },
                {
                  id: 'match-4',
                  sport: 'Soccer',
                  league: 'UEFA CHAMPIONS LEAGUE',
                  team1: 'Manchester City',
                  team1Flag: '🇬🇧',
                  team2: 'Paris SG',
                  team2Flag: '🇫🇷',
                  status: 'TONIGHT 23:30',
                  score: 'Pre-Match Stakes Open',
                  odds1: 1.55,
                  oddsDraw: 4.50,
                  odds2: 3.80,
                  isLive: false,
                }
              ].map((match) => {
                const isSelected = activeSelectMatch?.id === match.id;
                return (
                  <div
                    key={match.id}
                    className={`bg-gradient-to-b from-[#0B0F17] to-[#040B1D] rounded-2xl border ${
                      isSelected ? 'border-[#39FF14]/80 shadow-[0_0_15px_rgba(57,255,20,0.18)]' : 'border-[#39FF14]/15'
                    } overflow-hidden p-3.5 space-y-3 transition-all duration-200 select-none`}
                  >
                    {/* Header Row: League details */}
                    <div className="flex items-center justify-between text-[7px] tracking-wider uppercase font-extrabold text-neutral-400">
                      <span className="flex items-center gap-1">
                        <span className="text-glow-green">🏆</span> {match.league}
                      </span>
                      <span className={`px-2 py-0.5 rounded ${match.isLive ? 'bg-emerald-600/25 text-[#39FF14] animate-pulse border border-[#39FF14]/25' : 'bg-[#071A3D] text-amber-400 border border-amber-400/10'}`}>
                        {match.status}
                      </span>
                    </div>

                    {/* Match Body: Team Names and Live Scores */}
                    <div className="flex items-center justify-between py-1 border-b border-[#39FF14]/15">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{match.team1Flag}</span>
                        <span className="text-white font-sans font-black text-xs">{match.team1}</span>
                        <span className="text-[8px] text-neutral-500 font-black">v</span>
                        <span className="text-lg">{match.team2Flag}</span>
                        <span className="text-white font-sans font-black text-xs">{match.team2}</span>
                      </div>
                      <div className="font-sans text-[10px] font-extrabold text-neutral-200 text-right uppercase tracking-[0.05em] select-none">
                        {match.score}
                      </div>
                    </div>

                    {/* Betting Odds: 3 Buttons Row */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => {
                          playClick();
                          setActiveSelectMatch(match);
                          setSelectedOddType('team1');
                        }}
                        className={`py-2 px-1 rounded-xl text-center flex flex-col justify-center items-center gap-0.5 transition-all border cursor-pointer ${
                          isSelected && selectedOddType === 'team1'
                            ? 'bg-[#39FF14] border-[#7CFF4D] text-black shadow-md font-bold'
                            : 'bg-[#071A3D]/60 border-[#39FF14]/15 hover:border-[#39FF14]/30 text-white'
                        }`}
                      >
                        <span className="text-[7px] text-neutral-400 uppercase font-bold tracking-tight">1 ({match.team1})</span>
                        <span className="text-[12px] font-sans font-black font-rajdhani">{match.odds1.toFixed(2)}</span>
                      </button>

                      <button
                        onClick={() => {
                          playClick();
                          setActiveSelectMatch(match);
                          setSelectedOddType('draw');
                        }}
                        className={`py-2 px-1 rounded-xl text-center flex flex-col justify-center items-center gap-0.5 transition-all border cursor-pointer ${
                          isSelected && selectedOddType === 'draw'
                            ? 'bg-[#39FF14] border-[#7CFF4D] text-black shadow-md font-bold'
                            : 'bg-[#071A3D]/60 border-[#39FF14]/15 hover:border-[#39FF14]/30 text-white'
                        }`}
                      >
                        <span className="text-[7px] text-neutral-400 uppercase font-bold tracking-tight">Draw</span>
                        <span className="text-[12px] font-sans font-black font-rajdhani">{match.oddsDraw.toFixed(2)}</span>
                      </button>

                      <button
                        onClick={() => {
                          playClick();
                          setActiveSelectMatch(match);
                          setSelectedOddType('team2');
                        }}
                        className={`py-2 px-1 rounded-xl text-center flex flex-col justify-center items-center gap-0.5 transition-all border cursor-pointer ${
                          isSelected && selectedOddType === 'team2'
                            ? 'bg-[#39FF14] border-[#7CFF4D] text-black shadow-md font-bold'
                            : 'bg-[#071A3D]/60 border-[#39FF14]/15 hover:border-[#39FF14]/30 text-white'
                        }`}
                      >
                        <span className="text-[7px] text-neutral-400 uppercase font-bold tracking-tight">2 ({match.team2})</span>
                        <span className="text-[12px] font-sans font-black font-rajdhani">{match.odds2.toFixed(2)}</span>
                      </button>
                    </div>

                    {/* Expandable Bet Slip Input Form */}
                    {isSelected && selectedOddType && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-black/65 border border-[#39FF14]/20 rounded-xl p-3.5 space-y-3 mt-1"
                      >
                        {/* Selected Bet Header Label */}
                        <div className="flex items-center justify-between text-[10px] font-sans font-extrabold uppercase">
                          <span className="text-white">
                            Your Prediction Selection: &nbsp;
                            <span className="text-[#39FF14] text-glow-green font-black">
                              {selectedOddType === 'team1' ? match.team1 : selectedOddType === 'team2' ? match.team2 : 'Draw'}
                            </span>
                          </span>
                          <span className="text-zinc-400">
                            Odds: <span className="text-[#39FF14]">
                              {selectedOddType === 'team1' ? match.odds1 : selectedOddType === 'team2' ? match.odds2 : match.oddsDraw}
                            </span>
                          </span>
                        </div>

                        {/* Stake Amount Selector Preset Row */}
                        <div className="grid grid-cols-4 gap-1.5">
                          {['500', '1000', '2500', '5000'].map((preset) => (
                            <button
                              key={preset}
                              onClick={() => {
                                playClick();
                                setLobbyBetStake(preset);
                              }}
                              className={`py-1 text-[9.5px] font-bold rounded-lg border text-center transition-all cursor-pointer ${
                                lobbyBetStake === preset
                                  ? 'bg-[#39FF14] border-[#7CFF4D] text-black shadow'
                                  : 'bg-[#071A3D]/80 border-[#39FF14]/15 text-stone-300 hover:text-white'
                              }`}
                            >
                              ₹{preset}
                            </button>
                          ))}
                        </div>

                        {/* Custom / Numeric input */}
                        <div className="flex gap-2 items-center bg-[#040B1D] p-2 rounded-xl border border-[#39FF14]/20">
                          <span className="text-[#39FF14] text-[11px] font-extrabold pl-1 shrink-0">STAKE ₹</span>
                          <input
                            type="number"
                            min="10"
                            value={lobbyBetStake}
                            onChange={(e) => setLobbyBetStake(e.target.value)}
                            className="bg-transparent text-white font-rajdhani font-black text-sm w-full outline-none"
                          />
                        </div>

                        {/* Potential Earnings Display */}
                        <div className="flex items-center justify-between text-[10px] text-neutral-400 font-sans font-bold">
                          <span>Prospective payout:</span>
                          <span className="text-emerald-400 text-glow-emerald font-black">
                            ₹{formatBalance(Math.floor(Number(lobbyBetStake) * (selectedOddType === 'team1' ? match.odds1 : selectedOddType === 'team2' ? match.odds2 : match.oddsDraw)))}
                          </span>
                        </div>

                        {/* Submit Order buttons */}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              playClick();
                              setActiveSelectMatch(null);
                              setSelectedOddType(null);
                            }}
                            className="py-2 rounded-xl text-[9px] uppercase font-black tracking-wider text-neutral-400 hover:text-white bg-[#071A3D] border border-[#39FF14]/15 cursor-pointer text-center"
                          >
                            Cancel
                          </button>

                          <button
                            onClick={() => {
                              playClick();
                              const amount = Number(lobbyBetStake);
                              if (isNaN(amount) || amount <= 0) {
                                alert("Please enter a valid prediction wager amount.");
                                return;
                              }
                              if (user.walletBalance < amount) {
                                playClick();
                                alert(`Insufficient Bank balance! You possess ₹${formatBalance(user.walletBalance)}, but require ₹${formatBalance(amount)}. Please go to the Bank tab to top up!`);
                                return;
                              }

                              // Subtract from ledger balance
                              if (onUpdateUser) {
                                onUpdateUser({
                                  ...user,
                                  walletBalance: user.walletBalance - amount
                                });
                              }

                              const selectionLabel = selectedOddType === 'team1' ? match.team1 : selectedOddType === 'team2' ? match.team2 : 'Draw';
                              const activeOddsValue = selectedOddType === 'team1' ? match.odds1 : selectedOddType === 'team2' ? match.odds2 : match.oddsDraw;

                              // Ledger deposit withdrawal transactions
                              if (onAddTransaction) {
                                onAddTransaction({
                                  id: `tx-sports-${Date.now()}`,
                                  type: 'withdraw',
                                  amount: amount,
                                  timestamp: 'Just now',
                                  status: 'SUCCESS',
                                  description: `Sports Bet Placed: ${match.team1} v ${match.team2} (${selectionLabel} @ ${activeOddsValue.toFixed(2)})`
                                });
                              }

                              // Success banner
                              playWin();
                              setLobbyBetPlacedMessage(`Congratulations! ₹${formatBalance(amount)} has been secured on ${selectionLabel} of ${match.team1} v ${match.team2} at ${activeOddsValue.toFixed(2)}x leverage.`);
                              
                              // Clear active selection states
                              setActiveSelectMatch(null);
                              setSelectedOddType(null);

                              // Timeout alert clear
                              setTimeout(() => {
                                setLobbyBetPlacedMessage(null);
                              }, 6500);
                            }}
                            className="bg-gradient-to-b from-[#22C55E] to-[#15803D] hover:brightness-110 text-white border-b-2 border-[#14532D] text-[9.5px] uppercase font-black tracking-widest py-2 rounded-xl cursor-pointer text-center shadow-[0_3px_5px_rgba(34,197,94,0.18)]"
                          >
                            Place Bet
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Direct call to full sportsbook index */}
            {onEnterSportsbook && (
              <div
                onClick={() => {
                  playClick();
                  onEnterSportsbook();
                }}
                className="w-full py-2.5 rounded-xl border border-neutral-800 text-stone-300 font-sans text-[10px] font-extrabold uppercase tracking-widest transition-all hover:bg-neutral-900 active:scale-98 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Go to Dedicated Sportsbook <ExternalLink className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        )}
      </section>

      {/* FLOATING TOP UTILITIES OVERLAY ACTIONS ("TOP" button scroll overlay matching video bottom-right) */}
      <div className="fixed bottom-20 right-4 z-40 pointer-events-auto shrink-0 select-none animate-bounce">
        <button
          onClick={scrollToTop}
          className="w-10 h-10 rounded-full bg-gradient-to-b from-[#39FF14] via-[#7CFF4D] to-[#00C853] border border-white/20 flex flex-col items-center justify-center gap-[0.5px] text-black shadow-[0_5px_15px_rgba(57,255,20,0.35)] hover:scale-105 active:scale-95 transition-all cursor-pointer select-none font-bold"
          title="Return to top"
        >
          <span className="text-[11px] leading-none font-sans font-black uppercase tracking-tighter">▲</span>
          <span className="text-[7.5px] leading-none font-sans font-black uppercase tracking-widest">TOP</span>
        </button>
      </div>

    </div>
  );
}
