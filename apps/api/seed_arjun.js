/**
 * ============================================
 * COMPREHENSIVE ARJUN SEED DATA
 * 4 Years of Financial History (2022-2026)
 * ============================================
 *
 * Features:
 * - Starting salary: ₹79,000/month
 * - 6% raise every 5 months (non-linear)
 * - Life events: Car loan, Resort trips, Medical emergencies
 * - Realistic spending patterns across categories
 * - Investment purchases and portfolio growth
 */

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

// ============================================
// MERCHANT DATA
// ============================================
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
    "Pizza Hut",
    "KFC",
    "Cafe Coffee Day",
  ],
  GROCERY: [
    "BigBasket",
    "Blinkit",
    "Zepto",
    "DMart",
    "Reliance Smart",
    "More Supermarket",
    "Local Kirana",
    "Nature's Basket",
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
    "Croma",
    "Reliance Digital",
  ],
  TRAVEL: [
    "Uber India",
    "Ola Cabs",
    "IRCTC",
    "MakeMyTrip",
    "IndiGo",
    "Rapido",
    "Indian Oil",
    "HP Petrol",
    "Bharat Petroleum",
  ],
  UTILITY: [
    "BESCOM",
    "Jio Fiber",
    "Airtel Broadband",
    "Tata Power",
    "Mahanagar Gas",
    "BWSSB",
    "BBMP Tax",
  ],
  ENTERTAINMENT: [
    "Netflix",
    "Spotify",
    "BookMyShow",
    "PVR Cinemas",
    "Disney+ Hotstar",
    "Apple Music",
    "Amazon Prime Video",
    "INOX",
  ],
  HEALTH: [
    "Apollo Pharmacy",
    "Practo",
    "Cult.fit",
    "Local Clinic",
    "Pharmeasy",
    "1mg",
    "Max Hospital",
    "Manipal Hospital",
  ],
  RENT: [
    "House Rent - Koramangala",
    "House Rent - HSR Layout",
    "House Rent - Indiranagar",
  ],
};

// Life Events (One-time transactions - scaled to be AFFORDABLE)
// Arjun saves roughly 25-30% of salary each month
// By end of 2025, he has ~₹8-10L in savings accumulated
const LIFE_EVENTS = {
  // Car loan taken in mid-2023 after 1.5 years of savings (~₹5L saved)
  CAR_LOAN: {
    description: "Car Loan EMI - Tata Nexon",
    amount: 15500,
    startDate: new Date("2023-06-01"),
  },
  CAR_DOWNPAYMENT: {
    description: "Tata Nexon - Down Payment",
    amount: 250000,
    date: new Date("2023-05-15"),
  },
  CAR_INSURANCE: {
    description: "Car Insurance - ICICI Lombard",
    amount: 18000,
  },

  // Vacations - affordable based on savings at the time
  RESORT_TRIPS: [
    {
      description: "Goa Trip - Beach Resort",
      amount: 25000,
      date: new Date("2022-12-24"),
    },
    {
      description: "Coorg Weekend - Homestay",
      amount: 12000,
      date: new Date("2023-10-14"),
    },
    {
      description: "Goa New Year Trip",
      amount: 35000,
      date: new Date("2024-12-28"),
    },
    {
      description: "Ooty Weekend Getaway",
      amount: 15000,
      date: new Date("2024-08-15"),
    },
    {
      description: "Kerala Backwaters Trip",
      amount: 18000,
      date: new Date("2025-03-22"),
    },
    {
      description: "Thailand Trip - Phuket",
      amount: 85000,
      date: new Date("2025-11-15"),
    }, // After 4 years of savings
  ],

  MEDICAL: [
    {
      description: "Dental Cleaning",
      amount: 3500,
      date: new Date("2023-02-18"),
    },
    {
      description: "Eye Checkup + Glasses",
      amount: 8500,
      date: new Date("2024-07-08"),
    },
    {
      description: "Annual Health Checkup",
      amount: 5500,
      date: new Date("2025-01-05"),
    },
  ],

  EDUCATION: [
    {
      description: "Udemy Course Bundle",
      amount: 2500,
      date: new Date("2022-08-01"),
    },
    {
      description: "AWS Certification",
      amount: 15000,
      date: new Date("2023-04-15"),
    },
    {
      description: "Online MBA Prep",
      amount: 25000,
      date: new Date("2024-11-01"),
    },
  ],

  // Electronics - bought gradually, not all at once
  ELECTRONICS: [
    { description: "AirPods Pro", amount: 24900, date: new Date("2022-10-20") },
    {
      description: "Samsung Galaxy S23",
      amount: 74999,
      date: new Date("2023-09-22"),
    },
    {
      description: "Sony WH-1000XM4",
      amount: 22990,
      date: new Date("2024-03-15"),
    },
    {
      description: "iPad 10th Gen",
      amount: 44900,
      date: new Date("2025-06-10"),
    },
  ],

  FURNITURE: [
    {
      description: "Study Chair - IKEA",
      amount: 12000,
      date: new Date("2023-07-20"),
    },
    {
      description: "Mattress - Sleepwell",
      amount: 18000,
      date: new Date("2024-01-10"),
    },
    {
      description: "Computer Desk",
      amount: 8500,
      date: new Date("2024-09-05"),
    },
  ],
};

