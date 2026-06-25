import React, { useState, useEffect } from 'react';
import { UserProfile, LeaderboardEntry, Transaction } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Share2, 
  Users, 
  Send, 
  Award, 
  Gift, 
  Trophy, 
  Sparkles,
  Eye,
  EyeOff,
  Copy,
  Check,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  UserPlus,
  Coins,
  ArrowRight,
  UserCheck,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import { playClick, playHover, playWin } from '../utils/audio';

interface ReferralTabProps {
  user: UserProfile;
  leaderboard: LeaderboardEntry[];
  onUpdateUser: (updatedUser: UserProfile) => void;
  onAddTransaction: (tx: Transaction) => void;
}

export default function ReferralTab({ 
  user, 
  leaderboard, 
  onUpdateUser, 
  onAddTransaction 
}: ReferralTabProps) {
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [showEarnings, setShowEarnings] = useState<boolean>(true);
  const [isLeaderboardModalOpen, setIsLeaderboardModalOpen] = useState<boolean>(false);

  // Invite dynamic parameters
  const referralCode = user.referralCode || 'TENZO77';
  const referralLink = `https://tenzobet.com/register?ref=${referralCode}`;
  const customInviteMessage = `Hey! Join me on TENZO BET - the ultimate premium gaming guild. Live multipliers, zero delayed payouts, and 99% payout deal matches. Sign up using my link: ${referralLink} and immediately unlock VIP level status!`;

  const copyCodeToClipboard = () => {
    navigator.clipboard.writeText(referralCode);
    playClick();
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const copyLinkToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    playClick();
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const shareWhatsApp = () => {
    playClick();
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(customInviteMessage)}`;
    window.open(url, '_blank');
  };

  const shareTelegram = () => {
    playClick();
    const url = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(customInviteMessage)}`;
    window.open(url, '_blank');
  };

  // Simulate active signup workflow
  const triggerSimulatedSignup = () => {
    const rewards = [350, 500, 750, 1000];
    const baseReward = rewards[Math.floor(Math.random() * rewards.length)];

    playClick();
    
    // update user state
    const updated = {
      ...user,
      walletBalance: user.walletBalance + baseReward,
      totalReferralEarning: user.totalReferralEarning + baseReward,
      vipExp: Math.min(user.vipExp + 45, user.vipExpMax)
    };
    onUpdateUser(updated);

    // add ledger verification
    onAddTransaction({
      id: `ref-instant-${Date.now()}`,
      type: 'referral_bonus',
      amount: baseReward,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUCCESS',
      description: `Affiliate signup reward for player #TZ-${Math.floor(1000 + Math.random() * 9000)}`
    });

    playWin();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Particles animation helper state
  const [ambientParticles, setAmbientParticles] = useState<{ id: number; x: number; y: number; delay: number; size: number }[]>([]);

  useEffect(() => {
    const generated = Array.from({ length: 8 }).map((_, i) => ({
      id: i,
      x: Math.random() * 90 + 5,
      y: Math.random() * 85 + 5,
      delay: Math.random() * 3.5,
      size: Math.random() * 3 + 2
    }));
    setAmbientParticles(generated);
  }, []);

  return (
    <div className="relative font-sans text-white space-y-3.5 pb-20 select-none max-w-md mx-auto">
      {/* CSS Helper definitions */}
      <style>{`
        @keyframes driftParticle {
          0% { transform: translateY(0px) scale(0.9); opacity: 0.15; }
          50% { transform: translateY(-50px) scale(1.1); opacity: 0.55; }
          100% { transform: translateY(-100px) scale(0.9); opacity: 0.15; }
        }
        .text-glow-neon {
          text-shadow: 0 0 12px rgba(57, 255, 20, 0.45);
        }
        .bento-glow-green {
          box-shadow: 0 0 16px rgba(57, 255, 20, 0.05);
        }
        .animate-bounce-slow {
          animation: floatBox 5s ease-in-out infinite;
        }
        @keyframes floatBox {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
      `}</style>

      {/* Subtle Floating Ambient Neon Green Ground Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {ambientParticles.map((pt) => (
          <div
            key={pt.id}
            className="absolute rounded-full bg-[#39FF14] blur-[1px]"
            style={{
              left: `${pt.x}%`,
              top: `${pt.y}%`,
              width: `${pt.size}px`,
              height: `${pt.size}px`,
              animation: `driftParticle ${6 + pt.id}s infinite linear`,
              animationDelay: `${pt.delay}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-10 space-y-3.5 px-1">

        {/* ==================== 1. HERO SECTION & 3D GIFT BOX ==================== */}
        <div className="flex items-center justify-between gap-3 pt-1 pb-0.5">
          <div className="space-y-0.5 max-w-[72%]">
            <h1 className="font-sans font-black text-xl.5 tracking-wide text-white leading-tight">
              Referral Dashboard
            </h1>
            <p className="text-zinc-400 text-[11px] leading-tight">
              Invite friends and earn lifetime rewards.
            </p>
          </div>

          {/* Premium custom-drawn 3D gift box with metallic neon ribbons and coins */}
          <div className="relative w-15 h-15 bg-transparent shrink-0 flex items-center justify-center animate-bounce-slow">
            {/* Glossy Gift base lid */}
            <div className="absolute w-11 h-10 bg-gradient-to-tr from-[#071A3D] to-black rounded-lg border border-[#39FF14]/25 shadow-[0_4px_16px_rgba(57,255,20,0.25)] flex items-center justify-center z-10">
              {/* horizontal ribbon */}
              <div className="absolute left-0 right-0 h-1.5 bg-[#39FF14] shadow-[0_0_4px_rgba(57,255,20,0.6)]" />
              {/* vertical ribbon */}
              <div className="absolute top-0 bottom-0 w-1.5 bg-[#39FF14] shadow-[0_0_4px_rgba(57,255,20,0.6)]" />
            </div>
            
            {/* Ribbon bows left / right */}
            <div className="absolute top-1.5 left-3.5 w-4 h-3 rounded-full border border-[#39FF14] transform -rotate-[30deg] bg-gradient-to-tr from-[#39FF14]/40 to-[#040B1D]/60 shadow-[0_0_5px_rgba(57,255,20,0.4)] z-0" />
            <div className="absolute top-1.5 right-3.5 w-4 h-3 rounded-full border border-[#39FF14] transform rotate-[30deg] bg-gradient-to-tr from-[#39FF14]/40 to-[#040B1D]/60 shadow-[0_0_5px_rgba(57,255,20,0.4)] z-0" />
            
            {/* Center knot ribbon latch */}
            <div className="absolute top-1.5 w-2.5 h-2.5 rounded bg-[#39FF14] shadow z-20" />

            {/* Falling 3D coin representations behind and on left */}
            <div className="absolute -left-2 top-5 w-3.5 h-3.5 rounded-full bg-gradient-to-r from-emerald-600 to-[#39FF14] border border-black/30 shadow-[0_2px_4px_rgba(0,0,0,0.5)] flex items-center justify-center font-bold text-[7px] text-zinc-200 select-none">
              ₹
            </div>
            <div className="absolute -right-1 top-6 w-3 h-3 rounded-full bg-gradient-to-tr from-yellow-500 to-amber-500 border border-black/40 shadow flex items-center justify-center font-black text-[6px] text-black">
              ★
            </div>
          </div>
        </div>

        {/* ==================== 2. REFERRAL CODE CARD (SLIMMED) ==================== */}
        <div className="glass-panel p-3.5 rounded-[20px] border border-[#39FF14]/15 bg-[#071A3D]/80 space-y-3 shadow-[0_6px_20px_rgba(0,0,0,0.4)] bento-glow-green">
          <div>
            <span className="text-[8.5px] text-[#39FF14] font-black uppercase tracking-widest block mb-1">
              Your Referral Code
            </span>
            <div className="flex items-center justify-between gap-2.5 bg-[#090909] rounded-xl px-3.5 py-2.2 border border-white/5">
              <span className="font-sans font-black text-[16px] text-white tracking-wider">
                {referralCode}
              </span>
              <button
                onClick={copyCodeToClipboard}
                className="text-zinc-400 hover:text-white transition-all bg-white/5 p-1.5 rounded-lg cursor-pointer"
                title="Copy Code"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div>
            <span className="text-[8.5px] text-[#39FF14] font-black uppercase tracking-widest block mb-1">
              Your Personal Referral Link
            </span>
            <div className="relative flex items-center bg-[#090909] rounded-xl border border-white/5 px-3 py-2">
              <span className="font-mono text-[9px] text-zinc-400 truncate w-[85%]">
                {referralLink}
              </span>
              <button
                onClick={copyLinkToClipboard}
                className="absolute right-2 text-zinc-400 hover:text-white bg-white/5 p-1.5 rounded-lg transition-colors cursor-pointer"
                title="Copy Invite Link"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Social Share grid */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              onClick={shareWhatsApp}
              className="py-2.1 px-3 bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition-all rounded-xl font-sans font-extrabold text-[10px] text-white uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-950/20"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>
            <button
              onClick={shareTelegram}
              className="py-2.1 px-3 bg-blue-600 hover:bg-blue-500 active:scale-95 transition-all rounded-xl font-sans font-extrabold text-[10px] text-white uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-950/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Telegram</span>
            </button>
          </div>
        </div>

        {/* ==================== 3. EARNINGS CARD (SLIMMED) ==================== */}
        <div className="glass-panel p-3.5 rounded-[20px] border border-[#39FF14]/15 bg-gradient-to-br from-[#071A3D] to-[#040B1D] relative overflow-hidden bento-glow-green">
          <div className="absolute top-0 right-0 w-16 h-16 bg-[#39FF14]/5 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between gap-2.5 relative z-10">
            <div className="space-y-1">
              <div className="flex items-center gap-1">
                <span className="text-[8.5px] text-[#39FF14] font-black uppercase tracking-widest block">
                  Total Agent Earnings
                </span>
                <button
                  onClick={() => {
                    playClick();
                    setShowEarnings(!showEarnings);
                  }}
                  className="text-zinc-500 hover:text-stone-300 p-0.5 transition-colors cursor-pointer"
                >
                  {showEarnings ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                </button>
              </div>

              <div>
                <h2 className="font-sans font-black text-xl.5 text-white tracking-wide leading-none text-glow-neon shrink-0">
                  {showEarnings ? formatCurrency(user.totalReferralEarning) : "₹ ••••••"}
                </h2>
                <span className="text-[8.5px] text-zinc-500 mt-1 block uppercase font-mono tracking-wider">
                  Verified Lifetime Logs
                </span>
              </div>
            </div>

            {/* Side-card Pending Earnings (SLIMMED) */}
            <div className="bg-black/55 border border-white/5 px-2.5 py-1.8 rounded-xl shrink-0 flex items-center gap-2 min-w-[115px] justify-between relative">
              <div className="p-1 px-1.5 bg-[#39FF14]/10 border border-[#39FF14]/20 rounded-lg shrink-0">
                <Coins className="w-3 h-3 text-[#39FF14]" />
              </div>
              <div className="text-right flex-1 select-none">
                <span className="text-[7.5px] text-zinc-400 block uppercase font-bold leading-none mb-0.5">Pending Vault</span>
                <span className="font-sans font-extrabold text-[10px] text-white leading-none block">
                  {showEarnings ? formatCurrency(1250) : "₹ •••"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== 4. STATISTICS SECTION Grid (SLIMMED) ==================== */}
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { label: 'Total Referrals', val: '382', color: 'text-white' },
            { label: 'Active Members', val: '219', color: 'text-[#39FF14]' },
            { label: 'Total Deposits', val: '₹14.2L', color: 'text-white font-mono' },
            { label: 'Commission Tier', val: '25%', color: 'text-emerald-400 font-black' }
          ].map((st, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-black/45 border border-white/5 text-center min-h-[52px]"
            >
              <span className={`${st.color} font-sans font-black text-xs.5 tracking-wide leading-tight`}>
                {st.val}
              </span>
              <span className="text-[7px] text-zinc-500 font-bold uppercase tracking-wide block mt-0.5 leading-tight">
                {st.label}
              </span>
            </div>
          ))}
        </div>

        {/* ==================== 5. HOW IT WORKS (SLIMMED STEPPERS) ==================== */}
        <div className="glass-panel p-3.5 rounded-[20px] border border-white/5 bg-[#090909]/40 space-y-2.5">
          <span className="text-[8.5px] text-zinc-400 font-black uppercase tracking-widest block">
            Three Steps to Automatic Wealth
          </span>

          <div className="grid grid-cols-5 gap-0.5 items-center">
            {/* Step 1 */}
            <div className="col-span-1.5 flex flex-col items-center text-center space-y-1">
              <div className="p-1.5 bg-[#39FF14]/10 border border-[#39FF14]/20 rounded-full text-[#39FF14]">
                <Share2 className="w-3.5 h-3.5" />
              </div>
              <div className="leading-tight">
                <span className="text-[7px] text-[#39FF14] font-bold block mb-0.5">Step 1</span>
                <span className="text-[8.5px] font-semibold text-zinc-300">Share Code</span>
              </div>
            </div>

            {/* Stepper logic indicators */}
            <div className="col-span-0.25 flex items-center justify-center select-none text-zinc-600">
              <ArrowRight className="w-3 h-3 animate-pulse text-[#39FF14]/40" />
            </div>

            {/* Step 2 */}
            <div className="col-span-1.5 flex flex-col items-center text-center space-y-1">
              <div className="p-1.5 bg-[#ffd700]/10 border border-[#ffd700]/20 rounded-full text-yellow-500">
                <UserPlus className="w-3.5 h-3.5" />
              </div>
              <div className="leading-tight">
                <span className="text-[7px] text-yellow-500 font-bold block mb-0.5">Step 2</span>
                <span className="text-[8.5px] font-semibold text-zinc-300">User Signup</span>
              </div>
            </div>

            {/* Stepper logic indicators */}
            <div className="col-span-0.25 flex items-center justify-center select-none text-zinc-600">
              <ArrowRight className="w-3 h-3 animate-pulse text-yellow-500/30" />
            </div>

            {/* Step 3 */}
            <div className="col-span-1.5 flex flex-col items-center text-center space-y-1">
              <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400">
                <Coins className="w-3.5 h-3.5" />
              </div>
              <div className="leading-tight">
                <span className="text-[7px] text-emerald-400 font-bold block mb-0.5">Step 3</span>
                <span className="text-[8.5px] font-semibold text-zinc-300">Earn Daily</span>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== 6. BONUS CARD (SLIMMED) ==================== */}
        <div className="glass-panel p-3 rounded-[20px] border border-[#39FF14]/15 bg-[#071A3D]/40 relative overflow-hidden flex items-center justify-between gap-3 shadow-lg shadow-green-950/20 bento-glow-green">
          <div className="flex items-center gap-3 min-w-0">
            {/* Embedded illustrative 3D elements inside bonus tab */}
            <div className="relative w-10 h-10 bg-black/60 rounded-xl border border-[#39FF14]/15 shrink-0 flex items-center justify-center shadow">
              <Gift className="w-5 h-5 text-[#39FF14] transform rotate-[-6deg] animate-pulse" />
              <div className="absolute top-[-3px] right-[-1px] bg-[#39FF14] text-[6px] font-black text-black px-1.2 py-0.2 rounded-full shadow animate-pulse">
                NEW
              </div>
            </div>

            <div className="min-w-0 space-y-0.5">
              <h3 className="font-sans font-extrabold text-white text-[11.5px] block leading-tight">
                Invite more, earn more!
              </h3>
              <p className="text-[9px] text-zinc-400 leading-snug">
                Unlock higher commission tiers and gain lifetime rewards instantly.
              </p>
            </div>
          </div>

          <button
            onClick={copyLinkToClipboard}
            onMouseEnter={() => playHover()}
            className="px-3 py-2 shrink-0 rounded-xl bg-gradient-to-r from-[#39FF14] to-[#00C853] border border-[#39FF14]/30 text-black font-extrabold text-[9px] uppercase tracking-wider transition-all hover:shadow-[0_0_12px_rgba(57,255,20,0.35)] cursor-pointer active:scale-95 font-bold"
          >
            Invite Now 
          </button>
        </div>

        {/* Sandbox Simulation Trigger Block */}
        <div className="pt-1.5 flex items-center justify-center">
          <button
            onClick={triggerSimulatedSignup}
            onMouseEnter={() => playHover()}
            className="text-[9px] uppercase font-mono font-black py-2 px-4 rounded-xl border border-dashed border-[#39FF14]/25 bg-[#071A3D]/10 text-stone-400 hover:text-white hover:border-[#39FF14]/50 hover:bg-[#071A3D]/25 transition-all cursor-pointer flex items-center gap-1.2 active:scale-98"
          >
            <Sparkles className="w-3 h-3 text-[#39FF14] animate-pulse" />
            <span>Simulate Active Referral SignUp (+₹350 - ₹1,000)</span>
          </button>
        </div>

      </div>

      {/* ==================== INTERACTIVE VIEW ALL LEADERBOARD OVERLAY ==================== */}
      <AnimatePresence>
        {isLeaderboardModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-end justify-center"
            onClick={() => setIsLeaderboardModalOpen(false)}
          >
            <motion.div
              initial={{ translateY: "100%" }}
              animate={{ translateY: "0%" }}
              exit={{ translateY: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="w-full max-w-md bg-[#040B1D] border-t border-[#39FF14]/30 rounded-t-[30px] p-6 space-y-4 max-h-[85vh] overflow-y-auto relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Slip bar */}
              <div className="w-12 h-1.5 bg-zinc-800 rounded-full mx-auto mb-1" />

              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    <span>Agent Leaderboard</span>
                  </h2>
                  <p className="text-[10px] text-zinc-400 mt-0.5 leading-tight">Audit log representing the highest gross weekly earnings</p>
                </div>
                <button
                  onClick={() => setIsLeaderboardModalOpen(false)}
                  className="p-1.5 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 text-stone-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 pt-2.5 max-h-[480px] overflow-y-auto pr-1">
                {leaderboard.map((agent, index) => {
                  const medalLogo = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${agent.rank}`;
                  return (
                    <div 
                      key={agent.rank}
                      className="p-3 bg-[#071A3D] border border-[#39FF14]/10 rounded-xl flex items-center justify-between hover:border-[#39FF14]/20 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-sans font-black text-xs text-[#39FF14] w-6.5 text-center shrink-0">
                          {medalLogo}
                        </span>
                        <img 
                          src={agent.avatar} 
                          alt={agent.username}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover border border-white/10 shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="font-sans font-bold text-xs text-stone-200 block truncate leading-tight">{agent.username}</span>
                          <span className="text-[9px] text-zinc-500 font-mono block mt-0.5">{agent.totalReferrals} VIP network members</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[11px] text-[#39FF14] font-mono font-black block">{formatCurrency(agent.commission)}</span>
                        <span className="text-[8px] text-zinc-500 uppercase font-black tracking-wider leading-none block mt-0.5">COMMISSION</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => setIsLeaderboardModalOpen(false)}
                className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-zinc-400 hover:text-white text-[10px] font-bold uppercase tracking-widest text-center transition-colors cursor-pointer"
              >
                Close Agent Logs
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
