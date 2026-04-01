import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Copy, Users, Trophy, Share2, ChevronRight, Gift, Info } from 'lucide-react';

interface PromotionProps {
  user: any;
  socket: any;
}

export default function Promotion({ user, socket }: PromotionProps) {
  const [referralInput, setReferralInput] = useState('');
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApplyCode = () => {
    if (!referralInput.trim()) return;
    socket.emit('applyReferralCode', { userId: user.id, code: referralInput.trim().toUpperCase() });
    setReferralInput('');
  };

  const invitationLink = `${window.location.origin}/register?invite=${user.referralCode}`;

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white pb-24">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#f9e29b] to-[#d4af37] p-6 text-black rounded-b-[2rem] shadow-lg">
        <h1 className="text-2xl font-black mb-1">Promotion</h1>
        <p className="text-sm font-bold opacity-80">Invite friends & earn rewards</p>
        
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="bg-black/10 backdrop-blur-md rounded-2xl p-4 border border-black/5">
            <div className="text-[10px] uppercase font-black opacity-60 mb-1">Total Bonus</div>
            <div className="text-xl font-black">₹{user.referralBonus?.toFixed(2) || '0.00'}</div>
          </div>
          <div className="bg-black/10 backdrop-blur-md rounded-2xl p-4 border border-black/5">
            <div className="text-[10px] uppercase font-black opacity-60 mb-1">Total Referrals</div>
            <div className="text-xl font-black">{user.referrals?.length || 0}</div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Referral Code Section */}
        <div className="bg-[#2d2d2d] rounded-2xl p-5 border border-white/5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-[#f9e29b]/10 flex items-center justify-center text-[#f9e29b]">
              <Gift size={18} />
            </div>
            <h2 className="font-bold">Your Referral Code</h2>
          </div>
          
          <div className="flex gap-2">
            <div className="flex-1 bg-black/20 rounded-xl p-4 font-mono text-xl tracking-widest text-center border border-white/5 text-[#f9e29b]">
              {user.referralCode || '------'}
            </div>
            <button 
              onClick={() => handleCopy(user.referralCode)}
              className="bg-[#f9e29b] text-black px-6 rounded-xl font-bold active:scale-95 transition-transform flex items-center gap-2"
            >
              <Copy size={18} />
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Invitation Link */}
        <div className="bg-[#2d2d2d] rounded-2xl p-5 border border-white/5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400">
                <Share2 size={18} />
              </div>
              <h2 className="font-bold">Invitation Link</h2>
            </div>
          </div>
          <div className="bg-black/20 rounded-xl p-3 text-xs text-white/40 break-all border border-white/5 mb-3">
            {invitationLink}
          </div>
          <button 
            onClick={() => handleCopy(invitationLink)}
            className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
          >
            <Copy size={16} />
            Copy Invitation Link
          </button>
        </div>

        {/* Apply Code */}
        {!user.referredBy && (
          <div className="bg-[#2d2d2d] rounded-2xl p-5 border border-white/5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-green-400">
                <ChevronRight size={18} />
              </div>
              <h2 className="font-bold">Enter Referral Code</h2>
            </div>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={referralInput}
                onChange={(e) => setReferralInput(e.target.value)}
                placeholder="Enter code here"
                className="flex-1 bg-black/20 rounded-xl px-4 py-3 border border-white/5 focus:border-[#f9e29b] outline-none transition-colors uppercase"
              />
              <button 
                onClick={handleApplyCode}
                className="bg-[#f9e29b] text-black px-6 rounded-xl font-bold active:scale-95 transition-transform"
              >
                Apply
              </button>
            </div>
            <p className="text-[10px] text-white/40 mt-3 flex items-center gap-1">
              <Info size={10} />
              Enter a friend's code to get ₹50 bonus instantly!
            </p>
          </div>
        )}

        {/* Rewards Info */}
        <div className="grid grid-cols-1 gap-4">
          <div className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 rounded-2xl p-5 border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400">
                <Users size={20} />
              </div>
              <div>
                <div className="font-bold">Invite Friends</div>
                <div className="text-xs text-white/40">Share your link or code</div>
              </div>
            </div>
            <div className="text-sm text-white/60 leading-relaxed">
              Earn ₹50 for every friend who joins using your referral code. Your friend also gets ₹50!
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-2xl p-5 border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400">
                <Trophy size={20} />
              </div>
              <div>
                <div className="font-bold">Commission</div>
                <div className="text-xs text-white/40">Earn from their bets</div>
              </div>
            </div>
            <div className="text-sm text-white/60 leading-relaxed">
              Get 0.5% commission on every bet placed by your referrals, credited daily to your wallet.
            </div>
          </div>
        </div>

        {/* Referral List (Simulated) */}
        <div className="bg-[#2d2d2d] rounded-2xl p-5 border border-white/5">
          <h2 className="font-bold mb-4">Recent Referrals</h2>
          {user.referrals && user.referrals.length > 0 ? (
            <div className="space-y-3">
              {user.referrals.map((refId: string, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-black/20 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold">
                      {refId.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-sm font-bold">{refId}</div>
                      <div className="text-[10px] text-white/40">Joined recently</div>
                    </div>
                  </div>
                  <div className="text-[#f9e29b] font-bold text-sm">+₹50.00</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-white/20">
              <Users size={40} className="mx-auto mb-2 opacity-10" />
              <p className="text-sm">No referrals yet. Start inviting!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
