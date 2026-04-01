import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Clock, History, User, Wallet as WalletIcon, ChevronLeft, Volume2, Info, Rocket, X } from "lucide-react";
import { Link } from "react-router-dom";

interface WinGoProps {
  gameState: any;
  user: any;
  onBet: (type: string, amount: number, mode: string) => void;
  lastRoundOutcome: any;
  setLastRoundOutcome: (val: any) => void;
}

const gameModes = [
  { id: "30sec", name: "WinGo", time: "30sec" },
  { id: "1min", name: "WinGo", time: "1 Min" },
  { id: "3min", name: "WinGo", time: "3 Min" },
  { id: "5min", name: "WinGo", time: "5 Min" },
];

const multiplierValues = [1, 5, 10, 20, 50, 100];

export default function WinGo({ gameState, user, onBet, lastRoundOutcome, setLastRoundOutcome }: WinGoProps) {
  const [selectedMode, setSelectedMode] = useState("30sec");
  const [selectedAmount, setSelectedAmount] = useState(10);
  const [selectedMultiplier, setSelectedMultiplier] = useState(1);
  const [showBetModal, setShowBetModal] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Game history");
  const [historyTypeFilter, setHistoryTypeFilter] = useState("All");
  const [historyStatusFilter, setHistoryStatusFilter] = useState("All");

  const currentModeState = gameState?.gameStates?.[selectedMode];

  const stats = React.useMemo(() => {
    const s = {
      missing: Array(10).fill(0),
      avgMissing: Array(10).fill(0),
      frequency: Array(10).fill(0),
      maxConsecutive: Array(10).fill(0),
    };

    if (!currentModeState?.history || currentModeState.history.length === 0) return s;

    // Frequency
    currentModeState.history.forEach((round: any) => {
      if (round.number !== undefined) s.frequency[round.number]++;
    });

    // Missing (Current gap)
    for (let i = 0; i < 10; i++) {
      const lastIndex = currentModeState.history.findIndex((r: any) => r.number === i);
      s.missing[i] = lastIndex === -1 ? currentModeState.history.length : lastIndex;
    }

    // Max Consecutive
    let currentNum = -1;
    let currentStreak = 0;
    currentModeState.history.forEach((round: any) => {
      if (round.number === currentNum) {
        currentStreak++;
      } else {
        if (currentNum !== -1) {
          s.maxConsecutive[currentNum] = Math.max(s.maxConsecutive[currentNum], currentStreak);
        }
        currentNum = round.number;
        currentStreak = 1;
      }
    });
    if (currentNum !== -1) {
      s.maxConsecutive[currentNum] = Math.max(s.maxConsecutive[currentNum], currentStreak);
    }

    // Avg Missing
    for (let i = 0; i < 10; i++) {
      if (s.frequency[i] > 0) {
        s.avgMissing[i] = Math.floor((currentModeState.history.length - s.frequency[i]) / s.frequency[i]);
      } else {
        s.avgMissing[i] = currentModeState.history.length;
      }
    }

    return s;
  }, [currentModeState?.history]);

  if (!gameState || !currentModeState) return <div className="p-10 text-center opacity-50">Connecting to game server...</div>;

  const handleBet = (type: string) => {
    setShowBetModal(type);
  };

  const confirmBet = () => {
    if (showBetModal) {
      onBet(showBetModal, selectedAmount * selectedMultiplier, selectedMode);
      setShowBetModal(null);
    }
  };

  const getNumberColor = (num: number) => {
    if (num === 0) return "bg-gradient-to-br from-violet-bet to-red-bet";
    if (num === 5) return "bg-gradient-to-br from-violet-bet to-green-bet";
    if ([1, 3, 7, 9].includes(num)) return "bg-green-bet";
    return "bg-red-bet";
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#1a1a1a] text-white">
      {/* Top Bar */}
      <div className="flex items-center justify-between p-4 bg-[#1a1a1a] sticky top-0 z-50">
        <Link to="/" className="p-1">
          <ChevronLeft size={24} />
        </Link>
        <h1 className="text-xl font-bold gold-text tracking-widest uppercase">BDG WIN</h1>
        <div className="flex gap-3">
          <Volume2 size={20} className="opacity-70" />
          <Info size={20} className="opacity-70" />
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Wallet Card */}
        <div className="bg-gradient-to-br from-[#333333] to-[#1a1a1a] rounded-3xl p-6 space-y-4 shadow-2xl border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full -mr-16 -mt-16 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-gold/5 rounded-full -ml-16 -mb-16 blur-3xl" />
          
          <div className="flex flex-col items-center space-y-1 relative z-10">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-black text-gold">₹{user.balance.toFixed(2)}</span>
              <button className="p-1 opacity-50 hover:opacity-100 transition-opacity">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>
              </button>
            </div>
            <div className="flex items-center gap-2 opacity-70">
              <WalletIcon size={16} className="text-gold" />
              <span className="text-sm font-medium">Wallet balance</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 relative z-10">
            <Link to="/wallet" className="bg-[#d93025] py-3 rounded-full text-center font-black text-sm shadow-lg shadow-red-900/20 active:scale-95 transition-transform">Withdraw</Link>
            <Link to="/wallet" className="bg-[#1e8e3e] py-3 rounded-full text-center font-black text-sm shadow-lg shadow-green-900/20 active:scale-95 transition-transform">Deposit</Link>
          </div>
        </div>

        {/* Announcement Bar */}
        <div className="bg-[#2a2418] border border-gold/20 rounded-xl p-2 flex items-center gap-3">
          <Volume2 size={18} className="text-gold shrink-0" />
          <div className="flex-1 overflow-hidden">
            <p className="text-[11px] font-medium text-gold/90 whitespace-nowrap animate-marquee">
              Welcome to BDG WIN game platform. High winnings, fast withdrawals!
            </p>
          </div>
          <button className="bg-gold text-black text-[10px] font-bold px-3 py-1 rounded-lg shrink-0">Detail</button>
        </div>

        {/* Game Mode Selection */}
        <div className="bg-card-dark/50 rounded-2xl p-2 grid grid-cols-4 gap-2 border border-white/5">
          {gameModes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setSelectedMode(mode.id)}
              className={`flex flex-col items-center justify-center py-3 rounded-2xl transition-all relative ${
                selectedMode === mode.id 
                  ? "bg-gradient-to-b from-[#f9e29c] to-[#d4af37] text-black font-bold shadow-xl" 
                  : "text-white/40"
              }`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-1 ${selectedMode === mode.id ? "bg-white/30" : "bg-white/5"}`}>
                <Clock size={20} />
              </div>
              <span className="text-[9px] leading-tight text-center">{mode.name}</span>
              <span className="text-[9px] leading-tight text-center">{mode.time}</span>
            </button>
          ))}
        </div>

        {/* Ticket Timer Box */}
        <div className="bg-gradient-to-r from-[#f9e29c] to-[#d4af37] rounded-2xl flex text-black relative overflow-hidden shadow-xl min-h-[120px]">
          {/* Left Side */}
          <div className="flex-1 p-4 flex flex-col justify-between border-r border-dashed border-black/20">
            <button className="flex items-center gap-2 bg-black/10 px-3 py-1 rounded-full w-fit">
              <History size={14} />
              <span className="text-[11px] font-bold">How to play</span>
            </button>
            
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase opacity-70">WinGo {gameModes.find(m => m.id === selectedMode)?.time}</p>
              <div className="flex gap-1">
                {currentModeState.history.slice(0, 5).map((round: any, i: number) => (
                  <div key={i} className={`w-7 h-7 rounded-full border border-white/20 flex items-center justify-center text-[11px] font-black text-white shadow-lg relative overflow-hidden ${
                    round.colors.includes("violet") ? "bg-gradient-to-br from-violet-bet to-red-bet" : 
                    round.colors.includes("green") ? "bg-green-bet" : "bg-red-bet"
                  }`}>
                    <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20 rounded-t-full" />
                    <span className="relative z-10">{round.number}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side */}
          <div className="w-[45%] p-4 flex flex-col items-end justify-between">
            <p className="text-[11px] font-bold opacity-80 uppercase">Time remaining</p>
            
            <div className="flex gap-1 items-center">
              {(() => {
                const minutes = Math.floor(currentModeState.timer / 60);
                const seconds = currentModeState.timer % 60;
                const min1 = Math.floor(minutes / 10);
                const min2 = minutes % 10;
                const sec1 = Math.floor(seconds / 10);
                const sec2 = seconds % 10;
                return (
                  <>
                    <div className="bg-[#222] w-7 h-10 rounded flex items-center justify-center text-2xl font-black text-white shadow-inner">{min1}</div>
                    <div className="bg-[#222] w-7 h-10 rounded flex items-center justify-center text-2xl font-black text-white shadow-inner">{min2}</div>
                    <span className="text-2xl font-black mx-0.5">:</span>
                    <div className="bg-[#222] w-7 h-10 rounded flex items-center justify-center text-2xl font-black text-white shadow-inner">{sec1}</div>
                    <div className="bg-[#222] w-7 h-10 rounded flex items-center justify-center text-2xl font-black text-white shadow-inner">{sec2}</div>
                  </>
                );
              })()}
            </div>

            <p className="text-[11px] font-mono font-bold tracking-tighter mt-1">{currentModeState.period}</p>
          </div>

          {/* Ticket Cutouts */}
          <div className="absolute top-1/2 left-0 -translate-y-1/2 -translate-x-1/2 w-4 h-4 bg-[#1a1a1a] rounded-full" />
          <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-4 h-4 bg-[#1a1a1a] rounded-full" />
        </div>

        {/* Betting Options */}
        <div className="relative">
          <div className={`bg-card-dark rounded-2xl p-4 space-y-4 border border-white/5 shadow-2xl transition-all ${currentModeState.timer <= 5 ? "opacity-50 pointer-events-none grayscale-[0.5]" : ""}`}>
            {/* Colors */}
            <div className="grid grid-cols-3 gap-3">
              <button onClick={() => handleBet("green")} disabled={currentModeState.timer <= 5} className="bg-green-bet h-10 rounded-lg font-bold text-sm shadow-lg active:scale-95 transition-transform disabled:cursor-not-allowed">Green</button>
              <button onClick={() => handleBet("violet")} disabled={currentModeState.timer <= 5} className="bg-violet-bet h-10 rounded-lg font-bold text-sm shadow-lg active:scale-95 transition-transform disabled:cursor-not-allowed">Violet</button>
              <button onClick={() => handleBet("red")} disabled={currentModeState.timer <= 5} className="bg-red-bet h-10 rounded-lg font-bold text-sm shadow-lg active:scale-95 transition-transform disabled:cursor-not-allowed">Red</button>
            </div>

            {/* Numbers */}
            <div className="grid grid-cols-5 gap-y-4 gap-x-3">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  disabled={currentModeState.timer <= 5}
                  onClick={() => handleBet(num.toString())}
                  className={`w-full aspect-square rounded-full flex items-center justify-center font-black text-lg shadow-lg active:scale-90 transition-all border-2 border-white/10 relative overflow-hidden disabled:cursor-not-allowed ${getNumberColor(num)}`}
                >
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20 rounded-t-full" />
                  <span className="relative z-10">{num}</span>
                </button>
              ))}
            </div>

            {/* Multipliers */}
            <div className="flex gap-1 overflow-x-auto pb-2 no-scrollbar">
              {multiplierValues.map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedMultiplier(m)}
                  className={`px-3 py-1 border rounded-md text-[10px] font-bold whitespace-nowrap transition-all ${
                    selectedMultiplier === m 
                      ? "bg-gold text-black border-gold" 
                      : "bg-white/5 border-white/10 opacity-60 hover:opacity-100"
                  }`}
                >
                  x{m}
                </button>
              ))}
            </div>

            {/* Big/Small */}
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => handleBet("big")} disabled={currentModeState.timer <= 5} className="bg-orange-500 h-10 rounded-l-full rounded-r-lg font-black text-sm shadow-lg active:scale-95 transition-transform disabled:cursor-not-allowed">Big</button>
              <button onClick={() => handleBet("small")} disabled={currentModeState.timer <= 5} className="bg-blue-500 h-10 rounded-r-full rounded-l-lg font-black text-sm shadow-lg active:scale-95 transition-transform disabled:cursor-not-allowed">Small</button>
            </div>
          </div>

          {/* Large Countdown Overlay */}
          <AnimatePresence>
            {currentModeState.timer <= 5 && currentModeState.timer > 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none"
              >
                <div className="flex gap-4">
                  <div className="bg-[#333] w-24 h-36 rounded-2xl flex items-center justify-center text-[120px] font-black text-gold shadow-2xl border border-white/10">
                    0
                  </div>
                  <div className="bg-[#333] w-24 h-36 rounded-2xl flex items-center justify-center text-[120px] font-black text-gold shadow-2xl border border-white/10">
                    {currentModeState.timer}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {["Game history", "Chart", "My history"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab ? "bg-gold text-black shadow-lg shadow-gold/20" : "bg-card-dark opacity-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Filters for My history */}
        {activeTab === "My history" && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            <select 
              value={historyTypeFilter}
              onChange={(e) => setHistoryTypeFilter(e.target.value)}
              className="bg-card-dark border border-white/10 rounded-lg px-3 py-1.5 text-[10px] font-bold focus:outline-none focus:border-gold"
            >
              <option value="All">All Types</option>
              <option value="red">Red</option>
              <option value="green">Green</option>
              <option value="violet">Violet</option>
              <option value="big">Big</option>
              <option value="small">Small</option>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                <option key={n} value={n.toString()}>{n}</option>
              ))}
            </select>

            <select 
              value={historyStatusFilter}
              onChange={(e) => setHistoryStatusFilter(e.target.value)}
              className="bg-card-dark border border-white/10 rounded-lg px-3 py-1.5 text-[10px] font-bold focus:outline-none focus:border-gold"
            >
              <option value="All">All Status</option>
              <option value="win">Win</option>
              <option value="lose">Lose</option>
            </select>
          </div>
        )}

        {/* History Table */}
        <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
          {activeTab === "Game history" ? (
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-white/5 text-opacity-60">
                  <th className="p-3 text-left">Period</th>
                  <th className="p-3 text-center">Number</th>
                  <th className="p-3 text-center">Big Small</th>
                  <th className="p-3 text-right">Color</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {currentModeState.history.map((round: any, i: number) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 font-mono opacity-50">{round.period}</td>
                    <td className="p-3 text-center">
                      <div className={`w-7 h-7 inline-flex items-center justify-center rounded-full font-black text-white shadow-lg relative overflow-hidden ${getNumberColor(round.number)}`}>
                        <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20 rounded-t-full" />
                        <span className="relative z-10">{round.number}</span>
                      </div>
                    </td>
                    <td className="p-3 text-center opacity-70 font-bold">{round.bigSmall}</td>
                    <td className="p-3 text-right">
                      <div className="flex gap-1 justify-end">
                        {round.colors.map((c: string) => (
                          <div key={c} className={`w-2 h-2 rounded-full ${
                            c === "red" ? "bg-red-bet" : c === "green" ? "bg-green-bet" : "bg-violet-bet"
                          }`} />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : activeTab === "My history" ? (
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-white/5 text-opacity-60">
                  <th className="p-3 text-left">Period</th>
                  <th className="p-3 text-center">Type</th>
                  <th className="p-3 text-center">Amount</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {user.bets
                  .filter((bet: any) => {
                    const typeMatch = historyTypeFilter === "All" || bet.type === historyTypeFilter;
                    const statusMatch = historyStatusFilter === "All" || bet.status === historyStatusFilter;
                    const modeMatch = bet.mode === selectedMode;
                    return typeMatch && statusMatch && modeMatch;
                  })
                  .slice().reverse().map((bet: any, i: number) => (
                    <tr key={i} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-mono opacity-50">{bet.period}</td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          bet.type === "red" ? "bg-red-bet" : 
                          bet.type === "green" ? "bg-green-bet" : 
                          bet.type === "violet" ? "bg-violet-bet" : 
                          bet.type === "big" ? "bg-orange-500" : 
                          bet.type === "small" ? "bg-blue-500" : "bg-white/10"
                        }`}>
                          {bet.type}
                        </span>
                      </td>
                      <td className="p-3 text-center font-bold">₹{bet.amount}</td>
                      <td className="p-3 text-right">
                        {bet.status ? (
                          <div className="flex flex-col items-end">
                            <span className={`font-bold uppercase text-[10px] ${bet.status === "win" ? "text-green-500" : "text-red-500"}`}>
                              {bet.status}
                            </span>
                            {bet.status === "win" && (
                              <span className="text-[10px] text-gold font-bold">+₹{bet.payout.toFixed(2)}</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] opacity-40 uppercase font-bold italic">Pending</span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          ) : (
            <div className="flex flex-col">
              {/* Stats Section */}
              <div className="p-4 bg-white/5 space-y-3 border-b border-white/5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold opacity-60">Statistic (last 100 Periods)</span>
                </div>
                <div className="grid grid-cols-[2fr_repeat(10,1fr)_1fr] gap-1 text-[9px] font-bold text-center">
                  <div className="text-left opacity-60">Winning Numbers</div>
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                    <div key={n} className="w-4 h-4 mx-auto rounded-full border border-red-500/30 text-red-500 flex items-center justify-center">{n}</div>
                  ))}
                  <div></div>

                  <div className="text-left opacity-60">Missing</div>
                  {stats.missing.map((m, i) => <div key={i} className="opacity-80">{m}</div>)}
                  <div></div>

                  <div className="text-left opacity-60">Avg missing</div>
                  {stats.avgMissing.map((m, i) => <div key={i} className="opacity-80">{m}</div>)}
                  <div></div>

                  <div className="text-left opacity-60">Frequency</div>
                  {stats.frequency.map((m, i) => <div key={i} className="opacity-80">{m}</div>)}
                  <div></div>

                  <div className="text-left opacity-60">Max consecutive</div>
                  {stats.maxConsecutive.map((m, i) => <div key={i} className="opacity-80">{m}</div>)}
                  <div></div>
                </div>
              </div>

              {/* Chart Body */}
              <div className="relative">
                {/* SVG for connecting lines */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" style={{ minHeight: currentModeState.history.length * 40 }}>
                  {currentModeState.history.map((round: any, i: number) => {
                    if (i === currentModeState.history.length - 1) return null;
                    const nextRound = currentModeState.history[i + 1];
                    
                    // X coordinates: 
                    // Period column is 2/13 of total width
                    // Each number column is 1/13 of total width
                    // Center of column j (0-9) is (2 + j + 0.5) / 13 * 100%
                    const x1 = ((2 + round.number + 0.5) / 13) * 100;
                    const x2 = ((2 + nextRound.number + 0.5) / 13) * 100;
                    
                    // Y coordinates:
                    // Row height is 40px
                    const y1 = i * 40 + 20;
                    const y2 = (i + 1) * 40 + 20;

                    return (
                      <line 
                        key={i} 
                        x1={`${x1}%`} 
                        y1={y1} 
                        x2={`${x2}%`} 
                        y2={y2} 
                        stroke="#ef4444" 
                        strokeWidth="1" 
                        opacity="0.6"
                      />
                    );
                  })}
                </svg>

                {/* Table Rows */}
                <div className="flex flex-col">
                  {currentModeState.history.map((round: any, i: number) => (
                    <div key={i} className="grid grid-cols-[2fr_repeat(10,1fr)_1fr] gap-1 h-10 border-b border-white/5 items-center text-center">
                      <div className="text-[10px] font-mono opacity-40 text-left pl-3">{round.period}</div>
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                        <div key={n} className="relative flex items-center justify-center">
                          {round.number === n ? (
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black z-20 shadow-lg relative overflow-hidden ${getNumberColor(n)}`}>
                              <div className="absolute top-0 left-0 w-full h-1/2 bg-white/20 rounded-t-full" />
                              <span className="relative z-10">{n}</span>
                            </div>
                          ) : (
                            <div className="w-5 h-5 rounded-full border border-white/5 flex items-center justify-center text-[10px] opacity-20">
                              {n}
                            </div>
                          )}
                        </div>
                      ))}
                      <div className="flex items-center justify-center pr-3">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${round.bigSmall === "Big" ? "bg-orange-500" : "bg-blue-500"}`}>
                          {round.bigSmall === "Big" ? "B" : "S"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bet Modal */}
      <AnimatePresence>
        {showBetModal && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="w-full max-w-md bg-card-dark rounded-t-3xl p-6 space-y-6 border-t border-gold/20"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold">Place Bet: <span className="uppercase text-gold">{showBetModal}</span></h3>
                <button onClick={() => setShowBetModal(null)} className="text-2xl opacity-50">&times;</button>
              </div>

              <div className="space-y-3">
                <p className="text-sm opacity-60">Select Amount</p>
                <div className="grid grid-cols-4 gap-2">
                  {[10, 100, 1000, 5000].map((amt) => (
                    <button
                      key={amt}
                      onClick={() => setSelectedAmount(amt)}
                      className={`py-2 rounded-lg border transition-all ${
                        selectedAmount === amt ? "bg-gold text-black border-gold font-bold" : "border-white/10 opacity-60"
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm opacity-60">Multiplier</p>
                <div className="grid grid-cols-6 gap-1">
                  {multiplierValues.map((m) => (
                    <button
                      key={m}
                      onClick={() => setSelectedMultiplier(m)}
                      className={`py-1 rounded-md border text-[10px] transition-all ${
                        selectedMultiplier === m ? "bg-gold text-black border-gold font-bold" : "border-white/10 opacity-60"
                      }`}
                    >
                      x{m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center bg-white/5 p-3 rounded-xl">
                <span className="text-sm opacity-60">Total Bet</span>
                <span className="text-lg font-black text-gold">₹{selectedAmount * selectedMultiplier}</span>
              </div>

              <div className="flex gap-4 pt-4">
                <button onClick={() => setShowBetModal(null)} className="flex-1 py-3 rounded-xl bg-white/5 font-bold">Cancel</button>
                <button onClick={confirmBet} className="flex-2 py-3 rounded-xl gold-gradient text-black font-bold shadow-lg shadow-gold/20">Confirm Bet</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Result Popup */}
      <AnimatePresence>
        {lastRoundOutcome && lastRoundOutcome.mode === selectedMode && (
          <ResultPopup 
            outcome={lastRoundOutcome} 
            lastResult={currentModeState.lastResult} 
            onClose={() => setLastRoundOutcome(null)} 
            modeName={gameModes.find(m => m.id === selectedMode)?.time || ""}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ResultPopup({ outcome, lastResult, onClose, modeName }: { outcome: any, lastResult: any, onClose: () => void, modeName: string }) {
  const [autoClose, setAutoClose] = useState(true);

  useEffect(() => {
    if (autoClose) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [autoClose, onClose]);

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        exit={{ scale: 0.5, opacity: 0, rotate: 10 }}
        transition={{ type: "spring", damping: 15, stiffness: 300 }}
        className="w-full max-w-xs relative"
      >
        {/* Rocket Icon with Wings */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-10">
          <motion.div 
            animate={outcome.won ? { 
              y: [0, -10, 0],
              scale: [1, 1.1, 1]
            } : {}}
            transition={{ repeat: Infinity, duration: 2 }}
            className="relative"
          >
            {/* Wings Layers */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-16 bg-gold/20 blur-2xl rounded-full" />
            
            {/* Left Wings */}
            <div className="absolute -left-8 top-2 w-10 h-4 bg-[#f9e29c] rounded-full rotate-[-30deg] shadow-lg" />
            <div className="absolute -left-10 top-6 w-12 h-5 bg-[#f9e29c] rounded-full rotate-[-15deg] shadow-lg" />
            <div className="absolute -left-8 top-12 w-10 h-4 bg-[#f9e29c] rounded-full rotate-[10deg] shadow-lg" />
            
            {/* Right Wings */}
            <div className="absolute -right-8 top-2 w-10 h-4 bg-[#f9e29c] rounded-full rotate-[30deg] shadow-lg" />
            <div className="absolute -right-10 top-6 w-12 h-5 bg-[#f9e29c] rounded-full rotate-[15deg] shadow-lg" />
            <div className="absolute -right-8 top-12 w-10 h-4 bg-[#f9e29c] rounded-full rotate-[-10deg] shadow-lg" />

            <div className="bg-gradient-to-b from-[#f9e29c] to-[#d4af37] w-24 h-24 rounded-full flex items-center justify-center border-4 border-white/40 shadow-2xl relative z-10">
              <div className="bg-white/20 w-16 h-16 rounded-full flex items-center justify-center">
                <Rocket size={48} className="text-white fill-white/20" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Main Card */}
        <div className={`bg-gradient-to-b ${outcome.won ? 'from-[#ff8a65] to-[#f44336]' : 'from-gray-600 to-gray-800'} rounded-[40px] pt-12 pb-8 px-6 text-center shadow-2xl border border-white/20`}>
          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">
            {outcome.won ? 'Congratulations' : 'Better Luck Next Time'}
          </h2>

          {/* Lottery Results */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="text-[10px] font-bold text-white/70 uppercase">Lottery results</span>
            <div className="flex gap-2">
              <span className={`px-3 py-1 rounded-lg text-[10px] font-bold text-white ${lastResult?.colors.includes('green') ? 'bg-green-bet' : 'bg-red-bet'}`}>
                {lastResult?.colors.includes('green') ? 'Green' : 'Red'}
              </span>
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[10px] font-black text-white border border-white/20">
                {lastResult?.number}
              </span>
              <span className="px-3 py-1 rounded-lg bg-green-bet text-[10px] font-bold text-white">
                {lastResult?.bigSmall}
              </span>
            </div>
          </div>

          {/* Bonus Section (Ticket Style) */}
          <div className="relative mb-6">
            <div className="bg-white rounded-2xl p-4 shadow-inner">
              <p className="text-[#f44336] text-xs font-bold mb-1 uppercase">Bonus</p>
              <p className="text-[#f44336] text-3xl font-black">₹{outcome.winnings.toFixed(2)}</p>
              <p className="text-gray-400 text-[8px] mt-2 font-mono">Period: WinGo {modeName} {lastResult?.period}</p>
            </div>
            {/* Ticket cutout effect */}
            <div className="absolute top-1/2 -left-2 -translate-y-1/2 w-4 h-4 bg-[#ff8a65] rounded-full" />
            <div className="absolute top-1/2 -right-2 -translate-y-1/2 w-4 h-4 bg-[#ff8a65] rounded-full" />
          </div>

          {/* Auto close checkbox */}
          <div className="flex items-center justify-center gap-2">
            <div 
              onClick={() => setAutoClose(!autoClose)}
              className={`w-4 h-4 rounded-full border-2 border-white flex items-center justify-center cursor-pointer ${autoClose ? 'bg-white' : ''}`}
            >
              {autoClose && <div className="w-2 h-2 bg-[#f44336] rounded-full" />}
            </div>
            <span className="text-[10px] font-bold text-white/80">3 seconds auto close</span>
          </div>
        </div>

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full border-2 border-white/50 flex items-center justify-center text-white hover:bg-white/10 transition-colors"
        >
          <X size={24} />
        </button>
      </motion.div>
    </div>
  );
}
