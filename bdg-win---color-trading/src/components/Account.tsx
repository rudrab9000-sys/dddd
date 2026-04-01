import React from "react";
import { 
  Wallet, ArrowUpCircle, ArrowDownCircle, ShieldCheck, 
  FileText, Repeat, FileDown, FileUp, 
  Mail, Gift, BarChart3, Globe, 
  Settings, ClipboardList, Megaphone, Headphones, BookOpen, Info, 
  Power, ChevronRight, RefreshCw, Copy
} from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

interface AccountProps {
  user: any;
  socket: any;
  userId: string;
}

export default function Account({ user, socket, userId }: AccountProps) {
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white pb-24">
      {/* Header Section */}
      <div className="p-6 flex items-start gap-4">
        <div className="w-16 h-16 rounded-full border-2 border-[#f9e29b] overflow-hidden shrink-0">
          <img 
            src="https://picsum.photos/seed/user123/200/200" 
            alt="Avatar" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold tracking-tight">MEMBERNNGKN4JI</h2>
            <Link to="/vip" className="bg-gradient-to-r from-gray-400 to-gray-600 px-2 py-0.5 rounded flex items-center gap-1">
              <ShieldCheck size={10} className="text-white" />
              <span className="text-[8px] font-black italic">VIP{user.vipLevel || 0}</span>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <div className="bg-[#2d2d2d] rounded-full px-3 py-0.5 flex items-center gap-2 border border-white/5">
              <span className="text-[10px] font-bold text-[#f9e29b]">UID</span>
              <span className="text-[10px] font-bold opacity-60">|</span>
              <span className="text-[10px] font-bold">223613</span>
              <button onClick={() => handleCopy("223613")} className="text-[#f9e29b]">
                <Copy size={10} />
              </button>
            </div>
          </div>
          <p className="text-[10px] text-white/40">Last login: 2026-03-31 18:05:14</p>
        </div>
      </div>

      {/* Balance Card */}
      <div className="px-4">
        <div className="bg-[#2d2d2d] rounded-3xl p-6 border border-white/5 shadow-xl">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-xs text-white/40 mb-1">Total balance</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black">₹{user.balance?.toFixed(2) || '0.00'}</span>
                <button className="text-white/40 active:rotate-180 transition-transform">
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>
            <Link to="/wallet" className="bg-gradient-to-r from-[#f9e29b] to-[#d4af37] text-black px-6 py-2 rounded-full font-bold text-sm shadow-lg shadow-gold/20">
              Enter wallet
            </Link>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <Link to="/wallet?type=deposit" className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                <ArrowUpCircle className="text-orange-400" />
              </div>
              <span className="text-[10px] font-bold opacity-80">Deposit</span>
            </Link>
            <Link to="/wallet?type=withdraw" className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                <ArrowDownCircle className="text-blue-400" />
              </div>
              <span className="text-[10px] font-bold opacity-80">Withdraw</span>
            </Link>
            <Link to="/vip" className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                <ShieldCheck className="text-emerald-400" />
              </div>
              <span className="text-[10px] font-bold opacity-80">VIP</span>
            </Link>
            <QuickAction icon={<Wallet className="text-red-400" />} label="ARWallet" />
          </div>
        </div>
      </div>

      {/* History Grid */}
      <div className="p-4 grid grid-cols-2 gap-3">
        <Link to="/wingo">
          <HistoryCard 
            icon={<FileText className="text-blue-400" />} 
            title="Game History" 
            subtitle="My game history" 
            bgColor="bg-blue-400/5"
          />
        </Link>
        <Link to="/wallet">
          <HistoryCard 
            icon={<Repeat className="text-emerald-400" />} 
            title="Transaction" 
            subtitle="My transaction history" 
            bgColor="bg-emerald-400/5"
          />
        </Link>
        <Link to="/wallet?type=deposit">
          <HistoryCard 
            icon={<FileDown className="text-red-400" />} 
            title="Deposit" 
            subtitle="My deposit history" 
            bgColor="bg-red-400/5"
          />
        </Link>
        <Link to="/wallet?type=withdraw">
          <HistoryCard 
            icon={<FileUp className="text-orange-400" />} 
            title="Withdraw" 
            subtitle="My withdraw history" 
            bgColor="bg-orange-400/5"
          />
        </Link>
      </div>

      {/* Menu List */}
      <div className="px-4 space-y-2">
        <div className="bg-[#2d2d2d] rounded-2xl overflow-hidden border border-white/5">
          <MenuItem icon={<Mail className="text-[#f9e29b]" />} label="Notification" />
          <Link to="/gift">
            <MenuItem icon={<Gift className="text-[#f9e29b]" />} label="Gifts" />
          </Link>
          <MenuItem icon={<BarChart3 className="text-[#f9e29b]" />} label="Game statistics" />
          <MenuItem icon={<Globe className="text-[#f9e29b]" />} label="Language" rightText="English" />
        </div>
      </div>

      {/* Service Center */}
      <div className="p-4 mt-2">
        <div className="bg-[#2d2d2d] rounded-3xl p-6 border border-white/5">
          <h3 className="text-sm font-bold mb-6 opacity-80">Service center</h3>
          <div className="grid grid-cols-3 gap-y-8">
            <ServiceIcon icon={<Settings />} label="Settings" />
            <ServiceIcon icon={<ClipboardList />} label="Feedback" />
            <ServiceIcon icon={<Megaphone />} label="Announcement" />
            <ServiceIcon icon={<Headphones />} label="Customer Service" />
            <ServiceIcon icon={<BookOpen />} label="Beginner's Guide" />
            <ServiceIcon icon={<Info />} label="About us" />
          </div>
        </div>
      </div>

      {/* Logout Button */}
      <div className="p-4">
        <button className="w-full py-3 rounded-full border border-[#f9e29b]/30 flex items-center justify-center gap-2 text-[#f9e29b] font-bold active:scale-95 transition-transform">
          <Power size={18} />
          Log out
        </button>
      </div>
    </div>
  );
}

function QuickAction({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
        {icon}
      </div>
      <span className="text-[10px] font-bold opacity-80">{label}</span>
    </div>
  );
}

function HistoryCard({ icon, title, subtitle, bgColor }: { icon: React.ReactNode, title: string, subtitle: string, bgColor: string }) {
  return (
    <div className={`p-4 rounded-2xl border border-white/5 flex items-center gap-3 ${bgColor}`}>
      <div className="w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <h4 className="text-xs font-bold truncate">{title}</h4>
        <p className="text-[8px] opacity-40 truncate">{subtitle}</p>
      </div>
    </div>
  );
}

function MenuItem({ icon, label, rightText }: { icon: React.ReactNode, label: string, rightText?: string }) {
  return (
    <div className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0">
      <div className="flex items-center gap-3">
        {icon}
        <span className="text-sm font-medium opacity-80">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {rightText && <span className="text-xs opacity-40">{rightText}</span>}
        <ChevronRight size={16} className="opacity-20" />
      </div>
    </div>
  );
}

function ServiceIcon({ icon, label }: { icon: React.ReactElement, label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="text-[#f9e29b] opacity-80">
        {React.cloneElement(icon, { size: 24 } as any)}
      </div>
      <span className="text-[10px] font-medium opacity-60 text-center leading-tight">{label}</span>
    </div>
  );
}
