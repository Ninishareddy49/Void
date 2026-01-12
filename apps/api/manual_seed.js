const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

// Indian Merchants & Categories
const MERCHANTS = {
  FOOD: [
    "Swiggy",
    "Zomato",
    "Dominos Pizza",
    "Starbucks",
    "Haldirams",
    "McDonalds",
    "Chai Point",
    "Burger King",
  ],
  GROCERY: [
    "BigBasket",
    "Blinkit",
    "Zepto",
    "DMart",
    "Reliance Smart",
    "More Supermarket",
    "Local Kirana",
  ],
  SHOPPING: [
    "Amazon India",
    "Flipkart",
    "Myntra",
    "Ajio",
    "Nykaa",
    "Zara",
    "H&M",
    "Decathlon",
  ],
  TRAVEL: [
    "Uber India",
    "Ola Cabs",
    "IRCTC",
    "MakeMyTrip",
    "IndiGo",
    "Rapido",
    "Petrol Pump",
  ],
  UTILITY: [
    "BESCOM",
    "Jio Fiber",
    "Airtel Broadband",
    "Tata Hydro",
    "Mahanagar Gas",
  ],
  ENTERTAINMENT: [
    "Netflix",
    "Spotify",
    "BookMyShow",
    "PVR Cinemas",
    "Disney+ Hotstar",
    "Apple Music",
  ],
  HEALTH: [
    "Apollo Pharmacy",
    "Practo",
    "Cult.fit",
    "Local Clinic",
    "Pharmeasy",
  ],
};

// Subscription Services
const SUBSCRIPTIONS = [
  {
    name: "Netflix Premium",
    amount: 649,
    category: "Entertainment",
    freq: "MONTHLY",
  },
  {
    name: "Spotify Duo",
    amount: 149,
    category: "Entertainment",
    freq: "MONTHLY",
  },
  {
    name: "YouTube Premium",
    amount: 129,
    category: "Entertainment",
    freq: "MONTHLY",
  },
  { name: "Amazon Prime", amount: 1499, category: "Shopping", freq: "YEARLY" },
  { name: "Swiggy One", amount: 899, category: "Food", freq: "QUARTERLY" },
  { name: "Cult.fit Elite", amount: 12000, category: "Health", freq: "YEARLY" },
  { name: "Jio Fiber Plan", amount: 999, category: "Utility", freq: "MONTHLY" },
  { name: "Google One", amount: 1300, category: "Tech", freq: "YEARLY" },
];

// Stocks for Portfolio
const STOCKS = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries",
    price: 2400,
    type: "STOCK",
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    price: 3500,
    type: "STOCK",
  },
  { symbol: "INFY", name: "Infosys", price: 1400, type: "STOCK" },
  { symbol: "HDFCBANK", name: "HDFC Bank", price: 1600, type: "STOCK" },
  { symbol: "TATAMOTORS", name: "Tata Motors", price: 600, type: "STOCK" },
  { symbol: "NIFTYBEES", name: "Nippon India ETF", price: 220, type: "ETF" },
  { symbol: "GOLD", name: "Sovereign Gold Bond", price: 5800, type: "BOND" },
  { symbol: "BTC", name: "Bitcoin", price: 3500000, type: "CRYPTO" },
  { symbol: "ETH", name: "Ethereum", price: 200000, type: "CRYPTO" },
];

