import React, { useState } from 'react';
import { UserProfile, RewardItem } from '../types';
import { Trophy, Flame, Shield, Award, Sparkles, ShoppingBag, Coffee, ArrowRight, CheckCircle2, User, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GameTabProps {
  user: UserProfile;
  rewards: RewardItem[];
  leaderboard: { rank: number; name: string; points: number; level: number; avatar: string }[];
  onRedeemReward: (id: string) => Promise<void>;
}

export default function GameTab({
  user,
  rewards,
  leaderboard,
  onRedeemReward
}: GameTabProps) {
  const [successRedeem, setSuccessRedeem] = useState<string | null>(null);

  // Level progress bar calculations
  const nextLevelXpThreshold = user.level * 200;
  const currentXpInLevel = user.xp;
  const levelProgressPercent = Math.min(Math.round((currentXpInLevel / nextLevelXpThreshold) * 100), 100);

  const handleRedeemClick = async (reward: RewardItem) => {
    if (user.totalPoints < reward.pointsCost) {
      alert("Insufficient study reward points! Complete daily goals, finish assignments, or solve exam quizzes to earn points.");
      return;
    }

    await onRedeemReward(reward.id);
    setSuccessRedeem(reward.title);
    setTimeout(() => {
      setSuccessRedeem(null);
    }, 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      
      {/* LEFT 2/3: LEVEL METERS & REWARDS SHOP */}
      <div className="space-y-6 lg:col-span-2">
        
        {/* Level XP Banner */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
          <div className="flex justify-between items-start gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase text-emerald-500 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full">
                Rank Level: Master Scholar
              </span>
              <h3 className="text-xl font-display font-extrabold text-gray-950 dark:text-white mt-1">Level {user.level} Academics</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Complete curriculum study goals to level up and qualify for higher rewards.</p>
            </div>

            <div className="bg-orange-50 dark:bg-orange-950/40 px-3.5 py-2 rounded-2xl border border-orange-100 dark:border-orange-900/30 text-center shrink-0 flex items-center gap-2">
              <Flame className="w-5.5 h-5.5 text-orange-500 fill-orange-500" />
              <div>
                <span className="text-[10px] text-gray-400 block font-mono font-bold leading-none">STREAK</span>
                <span className="text-sm font-display font-extrabold text-orange-600 dark:text-orange-400">{user.streakDays} Days</span>
              </div>
            </div>
          </div>

          {/* XP Progress Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-mono text-gray-400 font-bold">
              <span>XP: {currentXpInLevel} / {nextLevelXpThreshold} XP</span>
              <span className="text-emerald-500">{levelProgressPercent}% to Lvl {user.level + 1}</span>
            </div>
            <div className="w-full bg-gray-100 dark:bg-gray-850 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-emerald-500 to-blue-500 h-full transition-all duration-300" 
                style={{ width: `${levelProgressPercent}%` }} 
              />
            </div>
          </div>
        </div>

        {/* Success Redemption Toast Alert */}
        <AnimatePresence>
          {successRedeem && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-400 dark:border-emerald-900 rounded-2xl flex items-center gap-2.5 text-emerald-800 dark:text-emerald-400 text-xs"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <div>
                <span className="font-bold block">Reward Voucher Claimed!</span>
                <p className="mt-0.5">You redeemed <span className="font-bold">"{successRedeem}"</span>! Copy of claim code sent to your email.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Rewards Store */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-md font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <ShoppingBag className="w-5.5 h-5.5 text-blue-500" />
                Voucher Rewards Store
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Exchange your hard-earned study points for local campus rewards.</p>
            </div>
            
            <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-100/50 dark:border-blue-900/30 px-3 py-1.5 rounded-xl">
              <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 font-bold block">Available Balance:</span>
              <span className="text-sm font-display font-extrabold text-blue-700 dark:text-blue-300">{user.totalPoints} pts</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rewards.map(item => {
              const canAfford = user.totalPoints >= item.pointsCost;

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-gray-900 rounded-2xl p-4.5 border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-bold text-gray-950 dark:text-white line-clamp-1">{item.title}</span>
                      <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
                        {item.pointsCost} pts
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">{item.description}</p>
                  </div>

                  <div className="flex justify-between items-center pt-2.5 border-t border-gray-50 dark:border-gray-850">
                    <span className="text-[9px] font-mono text-gray-400">Voucher coupon code</span>
                    <button
                      onClick={() => handleRedeemClick(item)}
                      className={`text-xs px-3.5 py-1.5 font-bold rounded-xl flex items-center gap-1 transition-all cursor-pointer ${
                        canAfford 
                          ? 'bg-blue-600 text-white hover:bg-blue-700' 
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-400 hover:opacity-80'
                      }`}
                    >
                      Redeem Reward
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* RIGHT 1/3: LEADERBOARDS */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-4">
        <div>
          <h3 className="font-display font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-5.5 h-5.5 text-blue-500" />
            Class Leaderboards
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Study along with your peers to score endorsements and stay competitive!</p>
        </div>

        <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
          {leaderboard.map(lead => {
            const isMe = lead.name === user.name;

            return (
              <div
                key={lead.rank}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                  isMe 
                    ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-400 dark:border-blue-900' 
                    : 'bg-gray-50/40 dark:bg-gray-950/10 border-gray-100 dark:border-gray-850'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Rank position */}
                  <span className={`w-5 text-center font-mono text-xs font-bold ${lead.rank === 1 ? 'text-yellow-500 font-extrabold text-sm' : lead.rank === 2 ? 'text-gray-400' : 'text-gray-400'}`}>
                    {lead.rank}
                  </span>

                  {/* Avatar image */}
                  <div className="w-7.5 h-7.5 rounded-full overflow-hidden border bg-gray-100">
                    <img src={lead.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  </div>

                  {/* Name detail */}
                  <div>
                    <div className="text-xs font-bold text-gray-850 dark:text-gray-200 flex items-center gap-1">
                      {lead.name}
                      {isMe && <span className="text-[8px] font-mono bg-blue-100 dark:bg-blue-950 text-blue-600 px-1 rounded uppercase">Me</span>}
                    </div>
                    <span className="text-[9px] text-gray-400 font-mono">Level {lead.level} Scholar</span>
                  </div>
                </div>

                {/* Score */}
                <span className="text-xs font-mono font-bold text-gray-700 dark:text-gray-300">
                  {lead.points} pts
                </span>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
