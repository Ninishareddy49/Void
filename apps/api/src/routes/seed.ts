/**
 * Database Seed Route
 * Creates 2 demo users with 1 year of realistic financial data
 * 
 * Usage: GET /api/seed (call once after deployment)
 */
import { Router } from 'express';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';

const router = Router();

// Indian merchant and category data
const MERCHANTS = {
  'Food & Dining': ['Swiggy', 'Zomato', 'McDonalds', 'Starbucks', 'Dominos', 'Haldirams', 'Chai Point'],
  'Groceries': ['Blinkit', 'Zepto', 'BigBasket', 'DMart', 'Reliance Fresh', 'Local Kirana'],
  'Travel': ['Uber', 'Ola', 'Rapido', 'IRCTC', 'MakeMyTrip', 'Indigo', 'RedBus'],
  'Shopping': ['Amazon', 'Flipkart', 'Myntra', 'Ajio', 'Nykaa', 'Croma'],
  'Utilities': ['Jio', 'Airtel', 'BESCOM', 'Tata Power', 'Adani Gas'],
  'Entertainment': ['Netflix', 'Spotify', 'BookMyShow', 'PVR', 'Hotstar'],
  'Healthcare': ['Apollo Pharmacy', 'Practo', 'Netmeds', 'MedPlus'],
  'Fuel': ['Indian Oil', 'Shell', 'HP', 'Bharat Petroleum'],
  'Investment': ['Zerodha', 'Groww', 'INDmoney', 'Coin by Zerodha'],
  'Salary': ['Company Salary'],
  'UPI': ['PhonePe', 'GooglePay', 'Paytm', 'CRED'],
};

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata'];

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateTransactions(userId: string, profile: 'professional' | 'student', startDate: Date) {
  const transactions: any[] = [];
  const now = new Date();
  const oneYearAgo = new Date(startDate);
  
  // Monthly salary (for professional only) - Increased to ensure positive balance
  const monthlySalary = profile === 'professional' ? randomBetween(250000, 400000) : randomBetween(25000, 45000);
  
  // Generate transactions day by day
  let currentDate = new Date(oneYearAgo);
  let fraudCount = 0;
  
  while (currentDate <= now) {
    const dayOfWeek = currentDate.getDay();
    const dayOfMonth = currentDate.getDate();
    
    // Monthly salary on 1st
    if (dayOfMonth === 1) {
      transactions.push({
        userId,
        amount: monthlySalary,
        type: 'CREDIT',
        category: 'Salary',
        merchant: 'Company Salary',
        description: `Monthly salary credit - ${currentDate.toLocaleString('default', { month: 'long' })}`,
        timestamp: new Date(currentDate),
        isFraud: false,
        city: randomItem(CITIES),
        country: 'India',
        isGenerated: true,
      });
    }
    
    // Daily spending patterns - Reduced frequency
    const numTransactionsToday = randomBetween(0, 3);
    
    for (let i = 0; i < numTransactionsToday; i++) {
      const hour = randomBetween(8, 22);
      const minute = randomBetween(0, 59);
      const txnTime = new Date(currentDate);
      txnTime.setHours(hour, minute, 0, 0);
      
      // Weighted category selection
      const categoryWeights: [string, number][] = [
        ['Food & Dining', 30],
        ['Groceries', 15],
        ['Travel', 15],
        ['Shopping', 10],
        ['Utilities', 5],
        ['Entertainment', 8],
        ['Healthcare', 3],
        ['Fuel', 7],
        ['UPI', 7],
      ];
      
      let totalWeight = categoryWeights.reduce((sum, [, w]) => sum + w, 0);
      let random = Math.random() * totalWeight;
      let category = 'Food & Dining';
      
      for (const [cat, weight] of categoryWeights) {
        random -= weight;
        if (random <= 0) {
          category = cat;
          break;
        }
      }
      
      // Amount based on category
      const amountRanges: Record<string, [number, number]> = {
        'Food & Dining': [100, 1500],
        'Groceries': [200, 3000],
        'Travel': [50, 2000],
        'Shopping': [500, 15000],
        'Utilities': [500, 3000],
        'Entertainment': [200, 2000],
        'Healthcare': [100, 5000],
        'Fuel': [500, 3000],
        'UPI': [50, 5000],
      };
      
      const [minAmt, maxAmt] = amountRanges[category] || [100, 1000];
      let amount = randomBetween(minAmt, maxAmt);
      
      // Weekend splurge
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        amount = Math.round(amount * 1.3);
      }
      
      // Adjust for profile
      if (profile === 'student') {
        amount = Math.round(amount * 0.5);
      }
      
      const merchants = MERCHANTS[category as keyof typeof MERCHANTS] || ['Unknown'];
      const merchant = randomItem(merchants);
      
      // Occasional fraud (very rare - 0.5%)
      let isFraud = false;
      let fraudScore = null;
      let fraudReason = null;
      let riskLevel = 'LOW';
      
      if (Math.random() < 0.005 && fraudCount < 5) {
        isFraud = true;
        fraudScore = randomFloat(0.7, 0.95);
        fraudReason = randomItem([
          'Unusual transaction time',
          'Amount significantly above average',
          'New merchant in high-risk category',
          'Unusual location pattern',
        ]);
        riskLevel = 'HIGH';
        fraudCount++;
        amount = randomBetween(10000, 50000); // Fraud is usually high value
      }
      
      transactions.push({
        userId,
        amount,
        type: 'DEBIT',
        category,
        merchant,
        description: `${category} at ${merchant}`,
        timestamp: txnTime,
        isFraud,
        fraudScore,
        fraudReason,
        riskLevel,
        city: randomItem(CITIES),
        country: 'India',
        isGenerated: true,
      });
    }
    
    // Move to next day
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return transactions;
}

