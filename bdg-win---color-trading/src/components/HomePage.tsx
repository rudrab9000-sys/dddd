import React from "react";
import { Bell, ChevronRight, ChevronLeft, Volume2, Gamepad2, Crown, Rocket, Dice5, Dices, Fish, Home, Activity, Trophy, Wallet as WalletIcon, User } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

const categories = [
  { name: "Lobby", icon: <Gamepad2 size={24} />, active: true },
  { name: "Popular", icon: <Crown size={24} /> },
  { name: "Mini Game", icon: <Rocket size={24} /> },
  { name: "Lottery", icon: <Dice5 size={24} /> },
  { name: "Slots", icon: <Dices size={24} /> },
  { name: "Fishing", icon: <Fish size={24} /> },
];

const winners = [
  { id: "Mem***TDX", amount: "1,960.00", game: "5D", icon: "5D" },
  { id: "Mem***GPG", amount: "980.00", game: "5D", icon: "5D" },
  { id: "Mem***NRN", amount: "240.10", game: "Win Go", icon: "8" },
];

const recommendedGames = [
  { name: "AVIATOR", emoji: "🚀", color: "bg-gradient-to-br from-[#ff4b2b] to-[#ff416c]", shadow: "shadow-[0_0_20px_rgba(255,75,43,0.3)]" },
  { name: "Win Go", emoji: "🎰", color: "bg-gradient-to-br from-[#d4af37] to-[#f9e29b]", shadow: "shadow-[0_0_20px_rgba(212,175,55,0.3)]" },
  { name: "CHICKEN ROAD", emoji: "🐥", color: "bg-gradient-to-br from-[#e53935] to-[#b71c1c]", shadow: "shadow-[0_0_20px_rgba(229,57,53,0.3)]" },
];

export default function HomePage() {
  return (
    <div className="bg-[#1a1a1a] min-h-screen pb-24">
      {/* Announcement Bar */}
      <div className="bg-[#2d2d2d] px-4 py-2 flex items-center gap-2 text-[10px] text-[#f9e29b]">
        <Volume2 size={14} className="shrink-0" />
        <div className="flex-1 overflow-hidden">
          <div className="whitespace-nowrap animate-marquee">
            Welcome to TASHANWIN game platform, we will serve you wholeheartedly!
          </div>
        </div>
        <button className="bg-[#f9e29b] text-black px-3 py-0.5 rounded-full font-bold">Detail</button>
      </div>

      {/* Winning Information Carousel */}
      <div className="p-4">
        <div className="bg-[#2d2d2d] rounded-2xl p-4 relative overflow-hidden border border-white/5">
          <div className="flex items-center justify-center mb-4">
            <h3 className="text-[#f9e29b] font-bold text-sm tracking-widest uppercase">Winning information</h3>
          </div>
          
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {winners.map((winner, i) => (
              <div key={i} className="min-w-[120px] bg-[#1a1a1a] rounded-xl p-3 border border-white/5 flex flex-col items-center gap-1">
                <div className="relative w-12 h-12 mb-1">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full opacity-20 blur-sm" />
                  <div className="relative bg-[#2d2d2d] w-full h-full rounded-full flex items-center justify-center text-xs font-black text-white border border-white/10">
                    {winner.icon}
                  </div>
                </div>
                <span className="text-[8px] opacity-60">{winner.id}</span>
                <span className="text-[10px] font-bold text-[#f9e29b]">₹{winner.amount}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Navigation */}
      <div className="px-4 py-2 flex justify-between items-center gap-2 overflow-x-auto no-scrollbar">
        {categories.map((cat, i) => (
          <div key={cat.name} className="flex flex-col items-center gap-1 min-w-[60px]">
            <div className={`p-2 rounded-xl transition-colors ${cat.active ? 'text-[#f9e29b]' : 'text-white/40'}`}>
              {cat.icon}
            </div>
            <span className={`text-[9px] font-bold ${cat.active ? 'text-[#f9e29b]' : 'text-white/40'}`}>{cat.name}</span>
            {cat.active && <div className="w-6 h-1 bg-[#f9e29b] rounded-full mt-1" />}
          </div>
        ))}
      </div>

      {/* Recommended Games Section */}
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crown size={18} className="text-[#f9e29b]" />
            <h3 className="text-[#f9e29b] font-bold text-sm uppercase">Recommended Games</h3>
          </div>
          <div className="flex gap-2">
            <button className="bg-[#2d2d2d] p-1 rounded-lg text-white/40"><ChevronLeft size={16} /></button>
            <button className="bg-[#2d2d2d] p-1 rounded-lg text-white/40"><ChevronRight size={16} /></button>
            <button className="text-[#f9e29b] text-[10px] font-bold ml-2">Detail</button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {recommendedGames.map((game, i) => (
            <Link key={game.name} to={game.name === "Win Go" ? "/wingo" : "#"} className="flex flex-col gap-2">
              <div className={`${game.color} ${game.shadow} aspect-[3/4] rounded-2xl overflow-hidden relative border border-white/10 flex flex-col items-center justify-center gap-2 group active:scale-95 transition-transform`}>
                <div className="text-4xl drop-shadow-lg group-hover:scale-110 transition-transform duration-300">{game.emoji}</div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-2 left-0 right-0 text-center text-[9px] font-black tracking-tighter text-white uppercase">{game.name}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Floating Add to Desktop */}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50">
        <button className="bg-[#2d2d2d] border border-[#f9e29b]/30 px-4 py-2 rounded-full flex items-center gap-2 shadow-2xl backdrop-blur-md">
          <div className="w-6 h-6 bg-black rounded-lg flex items-center justify-center text-[10px] font-black text-[#f9e29b] border border-[#f9e29b]/20">T5</div>
          <span className="text-[10px] font-bold text-[#f9e29b]">Add to Desktop</span>
        </button>
      </div>
    </div>
  );
}
