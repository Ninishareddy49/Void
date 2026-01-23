/**
 * Manual Seed Script for arjun@visnova.com - BALANCED DATA
 * Run with: npx ts-node scripts/seed-arjun.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting balanced seed for arjun@visnova.com...\n');

  // 1. Find or create Arjun
  let arjun = await prisma.user.findUnique({ where: { email: 'arjun@visnova.com' } });
  
  if (!arjun) {
    arjun = await prisma.user.create({
      data: {
        email: 'arjun@visnova.com',
        name: 'Arjun Sharma',
        role: 'USER',
        avatarUrl: 'https://i.pravatar.cc/150?u=arjun@visnova.com'
      }
    });
    console.log('✅ Created user: arjun@visnova.com');
  } else {
    console.log('ℹ️  User already exists: arjun@visnova.com');
  }

  // 2. Clean up old data for Arjun
  await prisma.alert.deleteMany({ where: { userId: arjun.id } });
  await prisma.transaction.deleteMany({ where: { userId: arjun.id } });
  console.log('🧹 Cleaned up old transactions and alerts for Arjun\n');

  // 3. Create BALANCED transactions (Income + Expenses)
  const transactions = [
    // ========== INCOME (CREDIT) ==========
    { merchant: 'Tech Corp Salary', amount: 125000, type: 'CREDIT', category: 'Salary', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Freelance Project', amount: 25000, type: 'CREDIT', category: 'Freelance', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Stock Dividend', amount: 3500, type: 'CREDIT', category: 'Investment', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Refund - Amazon', amount: 2999, type: 'CREDIT', category: 'Refund', city: 'Mumbai', country: 'IN', isFraud: false },
    
    // ========== REGULAR EXPENSES (DEBIT) ==========
    { merchant: 'Rent - Housing Society', amount: 35000, type: 'DEBIT', category: 'Housing', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Amazon India', amount: 4599, type: 'DEBIT', category: 'Shopping', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Starbucks', amount: 450, type: 'DEBIT', category: 'Food', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Netflix', amount: 649, type: 'DEBIT', category: 'Entertainment', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Uber', amount: 320, type: 'DEBIT', category: 'Transport', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Swiggy', amount: 890, type: 'DEBIT', category: 'Food', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Electricity Bill', amount: 2800, type: 'DEBIT', category: 'Utilities', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Gym Membership', amount: 2500, type: 'DEBIT', category: 'Fitness', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'BigBasket', amount: 3500, type: 'DEBIT', category: 'Groceries', city: 'Mumbai', country: 'IN', isFraud: false },
    { merchant: 'Petrol - IOCL', amount: 4000, type: 'DEBIT', category: 'Transport', city: 'Mumbai', country: 'IN', isFraud: false },
    
    // ========== SUSPICIOUS TRANSACTIONS (FRAUD) ==========
    { merchant: 'Crypto.com', amount: 15000, type: 'DEBIT', category: 'Crypto', city: 'Lagos', country: 'NG', isFraud: true, riskLevel: 'CRITICAL', fraudScore: 0.92 },
    { merchant: 'Unknown Merchant', amount: 8000, type: 'DEBIT', category: 'Other', city: 'Moscow', country: 'RU', isFraud: true, riskLevel: 'HIGH', fraudScore: 0.85 },
  ];

  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of transactions) {
    const transaction = await prisma.transaction.create({
      data: {
        userId: arjun.id,
        type: tx.type as any,
        amount: tx.amount,
        category: tx.category,
        merchant: tx.merchant,
        city: tx.city,
        country: tx.country,
        isFraud: tx.isFraud,
        riskLevel: tx.riskLevel || 'LOW',
        fraudScore: tx.fraudScore || 0.1,
        fraudReason: tx.isFraud ? 'Suspicious location and pattern' : null,
        description: tx.type === 'CREDIT' ? `Received from ${tx.merchant}` : `Payment to ${tx.merchant}`
      }
    });

    if (tx.type === 'CREDIT') {
      totalIncome += tx.amount;
      console.log(`  💰 Income: ${tx.merchant} - +₹${tx.amount.toLocaleString()}`);
    } else {
      totalExpense += tx.amount;
      console.log(`  💳 Expense: ${tx.merchant} - -₹${tx.amount.toLocaleString()}`);
    }

    // Create fraud alert for suspicious transactions
    if (tx.isFraud) {
      await prisma.alert.create({
        data: {
          userId: arjun.id,
          type: 'FRAUD_DETECTED',
          title: `Suspicious Transaction at ${tx.merchant}`,
          message: `High-risk transaction detected from unusual location (${tx.city}, ${tx.country})`,
          severity: tx.riskLevel === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
          riskScore: Math.round((tx.fraudScore || 0.8) * 100),
          amount: tx.amount,
          merchant: tx.merchant,
          transactionId: transaction.id,
          metadata: {
            velocity: Array.from({ length: 12 }, () => Math.floor(Math.random() * 20) + 5),
            velocityMatrix: {
              hourly: { count: 3, amount: tx.amount, distinctMerchants: 2 },
              daily: { count: 12, amount: tx.amount * 3, distinctMerchants: 5 },
              weekly: { count: 35, amount: tx.amount * 8, distinctMerchants: 10 },
              trend: Array.from({ length: 20 }, () => Math.floor(Math.random() * 50) + 20)
            },
            networkGraph: {
              nodes: [
                { id: 'root', type: 'user', label: 'Arjun Sharma' },
                { id: 'device-1', type: 'device', label: 'iPhone 14 Pro', risk: false },
                { id: 'device-2', type: 'device', label: 'Unknown Android', risk: true },
                { id: 'ip-1', type: 'ip', label: '192.168.1.105', risk: false },
                { id: 'ip-2', type: 'ip', label: '41.203.76.122 (Lagos)', risk: true },
                { id: 'card-1', type: 'card', label: '**** 4291', risk: false }
              ],
              links: [
                { source: 'root', target: 'device-1', strength: 0.9 },
                { source: 'root', target: 'device-2', strength: 0.3 },
                { source: 'root', target: 'ip-1', strength: 0.8 },
                { source: 'root', target: 'ip-2', strength: 0.4 },
                { source: 'root', target: 'card-1', strength: 1 }
              ]
            }
          }
        }
      });
      console.log(`  ⚠️  Created fraud alert for: ${tx.merchant}`);
    }
  }

  const netBalance = totalIncome - totalExpense;
  console.log('\n' + '═'.repeat(50));
  console.log('✅ BALANCED SEED COMPLETED');
  console.log('═'.repeat(50));
  console.log(`   User: arjun@visnova.com`);
  console.log(`   Total Transactions: ${transactions.length}`);
  console.log(`   💰 Total Income: ₹${totalIncome.toLocaleString()}`);
  console.log(`   💳 Total Expenses: ₹${totalExpense.toLocaleString()}`);
  console.log(`   📊 Net Balance: ₹${netBalance.toLocaleString()}`);
  console.log('═'.repeat(50));
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