// User Persona: [Income Range, Spending Habit (0-1), Name]
const PERSONAS = [
  {
    name: "Arjun Mehta",
    email: "arjun@void.com",
    salary: 120000,
    spendRate: 0.6,
    role: "USER",
  },
  {
    name: "Priya Sharma",
    email: "priya@void.com",
    salary: 85000,
    spendRate: 0.4,
    role: "USER",
  },
  {
    name: "Rahul Verma",
    email: "rahul@void.com",
    salary: 250000,
    spendRate: 0.8,
    role: "USER",
  },
  {
    name: "Sneha Gupta",
    email: "sneha@void.com",
    salary: 45000,
    spendRate: 0.9,
    role: "USER",
  }, // Living paycheck to paycheck
  {
    name: "Vikram Singh",
    email: "vikram@void.com",
    salary: 180000,
    spendRate: 0.5,
    role: "USER",
  },
  {
    name: "Ananya Reddy",
    email: "ananya@void.com",
    salary: 95000,
    spendRate: 0.45,
    role: "USER",
  },
  {
    name: "Karthik Iyer",
    email: "karthik@void.com",
    salary: 320000,
    spendRate: 0.3,
    role: "USER",
  }, // Super saver
  {
    name: "Neha Patel",
    email: "neha@void.com",
    salary: 60000,
    spendRate: 0.7,
    role: "USER",
  },
  {
    name: "Rohan Das",
    email: "rohan@void.com",
    salary: 150000,
    spendRate: 0.65,
    role: "USER",
  },
  {
    name: "Mira Kapoor",
    email: "mira@void.com",
    salary: 210000,
    spendRate: 0.55,
    role: "USER",
  },
  {
    name: "Aditya Roy",
    email: "aditya@void.com",
    salary: 55000,
    spendRate: 0.85,
    role: "USER",
  },
  {
    name: "Kavita Nair",
    email: "kavita@void.com",
    salary: 110000,
    spendRate: 0.5,
    role: "USER",
  },
  {
    name: "Siddharth Malhotra",
    email: "sid@void.com",
    salary: 450000,
    spendRate: 0.6,
    role: "USER",
  }, // High Net Worth
  {
    name: "Pooja Hegde",
    email: "pooja@void.com",
    salary: 75000,
    spendRate: 0.75,
    role: "USER",
  },
  {
    name: "Varun Dhawan",
    email: "varun@void.com",
    salary: 130000,
    spendRate: 0.95,
    role: "USER",
  },
  {
    name: "Shraddha Kapoor",
    email: "shraddha@void.com",
    salary: 190000,
    spendRate: 0.4,
    role: "USER",
  },
  {
    name: "Ranbir Kapoor",
    email: "ranbir@void.com",
    salary: 300000,
    spendRate: 0.8,
    role: "USER",
  },
  {
    name: "Alia Bhatt",
    email: "alia@void.com",
    salary: 280000,
    spendRate: 0.5,
    role: "USER",
  },
  {
    name: "Virat Kohli",
    email: "virat@void.com",
    salary: 800000,
    spendRate: 0.2,
    role: "USER",
  },
  {
    name: "Anushka Sharma",
    email: "anushka@void.com",
    salary: 750000,
    spendRate: 0.3,
    role: "USER",
  },
];

