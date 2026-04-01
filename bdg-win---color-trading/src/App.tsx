import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import { io, Socket } from "socket.io-client";
import { Home, Activity, Trophy, Wallet as WalletIcon, User, ShieldCheck } from "lucide-react";
import WinGo from "./components/WinGo";
import AdminPanel from "./components/AdminPanel";
import HomePage from "./components/HomePage";
import Wallet from "./components/Wallet";
import Account from "./components/Account";
import VIP from "./components/VIP";
import Promotion from "./components/Promotion";
import Gift from "./components/Gift";
import { soundManager } from "./lib/sounds";

const socket: Socket = io();

export default function App() {
  const [gameState, setGameState] = useState<any>(null);
  const [user, setUser] = useState<any>({ balance: 1000, bets: [] });
  const [lastRoundOutcome, setLastRoundOutcome] = useState<any>(null);
  const userId = "demo_user_1"; // Demo user ID

  useEffect(() => {
    socket.emit("join", userId);
    socket.on("init", (data) => setGameState(data));
    socket.on("gameUpdate", (data) => {
      setGameState((prev: any) => {
        if (!prev) return prev;
        return {
          ...prev,
          gameStates: {
            ...prev.gameStates,
            [data.mode]: data.state
          }
        };
      });
    });
    socket.on("timerUpdate", (data) => {
      setGameState((prev: any) => {
        if (!prev) return prev;
        const modeState = prev.gameStates[data.mode];
        if (!modeState) return prev;

        const newState = {
          ...prev,
          gameStates: {
            ...prev.gameStates,
            [data.mode]: {
              ...modeState,
              timer: data.timer,
              period: data.period
            }
          }
        };

        if (data.timer === 0) {
          soundManager.play("timerZero");
        }

        return newState;
      });
    });
    socket.on("globalUpdate", (data) => {
      setGameState((prev: any) => ({ ...prev, globalState: data }));
    });
    socket.on("userUpdate", (userData) => setUser(userData));
    socket.on("roundOutcome", (data) => {
      // Only show popup if it's for the currently active mode in UI (handled in WinGo)
      setLastRoundOutcome(data);
      if (data.won) {
        soundManager.play("win");
      } else {
        soundManager.play("lose");
      }
      setTimeout(() => {
        setLastRoundOutcome(null);
      }, 3000);
    });
    socket.on("transactionResult", (data) => {
      if (data.success) {
        soundManager.play("success");
      } else {
        soundManager.play("fail");
      }
    });

    return () => {
      socket.off("init");
      socket.off("gameUpdate");
      socket.off("timerUpdate");
      socket.off("userUpdate");
      socket.off("roundOutcome");
      socket.off("transactionResult");
    };
  }, []);

  const placeBet = (type: string, amount: number, mode: string) => {
    socket.emit("placeBet", { userId, type, amount, mode });
    soundManager.play("bet");
  };

  return (
    <Router>
      <div className="min-h-screen pb-20 max-w-md mx-auto bg-bg-dark relative">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/wingo" element={<WinGo gameState={gameState} user={user} onBet={placeBet} lastRoundOutcome={lastRoundOutcome} setLastRoundOutcome={setLastRoundOutcome} />} />
          <Route path="/wallet" element={<Wallet user={user} socket={socket} userId={userId} gameState={gameState} />} />
          <Route path="/admin" element={<AdminPanel gameState={gameState} socket={socket} />} />
          <Route path="/promotion" element={<Promotion user={user} socket={socket} />} />
          <Route path="/account" element={<Account user={user} socket={socket} userId={userId} />} />
          <Route path="/vip" element={<VIP user={user} />} />
          <Route path="/gift" element={<Gift user={user} socket={socket} gameState={gameState} />} />
        </Routes>

        <BottomNav />
      </div>
    </Router>
  );
}

function BottomNav() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-[#2d2d2d] border-t border-white/5 flex justify-around items-end py-2 z-50 px-2 h-16">
      <Link to="/" className={`flex flex-col items-center gap-1 transition-colors ${isActive("/") ? "text-[#f9e29b]" : "text-white/40"}`}>
        <Home size={20} />
        <span className="text-[9px] font-bold">Home</span>
      </Link>
      <Link to="/activity" className={`flex flex-col items-center gap-1 transition-colors ${isActive("/activity") ? "text-[#f9e29b]" : "text-white/40"}`}>
        <Activity size={20} />
        <span className="text-[9px] font-bold">Activity</span>
      </Link>
      
      {/* Central Button */}
      <div className="relative -top-6 flex flex-col items-center">
        <div className="bg-gradient-to-b from-[#f9e29b] to-[#d4af37] w-14 h-14 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.4)] border-4 border-[#1a1a1a]">
          <div className="text-black text-[8px] font-black leading-tight text-center">GO</div>
        </div>
        <span className="text-[9px] font-black text-[#f9e29b] mt-1">Get ₹500</span>
      </div>

      <Link to="/promotion" className={`flex flex-col items-center gap-1 transition-colors ${isActive("/promotion") ? "text-[#f9e29b]" : "text-white/40"}`}>
        <Trophy size={20} />
        <span className="text-[9px] font-bold">Promotion</span>
      </Link>
      <Link to="/account" className={`flex flex-col items-center gap-1 transition-colors ${isActive("/account") ? "text-[#f9e29b]" : "text-white/40"}`}>
        <User size={20} />
        <span className="text-[9px] font-bold">Account</span>
      </Link>
    </nav>
  );
}
