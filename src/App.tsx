import { useState, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Game, UserProfile, Transaction } from './types';
import { INITIAL_GAMES, INITIAL_LEADERBOARD } from './data/mockData';

// Component Tabs
import LobbyTab from './components/LobbyTab';
import SportsBettingSection from './components/SportsBettingSection';
import LuckyWheelTab from './components/LuckyWheelTab';
import BankTab from './components/BankTab';
import ReferralTab from './components/ReferralTab';
import AccountTab from './components/AccountTab';
import GameSimulation from './components/GameSimulation';
import LoginGate from './components/LoginGate';
import AdminDashboard from './components/AdminDashboard';
import { 
  playClick, 
  playHover, 
  playWin, 
  setAmbientMuted, 
  unlockAudio, 
  getMutedStatus,
  setVolume,
  getVolume
} from './utils/audio';

// Lucide Icons
import {
  Wallet,
  PiggyBank,
  Gamepad2,
  HelpCircle,
  Settings,
  Bell,
  MessageCircle,
  Share2,
  CheckCircle,
  User,
  Info,
  LogOut,
  Loader2,
  Trophy,
  Compass,
  Coins,
  Volume2,
  VolumeX,
  Eye,
  EyeOff
} from 'lucide-react';

export default function App() {
  // Navigation tabs state
  const [activeTab, setActiveTab] = useState<'bank' | 'games' | 'wheel' | 'refer' | 'account'>('games');
  const [showAdminDashboard, setShowAdminDashboard] = useState<boolean>(false);
  const [gamesSubView, setGamesSubView] = useState<'lobby' | 'sports'>('lobby');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [bankPresetTab, setBankPresetTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volumeValue, setVolumeValue] = useState<number>(0.7);
  const [headerShowBalance, setHeaderShowBalance] = useState<boolean>(true);
  const [scrolledPastHero, setScrolledPastHero] = useState<boolean>(true);
  
  // Login Gate State Check
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('tenzo_bet_logged_in') === 'true';
  });
  
  // High fidelity user state
  const [user, setUser] = useState<UserProfile>(() => {
    // Attempt local storage cache
    const cached = localStorage.getItem('tenzo_bet_user');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Fallback
      }
    }
    return {
      username: 'HighRoller777',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      vipLevel: 1,
      vipExp: 220,
      vipExpMax: 1000,
      walletBalance: 125000,
      bonusBalance: 1200,
      totalReferralEarning: 24500,
      totalDeposited: 150000,
      totalWithdrawn: 49500,
      referralCode: 'TENZO_ROYAL_77',
      dailyStreak: 3,
      checkedInToday: false,
      balanceVersion: 0
    };
  });

  // Favorite games tracking
  const [favorites, setFavorites] = useState<string[]>(['aviator', 'roulette']);

  // Dynamic ledger actions
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    return [
      {
        id: 'tx-1',
        type: 'deposit',
        amount: 50000,
        timestamp: '11:45 AM',
        status: 'SUCCESS',
        description: 'Instant UPI Deposit received'
      },
      {
        id: 'tx-2',
        type: 'win',
        amount: 14200,
        timestamp: '11:02 AM',
        status: 'SUCCESS',
        description: 'Fortune hand won on Aviator'
      },
      {
        id: 'tx-3',
        type: 'withdraw',
        amount: 12000,
        timestamp: 'Yesterday',
        status: 'SUCCESS',
        description: 'IMPS Vault payout completed'
      }
    ];
  });

  // Unique Unified Data & Settlement accounts synchronized for all pages
  const [sharedBanks, setSharedBanks] = useState<any[]>(() => {
    const saved = localStorage.getItem('tenzo_saved_bank_accounts') || localStorage.getItem('tenzo_linked_banks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((item: any) => ({
          id: item.id,
          bankName: item.bankName,
          accountNumber: item.accountNumber || item.number || '',
          number: item.number || item.accountNumber || '',
          holderName: item.holderName || item.holder || '',
          holder: item.holder || item.holderName || '',
          ifscCode: item.ifscCode || item.ifsc || '',
          ifsc: item.ifsc || item.ifscCode || '',
          isDefault: item.isDefault || item.isPrimary || false,
          isPrimary: item.isPrimary || item.isDefault || false
        }));
      } catch (e) {}
    }
    return [
      {
        id: 'bank-1',
        bankName: 'HDFC BANK',
        accountNumber: '5010048192811',
        number: '5010048192811',
        holderName: 'Debupam Gogoi',
        holder: 'Debupam Gogoi',
        ifscCode: 'HDFC0001234',
        ifsc: 'HDFC0001234',
        isDefault: true,
        isPrimary: true
      }
    ];
  });

  const [sharedUpis, setSharedUpis] = useState<any[]>(() => {
    const saved = localStorage.getItem('tenzo_saved_upi_accounts') || localStorage.getItem('tenzo_linked_upis');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((item: any) => ({
          id: item.id,
          nickname: item.nickname || 'Primary UPI',
          upiId: item.upiId || item.vpa || '',
          vpa: item.vpa || item.upiId || '',
          isDefault: item.isDefault || item.isPrimary || false,
          isPrimary: item.isPrimary || item.isDefault || false
        }));
      } catch (e) {}
    }
    return [
      { id: 'upi-1', nickname: 'Primary UPI', upiId: 'debupam7@okaxis', vpa: 'debupam7@okaxis', isDefault: true, isPrimary: true },
      { id: 'upi-2', nickname: 'Paytm UPI', upiId: 'debupam@paytm', vpa: 'debupam@paytm', isDefault: false, isPrimary: false }
    ];
  });

  // Cross-Tab/Screen Persistent settlement configurations
  useEffect(() => {
    const serialized = JSON.stringify(sharedBanks);
    localStorage.setItem('tenzo_saved_bank_accounts', serialized);
    localStorage.setItem('tenzo_linked_banks', serialized);
  }, [sharedBanks]);

  useEffect(() => {
    const serialized = JSON.stringify(sharedUpis);
    localStorage.setItem('tenzo_saved_upi_accounts', serialized);
    localStorage.setItem('tenzo_linked_upis', serialized);
  }, [sharedUpis]);

  // Active game overlay state
  const [activePlayGame, setActivePlayGame] = useState<Game | null>(null);

  // High fidelity 3D Loading Game states (4-second smooth progress animation)
  const [loadingGame, setLoadingGame] = useState<Game | null>(null);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);

  // Settings structure synchronized from server db
  const [globalSettings, setGlobalSettings] = useState<any>({
    referral_commission_percentage: 10,
    automatic_deposit_approval: false,
    hero_poster_url: '',
    hero_heading: '🔥 Tenzo VIP Mega Booster',
    hero_subheading: 'Earn 200% match bonus on your next UPI deposit today!',
    hero_cta_type: 'deposit'
  });

  // Miscellaneous modal states
  const [showSupport, setShowSupport] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'agent'; text: string }[]>([
    { sender: 'agent', text: 'Welcome to Tenzo VIP Concierge! How can we assist your cashouts or deposits today?' }
  ]);

  const [showNotification, setShowNotification] = useState<boolean>(false);

  const [balanceChange, setBalanceChange] = useState<{ type: 'increase' | 'decrease'; diff: number } | null>(null);
  const prevBalanceRef = useRef<number>(user.walletBalance);

  useEffect(() => {
    if (prevBalanceRef.current !== user.walletBalance) {
      const diff = user.walletBalance - prevBalanceRef.current;
      if (diff > 0) {
        setBalanceChange({ type: 'increase', diff });
      } else if (diff < 0) {
        setBalanceChange({ type: 'decrease', diff: Math.abs(diff) });
      }
      prevBalanceRef.current = user.walletBalance;

      const timer = setTimeout(() => {
        setBalanceChange(null);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [user.walletBalance]);

  const lastLocalUpdateRef = useRef<number>(0);

  // Cache user data
  useEffect(() => {
    localStorage.setItem('tenzo_bet_user', JSON.stringify(user));
  }, [user]);

  // Real-time synchronization loop with db.json
  useEffect(() => {
    let active = true;
    const syncWithBackend = async () => {
      try {
        const res = await fetch('/api/db');
        if (!res.ok) return;
        const data = await res.json();
        if (data.status === 'ok' && active) {
          if (data.db.global_settings) {
            setGlobalSettings(data.db.global_settings);
          }
          const dbUsers = data.db.users || [];
          // Search for 'HighRoller777' or matching current user
          const matchedDBUser = dbUsers.find((u: any) => u.username === user.username);
          if (matchedDBUser) {
            setUser((prev) => {
              const currentVer = prev.balanceVersion || 0;
              const incomingVer = matchedDBUser.balance_version || 0;

              // Only accept wallet/bonus balance from server if the server has processed
              // the latest state or has external edits (e.g. approved depositor / admin overrides)
              const isDatabaseNewerOrEqual = incomingVer >= currentVer;

              return {
                ...prev,
                walletBalance: isDatabaseNewerOrEqual ? matchedDBUser.balance : prev.walletBalance,
                bonusBalance: isDatabaseNewerOrEqual ? matchedDBUser.bonus_balance : prev.bonusBalance,
                balanceVersion: Math.max(currentVer, incomingVer),
                vipLevel: matchedDBUser.vip_level === 'Diamond' ? 5 : matchedDBUser.vip_level === 'Platinum' ? 4 : matchedDBUser.vip_level === 'Gold' ? 3 : matchedDBUser.vip_level === 'Silver' ? 2 : 1,
                referralCode: matchedDBUser.referral_code || prev.referralCode,
              };
            });
          }

          // Pull live transaction log entries for the connected user
          const dbDeposits = (data.db.deposits || [])
            .filter((d: any) => d.user_id === matchedDBUser?.user_id || d.username === user.username)
            .map((d: any, idx: number) => ({
              id: `db-dep-${idx}-${d.created_at}`,
              type: 'deposit' as const,
              amount: d.amount,
              timestamp: new Date(d.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: d.status,
              description: d.utr_number ? `UPI Reference: ${d.utr_number}` : `Instant Deposit: ${d.payment_method || 'UPI_AUTO'}`
            }));

          const dbWithdrawals = (data.db.withdrawals || [])
            .filter((w: any) => w.user_id === matchedDBUser?.user_id || w.username === user.username)
            .map((w: any, idx: number) => ({
              id: `db-wth-${idx}-${w.created_at}`,
              type: 'withdraw' as const,
              amount: w.amount,
              timestamp: new Date(w.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: w.status,
              description: `A/C release: ${w.account_number || w.upi_id || 'Transfer'}`
            }));

          // Merge them with initial ledger so experience is rich
          const mergedLogs = [...dbDeposits, ...dbWithdrawals];
          if (mergedLogs.length > 0) {
            setTransactions((prev) => {
              const nonDb = prev.filter(t => !t.id.startsWith('db-'));
              return [...mergedLogs, ...nonDb].slice(0, 30);
            });
          }
        }
      } catch (err) {
        console.warn("Lobby sync failed with database endpoint:", err);
      }
    };

    syncWithBackend();
    const poller = setInterval(syncWithBackend, 4000);
    return () => {
      active = false;
      clearInterval(poller);
    };
  }, [user.username]);

  // Handle auto-visibility of header control components depending on current view context
  useEffect(() => {
    if (activeTab !== 'games' || gamesSubView === 'sports') {
      setScrolledPastHero(true);
    } else {
      setScrolledPastHero(false);
    }
  }, [activeTab, gamesSubView]);

  // Synchronize audio state and listen for browser interaction gestures to unlock AudioContext
  useEffect(() => {
    setAmbientMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    setVolume(volumeValue);
  }, [volumeValue]);

  useEffect(() => {
    const handleGesture = () => {
      unlockAudio();
    };
    window.addEventListener('click', handleGesture);
    window.addEventListener('pointerdown', handleGesture);
    window.addEventListener('keydown', handleGesture);
    return () => {
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  const handleUpdateUser = async (updated: UserProfile) => {
    lastLocalUpdateRef.current = Date.now();

    // Calculate deltas relative to the user prop at the moment the child component called us
    const walletDelta = updated.walletBalance - user.walletBalance;
    const bonusDelta = updated.bonusBalance - user.bonusBalance;
    const vipExpDelta = (updated.vipExp || 0) - (user.vipExp || 0);
    const totalDepositedDelta = (updated.totalDeposited || 0) - (user.totalDeposited || 0);
    const totalWithdrawnDelta = (updated.totalWithdrawn || 0) - (user.totalWithdrawn || 0);

    setUser((prev) => {
      const nextVer = (prev.balanceVersion || 0) + 1;
      const newWalletBalance = Math.max(0, prev.walletBalance + walletDelta);
      const newBonusBalance = Math.max(0, prev.bonusBalance + bonusDelta);
      const newVipExp = Math.max(0, (prev.vipExp || 0) + vipExpDelta);
      const newTotalDeposited = Math.max(0, (prev.totalDeposited || 0) + totalDepositedDelta);
      const newTotalWithdrawn = Math.max(0, (prev.totalWithdrawn || 0) + totalWithdrawnDelta);

      // Simple level-up check if VIP Exp overflows max
      let newVipLevel = updated.vipLevel !== user.vipLevel ? updated.vipLevel : prev.vipLevel;
      let newVipExpMax = prev.vipExpMax || 1000;
      if (newVipExp >= newVipExpMax) {
        newVipLevel += 1;
        newVipExpMax = Math.floor(newVipExpMax * 1.5);
      }

      // Asynchronously trigger server side sync using exact generated version tag
      fetch('/api/client/update-balance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: prev.username,
          balance: newWalletBalance,
          bonusBalance: newBonusBalance,
          balanceVersion: nextVer
        })
      }).catch((err) => {
        console.warn("Failed to update database balance:", err);
      });

      return {
        ...prev,
        ...updated,
        walletBalance: newWalletBalance,
        bonusBalance: newBonusBalance,
        vipExp: newVipExp,
        vipExpMax: newVipExpMax,
        vipLevel: newVipLevel,
        totalDeposited: newTotalDeposited,
        totalWithdrawn: newTotalWithdrawn,
        balanceVersion: nextVer
      };
    });
  };

  const handleLogin = (username: string, avatar: string) => {
    setUser((prev) => ({
      ...prev,
      username,
      avatar
    }));
    setIsLoggedIn(true);
    localStorage.setItem('tenzo_bet_logged_in', 'true');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.setItem('tenzo_bet_logged_in', 'false');
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Pre-load loading screen with dynamic progress (exactly 4 seconds slow progress ticker)
  const handleSelectGame = (game: Game) => {
    setLoadingGame(game);
    setLoadingProgress(0);
    
    const duration = 4000; // 4000ms is exactly 4 seconds
    const intervalTime = 40; // update progress every 40ms 
    const totalSteps = duration / intervalTime; // 100 steps
    let step = 0;
    
    const timer = setInterval(() => {
      step++;
      const basePercentage = (step / totalSteps) * 100;
      
      // Add standard organic minor fluctuations so it behaves like a live connection
      const fluctuation = Math.sin(step * 0.1) * 1.2; 
      const currentVal = Math.min(100, Math.max(0, Math.round(basePercentage + fluctuation)));
      
      setLoadingProgress(currentVal);
      
      if (step >= totalSteps) {
        clearInterval(timer);
        setLoadingProgress(100);
        setTimeout(() => {
          setActivePlayGame(game);
          setLoadingGame(null);
          setLoadingProgress(0);
        }, 150); // Tiny smooth premium fade lag
      }
    }, intervalTime);
  };

  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions((prev) => [newTx, ...prev]);
  };

  // Support Chat simulator responses
  const handleSendChat = (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    const newMsgs = [...chatMessages, { sender: 'user' as const, text: userMsg }];
    setChatMessages(newMsgs);
    setChatInput('');

    setTimeout(() => {
      let automatedRes = "Our VIP desk represents 24/7 dedicated support. For manual sandboxed UPI validations, your payout typically settles on the ledger in under 5 minutes.";
      if (userMsg.toLowerCase().includes('withdraw') || userMsg.toLowerCase().includes('cash')) {
        automatedRes = "To withdraw, visit the Bank tab, choose your preferred IMPS/USDT method, input the amount and submit. Payouts complete swiftly.";
      } else if (userMsg.toLowerCase().includes('fail') || userMsg.toLowerCase().includes('error')) {
        automatedRes = "If a slot hand hits a networking bottleneck, the certified Provably Fair SHA-256 algorithm rolls back or auto-saves game states. Rest assured, your funds are safe!";
      }

      setChatMessages((prev) => [...prev, { sender: 'agent' as const, text: automatedRes }]);
    }, 1000);
  };

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const isSportsViewActive = activeTab === 'games' && gamesSubView === 'sports';

  return (
    <div className={`min-h-screen ${isSportsViewActive ? 'pb-16 bg-[#FAFAFA] text-[#111111]' : 'pb-28 bg-[#040B1D] text-white'} flex flex-col items-center select-none transition-colors duration-300`}>
      {/* Container sizing for Android viewport preview */}
      <div className={`w-full max-w-md min-h-screen ${isSportsViewActive ? 'bg-[#FAFAFA]' : 'bg-[#040B1D]'} flex flex-col relative overflow-hidden shadow-2xl transition-colors duration-300`}>
        
        {/* Absolute Background Glowing Gradients */}
        {!isSportsViewActive && (
          <>
            <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-[#071A3D] to-transparent pointer-events-none z-0" />
            <div className="absolute top-[20%] left-[-50px] w-48 h-48 bg-[#39FF14]/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-[20%] right-[-50px] w-48 h-48 bg-[#00C853]/5 rounded-full blur-3xl pointer-events-none" />
          </>
        )}

        {!isLoggedIn ? (
          <LoginGate onLogin={handleLogin} />
        ) : (
          <>
            {/* 1. STICKY / FIXED VIP HEADER WITH NEW PREMIUM THEME */}
            {!isSportsViewActive && (
              <header className="fixed top-0 inset-x-0 mx-auto w-full max-w-md z-40 bg-[#040B1D]/90 backdrop-blur-xl border-b border-[#39FF14]/15 px-3 py-2 flex items-center justify-between select-none shadow-[0_4px_30px_rgba(4,11,29,0.5)]">
                {/* Large TENZO BET logo */}
                <div className="flex items-center gap-2 select-none cursor-pointer" onClick={() => setActiveTab('games')}>
                  {/* Styled Slanted Modern TF Logo */}
                  <svg className="w-14 h-14 shrink-0 drop-shadow-[0_0_8px_rgba(57,255,20,0.6)]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Slanted Stylized T Part in Neon Gradient */}
                    <path 
                      d="M 22 20 H 95 L 91.5 34 H 54 L 42.5 80 H 26.5 L 38 34 H 18.5 L 20 28 H 58 L 59.5 24 H 21 L 22 20 Z" 
                      fill="url(#header-logo-grad-green)" 
                    />
                    {/* Slanted Stylized F Part in Clean White/Silver */}
                    <path 
                      d="M 60 38 H 87.5 L 85 48 H 68.5 L 60.5 80 H 49.5 Z" 
                      fill="url(#header-logo-grad-white)" 
                    />
                    <defs>
                      <linearGradient id="header-logo-grad-green" x1="20" y1="20" x2="95" y2="80" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#39FF14" />
                        <stop offset="1" stopColor="#00C853" />
                      </linearGradient>
                      <linearGradient id="header-logo-grad-white" x1="49.5" y1="38" x2="87.5" y2="80" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FFFFFF" />
                        <stop offset="1" stopColor="#E2E8F0" />
                      </linearGradient>
                    </defs>
                  </svg>
                  {/* White + Neon Green branding */}
                  <div className="flex flex-col justify-center">
                    <span className="font-sans font-black italic text-[18px] tracking-wider text-white leading-none">TENZO</span>
                    <span className="font-sans font-black italic text-[13px] tracking-widest text-[#39FF14] uppercase leading-none mt-0.5">BET</span>
                  </div>
                </div>
                
                {/* RIGHT: Combined Premium Wallet and Deposit Controls stacked vertically, keeping center empty */}
                <div className="flex flex-col items-stretch w-fit min-w-[135px] gap-1 select-none shrink-0">
                  {/* Premium Wallet Card with luxury dark-glass metallic design */}
                  <div className="relative flex items-center justify-between gap-2.5 bg-[#07112A]/90 border border-[#39FF14]/20 rounded-[10px] px-2.5 py-1 shadow-[0_4px_12px_rgba(0,0,0,0.4),_inset_0_1px_1px_rgba(255,255,255,0.05)] select-none shrink-0 w-full">
                    <Wallet className="w-3.5 h-3.5 text-[#39FF14] shrink-0 filter drop-shadow-[0_0_3px_rgba(57,255,20,0.5)]" />
                    
                    <AnimatePresence>
                      {balanceChange && headerShowBalance && (
                        <motion.span
                          initial={{ opacity: 0, y: 8, scale: 0.8 }}
                          animate={{ opacity: 1, y: -18, scale: 1.05 }}
                          exit={{ opacity: 0, y: -30, scale: 0.8 }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className={`absolute left-4 font-sans font-black text-[10px] pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] ${
                            balanceChange.type === 'increase' ? 'text-green-400' : 'text-red-400'
                          }`}
                        >
                          {balanceChange.type === 'increase' ? '+' : '-'}₹{balanceChange.diff.toLocaleString('en-IN')}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    <motion.span 
                      key={user.walletBalance}
                      animate={
                        balanceChange?.type === 'increase'
                          ? { scale: [1, 1.15, 1], color: ['#ffffff', '#39FF14', '#ffffff'] }
                          : balanceChange?.type === 'decrease'
                          ? { scale: [1, 1.15, 1], color: ['#ffffff', '#ff4d4d', '#ffffff'] }
                          : { scale: 1, color: '#ffffff' }
                      }
                      transition={{ duration: 0.6, ease: 'easeInOut' }}
                      className="font-sans font-black text-[11.5px] tracking-wide inline-block text-white"
                    >
                      {headerShowBalance ? formatBalance(user.walletBalance) : "₹ ••••••"}
                    </motion.span>
                    
                    <button
                      onClick={() => {
                        playClick();
                        setHeaderShowBalance(!headerShowBalance);
                      }}
                      className="text-stone-400 hover:text-[#39FF14] transition-colors cursor-pointer p-0.5 flex items-center justify-center border-0 bg-transparent shrink-0"
                      title={headerShowBalance ? "Hide Balance" : "Show Balance"}
                    >
                      {headerShowBalance ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    </button>
                  </div>

                  {/* Premium Cyber-Glow Deposit Button */}
                  <button
                    onClick={() => {
                      playClick();
                      setBankPresetTab('deposit');
                      setActiveTab('bank');
                    }}
                    className="bg-gradient-to-r from-[#39FF14] to-[#00963d] hover:from-[#4dfc2d] hover:to-[#00c853] hover:scale-[1.02] active:scale-95 text-black text-[10px] uppercase font-sans font-black italic px-3 py-1 rounded-[10px] border-none shadow-[0_3px_12px_rgba(57,255,20,0.3),_inset_0_1px_1px_rgba(255,255,255,0.4)] hover:shadow-[0_6px_18px_rgba(57,255,20,0.45),_inset_0_1px_1px_rgba(255,255,255,0.5)] transition-all duration-300 cursor-pointer flex items-center justify-center gap-1 shrink-0 transform-gpu w-full"
                  >
                    <Coins className="w-3.5 h-3.5 text-black shrink-0" />
                    <span>Deposit</span>
                  </button>
                </div>
              </header>
            )}

        {/* 2. TAB VIEWS WRAPPER WITH MOTION TRANSITIONS */}
        <main 
          className={`flex-1 select-none relative z-10 overflow-y-auto w-full ${isSportsViewActive ? 'px-0 pt-0 pb-0' : `px-4 pt-[80px] ${activeTab === 'bank' ? 'pb-6' : 'pb-24'}`}`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.18 }}
              className="w-full"
            >
              {activeTab === 'games' && (
                gamesSubView === 'sports' ? (
                  <SportsBettingSection
                    user={user}
                    onUpdateUser={handleUpdateUser}
                    onAddTransaction={handleAddTransaction}
                    onOpenAviator={() => handleSelectGame(INITIAL_GAMES[0])}
                    onBackToLobby={() => setGamesSubView('lobby')}
                    onNavigateBank={(tab) => {
                      setBankPresetTab(tab);
                      setActiveTab('bank');
                    }}
                    bankAccounts={sharedBanks}
                    onUpdateBankAccounts={setSharedBanks}
                    upiAccounts={sharedUpis}
                    onUpdateUpiAccounts={setSharedUpis}
                  />
                ) : (
                  <LobbyTab
                    games={INITIAL_GAMES}
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                    onSelectGame={handleSelectGame}
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    user={user}
                    onUpdateUser={handleUpdateUser}
                    onAddTransaction={handleAddTransaction}
                    onNavigateBank={(tab) => {
                      setBankPresetTab(tab);
                      setActiveTab('bank');
                    }}
                    transactions={transactions}
                    onEnterSportsbook={() => setGamesSubView('sports')}
                    globalSettings={globalSettings}
                  />
                )
              )}

              {activeTab === 'bank' && (
                <BankTab
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                  defaultTab={bankPresetTab}
                  onBack={() => setActiveTab('games')}
                  bankAccounts={sharedBanks}
                  onUpdateBankAccounts={setSharedBanks}
                  upiAccounts={sharedUpis}
                  onUpdateUpiAccounts={setSharedUpis}
                />
              )}

              {activeTab === 'wheel' && (
                <LuckyWheelTab
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  onAddTransaction={handleAddTransaction}
                />
              )}

              {activeTab === 'refer' && (
                <ReferralTab
                  user={user}
                  leaderboard={INITIAL_LEADERBOARD}
                  onUpdateUser={handleUpdateUser}
                  onAddTransaction={handleAddTransaction}
                />
              )}

              {activeTab === 'account' && (
                <AccountTab
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  onAddTransaction={handleAddTransaction}
                  onLogout={handleLogout}
                  onOpenAdmin={() => {
                    playClick();
                    setShowAdminDashboard(true);
                  }}
                  onNavigate={(tab, subTab) => {
                    playClick();
                    setActiveTab(tab);
                    if (subTab) {
                      setBankPresetTab(subTab);
                    }
                  }}
                  bankAccounts={sharedBanks}
                  onUpdateBankAccounts={setSharedBanks}
                  upiAccounts={sharedUpis}
                  onUpdateUpiAccounts={setSharedUpis}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* 3. PREMIUM MINIMALIST STICKY NAVIGATION FOOTER */}
        {!isSportsViewActive && activeTab !== 'bank' && (
          <nav className="fixed bottom-0 inset-x-0 mx-auto w-full max-w-md z-40 bg-[#071A3D]/95 backdrop-blur-2xl border-t border-[#39FF14]/15 px-3 py-2.5 flex items-center justify-between shadow-[0_-10px_30px_rgba(4,11,29,0.8)] h-16">
            {[
              { id: 'games', label: 'Games', icon: <Gamepad2 className="w-[19px] h-[19px]" /> },
              { id: 'sports', label: 'Sports', icon: <Trophy className="w-[18px] h-[18px]" /> },
              { id: 'wheel', label: 'Wheel', icon: <Compass className="w-[18px] h-[18px] animate-spin-slow" /> },
              { id: 'refer', label: 'Refer', icon: <Share2 className="w-[18px] h-[18px]" /> },
              { id: 'account', label: 'Account', icon: <User className="w-[18px] h-[18px]" /> }
            ].map((navItem) => {
              const isTabActive = navItem.id === 'sports'
                ? (activeTab === 'games' && gamesSubView === 'sports')
                : (navItem.id === 'games'
                  ? (activeTab === 'games' && gamesSubView === 'lobby')
                  : activeTab === navItem.id);
              return (
                <button
                  key={navItem.id}
                  onClick={() => {
                    playClick();
                    if (navItem.id === 'sports') {
                      setActiveTab('games');
                      setGamesSubView('sports');
                    } else if (navItem.id === 'games') {
                      setActiveTab('games');
                      setGamesSubView('lobby');
                      setSelectedCategory('all');
                    } else {
                      setActiveTab(navItem.id as any);
                    }
                  }}
                  onMouseEnter={() => playHover()}
                  className={`relative flex-1 flex flex-col items-center justify-center gap-1 py-1 transition-all duration-200 cursor-pointer ${
                    isTabActive
                      ? 'text-[#39FF14]'
                      : 'text-neutral-400/85 hover:text-stone-100'
                  }`}
                >
                  <div className="flex items-center justify-center">{navItem.icon}</div>
                  <span className={`font-sans text-[10px] tracking-wide transition-all ${isTabActive ? 'font-semibold' : 'font-normal'}`}>
                    {navItem.label}
                  </span>

                  {/* Micro indicator dot for active tab */}
                  {isTabActive && (
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#39FF14] shadow-[0_0_8px_#39FF14]" />
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* --- DYNAMIC MODALS --- */}

        {/* AA. Premium High Stakes 3D Loading Overlay */}
        <AnimatePresence>
          {loadingGame && (
            <div className="fixed inset-0 z-50 bg-[#040B1D] flex flex-col items-center justify-center overflow-x-hidden select-none font-sans text-white p-6">
              
              {/* Outer Glow container with elegant spacing */}
              <div className="relative flex flex-col items-center max-w-sm w-full space-y-8 text-center font-sans">
                
                {/* Clean, breathing backdrop glow */}
                <div className="absolute inset-y-[-40px] inset-x-[-40px] bg-[#39FF14]/5 rounded-full blur-3xl opacity-60 animate-pulse pointer-events-none" />

                {/* Game card wrapper frame: minimal, sleek */}
                <div className="relative w-40 h-40 rounded-2xl overflow-hidden border border-[#39FF14]/30 bg-[#0B0F17] shadow-[0_0_30px_rgba(57,255,20,0.15)] flex flex-col items-center justify-center select-none">
                  <img 
                    src={loadingGame.image} 
                    alt={loadingGame.name} 
                    className="w-full h-full object-cover filter brightness-90"
                  />
                  {/* Gentle shadow gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>

                {/* Minimal title centered */}
                <div className="space-y-1">
                  <h2 className="font-orbitron font-black text-2xl tracking-normal text-white uppercase">
                    {loadingGame.name}
                  </h2>
                  <p className="text-[10px] text-[#39FF14]/80 font-bold tracking-widest uppercase">
                    {loadingGame.category}
                  </p>
                </div>

                {/* Circular Loader and active percentage */}
                <div className="relative flex items-center justify-center w-24 h-24">
                  <svg className="absolute w-24 h-24 transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="38"
                      stroke="#071A3D"
                      strokeWidth="3.5"
                      fill="transparent"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="38"
                      stroke="#39FF14"
                      strokeWidth="4"
                      strokeDasharray={238}
                      strokeDashoffset={238 - (238 * loadingProgress) / 100}
                      fill="transparent"
                      strokeLinecap="round"
                      className="transition-all duration-100 ease-out filter drop-shadow-[0_0_6px_rgba(57,255,20,0.65)]"
                    />
                  </svg>
                  
                  <span className="font-rajdhani font-black text-2xl text-white tracking-tighter block text-glow-red">
                    {loadingProgress}%
                  </span>
                </div>

                {/* Simple loading step message */}
                <div className="w-full max-w-xs space-y-4">
                  <div className="h-4 overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.p 
                        key={
                          loadingProgress < 30 
                            ? 'L1' 
                            : loadingProgress < 70 
                              ? 'L2' 
                              : loadingProgress < 100 
                                ? 'L3' 
                                : 'L4'
                        }
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="text-[10px] text-neutral-300 tracking-wider uppercase font-semibold"
                      >
                        {loadingProgress < 30 && "Connecting secure server..."}
                        {loadingProgress >= 30 && loadingProgress < 70 && "Initializing game engine..."}
                        {loadingProgress >= 70 && loadingProgress < 100 && "Readying your desk..."}
                        {loadingProgress === 100 && "Launching game..."}
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  {/* Elegant matching sleek progress line */}
                  <div style={{ height: '0.3cm' }} className="w-full bg-[#071A3D] rounded-full overflow-hidden border border-[#39FF14]/20">
                    <div 
                      style={{ width: `${loadingProgress}%` }} 
                      className="h-full bg-gradient-to-r from-[#39FF14] to-[#00C853] transition-all duration-100 ease-out rounded-full shadow-[0_0_8px_rgba(57,255,20,0.5)]" 
                    />
                  </div>
                </div>

              </div>

            </div>
          )}
        </AnimatePresence>

        {/* A. Playable Game-Simulation Overlay */}
        <AnimatePresence>
          {activePlayGame && (
            <GameSimulation
              game={activePlayGame}
              user={user}
              onUpdateUser={handleUpdateUser}
              onAddTransaction={handleAddTransaction}
              onClose={() => setActivePlayGame(null)}
            />
          )}
        </AnimatePresence>

        {/* B. Secure VIP Support Modal */}
        <AnimatePresence>
          {showSupport && (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-md p-4">
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                className="w-full max-w-sm bg-[#0B0F17] rounded-2xl border border-[#39FF14]/25 shadow-2xl overflow-hidden flex flex-col h-[400px]"
              >
                <div className="bg-[#040B1D] p-4 flex items-center justify-between border-b border-[#39FF14]/15">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#39FF14] animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#39FF14] font-orbitron">
                      Tenzo Concierge (24/7)
                    </span>
                  </div>
                  <button 
                    onClick={() => setShowSupport(false)}
                    className="text-white/60 hover:text-white font-bold text-xs"
                  >
                    Close
                  </button>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs flex flex-col justify-end no-scrollbar">
                  {chatMessages.map((msg, index) => (
                    <div 
                      key={index} 
                      className={`max-w-[80%] p-2.5 rounded-xl text-left leading-normal ${
                        msg.sender === 'user' 
                          ? 'ml-auto bg-[#39FF14]/10 text-white border border-[#39FF14]/25' 
                          : 'mr-auto bg-black/45 text-white/80'
                      }`}
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendChat} className="p-3 bg-black/30 border-t border-white/5 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type your support ticket..."
                    className="flex-grow bg-[#040B1D] text-sm text-white rounded-lg px-3 py-2 border border-white/10 focus:outline-none focus:border-[#39FF14]"
                  />
                  <button type="submit" className="p-2 px-4 bg-gradient-to-r from-[#39FF14] to-[#00C853] text-black font-bold rounded-lg text-xs hover:brightness-110">
                    Send
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* C. Quick Notification Toast */}
        <AnimatePresence>
          {showNotification && (
            <div className="fixed top-16 inset-x-0 z-50 flex justify-center p-4">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-[#0B0F17] border border-[#39FF14]/40 p-4 rounded-xl shadow-lg max-w-xs text-xs space-y-1"
              >
                <div className="flex items-center gap-1.5 text-[#39FF14] font-bold uppercase tracking-wide">
                  <span>★</span> <span>Lobby Alerts</span>
                </div>
                <p className="text-white/80 leading-relaxed font-sans">
                  Daily streak multiplier resets on 12:00 AM UTC. Complete the 7-day streak calendar to unlock massive direct bonuses!
                </p>
                <button 
                  onClick={() => setShowNotification(false)}
                  className="text-[#39FF14] underline font-bold text-[10px] uppercase block text-right mt-1"
                >
                  Dismiss
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* D. Full Screen Admin Dashboard Portal Overlay */}
        <AnimatePresence>
          {showAdminDashboard && (
            <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden">
              <AdminDashboard onClose={() => setShowAdminDashboard(false)} />
            </div>
          )}
        </AnimatePresence>

          </>
        )}

      </div>
    </div>
  );
}