router.get('/seed', async (_req, res) => {
  try {
    // Check if already seeded
    const existingUsers = await prisma.user.count();
    if (existingUsers > 0) {
      return res.json({
        success: false,
        message: '⚠️ Database already contains data. Clear first or use existing data.',
        userCount: existingUsers,
      });
    }
    
    console.log('🌱 Starting database seed...');
    
    // Hash passwords
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Create User 1: Professional (high income)
    const user1 = await prisma.user.create({
      data: {
        email: 'arjun@visnova.com',
        name: 'Arjun Sharma',
        password: hashedPassword,
        role: 'USER',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun',
      },
    });
    console.log('✅ Created User 1: Arjun Sharma');
    
    // Create User 2: Student (moderate income)
    const user2 = await prisma.user.create({
      data: {
        email: 'priya@visnova.com',
        name: 'Priya Patel',
        password: hashedPassword,
        role: 'USER',
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
      },
    });
    console.log('✅ Created User 2: Priya Patel');
    
    // Create Admin
    const admin = await prisma.user.create({
      data: {
        email: 'admin@visnova.com',
        name: 'Admin User',
        password: hashedPassword,
        role: 'ADMIN',
      },
    });
    console.log('✅ Created Admin User');
    
    // Generate 1 year of transactions
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    const user1Transactions = generateTransactions(user1.id, 'professional', oneYearAgo);
    const user2Transactions = generateTransactions(user2.id, 'student', oneYearAgo);
    
    // Insert transactions in batches
    const batchSize = 100;
    for (let i = 0; i < user1Transactions.length; i += batchSize) {
      await prisma.transaction.createMany({
        data: user1Transactions.slice(i, i + batchSize),
      });
    }
    console.log(`✅ Created ${user1Transactions.length} transactions for Arjun`);
    
    for (let i = 0; i < user2Transactions.length; i += batchSize) {
      await prisma.transaction.createMany({
        data: user2Transactions.slice(i, i + batchSize),
      });
    }
    console.log(`✅ Created ${user2Transactions.length} transactions for Priya`);
    
    // Create Credit Scores
    await prisma.creditScore.createMany({
      data: [
        {
          userId: user1.id,
          score: 785,
          riskTier: 'EXCELLENT',
          paymentHistory: 98,
          creditUtilization: 15,
          accountAge: 5.5,
          creditMix: 85,
          recentInquiries: 1,
          explanation: 'Excellent credit profile with consistent payment history and low utilization.',
          factors: JSON.stringify([
            { name: 'Payment History', impact: 'Positive', description: '98% on-time payments' },
            { name: 'Credit Utilization', impact: 'Positive', description: 'Only 15% utilization' },
            { name: 'Account Age', impact: 'Positive', description: '5.5 years average' },
          ]),
        },
        {
          userId: user2.id,
          score: 680,
          riskTier: 'FAIR',
          paymentHistory: 85,
          creditUtilization: 45,
          accountAge: 2.0,
          creditMix: 60,
          recentInquiries: 3,
          explanation: 'Fair credit with room for improvement. Focus on reducing utilization.',
          factors: JSON.stringify([
            { name: 'Payment History', impact: 'Neutral', description: '85% on-time payments' },
            { name: 'Credit Utilization', impact: 'Negative', description: '45% utilization is high' },
            { name: 'Account Age', impact: 'Neutral', description: '2 years average' },
          ]),
        },
      ],
    });
    console.log('✅ Created credit scores');
    
    // Create Subscriptions
    await prisma.subscription.createMany({
      data: [
        // User 1 subscriptions
        { userId: user1.id, name: 'Netflix Premium', amount: 649, frequency: 'MONTHLY', category: 'Entertainment', nextBillingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), isActive: true },
        { userId: user1.id, name: 'Spotify Family', amount: 179, frequency: 'MONTHLY', category: 'Entertainment', nextBillingDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), isActive: true },
        { userId: user1.id, name: 'Amazon Prime', amount: 1499, frequency: 'YEARLY', category: 'Shopping', nextBillingDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), isActive: true },
        { userId: user1.id, name: 'Zerodha', amount: 0, frequency: 'MONTHLY', category: 'Investment', nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), isActive: true },
        { userId: user1.id, name: 'Gym Membership', amount: 2500, frequency: 'MONTHLY', category: 'Healthcare', nextBillingDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), isActive: true },
        
        // User 2 subscriptions
        { userId: user2.id, name: 'Spotify Individual', amount: 119, frequency: 'MONTHLY', category: 'Entertainment', nextBillingDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), isActive: true },
        { userId: user2.id, name: 'Disney+ Hotstar', amount: 299, frequency: 'MONTHLY', category: 'Entertainment', nextBillingDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), isActive: true },
        { userId: user2.id, name: 'ChatGPT Plus', amount: 1650, frequency: 'MONTHLY', category: 'Productivity', nextBillingDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000), isActive: true },
      ],
    });
    console.log('✅ Created subscriptions');
    
    // Create Portfolios and Holdings
    const portfolio1 = await prisma.portfolio.create({
      data: {
        userId: user1.id,
        name: 'Growth Portfolio',
        totalValue: 485000,
        riskProfile: 'AGGRESSIVE',
      },
    });
    
    await prisma.holding.createMany({
      data: [
        { portfolioId: portfolio1.id, symbol: 'RELIANCE', name: 'Reliance Industries', quantity: 50, avgCost: 2400, currentPrice: 2850, assetType: 'STOCK' },
        { portfolioId: portfolio1.id, symbol: 'TCS', name: 'Tata Consultancy Services', quantity: 30, avgCost: 3500, currentPrice: 4200, assetType: 'STOCK' },
        { portfolioId: portfolio1.id, symbol: 'HDFCBANK', name: 'HDFC Bank', quantity: 80, avgCost: 1450, currentPrice: 1680, assetType: 'STOCK' },
        { portfolioId: portfolio1.id, symbol: 'INFY', name: 'Infosys', quantity: 60, avgCost: 1350, currentPrice: 1580, assetType: 'STOCK' },
        { portfolioId: portfolio1.id, symbol: 'NIFTYBEES', name: 'Nippon Nifty BeES', quantity: 200, avgCost: 245, currentPrice: 268, assetType: 'ETF' },
        { portfolioId: portfolio1.id, symbol: 'BTC', name: 'Bitcoin', quantity: 0.05, avgCost: 3500000, currentPrice: 4200000, assetType: 'CRYPTO' },
      ],
    });
    console.log('✅ Created portfolio for Arjun');
    
    const portfolio2 = await prisma.portfolio.create({
      data: {
        userId: user2.id,
        name: 'Starter Portfolio',
        totalValue: 45000,
        riskProfile: 'MODERATE',
      },
    });
    
    await prisma.holding.createMany({
      data: [
        { portfolioId: portfolio2.id, symbol: 'GOLDBEES', name: 'Nippon Gold BeES', quantity: 100, avgCost: 52, currentPrice: 58, assetType: 'ETF' },
        { portfolioId: portfolio2.id, symbol: 'SBIN', name: 'State Bank of India', quantity: 50, avgCost: 580, currentPrice: 650, assetType: 'STOCK' },
        { portfolioId: portfolio2.id, symbol: 'ICICIBANK', name: 'ICICI Bank', quantity: 20, avgCost: 950, currentPrice: 1080, assetType: 'STOCK' },
      ],
    });
    console.log('✅ Created portfolio for Priya');
    
    // Create Alerts
    await prisma.alert.createMany({
      data: [
        { userId: user1.id, type: 'SUBSCRIPTION_RENEWAL', title: 'Netflix Renewal', message: 'Your Netflix subscription (₹649) will renew in 15 days', severity: 'LOW' },
        { userId: user1.id, type: 'INVESTMENT_ALERT', title: 'Portfolio Up 12%', message: 'Your portfolio has grown 12% this month!', severity: 'LOW', isRead: true },
        { userId: user2.id, type: 'CREDIT_CHANGE', title: 'Credit Score Update', message: 'Your credit score increased by 15 points', severity: 'LOW' },
        { userId: user2.id, type: 'SUBSCRIPTION_RENEWAL', title: 'Spotify Renewal', message: 'Your Spotify subscription (₹119) renews in 10 days', severity: 'LOW' },
      ],
    });
    console.log('✅ Created alerts');
    
    // Summary stats
    const totalTransactions = user1Transactions.length + user2Transactions.length;
    const fraudTransactions = [...user1Transactions, ...user2Transactions].filter(t => t.isFraud).length;
    
    res.json({
      success: true,
      message: '🌱 Database seeded successfully!',
      data: {
        users: [
          { email: 'arjun@visnova.com', name: 'Arjun Sharma', role: 'USER', profile: 'Professional' },
          { email: 'priya@visnova.com', name: 'Priya Patel', role: 'USER', profile: 'Student' },
          { email: 'admin@visnova.com', name: 'Admin User', role: 'ADMIN' },
        ],
        password: 'password123',
        stats: {
          totalTransactions,
          fraudTransactions,
          subscriptions: 8,
          portfolios: 2,
          alerts: 4,
          period: '1 year of data',
        },
      },
    });
    
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to seed database',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Clear database (use with caution!)
router.get('/seed/clear', async (_req, res) => {
  try {
    // Delete in order to respect foreign keys
    await prisma.alert.deleteMany();
    await prisma.holding.deleteMany();
    await prisma.portfolio.deleteMany();
    await prisma.subscription.deleteMany();
    await prisma.creditScore.deleteMany();
    await prisma.transaction.deleteMany();
    await prisma.fraudRule.deleteMany();
    await prisma.chatSession.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.user.deleteMany();
    
    res.json({
      success: true,
      message: '🗑️ Database cleared successfully!',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to clear database',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Force seed specific user
router.post('/seed/user', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    console.log(`🌱 Seeding user: ${email}...`);

    // Check if user exists
    let user = await prisma.user.findUnique({ where: { email } });
    
    // Hash password
    const hashedPassword = await bcrypt.hash('password123', 10);

    if (user) {
        console.log(`User ${email} exists. clearing data...`);
        // Clear related data
        await prisma.alert.deleteMany({ where: { userId: user.id } });
        await prisma.holding.deleteMany({ where: { portfolio: { userId: user.id } } });
        await prisma.portfolio.deleteMany({ where: { userId: user.id } });
        await prisma.subscription.deleteMany({ where: { userId: user.id } });
        await prisma.creditScore.deleteMany({ where: { userId: user.id } });
        await prisma.transaction.deleteMany({ where: { userId: user.id } });
        await prisma.fraudRule.deleteMany({ where: { userId: user.id } });
        await prisma.chatSession.deleteMany({ where: { userId: user.id } });
        await prisma.auditLog.deleteMany({ where: { userId: user.id } });
    } else {
        // Create user
         user = await prisma.user.create({
            data: {
              email,
              name: email.split('@')[0], // Fallback name
              password: hashedPassword,
              role: 'USER',
              avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email.split('@')[0]}`,
            },
          });
    }

    // Determine profile
    const profile = email.includes('student') || email.includes('priya') ? 'student' : 'professional';
    
    // Update name if it's our known test users
    if (email === 'arjun@visnova.com') {
      await prisma.user.update({
        where: { id: user.id },
        data: { name: 'Arjun Sharma', role: 'USER' }
      });
    }

    // Generate transactions
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    const transactions = generateTransactions(user.id, profile, oneYearAgo);
    
    // Insert transactions in batches
    const batchSize = 100;
    for (let i = 0; i < transactions.length; i += batchSize) {
      await prisma.transaction.createMany({
        data: transactions.slice(i, i + batchSize),
      });
    }
    
    // Create Credit Score
    await prisma.creditScore.create({
        data: {
          userId: user.id,
          score: 785,
          riskTier: 'EXCELLENT',
          paymentHistory: 98,
          creditUtilization: 15,
          accountAge: 5.5,
          creditMix: 85,
          recentInquiries: 1,
          explanation: 'Excellent credit profile with consistent payment history and low utilization.',
          factors: JSON.stringify([
            { name: 'Payment History', impact: 'Positive', description: '98% on-time payments' },
            { name: 'Credit Utilization', impact: 'Positive', description: 'Only 15% utilization' },
            { name: 'Account Age', impact: 'Positive', description: '5.5 years average' },
          ]),
        },
    });

    // Create Subscriptions (Common set)
    await prisma.subscription.createMany({
        data: [
          { userId: user.id, name: 'Netflix Premium', amount: 649, frequency: 'MONTHLY', category: 'Entertainment', nextBillingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), isActive: true },
          { userId: user.id, name: 'Spotify', amount: 119, frequency: 'MONTHLY', category: 'Entertainment', nextBillingDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), isActive: true },
          { userId: user.id, name: 'Amazon Prime', amount: 1499, frequency: 'YEARLY', category: 'Shopping', nextBillingDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), isActive: true },
        ],
    });

    // Create Portfolio
     const portfolio = await prisma.portfolio.create({
      data: {
        userId: user.id,
        name: 'Growth Portfolio',
        totalValue: 485000,
        riskProfile: 'AGGRESSIVE',
      },
    });
    
    await prisma.holding.createMany({
      data: [
        { portfolioId: portfolio.id, symbol: 'RELIANCE', name: 'Reliance Industries', quantity: 50, avgCost: 2400, currentPrice: 2850, assetType: 'STOCK' },
        { portfolioId: portfolio.id, symbol: 'TCS', name: 'Tata Consultancy Services', quantity: 30, avgCost: 3500, currentPrice: 4200, assetType: 'STOCK' },
        { portfolioId: portfolio.id, symbol: 'NIFTYBEES', name: 'Nippon Nifty BeES', quantity: 200, avgCost: 245, currentPrice: 268, assetType: 'ETF' },
      ],
    });

    console.log(`✅ Successfully seeded user ${email}`);

    res.json({
        success: true,
        message: `User ${email} seeded successfully`,
        data: {
            user: { email: user.email, name: user.name },
            transactionCount: transactions.length
        }
    });

  } catch (error) {
    console.error('Seed user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to seed user',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
