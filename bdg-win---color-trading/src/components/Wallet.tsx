import React, { useState } from "react";
import { Wallet as WalletIcon, ArrowUpCircle, ArrowDownCircle, History, ChevronLeft } from "lucide-react";
import { motion } from "motion/react";
import { Link, useLocation } from "react-router-dom";
import { soundManager } from "../lib/sounds";

interface WalletProps {
  user: any;
  socket: any;
  userId: string;
  gameState: any;
}

export default function Wallet({ user, socket, userId, gameState }: WalletProps) {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialType = queryParams.get('type') === 'withdraw' ? 'withdrawal' : 'deposit';

  const [amount, setAmount] = useState("");
  const [type, setType] = useState<'deposit' | 'withdrawal'>(initialType);
  const [message, setMessage] = useState("");
  const [depositFilter, setDepositFilter] = useState<'all' | 'approved' | 'rejected'>('all');
  const [withdrawalFilter, setWithdrawalFilter] = useState<'all' | 'approved' | 'rejected'>('all');
  const [activeTab, setActiveTab] = useState<'wallet' | 'history'>('wallet');

  const handleSubmit = () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setMessage("Please enter a valid amount");
      return;
    }

    if (type === 'withdrawal' && numAmount > user.balance) {
      setMessage("Insufficient balance for withdrawal");
      return;
    }

    socket.emit("submitRequest", { userId, type, amount: numAmount });
    setAmount("");
    setMessage(`Your ${type} request for ₹${numAmount} has been submitted!`);
    soundManager.play("bet");
    setTimeout(() => setMessage(""), 3000);
  };

  const userRequests = gameState?.requests?.filter((r: any) => r.userId === userId) || [];

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white pb-24">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#f9e29b] to-[#d4af37] p-6 text-black rounded-b-[2rem] shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <WalletIcon size={120} />
        </div>
        <div className="flex items-center gap-4 mb-6">
          <Link to="/account" className="p-2 bg-black/10 rounded-full">
            <ChevronLeft size={20} />
          </Link>
          <h1 className="text-xl font-black">Wallet</h1>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-black/20 flex items-center justify-center border-2 border-black/10">
            <WalletIcon size={32} className="text-black" />
          </div>
          <div>
            <p className="text-xs font-bold opacity-60 uppercase tracking-wider">Total Balance</p>
            <span className="text-3xl font-black">₹{user.balance?.toFixed(2) || '0.00'}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab('wallet')}
            className={`flex-1 py-3 rounded-2xl font-bold text-sm transition-all ${activeTab === 'wallet' ? 'bg-black text-[#f9e29b]' : 'bg-black/10 text-black'}`}
          >
            Wallet
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-3 rounded-2xl font-bold text-sm transition-all ${activeTab === 'history' ? 'bg-black text-[#f9e29b]' : 'bg-black/10 text-black'}`}
          >
            History
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {activeTab === 'wallet' ? (
          <>
            {/* Action Card */}
            <div className="bg-[#2d2d2d] rounded-3xl p-6 border border-white/5 shadow-xl space-y-6">
              <div className="flex p-1 bg-white/5 rounded-2xl">
                <button 
                  onClick={() => setType('deposit')}
                  className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${type === 'deposit' ? 'bg-[#f9e29b] text-black shadow-lg shadow-gold/20' : 'opacity-40'}`}
                >
                  <ArrowUpCircle size={18} />
                  Deposit
                </button>
                <button 
                  onClick={() => setType('withdrawal')}
                  className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${type === 'withdrawal' ? 'bg-[#f9e29b] text-black shadow-lg shadow-gold/20' : 'opacity-40'}`}
                >
                  <ArrowDownCircle size={18} />
                  Withdraw
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold opacity-40 uppercase tracking-widest ml-1">Amount (₹)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-black text-[#f9e29b]">₹</span>
                    <input 
                      type="number" 
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-10 pr-4 text-xl font-black focus:outline-none focus:border-[#f9e29b] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[100, 500, 1000, 5000].map((amt) => (
                    <button 
                      key={amt}
                      onClick={() => setAmount(amt.toString())}
                      className="py-2 bg-white/5 border border-white/5 rounded-xl text-xs font-bold hover:bg-[#f9e29b]/10 hover:border-[#f9e29b]/30 transition-all"
                    >
                      +₹{amt}
                    </button>
                  ))}
                </div>

                <button 
                  onClick={handleSubmit}
                  className="w-full py-4 bg-gradient-to-r from-[#f9e29b] to-[#d4af37] text-black rounded-2xl font-black text-lg shadow-xl shadow-gold/20 active:scale-95 transition-transform"
                >
                  {type === 'deposit' ? 'Confirm Deposit' : 'Confirm Withdrawal'}
                </button>

                {message && (
                  <motion.p 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`text-center text-sm font-bold ${message.includes("submitted") ? "text-green-500" : "text-red-500"}`}
                  >
                    {message}
                  </motion.p>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#2d2d2d] p-5 rounded-3xl border border-white/5 flex flex-col items-center text-center gap-2 shadow-lg">
                <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                  <ArrowUpCircle className="text-emerald-400" size={20} />
                </div>
                <div className="text-[10px] font-bold opacity-40 uppercase tracking-wider">Total Deposit</div>
                <div className="text-lg font-black">₹{user.totalDeposit?.toFixed(2) || '0.00'}</div>
              </div>
              <div className="bg-[#2d2d2d] p-5 rounded-3xl border border-white/5 flex flex-col items-center text-center gap-2 shadow-lg">
                <div className="w-10 h-10 rounded-xl bg-blue-400/10 flex items-center justify-center">
                  <History className="text-blue-400" size={20} />
                </div>
                <div className="text-[10px] font-bold opacity-40 uppercase tracking-wider">Total Bet</div>
                <div className="text-lg font-black">₹{user.totalBet?.toFixed(2) || '0.00'}</div>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-6">
            {/* Transaction History */}
            <div className="bg-[#2d2d2d] rounded-3xl border border-white/5 overflow-hidden shadow-xl">
              <div className="p-5 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History size={18} className="text-[#f9e29b]" />
                  <h2 className="font-bold">Recent Transactions</h2>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setDepositFilter('all')} className={`px-2 py-1 rounded text-[8px] font-black uppercase ${depositFilter === 'all' ? 'bg-[#f9e29b] text-black' : 'bg-white/5'}`}>All</button>
                  <button onClick={() => setDepositFilter('approved')} className={`px-2 py-1 rounded text-[8px] font-black uppercase ${depositFilter === 'approved' ? 'bg-emerald-400 text-black' : 'bg-white/5'}`}>Success</button>
                </div>
              </div>
              <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto no-scrollbar">
                {userRequests.length > 0 ? (
                  userRequests
                    .filter((req: any) => depositFilter === 'all' || req.status === depositFilter)
                    .map((req: any) => (
                    <div key={req.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-xs font-black ${req.type === 'deposit' ? 'text-emerald-400' : 'text-orange-400'}`}>
                          {req.type[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-xs capitalize">{req.type}</div>
                          <div className="text-[9px] opacity-40">{new Date(req.time).toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-black text-sm ${req.type === 'deposit' ? 'text-emerald-400' : 'text-orange-400'}`}>
                          {req.type === 'withdrawal' ? '-' : '+'}₹{req.amount.toFixed(2)}
                        </div>
                        <div className={`text-[8px] font-bold uppercase ${
                          req.status === 'approved' ? 'text-emerald-400' : 
                          req.status === 'rejected' ? 'text-red-400' : 'text-orange-400'
                        }`}>
                          {req.status}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-10 text-center opacity-20 italic text-sm">No transactions found</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
