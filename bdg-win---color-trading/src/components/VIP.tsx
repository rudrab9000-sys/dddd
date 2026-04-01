import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, ChevronLeft, Trophy, Star, Zap, Gift, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';

interface VIPProps {
  user: any;
}

const vipLevels = [
  { level: 0, required: 0, bonus: 0, rebate: 0.1 },
  { level: 1, required: 1000, bonus: 50, rebate: 0.2 },
  { level: 2, required: 5000, bonus: 200, rebate: 0.3 },
  { level: 3, required: 10000, bonus: 500, rebate: 0.4 },
  { level: 4, required: 50000, bonus: 2000, rebate: 0.5 },
  { level: 5, required: 100000, bonus: 5000, rebate: 0.6 },
];

export default function VIP({ user }: VIPProps) {
  const currentLevel = user.vipLevel || 0;
  const nextLevel = currentLevel < 5 ? currentLevel + 1 : 5;
  const progress = currentLevel < 5 
    ? (user.totalDeposit / vipLevels[nextLevel].required) * 100 
    : 100;

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white pb-24">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#f9e29b] to-[#d4af37] p-6 text-black rounded-b-[2rem] shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Crown size={120} />
        </div>
        <div className="flex items-center gap-4 mb-6">
          <Link to="/account" className="p-2 bg-black/10 rounded-full">
            <ChevronLeft size={20} />
          </Link>
          <h1 className="text-xl font-black">VIP Center</h1>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-black/20 flex items-center justify-center border-2 border-black/10">
            <ShieldCheck size={32} className="text-black" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black">VIP {currentLevel}</span>
              <div className="bg-black text-[#f9e29b] text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter">Current</div>
            </div>
            <p className="text-xs font-bold opacity-60">Total Deposit: ₹{user.totalDeposit?.toFixed(2) || '0.00'}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-black uppercase">
            <span>VIP {currentLevel}</span>
            <span>VIP {nextLevel}</span>
          </div>
          <div className="h-3 bg-black/10 rounded-full overflow-hidden border border-black/5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(progress, 100)}%` }}
              className="h-full bg-black"
            />
          </div>
          <p className="text-[10px] font-bold text-center opacity-60">
            {currentLevel < 5 
              ? `Deposit ₹${(vipLevels[nextLevel].required - user.totalDeposit).toFixed(2)} more to reach VIP ${nextLevel}`
              : "You have reached the maximum VIP level!"}
          </p>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* VIP Benefits */}
        <div className="grid grid-cols-2 gap-4">
          <BenefitCard 
            icon={<Gift className="text-[#f9e29b]" />} 
            title="Level Up Bonus" 
            value={`₹${vipLevels[currentLevel].bonus}`}
            desc="One-time reward"
          />
          <BenefitCard 
            icon={<Zap className="text-[#f9e29b]" />} 
            title="Bet Rebate" 
            value={`${vipLevels[currentLevel].rebate}%`}
            desc="Daily cashback"
          />
        </div>

        {/* VIP Levels List */}
        <div className="bg-[#2d2d2d] rounded-3xl border border-white/5 overflow-hidden shadow-xl">
          <div className="p-5 border-b border-white/5 flex items-center gap-2">
            <Trophy size={18} className="text-[#f9e29b]" />
            <h2 className="font-bold">VIP Privileges</h2>
          </div>
          <div className="divide-y divide-white/5">
            {vipLevels.map((v) => (
              <div key={v.level} className={`p-5 flex items-center justify-between transition-colors ${v.level === currentLevel ? "bg-[#f9e29b]/5" : ""}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${v.level <= currentLevel ? "bg-[#f9e29b] text-black" : "bg-white/5 text-white/20"}`}>
                    V{v.level}
                  </div>
                  <div>
                    <div className="font-bold text-sm">VIP {v.level}</div>
                    <div className="text-[10px] opacity-40">Required: ₹{v.required}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[#f9e29b] font-bold text-sm">₹{v.bonus} Bonus</div>
                  <div className="text-[10px] opacity-40">{v.rebate}% Rebate</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* VIP Rules */}
        <div className="bg-[#2d2d2d] rounded-3xl p-6 border border-white/5 space-y-4">
          <div className="flex items-center gap-2">
            <Star size={18} className="text-[#f9e29b]" />
            <h2 className="font-bold">VIP Rules</h2>
          </div>
          <ul className="space-y-3 text-xs text-white/60 leading-relaxed">
            <li className="flex gap-2">
              <span className="text-[#f9e29b]">•</span>
              <span>VIP levels are calculated based on your total cumulative deposits.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#f9e29b]">•</span>
              <span>Level up bonuses are credited instantly upon reaching a new level.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#f9e29b]">•</span>
              <span>Bet rebates are calculated daily based on your total turnover.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#f9e29b]">•</span>
              <span>VIP status is permanent and never expires.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function BenefitCard({ icon, title, value, desc }: { icon: React.ReactNode, title: string, value: string, desc: string }) {
  return (
    <div className="bg-[#2d2d2d] p-5 rounded-3xl border border-white/5 flex flex-col items-center text-center gap-2 shadow-lg">
      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-1">
        {icon}
      </div>
      <div className="text-[10px] font-bold opacity-40 uppercase tracking-wider">{title}</div>
      <div className="text-xl font-black text-[#f9e29b]">{value}</div>
      <div className="text-[9px] font-medium opacity-30">{desc}</div>
    </div>
  );
}
