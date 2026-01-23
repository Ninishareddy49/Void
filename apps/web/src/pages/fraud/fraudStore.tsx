import { create } from 'zustand';

interface FraudAlert {
  id: string;
  timestamp: string;
  user: { id: string; email: string; name: string };
  riskScore: number; // 0-100
  amount: number;
  merchant: string;
  velocity: number[]; // Last 12 hours txn count
  status: 'new' | 'investigating' | 'resolved' | 'dismissed';
}

interface FraudStore {
  alerts: FraudAlert[];
  selectedAlert: string | null;
  setAlerts: (alerts: FraudAlert[]) => void;
  selectAlert: (id: string | null) => void;
}

// Mock Data Generator
const generateMockAlerts = (count = 50): FraudAlert[] => {
  return Array.from({ length: count }).map((_, i) => ({
    id: `alert-${i}`,
    timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
    user: {
      id: `usr-${i}`,
      email: `user${i}@example.com`,
      name: `User ${i}`
    },
    riskScore: Math.floor(Math.random() * 100),
    amount: Math.floor(Math.random() * 5000) + 100,
    merchant: ['Uber', 'Amazon', 'Apple Store', 'Steam', 'Starbucks'][Math.floor(Math.random() * 5)],
    velocity: Array.from({ length: 12 }).map(() => Math.floor(Math.random() * 10)),
    status: 'new'
  })).sort((a, b) => b.riskScore - a.riskScore); // Sort by risk
};

export const useFraudStore = create<FraudStore>((set) => ({
  alerts: generateMockAlerts(),
  selectedAlert: null,
  setAlerts: (alerts) => set({ alerts }),
  selectAlert: (id) => set({ selectedAlert: id }),
}));
