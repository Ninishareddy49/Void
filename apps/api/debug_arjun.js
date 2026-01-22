// Debug script to analyze Arjun's transactions
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function debug() {
  // Find Arjun
  const arjun = await prisma.user.findUnique({
    where: { email: "arjun@void.com" },
  });
  if (!arjun) {
    console.log("Arjun not found!");
    return;
  }

  console.log("User ID:", arjun.id);
  console.log("\n" + "=".repeat(60));

  // Get last 30 days transactions
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: arjun.id,
      timestamp: { gte: thirtyDaysAgo },
    },
    orderBy: { timestamp: "desc" },
  });

  console.log(
    `\n📊 LAST 30 DAYS ANALYSIS (${transactions.length} transactions)`,
  );
  console.log("=".repeat(60));

  // Calculate totals
  let totalIncome = 0;
  let totalExpenses = 0;
  const categoryTotals = {};

  transactions.forEach((t) => {
    const amount = Number(t.amount);
    if (t.type === "CREDIT") {
      totalIncome += amount;
    } else {
      totalExpenses += Math.abs(amount);
      const cat = t.category || "Other";
      categoryTotals[cat] = (categoryTotals[cat] || 0) + Math.abs(amount);
    }
  });

  console.log(`\n💰 INCOME: ₹${totalIncome.toLocaleString()}`);
  console.log(`💸 EXPENSES: ₹${totalExpenses.toLocaleString()}`);
  console.log(`📊 NET: ₹${(totalIncome - totalExpenses).toLocaleString()}`);

  console.log("\n📂 EXPENSES BY CATEGORY:");
  console.log("-".repeat(40));
  Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, amount]) => {
      console.log(`  ${cat.padEnd(25)} ₹${amount.toLocaleString()}`);
    });

  // Find large transactions
  console.log("\n🔴 LARGE TRANSACTIONS (> ₹10,000):");
  console.log("-".repeat(60));
  transactions
    .filter((t) => Math.abs(Number(t.amount)) > 10000)
    .forEach((t) => {
      const amount = Number(t.amount);
      const date = new Date(t.timestamp).toLocaleDateString();
      console.log(
        `  ${date} | ${t.category?.padEnd(20) || "N/A".padEnd(20)} | ₹${amount.toLocaleString().padStart(10)} | ${t.merchant || t.description || "N/A"}`,
      );
    });

  // Check for Loan EMI category being counted
  const loanCategories = ["Loan EMI", "Insurance", "Vehicle"];
  console.log("\n🚗 LOAN-RELATED TRANSACTIONS:");
  console.log("-".repeat(60));
  transactions
    .filter((t) => loanCategories.includes(t.category))
    .forEach((t) => {
      const amount = Number(t.amount);
      const date = new Date(t.timestamp).toLocaleDateString();
      console.log(
        `  ${date} | ${t.category?.padEnd(20)} | ₹${amount.toLocaleString().padStart(10)} | ${t.merchant}`,
      );
    });

  // Check how many salary credits in 30 days
  console.log("\n💵 SALARY CREDITS:");
  transactions
    .filter((t) => t.category === "Salary")
    .forEach((t) => {
      const date = new Date(t.timestamp).toLocaleDateString();
      console.log(`  ${date} | ₹${Number(t.amount).toLocaleString()}`);
    });
}

debug()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
