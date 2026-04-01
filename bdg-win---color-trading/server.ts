import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // In-memory state for multiple modes
  const modes = ["30sec", "1min", "3min", "5min"];
  const modeTimers = { "30sec": 30, "1min": 60, "3min": 180, "5min": 300 };

  let gameStates: Record<string, any> = {};
  modes.forEach(mode => {
    gameStates[mode] = {
      timer: modeTimers[mode as keyof typeof modeTimers],
      period: Date.now().toString().slice(-10),
      lastResult: null as any,
      history: [] as any[],
      activeBets: {
        red: 0,
        green: 0,
        violet: 0,
        numbers: Array(10).fill(0),
        big: 0,
        small: 0,
      },
      adminOverride: null as number | null,
    };
  });

  let globalState = {
    requests: [] as any[], // { id, userId, type, amount, status, time }
    systemLogs: [] as any[], // { id, type, details, time }
    giftHistory: [] as any[], // { id, userId, code, amount, time }
  };

  let users = new Map<string, { 
    id: string; 
    balance: number; 
    bets: any[]; 
    referralCode: string;
    referredBy: string | null;
    referrals: string[];
    referralBonus: number;
    vipLevel: number;
    totalDeposit: number;
    totalBet: number;
    redeemedGifts: string[];
  }>();

  const giftCodes: Record<string, number> = {
    "WELCOME50": 50,
    "WINGO100": 100,
    "GOLDEN500": 500,
    "VIPGIFT": 1000
  };

  const generateReferralCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

  // Helper to add log
  const addLog = (type: string, details: string) => {
    globalState.systemLogs.unshift({
      id: Math.random().toString(36).substr(2, 9),
      type,
      details,
      time: new Date().toISOString()
    });
    if (globalState.systemLogs.length > 100) globalState.systemLogs.pop();
  };

  // Game Loop
  setInterval(() => {
    modes.forEach(mode => {
      const state = gameStates[mode];
      state.timer--;

      if (state.timer <= 0) {
        // Calculate Result
        const result = state.adminOverride !== null 
          ? state.adminOverride 
          : Math.floor(Math.random() * 10);
        
        const colors = [];
        if (result === 0 || result === 5) colors.push("violet");
        if ([1, 3, 7, 9].includes(result)) colors.push("green");
        if ([2, 4, 6, 8].includes(result)) colors.push("red");
        if (result === 0) colors.push("red");
        if (result === 5) colors.push("green");

        const bigSmall = result >= 5 ? "Big" : "Small";

        const roundResult = {
          period: state.period,
          number: result,
          colors: colors,
          bigSmall: bigSmall,
          time: new Date().toISOString(),
        };

        state.lastResult = roundResult;
        state.history.unshift(roundResult);
        if (state.history.length > 100) state.history.pop();

        // Calculate Winnings for all users
        users.forEach((user) => {
          const currentRoundBets = user.bets.filter(b => b.period === state.period && b.mode === mode);
          let winnings = 0;
          currentRoundBets.forEach(bet => {
            let won = false;
            let multiplier = 1;

            if (bet.type === "red" && colors.includes("red")) {
              won = true;
              multiplier = result === 0 ? 1.5 : 2;
            } else if (bet.type === "green" && colors.includes("green")) {
              won = true;
              multiplier = result === 5 ? 1.5 : 2;
            } else if (bet.type === "violet" && colors.includes("violet")) {
              won = true;
              multiplier = 4.5;
            } else if (bet.type === "big" && bigSmall === "Big") {
              won = true;
              multiplier = 2;
            } else if (bet.type === "small" && bigSmall === "Small") {
              won = true;
              multiplier = 2;
            } else if (!isNaN(parseInt(bet.type)) && parseInt(bet.type) === result) {
              won = true;
              multiplier = 9;
            }

            if (won) {
              winnings += bet.amount * multiplier;
              bet.status = 'win';
              bet.payout = bet.amount * multiplier;
            } else {
              bet.status = 'lose';
              bet.payout = 0;
            }
          });

          if (winnings > 0) {
            user.balance += winnings;
            // Notify user of winnings
            io.to(user.id).emit("userUpdate", user);
            io.to(user.id).emit("roundOutcome", { won: true, winnings, mode });
          } else if (currentRoundBets.length > 0) {
            io.to(user.id).emit("userUpdate", user);
            io.to(user.id).emit("roundOutcome", { won: false, winnings: 0, mode });
          }
        });

        // Reset for next round
        state.timer = modeTimers[mode as keyof typeof modeTimers];
        state.period = (parseInt(state.period) + 1).toString();
        state.activeBets = {
          red: 0,
          green: 0,
          violet: 0,
          numbers: Array(10).fill(0),
          big: 0,
          small: 0,
        };
        state.adminOverride = null;

        io.emit("gameUpdate", { mode, state });
        io.emit("roundResult", { mode, result: roundResult });
      } else {
        io.emit("timerUpdate", { mode, timer: state.timer, period: state.period });
      }
    });
  }, 1000);

  // Socket Handlers
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);
    socket.emit("init", { gameStates, globalState });

    socket.on("join", (userId: string) => {
      socket.join(userId);
      let user = users.get(userId);
      if (!user) {
        user = { 
          id: userId, 
          balance: 1000, 
          bets: [], 
          referralCode: generateReferralCode(),
          referredBy: null,
          referrals: [],
          referralBonus: 0,
          vipLevel: 0,
          totalDeposit: 0,
          totalBet: 0,
          redeemedGifts: []
        };
        users.set(userId, user);
      }
      socket.emit("userUpdate", user);
      console.log(`User ${userId} joined room`);
    });

    socket.on("applyReferralCode", (data: { userId: string; code: string }) => {
      const { userId, code } = data;
      const user = users.get(userId);
      if (!user || user.referredBy) return;

      // Find user with this code
      let referrer: any = null;
      for (const u of users.values()) {
        if (u.referralCode === code && u.id !== userId) {
          referrer = u;
          break;
        }
      }

      if (referrer) {
        user.referredBy = referrer.id;
        referrer.referrals.push(userId);
        
        // Award bonus (e.g., ₹50 to both)
        const bonus = 50;
        user.balance += bonus;
        referrer.balance += bonus;
        referrer.referralBonus += bonus;

        addLog("REFERRAL", `User ${userId} used referral code ${code} from ${referrer.id}. Bonus ₹${bonus} awarded to both.`);
        
        socket.emit("userUpdate", user);
        io.to(referrer.id).emit("userUpdate", referrer);
        socket.emit("transactionResult", { success: true, type: 'referral_bonus' });
      } else {
        socket.emit("transactionResult", { success: false, type: 'referral_invalid' });
      }
    });

    socket.on("placeBet", (data: { userId: string; type: string; amount: number; mode: string }) => {
      const { userId, type, amount, mode } = data;
      const state = gameStates[mode];
      if (!state) return;

      let user = users.get(userId);
      if (!user) {
        user = { 
          id: userId, 
          balance: 1000, 
          bets: [], 
          referralCode: generateReferralCode(),
          referredBy: null,
          referrals: [],
          referralBonus: 0,
          vipLevel: 0,
          totalDeposit: 0,
          totalBet: 0,
          redeemedGifts: []
        };
        users.set(userId, user);
      }

      if (user.balance >= amount && state.timer > 5) {
        user.balance -= amount;
        user.bets.push({ period: state.period, type, amount, mode });
        user.totalBet += amount;
        
        if (type === "red") state.activeBets.red += amount;
        else if (type === "green") state.activeBets.green += amount;
        else if (type === "violet") state.activeBets.violet += amount;
        else if (type === "big") state.activeBets.big += amount;
        else if (type === "small") state.activeBets.small += amount;
        else if (!isNaN(parseInt(type))) state.activeBets.numbers[parseInt(type)] += amount;

        socket.emit("userUpdate", user);
        io.emit("adminUpdate", { mode, activeBets: state.activeBets });
      }
    });

    socket.on("submitRequest", (data: { userId: string; type: 'deposit' | 'withdrawal'; amount: number }) => {
      const request = {
        id: Math.random().toString(36).substr(2, 9),
        ...data,
        status: 'pending',
        time: new Date().toISOString()
      };
      globalState.requests.unshift(request);
      io.emit("globalUpdate", globalState);
    });

    socket.on("redeemGift", (data: { userId: string; code: string }) => {
      const { userId, code } = data;
      const user = users.get(userId);
      if (!user) return;

      const upperCode = code.toUpperCase();
      const amount = giftCodes[upperCode];

      if (!amount) {
        socket.emit("transactionResult", { success: false, type: 'gift_invalid' });
        return;
      }

      if (user.redeemedGifts.includes(upperCode)) {
        socket.emit("transactionResult", { success: false, type: 'gift_already_used' });
        return;
      }

      // Success
      user.balance += amount;
      user.redeemedGifts.push(upperCode);
      
      const historyItem = {
        id: Math.random().toString(36).substr(2, 9),
        userId,
        code: upperCode,
        amount,
        time: new Date().toISOString()
      };
      
      globalState.giftHistory.unshift(historyItem);
      
      // Also add to requests for general history view if needed
      globalState.requests.unshift({
        id: historyItem.id,
        userId,
        type: 'gift',
        amount,
        status: 'approved',
        time: historyItem.time
      });

      addLog("GIFT_REDEEM", `User ${userId} redeemed gift code ${upperCode} for ₹${amount}`);
      
      io.to(userId).emit("userUpdate", user);
      io.to(userId).emit("transactionResult", { success: true, type: 'gift_redeem', amount });
      io.emit("globalUpdate", globalState);
    });

    socket.on("handleRequest", (data: { requestId: string; action: 'approve' | 'reject' }) => {
      const requestIndex = globalState.requests.findIndex(r => r.id === data.requestId);
      if (requestIndex !== -1) {
        const request = globalState.requests[requestIndex];
        if (request.status === 'pending') {
          request.status = data.action === 'approve' ? 'approved' : 'rejected';
          
          if (data.action === 'approve') {
            let user = users.get(request.userId);
            if (!user) {
              user = { 
                id: request.userId, 
                balance: 1000, 
                bets: [], 
                referralCode: generateReferralCode(),
                referredBy: null,
                referrals: [],
                referralBonus: 0,
                vipLevel: 0,
                totalDeposit: 0,
                totalBet: 0,
                redeemedGifts: []
              };
              users.set(request.userId, user);
            }
            
            if (request.type === 'deposit') {
              user.balance += request.amount;
              user.totalDeposit += request.amount;
              
              // Update VIP Level based on total deposit
              if (user.totalDeposit >= 100000) user.vipLevel = 5;
              else if (user.totalDeposit >= 50000) user.vipLevel = 4;
              else if (user.totalDeposit >= 10000) user.vipLevel = 3;
              else if (user.totalDeposit >= 5000) user.vipLevel = 2;
              else if (user.totalDeposit >= 1000) user.vipLevel = 1;
            } else if (request.type === 'withdrawal') {
              if (user.balance >= request.amount) {
                user.balance -= request.amount;
              } else {
                request.status = 'rejected';
              }
            }
            io.to(request.userId).emit("userUpdate", user);
            io.to(request.userId).emit("transactionResult", { success: true, type: request.type });
          } else {
            io.to(request.userId).emit("transactionResult", { success: false, type: request.type });
          }
          io.emit("globalUpdate", globalState);
        }
      }
    });

    socket.on("adminOverride", (data: { mode: string; number: number }) => {
      const state = gameStates[data.mode];
      if (state) {
        state.adminOverride = data.number;
        addLog("OVERRIDE", `Admin set next winning number for ${data.mode} to ${data.number}`);
      }
    });

    socket.on("adminAdjustBalance", (data: { userId: string; amount: number; type: 'add' | 'deduct' }) => {
      let user = users.get(data.userId);
      if (!user) {
        user = { 
          id: data.userId, 
          balance: 1000, 
          bets: [], 
          referralCode: generateReferralCode(),
          referredBy: null,
          referrals: [],
          referralBonus: 0,
          vipLevel: 0,
          totalDeposit: 0,
          totalBet: 0,
          redeemedGifts: []
        };
        users.set(data.userId, user);
      }
      
      const oldBalance = user.balance;
      if (data.type === 'add') {
        user.balance += data.amount;
      } else {
        user.balance = Math.max(0, user.balance - data.amount);
      }
      
      addLog("BALANCE_ADJUST", `Admin ${data.type}ed ₹${data.amount} to user ${data.userId}. (₹${oldBalance.toFixed(2)} -> ₹${user.balance.toFixed(2)})`);
      
      io.to(data.userId).emit("userUpdate", user);
      io.emit("globalUpdate", globalState);
    });
  });

  // API Routes
  app.get("/api/state", (req, res) => res.json({ gameStates, globalState }));
  app.get("/api/users", (req, res) => res.json(Array.from(users.values())));
  app.get("/api/user/:id", (req, res) => {
    const user = users.get(req.params.id) || { 
      balance: 1000, 
      bets: [], 
      referralCode: generateReferralCode(),
      referredBy: null,
      referrals: [],
      referralBonus: 0,
      vipLevel: 0,
      totalDeposit: 0,
      totalBet: 0,
      redeemedGifts: []
    };
    res.json(user);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