function randomDate(start, end) {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  );
}

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  console.log("🌱 Starting comprehensive manual data seed...");

  // 1. Create Users
  const passwordHash = await bcrypt.hash("password123", 10);

  for (const p of PERSONAS) {
    console.log(`Processing user: ${p.name}...`);

    // Check if user exists
    let user = await prisma.user.findUnique({ where: { email: p.email } });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: p.email,
          name: p.name,
          password: passwordHash,
          role: p.role,
        },
      });
    }

    // CLEANUP EXISTING DATA
    await prisma.transaction.deleteMany({ where: { userId: user.id } });
    await prisma.creditScore.deleteMany({ where: { userId: user.id } });
    await prisma.subscription.deleteMany({ where: { userId: user.id } });
    await prisma.holding.deleteMany({
      where: { portfolio: { userId: user.id } },
    });
    await prisma.portfolio.deleteMany({ where: { userId: user.id } });
    await prisma.alert.deleteMany({ where: { userId: user.id } });

    // 2. Generate Transactions (Last 90 Days)
    const transactions = [];
    const now = new Date();
    const startDate = new Date();
    startDate.setDate(now.getDate() - 90);

    // Salary (Income)
    for (let i = 0; i < 3; i++) {
      const salaryDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      if (salaryDate <= now) {
        transactions.push({
          userId: user.id,
          amount: p.salary,
          type: "CREDIT",
          category: "Salary",
          merchant: "Tech Corp India",
          timestamp: salaryDate,
          isFraud: false,
          fraudScore: 0.0,
        });
      }
    }

    // Daily Expenses
    let currentDate = new Date(startDate);
    while (currentDate <= now) {
      const dailyTxCount = Math.floor(Math.random() * 4);

      for (let k = 0; k < dailyTxCount; k++) {
        const rand = Math.random();
        let category = "Food & Dining";
        let merchantList = MERCHANTS.FOOD;

        if (rand < 0.3) {
          category = "Food & Dining";
          merchantList = MERCHANTS.FOOD;
        } else if (rand < 0.5) {
          category = "Groceries";
          merchantList = MERCHANTS.GROCERY;
        } else if (rand < 0.7) {
          category = "Shopping";
          merchantList = MERCHANTS.SHOPPING;
        } else if (rand < 0.85) {
          category = "Transportation";
          merchantList = MERCHANTS.TRAVEL;
        } else if (rand < 0.95) {
          category = "Entertainment";
          merchantList = MERCHANTS.ENTERTAINMENT;
        } else {
          category = "Health & Wellness";
          merchantList = MERCHANTS.HEALTH;
        }

        const baseAmount = Math.floor(Math.random() * 2000) + 100;
        const amount = Math.floor(baseAmount * (p.salary / 100000));

        if (p.spendRate < 0.5 && amount > 2000) continue;

        transactions.push({
          userId: user.id,
          amount: -amount,
          type: "DEBIT",
          category: category,
          merchant: randomChoice(merchantList),
          timestamp: new Date(currentDate.getTime() + Math.random() * 40000000),
          isFraud: false,
          fraudScore: 0.1,
        });
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    await prisma.transaction.createMany({ data: transactions });

    // 3. Credit Score
    // Higher salary + lower spend rate = Better Score
    let baseScore = 650;
    if (p.salary > 100000) baseScore += 50;
    if (p.salary > 200000) baseScore += 50;
    if (p.spendRate < 0.6) baseScore += 80;
    else if (p.spendRate > 0.8) baseScore -= 50;

    // Cap score 300-850
    const finalScore = Math.max(300, Math.min(850, baseScore));
    let riskTier = "FAIR";
    if (finalScore >= 800) riskTier = "EXCELLENT";
    else if (finalScore >= 740) riskTier = "GOOD";
    else if (finalScore < 580) riskTier = "POOR";

    await prisma.creditScore.create({
      data: {
        userId: user.id,
        score: finalScore,
        riskTier: riskTier,
        paymentHistory: 98.5,
        creditUtilization: p.spendRate * 100, // Roughly maps to utilization
        accountAge: 4.2,
        creditMix: 75,
        recentInquiries: Math.floor(Math.random() * 3),
        explanation: "Your credit usage is stable.",
        factors: ["Consistent payments", "Low credit utilization"],
      },
    });

    // 4. Subscriptions
    const numSubs = Math.floor(Math.random() * 4) + 1;
    const userSubs = [];
    for (let i = 0; i < numSubs; i++) {
      const sub = randomChoice(SUBSCRIPTIONS);
      // Avoid duplicate subs
      if (!userSubs.find((s) => s.name === sub.name)) {
        userSubs.push({
          userId: user.id,
          name: sub.name,
          amount: sub.amount,
          frequency: sub.freq,
          category: sub.category,
          nextBillingDate: new Date(now.getTime() + Math.random() * 2592000000), // Within next 30 days
          isActive: true,
        });
      }
    }
    await prisma.subscription.createMany({ data: userSubs });

    // 5. Portfolio & Holdings (Investments)
    // Only for users with salary > 50k
    if (p.salary > 50000) {
      const portfolio = await prisma.portfolio.create({
        data: {
          userId: user.id,
          name: "Main Investment Portfolio",
          totalValue: 0, // Will calculate
          riskProfile: p.spendRate > 0.7 ? "AGGRESSIVE" : "MODERATE",
        },
      });

      const holdings = [];
      let totalValue = 0;
      const numStocks = Math.floor(Math.random() * 5) + 2;

      for (let i = 0; i < numStocks; i++) {
        const stock = randomChoice(STOCKS);
        if (!holdings.find((h) => h.symbol === stock.symbol)) {
          const qty = Math.floor(Math.random() * 50) + 1;
          const currentValue = qty * stock.price;
          totalValue += currentValue;

          holdings.push({
            portfolioId: portfolio.id,
            symbol: stock.symbol,
            name: stock.name,
            quantity: qty,
            avgCost: stock.price * (0.8 + Math.random() * 0.4), // +/- 20%
            currentPrice: stock.price,
            assetType: stock.type,
          });
        }
      }

      await prisma.holding.createMany({ data: holdings });
      await prisma.portfolio.update({
        where: { id: portfolio.id },
        data: { totalValue: totalValue },
      });
    }

    // 6. Alerts
    await prisma.alert.createMany({
      data: [
        {
          userId: user.id,
          type: "CREDIT_CHANGE",
          title: "Credit Score Updated",
          message: `Your credit score updated to ${finalScore}`,
          severity: "LOW",
          isRead: false,
        },
        {
          userId: user.id,
          type: "SUBSCRIPTION_RENEWAL",
          title: "Upcoming Charge",
          message: "Netflix subscription renewal in 3 days",
          severity: "MEDIUM",
          isRead: false,
        },
      ],
    });

    console.log(`✅ Completed data seed for ${p.name}`);
  }

  console.log("🚀 Comprehensive Seed Completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