// Subscriptions
const SUBSCRIPTIONS = [
  {
    name: "Netflix Premium",
    amount: 649,
    category: "Entertainment",
    freq: "MONTHLY",
    startDate: new Date("2022-01-15"),
  },
  {
    name: "Spotify Premium",
    amount: 119,
    category: "Entertainment",
    freq: "MONTHLY",
    startDate: new Date("2022-03-01"),
  },
  {
    name: "YouTube Premium",
    amount: 129,
    category: "Entertainment",
    freq: "MONTHLY",
    startDate: new Date("2022-06-01"),
  },
  {
    name: "Amazon Prime",
    amount: 1499,
    category: "Shopping",
    freq: "YEARLY",
    startDate: new Date("2022-01-01"),
  },
  {
    name: "Swiggy One",
    amount: 899,
    category: "Food",
    freq: "QUARTERLY",
    startDate: new Date("2023-01-15"),
  },
  {
    name: "Cult.fit Elite",
    amount: 12000,
    category: "Health",
    freq: "YEARLY",
    startDate: new Date("2022-04-01"),
  },
  {
    name: "Jio Fiber",
    amount: 999,
    category: "Utility",
    freq: "MONTHLY",
    startDate: new Date("2022-01-01"),
  },
  {
    name: "iCloud+ 200GB",
    amount: 75,
    category: "Tech",
    freq: "MONTHLY",
    startDate: new Date("2022-11-01"),
  },
  {
    name: "Notion Plus",
    amount: 800,
    category: "Productivity",
    freq: "MONTHLY",
    startDate: new Date("2023-05-01"),
  },
  {
    name: "ChatGPT Plus",
    amount: 1900,
    category: "Tech",
    freq: "MONTHLY",
    startDate: new Date("2023-12-01"),
  },
];

// Stocks for Investment Transactions
const STOCKS = [
  {
    symbol: "RELIANCE",
    name: "Reliance Industries",
    buyDates: ["2022-03-15", "2023-01-10", "2024-05-20"],
    price: 2400,
  },
  {
    symbol: "TCS",
    name: "Tata Consultancy Services",
    buyDates: ["2022-06-01", "2023-08-15"],
    price: 3500,
  },
  {
    symbol: "INFY",
    name: "Infosys",
    buyDates: ["2022-09-10", "2024-02-28"],
    price: 1400,
  },
  {
    symbol: "HDFCBANK",
    name: "HDFC Bank",
    buyDates: ["2022-12-01", "2024-07-10"],
    price: 1600,
  },
  {
    symbol: "TATAMOTORS",
    name: "Tata Motors",
    buyDates: ["2023-03-22", "2025-01-05"],
    price: 600,
  },
  {
    symbol: "NIFTYBEES",
    name: "Nippon India ETF",
    buyDates: ["2022-04-15", "2023-04-15", "2024-04-15", "2025-04-15"],
    price: 220,
  },
];

