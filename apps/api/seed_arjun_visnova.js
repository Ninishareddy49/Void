const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

// Merchants by category
const MERCHANTS = {
  "Food & Dining": [
    "Swiggy",
    "Zomato",
    "Dominos",
    "Starbucks",
    "McDonalds",
    "Haldirams",
  ],
  Groceries: ["BigBasket", "Blinkit", "Zepto", "DMart", "Reliance Fresh"],
  Shopping: ["Amazon India", "Flipkart", "Myntra", "Ajio", "Nykaa"],
  Transportation: ["Uber India", "Ola Cabs", "Rapido", "Indian Oil"],
  Entertainment: ["Netflix", "Spotify", "BookMyShow", "PVR Cinemas"],
  Utilities: ["BESCOM", "Jio Fiber", "Airtel", "Tata Power"],
  Housing: ["Rent Payment", "Society Maintenance", "Property Tax"],
  Crypto: ["WazirX", "CoinDCX", "Binance P2P"],
  Other: ["Misc Purchase", "Cash Withdrawal", "Transfer"],
};

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function seedArjun() {
  console.log("🌱 Starting focused seed for arjun@visnova.com...\n");

  const passwordHash = await bcrypt.hash("password123", 10);
  const email = "arjun@visnova.com";

  // Find or create Arjun
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        name: "Arjun Mehta",
        password: passwordHash,
        role: "USER",
      },
    });
    console.log("✅ Created user: Arjun Mehta");
  } else {
    console.log("✅ Found existing user: Arjun Mehta (ID: " + user.id + ")");
  }

  // CLEANUP
  console.log("🗑️  Cleaning existing data...");
  await prisma.transaction.deleteMany({ where: { userId: user.id } });
  await prisma.creditScore.deleteMany({ where: { userId: user.id } });
  await prisma.subscription.deleteMany({ where: { userId: user.id } });
  await prisma.alert.deleteMany({ where: { userId: user.id } });

  // GENERATE TRANSACTIONS
  const transactions = [];
  const now = new Date();
  const salary = 160000; // Monthly salary in INR

  console.log("\n📅 Generating transactions for the past 90 days...\n");

  // Generate for each day from 90 days ago to today
  for (let daysAgo = 90; daysAgo >= 0; daysAgo--) {
    const dayDate = new Date(now);
    dayDate.setDate(now.getDate() - daysAgo);
    dayDate.setHours(0, 0, 0, 0);

    const dayOfMonth = dayDate.getDate();
    const dayStr = dayDate.toISOString().split("T")[0];

    // SALARY on 1st of month
    if (dayOfMonth === 1) {
      const salaryTimestamp = new Date(dayDate);
      salaryTimestamp.setHours(10, 0, 0, 0);

      transactions.push({
        userId: user.id,
        amount: salary,
        type: "CREDIT",
        category: "Salary",
        merchant: "Tech Corp India - NEFT",
        timestamp: salaryTimestamp,
        isFraud: false,
        fraudScore: 0.01,
      });
      console.log(`💰 ${dayStr}: Salary credited ₹${salary.toLocaleString()}`);
    }

    // DAILY EXPENSES (1-4 per day)
    const numTxToday = Math.floor(Math.random() * 4) + 1;

    for (let i = 0; i < numTxToday; i++) {
      // Pick category based on weighted probability
      const rand = Math.random();
      let category;
      if (rand < 0.3) category = "Food & Dining";
      else if (rand < 0.45) category = "Groceries";
      else if (rand < 0.6) category = "Shopping";
      else if (rand < 0.75) category = "Transportation";
      else if (rand < 0.85) category = "Entertainment";
      else if (rand < 0.92) category = "Utilities";
      else if (rand < 0.96) category = "Housing";
      else if (rand < 0.98) category = "Crypto";
      else category = "Other";

      // Generate realistic amount by category
      let amount;
      switch (category) {
        case "Food & Dining":
          amount = 100 + Math.floor(Math.random() * 700);
          break;
        case "Groceries":
          amount = 200 + Math.floor(Math.random() * 2000);
          break;
        case "Shopping":
          amount = 500 + Math.floor(Math.random() * 5000);
          break;
        case "Transportation":
          amount = 50 + Math.floor(Math.random() * 500);
          break;
        case "Entertainment":
          amount = 100 + Math.floor(Math.random() * 1000);
          break;
        case "Utilities":
          amount = 500 + Math.floor(Math.random() * 2500);
          break;
        case "Housing":
          amount = 15000 + Math.floor(Math.random() * 20000);
          break;
        case "Crypto":
          amount = 1000 + Math.floor(Math.random() * 15000);
          break;
        default:
          amount = 100 + Math.floor(Math.random() * 1000);
      }

      // Random time during the day
      const txTimestamp = new Date(dayDate);
      txTimestamp.setHours(
        8 + Math.floor(Math.random() * 14), // 8 AM to 10 PM
        Math.floor(Math.random() * 60),
        Math.floor(Math.random() * 60),
      );

      transactions.push({
        userId: user.id,
        amount: -amount, // Negative for expenses
        type: "DEBIT",
        category,
        merchant: randomChoice(MERCHANTS[category] || MERCHANTS["Other"]),
        timestamp: txTimestamp,
        isFraud: false,
        fraudScore: 0.05,
      });
    }
  }

  // Log date distribution
  const dateCount = {};
  transactions.forEach((t) => {
    const dateKey = t.timestamp.toISOString().split("T")[0];
    dateCount[dateKey] = (dateCount[dateKey] || 0) + 1;
  });

  console.log("\n📊 Transaction Distribution (sample):");
  const dates = Object.keys(dateCount).sort();
  console.log(`   First date: ${dates[0]} (${dateCount[dates[0]]} txns)`);
  console.log(
    `   Last date:  ${dates[dates.length - 1]} (${dateCount[dates[dates.length - 1]]} txns)`,
  );
  console.log(`   Total days: ${dates.length}`);
  console.log(`   Total transactions: ${transactions.length}`);

  // Save to database
  console.log("\n💾 Saving to database...");
  await prisma.transaction.createMany({ data: transactions });

  // Create credit score
  await prisma.creditScore.create({
    data: {
      userId: user.id,
      score: 785,
      riskTier: "GOOD",
      paymentHistory: 98.5,
      creditUtilization: 35,
      accountAge: 5.2,
      creditMix: 80,
      recentInquiries: 1,
      explanation: "Excellent payment history with healthy credit utilization.",
      factors: [
        "On-time payments",
        "Low credit utilization",
        "Good credit mix",
      ],
    },
  });

  // Create subscriptions
  await prisma.subscription.createMany({
    data: [
      {
        userId: user.id,
        name: "Netflix Premium",
        amount: 649,
        frequency: "MONTHLY",
        category: "Entertainment",
        nextBillingDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        isActive: true,
      },
      {
        userId: user.id,
        name: "Spotify",
        amount: 119,
        frequency: "MONTHLY",
        category: "Entertainment",
        nextBillingDate: new Date(Date.now() + 19 * 24 * 60 * 60 * 1000),
        isActive: true,
      },
      {
        userId: user.id,
        name: "Amazon Prime",
        amount: 1499,
        frequency: "YEARLY",
        category: "Shopping",
        nextBillingDate: new Date(Date.now() + 59 * 24 * 60 * 60 * 1000),
        isActive: true,
      },
    ],
  });

  console.log("\n✅ SEED COMPLETE for arjun@visnova.com!");
  console.log(`   📝 ${transactions.length} transactions created`);
  console.log(`   📅 Date range: ${dates[0]} to ${dates[dates.length - 1]}`);
  console.log(`   💳 Credit score: 785 (GOOD)`);
  console.log(`   📺 3 subscriptions added\n`);
}

seedArjun()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
