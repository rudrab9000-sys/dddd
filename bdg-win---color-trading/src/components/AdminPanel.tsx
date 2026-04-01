import React, { useState, useEffect } from "react";
import { ShieldCheck, TrendingUp, Settings, Users, AlertCircle, Search, Plus, Minus, List, ChevronUp, ChevronDown, Filter } from "lucide-react";
import { Socket } from "socket.io-client";

interface AdminPanelProps {
  gameState: any;
  socket: Socket;
}

export default function AdminPanel({ gameState, socket }: AdminPanelProps) {
  const [override, setOverride] = useState<number | null>(null);
  const [activeBets, setActiveBets] = useState<any>(null);
  const [userSearch, setUserSearch] = useState("");
  const [foundUser, setFoundUser] = useState<any>(null);
  const [adjustAmount, setAdjustAmount] = useState("");

  // Transaction History States
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [filterType, setFilterType] = useState<'all' | 'deposit' | 'withdrawal'>('all');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({ key: 'time', direction: 'desc' });

  useEffect(() => {
    if (gameState) {
      setActiveBets(gameState.activeBets);
    }
    
    socket.on("adminUpdate", (bets) => setActiveBets(bets));
    return () => {
      socket.off("adminUpdate");
    };
  }, [gameState, socket]);

  const handleOverride = (num: number) => {
    setOverride(num);
    socket.emit("adminOverride", num);
  };

  const handleSearch = async () => {
    if (!userSearch) return;
    const res = await fetch(`/api/user/${userSearch}`);
    const data = await res.json();
    setFoundUser({ ...data, id: userSearch });
  };

  const handleAdjust = (type: 'add' | 'deduct') => {
    const amount = parseFloat(adjustAmount);
    if (isNaN(amount) || amount <= 0 || !foundUser) return;
    
    socket.emit("adminAdjustBalance", { userId: foundUser.id, amount, type });
    setAdjustAmount("");
    // Re-fetch user to show updated balance
    setTimeout(handleSearch, 100);
  };

  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc'
    }));
  };

  const filteredRequests = gameState?.requests ? gameState.requests.filter((req: any) => {
    const statusMatch = filterStatus === 'all' || req.status === filterStatus;
    const typeMatch = filterType === 'all' || req.type === filterType;
    return statusMatch && typeMatch;
  }).sort((a: any, b: any) => {
    let aValue = a[sortConfig.key];
    let bValue = b[sortConfig.key];
    
    if (sortConfig.key === 'amount') {
      aValue = parseFloat(aValue);
      bValue = parseFloat(bValue);
    }

    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  }) : [];

  if (!gameState || !activeBets) return <div className="p-10 text-center opacity-50">Loading Admin Dashboard...</div>;

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-white/10 pb-4">
        <ShieldCheck className="text-gold" size={28} />
        <div>
          <h1 className="text-xl font-bold">Admin Control Panel</h1>
          <p className="text-xs opacity-50">Live Platform Management</p>
        </div>
      </header>

      {/* Live Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card-dark p-4 rounded-2xl border border-white/5 card-shadow">
          <div className="flex items-center gap-2 text-xs opacity-60 mb-2">
            <TrendingUp size={14} /> Total Bets
          </div>
          <p className="text-2xl font-bold text-gold">₹{(activeBets.red + activeBets.green + activeBets.violet + activeBets.numbers.reduce((a: number, b: number) => a + b, 0)).toFixed(2)}</p>
        </div>
        <div className="bg-card-dark p-4 rounded-2xl border border-white/5 card-shadow">
          <div className="flex items-center gap-2 text-xs opacity-60 mb-2">
            <Users size={14} /> Active Players
          </div>
          <p className="text-2xl font-bold text-gold">124</p>
        </div>
      </div>

      {/* User Management */}
      <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden card-shadow">
        <div className="p-4 border-b border-white/5 flex items-center gap-2">
          <Users size={18} className="text-gold" />
          <h3 className="font-bold">User Management</h3>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Search User ID (e.g. demo_user_1)"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-gold"
            />
            <button onClick={handleSearch} className="p-2 bg-gold text-black rounded-xl">
              <Search size={20} />
            </button>
          </div>

          {foundUser && (
            <div className="bg-white/5 rounded-xl p-4 space-y-4 border border-white/10">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs opacity-50">User ID</p>
                  <p className="text-sm font-bold">{foundUser.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs opacity-50">Balance</p>
                  <p className="text-sm font-bold text-gold">₹{foundUser.balance.toFixed(2)}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-xs opacity-50">Adjust Balance</p>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    placeholder="Amount"
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                    className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-gold"
                  />
                  <button onClick={() => handleAdjust('add')} className="p-2 bg-green-500/20 text-green-500 rounded-xl border border-green-500/30">
                    <Plus size={20} />
                  </button>
                  <button onClick={() => handleAdjust('deduct')} className="p-2 bg-red-500/20 text-red-500 rounded-xl border border-red-500/30">
                    <Minus size={20} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Manual Override */}
      <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden card-shadow">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="font-bold flex items-center gap-2">
            <AlertCircle size={18} className="text-red-500" /> Result Control
          </h3>
          <span className="text-xs bg-red-500/20 text-red-500 px-2 py-1 rounded-full font-bold">Manual Mode</span>
        </div>
        <div className="p-4 space-y-4">
          <p className="text-xs opacity-60">Select the winning number for period <span className="text-gold font-bold">{gameState.period}</span></p>
          <div className="grid grid-cols-5 gap-2">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleOverride(num)}
                className={`h-12 rounded-xl border font-bold transition-all ${
                  override === num ? "bg-gold text-black border-gold" : "border-white/10 opacity-60 hover:border-white/30"
                }`}
              >
                {num}
              </button>
            ))}
          </div>
          {override !== null && (
            <p className="text-center text-xs text-green-500 font-bold animate-pulse">
              Override Active: Number {override} will win this round.
            </p>
          )}
        </div>
      </div>

      {/* System Logs */}
      <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden card-shadow">
        <div className="p-4 border-b border-white/5 flex items-center gap-2">
          <List size={18} className="text-gold" />
          <h3 className="font-bold">System Logs</h3>
        </div>
        <div className="max-h-60 overflow-y-auto divide-y divide-white/5">
          {gameState.systemLogs && gameState.systemLogs.length > 0 ? (
            gameState.systemLogs.map((log: any) => (
              <div key={log.id} className="p-3 space-y-1">
                <div className="flex justify-between items-center">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    log.type === 'BALANCE_ADJUST' ? "bg-blue-500/20 text-blue-400" : "bg-orange-500/20 text-orange-400"
                  }`}>
                    {log.type}
                  </span>
                  <span className="text-[10px] opacity-40">{new Date(log.time).toLocaleTimeString()}</span>
                </div>
                <p className="text-xs opacity-80 leading-relaxed">{log.details}</p>
              </div>
            ))
          ) : (
            <div className="p-8 text-center opacity-40 italic text-sm">No system logs yet</div>
          )}
        </div>
      </div>

      {/* Live Bet Distribution */}
      <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden card-shadow">
        <div className="p-4 border-b border-white/5">
          <h3 className="font-bold">Live Bet Distribution</h3>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-red-bet font-bold">Red</span>
            <span className="text-sm font-mono">₹{activeBets.red.toFixed(2)}</span>
          </div>
          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
             <div className="bg-red-bet h-full" style={{ width: `${(activeBets.red / (activeBets.red + activeBets.green + activeBets.violet + 1)) * 100}%` }} />
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-green-bet font-bold">Green</span>
            <span className="text-sm font-mono">₹{activeBets.green.toFixed(2)}</span>
          </div>
          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
             <div className="bg-green-bet h-full" style={{ width: `${(activeBets.green / (activeBets.red + activeBets.green + activeBets.violet + 1)) * 100}%` }} />
          </div>

          <div className="flex justify-between items-center">
            <span className="text-sm text-violet-bet font-bold">Violet</span>
            <span className="text-sm font-mono">₹{activeBets.violet.toFixed(2)}</span>
          </div>
          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
             <div className="bg-violet-bet h-full" style={{ width: `${(activeBets.violet / (activeBets.red + activeBets.green + activeBets.violet + 1)) * 100}%` }} />
          </div>
        </div>
      </div>

      {/* Deposit/Withdrawal Requests */}
      <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden card-shadow">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="font-bold">Pending Requests</h3>
          <span className="text-xs bg-gold/20 text-gold px-2 py-1 rounded-full font-bold">
            {gameState.requests.filter((r: any) => r.status === 'pending').length} New
          </span>
        </div>
        <div className="divide-y divide-white/5">
          {gameState.requests.filter((r: any) => r.status === 'pending').length === 0 ? (
            <div className="p-8 text-center opacity-40 text-sm italic">No pending requests</div>
          ) : (
            gameState.requests.filter((r: any) => r.status === 'pending').map((req: any) => (
              <div key={req.id} className="p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider">
                      {req.type} <span className="text-xs opacity-40 font-normal">#{req.id}</span>
                    </p>
                    <p className="text-xs opacity-50">{req.userId}</p>
                  </div>
                  <p className="text-lg font-bold text-gold">₹{req.amount}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => socket.emit("handleRequest", { requestId: req.id, action: 'approve' })}
                    className="flex-1 py-2 rounded-lg bg-green-bet/20 text-green-bet text-xs font-bold border border-green-bet/30"
                  >
                    Approve
                  </button>
                  <button 
                    onClick={() => socket.emit("handleRequest", { requestId: req.id, action: 'reject' })}
                    className="flex-1 py-2 rounded-lg bg-red-bet/20 text-red-bet text-xs font-bold border border-red-bet/30"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden card-shadow">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="font-bold flex items-center gap-2">
            <List size={18} className="text-gold" /> Transaction History
          </h3>
          <div className="flex gap-2">
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[10px] focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="deposit">Deposit</option>
              <option value="withdrawal">Withdrawal</option>
            </select>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-[10px] focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-white/5 sticky top-0">
              <tr>
                <th className="p-3 text-left cursor-pointer hover:text-gold transition-colors" onClick={() => handleSort('userId')}>
                  <div className="flex items-center gap-1">User {sortConfig.key === 'userId' && (sortConfig.direction === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}</div>
                </th>
                <th className="p-3 text-left cursor-pointer hover:text-gold transition-colors" onClick={() => handleSort('type')}>
                  <div className="flex items-center gap-1">Type {sortConfig.key === 'type' && (sortConfig.direction === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}</div>
                </th>
                <th className="p-3 text-right cursor-pointer hover:text-gold transition-colors" onClick={() => handleSort('amount')}>
                  <div className="flex items-center gap-1 justify-end">Amount {sortConfig.key === 'amount' && (sortConfig.direction === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}</div>
                </th>
                <th className="p-3 text-right cursor-pointer hover:text-gold transition-colors" onClick={() => handleSort('time')}>
                  <div className="flex items-center gap-1 justify-end">Date {sortConfig.key === 'time' && (sortConfig.direction === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}</div>
                </th>
                <th className="p-3 text-right cursor-pointer hover:text-gold transition-colors" onClick={() => handleSort('status')}>
                  <div className="flex items-center gap-1 justify-end">Status {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}</div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center opacity-40 italic">No transactions found matching filters</td>
                </tr>
              ) : (
                filteredRequests.map((req: any) => (
                  <tr key={req.id} className="hover:bg-white/5 transition-colors">
                    <td className="p-3 opacity-60 font-mono text-[10px]">{req.userId}</td>
                    <td className="p-3">
                      <span className={`uppercase font-bold text-[10px] ${req.type === 'deposit' ? 'text-green-bet' : 'text-orange-400'}`}>
                        {req.type}
                      </span>
                    </td>
                    <td className="p-3 text-right font-bold">₹{req.amount}</td>
                    <td className="p-3 text-right opacity-50 text-[10px]">
                      {new Date(req.time).toLocaleDateString()} {new Date(req.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="p-3 text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        req.status === 'approved' ? "bg-green-500/20 text-green-500" : 
                        req.status === 'rejected' ? "bg-red-500/20 text-red-500" : 
                        "bg-yellow-500/20 text-yellow-500"
                      }`}>
                        {req.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Settings */}
      <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden card-shadow">
        <div className="p-4 border-b border-white/5 flex items-center gap-2">
          <Settings size={18} className="text-gold" />
          <h3 className="font-bold">System Settings</h3>
        </div>
        <div className="p-4 space-y-4">
          <div className="space-y-2">
            <label className="text-xs opacity-60">Notice Text</label>
            <textarea 
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:border-gold h-20"
              defaultValue="Please Fill In The Correct Bank Card Information. The Platform Will Process Withdrawals Instantly..."
            />
          </div>
          <button className="w-full py-3 rounded-xl gold-gradient text-black font-bold">Update Settings</button>
        </div>
      </div>
    </div>
  );
}