// ============================================
// UTILITY FUNCTIONS
// ============================================

function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInRange(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Calculate salary with 6% raise every 5 months
 * Starting: ₹79,000 from Jan 2022
 */
function getSalaryForMonth(date) {
  const startDate = new Date("2022-01-01");
  const monthsDiff =
    (date.getFullYear() - startDate.getFullYear()) * 12 +
    (date.getMonth() - startDate.getMonth());

  const raiseCount = Math.floor(monthsDiff / 5); // 6% raise every 5 months
  let salary = 79000;

  for (let i = 0; i < raiseCount; i++) {
    salary = Math.round(salary * 1.06); // 6% increase
  }

  return salary;
}

/**
 * Get spending pattern based on month (festivals, seasons)
 */
function getMonthlySpendMultiplier(month) {
  // Higher spending in Oct-Dec (Diwali, Christmas, New Year)
  if (month >= 9 && month <= 11) return 1.3;
  // Higher in March (Financial Year End)
  if (month === 2) return 1.2;
  // Lower in Jan-Feb (post-holiday)
  if (month <= 1) return 0.85;
  return 1.0;
}

// ============================================
// MAIN SEED FUNCTION
// ============================================

async function seedArjunData() {
  console.log("🚀 Starting comprehensive Arjun data seed (2022-2026)...\n");

  // Find or create Arjun
  const passwordHash = await bcrypt.hash("password123", 10);

  let arjun = await prisma.user.findUnique({
    where: { email: "arjun@void.com" },
  });

  if (!arjun) {
    arjun = await prisma.user.create({
      data: {
        email: "arjun@void.com",
        name: "Arjun Mehta",
        password: passwordHash,
        role: "USER",
      },
    });
    console.log("✅ Created Arjun user");
  } else {
    console.log("📌 Found existing Arjun user");
  }

  // CLEANUP existing data
  console.log("🧹 Cleaning existing data...");
  await prisma.transaction.deleteMany({ where: { userId: arjun.id } });
  await prisma.creditScore.deleteMany({ where: { userId: arjun.id } });
  await prisma.subscription.deleteMany({ where: { userId: arjun.id } });
  await prisma.holding.deleteMany({
    where: { portfolio: { userId: arjun.id } },
  });
  await prisma.portfolio.deleteMany({ where: { userId: arjun.id } });
  await prisma.alert.deleteMany({ where: { userId: arjun.id } });

  const allTransactions = [];
  const startDate = new Date("2022-01-01");
  const endDate = new Date(); // Today

  console.log("\n📅 Generating transactions from 2022-01-01 to today...\n");

  // ============================================
  // SALARY CREDITS
  // ============================================
  console.log("💰 Adding salary credits with 6% raises every 5 months...");
  let salaryTotal = 0;
  let currentMonth = new Date(startDate);

  while (currentMonth <= endDate) {
    const salary = getSalaryForMonth(currentMonth);
    salaryTotal += salary;

    allTransactions.push({
      userId: arjun.id,
      amount: salary,
      type: "CREDIT",
      category: "Salary",
      merchant: "TechCorp Solutions Pvt Ltd",
      description: `Monthly Salary - ${currentMonth.toLocaleString("default", { month: "long", year: "numeric" })}`,
      timestamp: new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        1,
        10,
        0,
        0,
      ),
      isFraud: false,
      fraudScore: 0.0,
      city: "Bangalore",
      country: "India",
    });

    currentMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      1,
    );
  }
  console.log(`   Total salary earned: ₹${salaryTotal.toLocaleString()}`);

  // ============================================
  // RENT PAYMENTS
  // ============================================
  console.log("🏠 Adding rent payments...");
  let rentMonth = new Date(startDate);
  let rentAmount = 22000; // Starting rent

  while (rentMonth <= endDate) {
    // Rent increase every 12 months
    if (rentMonth.getMonth() === 3 && rentMonth.getFullYear() > 2022) {
      rentAmount = Math.round(rentAmount * 1.08); // 8% annual increase
    }

    allTransactions.push({
      userId: arjun.id,
      amount: -rentAmount,
      type: "DEBIT",
      category: "Rent",
      merchant:
        rentMonth.getFullYear() < 2024
          ? "House Rent - Koramangala"
          : "House Rent - HSR Layout",
      description: `Rent - ${rentMonth.toLocaleString("default", { month: "long", year: "numeric" })}`,
      timestamp: new Date(
        rentMonth.getFullYear(),
        rentMonth.getMonth(),
        5,
        11,
        30,
        0,
      ),
      isFraud: false,
      fraudScore: 0.0,
      city: "Bangalore",
      country: "India",
    });

    rentMonth = new Date(rentMonth.getFullYear(), rentMonth.getMonth() + 1, 1);
  }

  // ============================================
  // UTILITY BILLS (Monthly)
  // ============================================
  console.log("💡 Adding utility bills...");
  let utilMonth = new Date(startDate);

  while (utilMonth <= endDate) {
    // Electricity
    const elecAmount = randomInRange(1200, 3500);
    allTransactions.push({
      userId: arjun.id,
      amount: -elecAmount,
      type: "DEBIT",
      category: "Utilities",
      merchant: "BESCOM",
      description: `Electricity Bill - ${utilMonth.toLocaleString("default", { month: "short" })}`,
      timestamp: new Date(
        utilMonth.getFullYear(),
        utilMonth.getMonth(),
        randomInRange(10, 15),
        14,
        0,
        0,
      ),
      isFraud: false,
      city: "Bangalore",
      country: "India",
    });

    // Water
    if (utilMonth.getMonth() % 2 === 0) {
      allTransactions.push({
        userId: arjun.id,
        amount: -randomInRange(400, 800),
        type: "DEBIT",
        category: "Utilities",
        merchant: "BWSSB",
        description: "Water Bill",
        timestamp: new Date(
          utilMonth.getFullYear(),
          utilMonth.getMonth(),
          randomInRange(12, 18),
          15,
          0,
          0,
        ),
        isFraud: false,
        city: "Bangalore",
        country: "India",
      });
    }

    utilMonth = new Date(utilMonth.getFullYear(), utilMonth.getMonth() + 1, 1);
  }

  // ============================================
  // CAR LOAN EMI (Starting June 2023)
  // ============================================
  console.log("🚗 Adding car loan EMI payments...");

  // Down payment
  allTransactions.push({
    userId: arjun.id,
    amount: -LIFE_EVENTS.CAR_DOWNPAYMENT.amount,
    type: "DEBIT",
    category: "Vehicle",
    merchant: "Tata Motors - Showroom",
    description: LIFE_EVENTS.CAR_DOWNPAYMENT.description,
    timestamp: LIFE_EVENTS.CAR_DOWNPAYMENT.date,
    isFraud: false,
    city: "Bangalore",
    country: "India",
  });

  // EMIs
  let emiMonth = new Date(LIFE_EVENTS.CAR_LOAN.startDate);
  while (emiMonth <= endDate) {
    allTransactions.push({
      userId: arjun.id,
      amount: -LIFE_EVENTS.CAR_LOAN.amount,
      type: "DEBIT",
      category: "Loan EMI",
      merchant: "HDFC Bank Car Loan",
      description: LIFE_EVENTS.CAR_LOAN.description,
      timestamp: new Date(
        emiMonth.getFullYear(),
        emiMonth.getMonth(),
        5,
        10,
        0,
        0,
      ),
      isFraud: false,
      city: "Bangalore",
      country: "India",
    });

    emiMonth = new Date(emiMonth.getFullYear(), emiMonth.getMonth() + 1, 1);
  }

  // Annual car insurance
  for (let year = 2023; year <= 2025; year++) {
    if (new Date(year, 5, 1) <= endDate) {
      allTransactions.push({
        userId: arjun.id,
        amount: -LIFE_EVENTS.CAR_INSURANCE.amount,
        type: "DEBIT",
        category: "Insurance",
        merchant: "ICICI Lombard",
        description: `${LIFE_EVENTS.CAR_INSURANCE.description} - ${year}`,
        timestamp: new Date(year, 5, 1, 12, 0, 0),
        isFraud: false,
        city: "Bangalore",
        country: "India",
      });
    }
  }

  // ============================================
  // RESORT TRIPS & VACATIONS
  // ============================================
  console.log("🏖️ Adding resort trips and vacations...");
  for (const trip of LIFE_EVENTS.RESORT_TRIPS) {
    if (trip.date <= endDate) {
      allTransactions.push({
        userId: arjun.id,
        amount: -trip.amount,
        type: "DEBIT",
        category: "Travel & Vacation",
        merchant: trip.description.split(" - ")[1] || "Travel Booking",
        description: trip.description,
        timestamp: trip.date,
        isFraud: false,
        city: trip.description.includes("Dubai")
          ? "Dubai"
          : trip.description.includes("Maldives")
            ? "Male"
            : "Bangalore",
        country: trip.description.includes("Dubai")
          ? "UAE"
          : trip.description.includes("Maldives")
            ? "Maldives"
            : "India",
      });
    }
  }

  // ============================================
  // MEDICAL EXPENSES
  // ============================================
  console.log("🏥 Adding medical expenses...");
  for (const med of LIFE_EVENTS.MEDICAL) {
    if (med.date <= endDate) {
      allTransactions.push({
        userId: arjun.id,
        amount: -med.amount,
        type: "DEBIT",
        category: "Healthcare",
        merchant: med.description.split(" - ")[1] || "Hospital",
        description: med.description,
        timestamp: med.date,
        isFraud: false,
        city: "Bangalore",
        country: "India",
      });
    }
  }

  // ============================================
  // EDUCATION & COURSES
  // ============================================
  console.log("📚 Adding education expenses...");
  for (const edu of LIFE_EVENTS.EDUCATION) {
    if (edu.date <= endDate) {
      allTransactions.push({
        userId: arjun.id,
        amount: -edu.amount,
        type: "DEBIT",
        category: "Education",
        merchant: edu.description.split(" - ")[1] || "Online Course",
        description: edu.description,
        timestamp: edu.date,
        isFraud: false,
        city: "Bangalore",
        country: "India",
      });
    }
  }

  // ============================================
  // ELECTRONICS PURCHASES
  // ============================================
  console.log("💻 Adding electronics purchases...");
  for (const item of LIFE_EVENTS.ELECTRONICS) {
    if (item.date <= endDate) {
      allTransactions.push({
        userId: arjun.id,
        amount: -item.amount,
        type: "DEBIT",
        category: "Electronics",
        merchant:
          item.description.includes("iPhone") ||
          item.description.includes("iPad")
            ? "Apple Store"
            : item.description.includes("MacBook")
              ? "Apple Store"
              : item.description.includes("Sony")
                ? "Amazon India"
                : "Croma",
        description: item.description,
        timestamp: item.date,
        isFraud: false,
        city: "Bangalore",
        country: "India",
      });
    }
  }

  // ============================================
  // FURNITURE
  // ============================================
  console.log("🛋️ Adding furniture purchases...");
  for (const item of LIFE_EVENTS.FURNITURE) {
    if (item.date <= endDate) {
      allTransactions.push({
        userId: arjun.id,
        amount: -item.amount,
        type: "DEBIT",
        category: "Home & Furniture",
        merchant: item.description.split(" - ")[0],
        description: item.description,
        timestamp: item.date,
        isFraud: false,
        city: "Bangalore",
        country: "India",
      });
    }
  }

  // ============================================
  // DAILY EXPENSES (Food, Shopping, Transport, etc.)
  // ============================================
  console.log("🍔 Adding daily expenses (this will take a moment)...");

  let currentDay = new Date(startDate);
  while (currentDay <= endDate) {
    const month = currentDay.getMonth();
    const dayOfWeek = currentDay.getDay();
    const spendMultiplier = getMonthlySpendMultiplier(month);

    // Skip some random days (not every day has expenses)
    if (Math.random() < 0.1) {
      currentDay = addDays(currentDay, 1);
      continue;
    }

    // Number of transactions per day (1-4, more on weekends)
    const txCount =
      dayOfWeek === 0 || dayOfWeek === 6
        ? randomInRange(2, 5)
        : randomInRange(1, 3);

    for (let j = 0; j < txCount; j++) {
      const roll = Math.random();
      let category, merchantList, amountRange;

      if (roll < 0.35) {
        category = "Food & Dining";
        merchantList = MERCHANTS.FOOD;
        amountRange = [150, 1200];
      } else if (roll < 0.5) {
        category = "Groceries";
        merchantList = MERCHANTS.GROCERY;
        amountRange = [200, 2500];
      } else if (roll < 0.65) {
        category = "Transportation";
        merchantList = MERCHANTS.TRAVEL;
        amountRange = [100, 1500];
      } else if (roll < 0.78) {
        category = "Shopping";
        merchantList = MERCHANTS.SHOPPING;
        amountRange = [500, 8000];
      } else if (roll < 0.88) {
        category = "Entertainment";
        merchantList = MERCHANTS.ENTERTAINMENT;
        amountRange = [200, 2000];
      } else {
        category = "Health & Wellness";
        merchantList = MERCHANTS.HEALTH;
        amountRange = [100, 1500];
      }

      const baseAmount = randomInRange(amountRange[0], amountRange[1]);
      const amount = Math.round(baseAmount * spendMultiplier);

      allTransactions.push({
        userId: arjun.id,
        amount: -amount,
        type: "DEBIT",
        category: category,
        merchant: randomChoice(merchantList),
        timestamp: new Date(
          currentDay.getFullYear(),
          currentDay.getMonth(),
          currentDay.getDate(),
          randomInRange(8, 22),
          randomInRange(0, 59),
          randomInRange(0, 59),
        ),
        isFraud: false,
        fraudScore: Math.random() * 0.2,
        city: "Bangalore",
        country: "India",
      });
    }

    currentDay = addDays(currentDay, 1);
  }

  // ============================================
  // INVESTMENT PURCHASES
  // ============================================
  console.log("📈 Adding investment purchases...");
  for (const stock of STOCKS) {
    for (const buyDate of stock.buyDates) {
      const date = new Date(buyDate);
      if (date <= endDate) {
        const qty = randomInRange(5, 20);
        const price = Math.round(stock.price * (0.8 + Math.random() * 0.4)); // +/- 20%
        const amount = qty * price;

        allTransactions.push({
          userId: arjun.id,
          amount: -amount,
          type: "INVESTMENT",
          category: "Investments",
          merchant: "Zerodha",
          description: `Buy ${qty} shares of ${stock.symbol}`,
          timestamp: date,
          isFraud: false,
          city: "Bangalore",
          country: "India",
        });
      }
    }
  }

  // ============================================
  // SUBSCRIPTION TRANSACTIONS
  // ============================================
  console.log("📺 Adding subscription payments...");
  for (const sub of SUBSCRIPTIONS) {
    let subDate = new Date(sub.startDate);
    const monthIncrement =
      sub.freq === "MONTHLY" ? 1 : sub.freq === "QUARTERLY" ? 3 : 12;

    while (subDate <= endDate) {
      allTransactions.push({
        userId: arjun.id,
        amount: -sub.amount,
        type: "SUBSCRIPTION",
        category: sub.category,
        merchant: sub.name,
        description: `${sub.name} - ${sub.freq}`,
        timestamp: new Date(
          subDate.getFullYear(),
          subDate.getMonth(),
          subDate.getDate(),
          12,
          0,
          0,
        ),
        isFraud: false,
        city: "Bangalore",
        country: "India",
      });

      subDate = new Date(
        subDate.getFullYear(),
        subDate.getMonth() + monthIncrement,
        subDate.getDate(),
      );
    }
  }

  // ============================================
  // INSERT ALL TRANSACTIONS
  // ============================================
  console.log(`\n📥 Inserting ${allTransactions.length} transactions...`);

  // Insert in batches to avoid memory issues
  const batchSize = 500;
  for (let i = 0; i < allTransactions.length; i += batchSize) {
    const batch = allTransactions.slice(i, i + batchSize);
    await prisma.transaction.createMany({ data: batch });
    console.log(
      `   Inserted ${Math.min(i + batchSize, allTransactions.length)} / ${allTransactions.length}`,
    );
  }

  // ============================================
  // CREDIT SCORE
  // ============================================
  console.log("\n💳 Creating credit score record...");
  await prisma.creditScore.create({
    data: {
      userId: arjun.id,
      score: 782,
      riskTier: "GOOD",
      paymentHistory: 98.5,
      creditUtilization: 35,
      accountAge: 4.5,
      creditMix: 85,
      recentInquiries: 2,
      explanation:
        "Excellent payment history with car loan and credit cards. Low credit utilization.",
      factors: [
        "On-time loan payments for 2+ years",
        "Low credit card utilization",
        "Good mix of credit types",
        "Long credit history",
      ],
    },
  });

  // ============================================
  // SUBSCRIPTIONS
  // ============================================
  console.log("📋 Creating active subscriptions...");
  const activeSubs = SUBSCRIPTIONS.filter((s) => s.startDate <= endDate).map(
    (sub) => ({
      userId: arjun.id,
      name: sub.name,
      amount: sub.amount,
      frequency: sub.freq,
      category: sub.category,
      nextBillingDate: new Date(
        Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000,
      ),
      isActive: true,
    }),
  );
  await prisma.subscription.createMany({ data: activeSubs });

  // ============================================
  // PORTFOLIO & HOLDINGS
  // ============================================
  console.log("📊 Creating investment portfolio...");
  const portfolio = await prisma.portfolio.create({
    data: {
      userId: arjun.id,
      name: "Main Investment Portfolio",
      totalValue: 0,
      riskProfile: "MODERATE",
    },
  });

  const holdings = [];
  let totalPortfolioValue = 0;

  for (const stock of STOCKS) {
    const qty = randomInRange(10, 50);
    const avgCost = Math.round(stock.price * 0.85);
    const currentValue = qty * stock.price;
    totalPortfolioValue += currentValue;

    holdings.push({
      portfolioId: portfolio.id,
      symbol: stock.symbol,
      name: stock.name,
      quantity: qty,
      avgCost: avgCost,
      currentPrice: stock.price,
      assetType: "STOCK",
    });
  }

  await prisma.holding.createMany({ data: holdings });
  await prisma.portfolio.update({
    where: { id: portfolio.id },
    data: { totalValue: totalPortfolioValue },
  });

  // ============================================
  // SUMMARY
  // ============================================
  const finalSalary = getSalaryForMonth(new Date());
  console.log("\n" + "═".repeat(50));
  console.log("✅ ARJUN SEED COMPLETED!");
  console.log("═".repeat(50));
  console.log(
    `📅 Date Range: 2022-01-01 to ${endDate.toISOString().split("T")[0]}`,
  );
  console.log(`💰 Starting Salary: ₹79,000`);
  console.log(`💰 Current Salary: ₹${finalSalary.toLocaleString()}`);
  console.log(
    `📈 Total Raises: ${Math.floor(((endDate.getFullYear() - 2022) * 12) / 5)} (6% each)`,
  );
  console.log(`📊 Total Transactions: ${allTransactions.length}`);
  console.log(`💳 Credit Score: 782 (GOOD)`);
  console.log(`📺 Active Subscriptions: ${activeSubs.length}`);
  console.log(`🚗 Car Loan: ₹18,500/month EMI since June 2023`);
  console.log(`📊 Portfolio Value: ₹${totalPortfolioValue.toLocaleString()}`);
  console.log("═".repeat(50));
}

// ============================================
// EXECUTE
// ============================================
seedArjunData()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
