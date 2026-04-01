import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, History, Gift as GiftIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

interface GiftProps {
  user: any;
  socket: any;
  gameState: any;
}

export default function Gift({ user, socket, gameState }: GiftProps) {
  const [giftCode, setGiftCode] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    const handleResult = (data: any) => {
      if (data.type === 'gift_redeem') {
        setStatus('success');
        setMessage(`Success! You received ₹${data.amount}`);
        setTimeout(() => {
          setStatus('idle');
          setMessage("");
        }, 5000);
      } else if (data.type === 'gift_invalid') {
        setStatus('error');
        setMessage("Invalid gift code");
        setTimeout(() => setStatus('idle'), 3000);
      } else if (data.type === 'gift_already_used') {
        setStatus('error');
        setMessage("You have already used this code");
        setTimeout(() => setStatus('idle'), 3000);
      }
    };

    socket.on("transactionResult", handleResult);
    return () => {
      socket.off("transactionResult", handleResult);
    };
  }, [socket]);

  const handleReceive = () => {
    if (!giftCode.trim()) {
      setMessage("Please enter a gift code");
      setStatus('error');
      return;
    }
    
    setStatus('loading');
    socket.emit("redeemGift", { userId: user.id, code: giftCode.trim() });
    setGiftCode("");
  };

  const giftHistory = gameState?.giftHistory?.filter((h: any) => h.userId === user.id) || [];

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white pb-24">
      {/* Header */}
      <div className="bg-gradient-to-b from-[#f9e29b] to-[#d4af37] p-6 text-black rounded-b-[2rem] shadow-lg flex items-center gap-4">
        <Link to="/account" className="p-2 bg-black/10 rounded-full">
          <ChevronLeft size={20} />
        </Link>
        <h1 className="text-xl font-black">Gift</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Gift Input Card */}
        <div className="bg-[#2d2d2d] rounded-3xl p-6 border border-white/5 shadow-xl space-y-6">
          <div className="space-y-1">
            <p className="text-lg font-medium text-white/80">Hi</p>
            <p className="text-lg font-medium text-white/80">We have a gift for you</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-3">
              <label className="text-[#f9e29b] text-sm font-medium">Please enter the gift code below</label>
              <input 
                type="text" 
                value={giftCode}
                onChange={(e) => setGiftCode(e.target.value)}
                placeholder="Please enter gift code"
                className="w-full bg-[#1a1a1a] border border-white/5 rounded-full py-4 px-6 text-sm focus:outline-none focus:border-[#f9e29b] transition-colors"
              />
            </div>

            <button 
              disabled={status === 'loading'}
              onClick={handleReceive}
              className={`w-full py-4 bg-gradient-to-r from-[#f9e29b] to-[#d4af37] text-black rounded-full font-black text-lg shadow-xl shadow-gold/20 active:scale-95 transition-transform ${status === 'loading' ? 'opacity-50' : ''}`}
            >
              {status === 'loading' ? 'Processing...' : 'Receive'}
            </button>

            {message && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`text-center text-xs font-bold ${status === 'success' ? 'text-green-500' : 'text-[#f9e29b]'}`}
              >
                {message}
              </motion.p>
            )}
          </div>
        </div>

        {/* History Card */}
        <div className="bg-[#2d2d2d] rounded-3xl p-6 border border-white/5 shadow-xl min-h-[300px]">
          <div className="flex items-center gap-2 mb-8">
            <div className="bg-[#f9e29b] p-1 rounded-md">
              <History size={16} className="text-black" />
            </div>
            <h2 className="text-lg font-bold">History</h2>
          </div>

          {giftHistory.length > 0 ? (
            <div className="space-y-3">
              {giftHistory.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-[#1a1a1a] rounded-2xl border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#f9e29b]/10 flex items-center justify-center text-[#f9e29b]">
                      <GiftIcon size={20} />
                    </div>
                    <div>
                      <div className="font-bold text-sm">{item.code}</div>
                      <div className="text-[10px] opacity-40">{new Date(item.time).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="text-[#f9e29b] font-black">
                    +₹{item.amount.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 opacity-40">
              <div className="relative mb-4">
                <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center">
                  <GiftIcon size={64} className="text-white/20" />
                </div>
                <div className="absolute -bottom-2 -right-2 bg-[#f9e29b]/20 p-2 rounded-lg">
                  <History size={24} className="text-[#f9e29b]/40" />
                </div>
              </div>
              <p className="text-sm font-medium">No data</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
