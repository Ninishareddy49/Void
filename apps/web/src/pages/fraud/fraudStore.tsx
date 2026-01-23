import { create } from 'zustand';

interface FraudAlert {
  id: string;
  timestamp: string;
  user: { id: string; email: string; name: string; ip: string };
  riskScore: number; // 0-100
  amount: number;
  merchant: string;
  velocity: number[]; // Last 12 hours txn count
  velocityMatrix: {
    hourly: { count: number; amount: number; distinctMerchants: number };
    daily: { count: number; amount: number; distinctMerchants: number };
    weekly: { count: number; amount: number; distinctMerchants: number };
    trend: number[];
  };
  networkGraph: {
    nodes: Array<{ id: string; type: string; label: string; risk?: boolean }>;
    links: Array<{ source: string; target: string; strength: number }>;
  };
  status: 'new' | 'investigating' | 'resolved' | 'dismissed';
}

interface FraudStore {
  alerts: FraudAlert[];
  selectedAlert: string | null;
  isLoading: boolean;
  setAlerts: (alerts: FraudAlert[]) => void;
  selectAlert: (id: string | null) => void;
  fetchAlerts: (user?: { id: string; role: string }) => Promise<void>;
  seedData: (user: { id: string; role: string; email: string }) => Promise<void>;
}

export const useFraudStore = create<FraudStore>((set) => ({
  alerts: [], // Start empty
  selectedAlert: null,
  isLoading: false,
  setAlerts: (alerts) => set({ alerts }),
  selectAlert: (id) => set({ selectedAlert: id }),

  fetchAlerts: async (user?: { id: string; role: string }) => {
    set({ isLoading: true });
    try {
      // Fetch alerts with rich data, passing role context
      const query = new URLSearchParams({ limit: '50' });
      if (user) {
        query.append('currentUserId', user.id);
        query.append('role', user.role);
      }
      
      const res = await fetch(`/api/alerts?${query.toString()}`);
      const data = await res.json();
      
      const mappedAlerts = data.alerts.map((a: any) => ({
        id: a.id,
        timestamp: a.createdAt,
        riskScore: a.riskScore || 0,
        amount: Number(a.amount) || 0,
        merchant: a.merchant || 'Unknown',
        status: 'new', // Default status for now
        user: {
          id: a.user.id,
          email: a.user.email,
          name: a.user.name,
          ip: '192.168.1.1' // Placeholder or fetch from transaction/metadata
        },
        // Extract rich data from metadata
        velocity: a.metadata?.velocity || Array.from({ length: 12 }, () => 0),
        velocityMatrix: a.metadata?.velocityMatrix || null,
        networkGraph: a.metadata?.networkGraph || null
      }));

      set({ alerts: mappedAlerts, isLoading: false });
    } catch (error) {
      console.error("Failed to fetch alerts", error);
      set({ isLoading: false });
    }
  },

  seedData: async (user: { id: string; role: string; email: string }) => {
    set({ isLoading: true });
    try {
      await fetch('/api/fraud/seed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      });
      // Refresh data after seeding, passing the user context
      useFraudStore.getState().fetchAlerts(user); 
    } catch (error) {
      console.error("Failed to seed data", error);
      set({ isLoading: false });
    }
  }
}));
