
export enum MaterialType {
  PLASTIC = 'Plastic',
  METAL = 'Metal',
  GLASS = 'Glass',
  PAPER = 'Paper',
  ELECTRONICS = 'Electronics',
  UNKNOWN = 'Unknown'
}

export interface ScanResult {
  material: MaterialType;
  brand: string; // The identified company/brand
  score: number; // 0-100
  coins: number;
  weightEst: number; // in grams
  confidence: number;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'purchase' | 'redemption' | 'withdrawal' | 'transfer';
  amount: number;
  currency: 'coins' | 'inr';
  description: string;
  timestamp: number;
  method?: string; // e.g., 'UPI', 'Bank Transfer', 'Eco-P2P'
  recipient?: string;
}

export interface Product {
  id: string;
  name: string;
  cashPrice: number;
  image: string;
  ecoRating: number;
  category: 'Drink' | 'Snack' | 'Gear';
}

export interface Voucher {
  id: string;
  brand: string;
  value: string;
  description: string;
  code: string;
  cost: number;
  expiry: string;
  image: string;
  category: 'Food' | 'Shopping' | 'Mall' | 'All';
}

export interface NotificationSettings {
  lowBalance: boolean;
  rewards: boolean;
  transactions: boolean;
  impactMilestones: boolean;
}

export interface UserState {
  id: string;
  email: string;
  password?: string;
  name: string;
  balance: number;
  transactions: Transaction[];
  vouchers: Voucher[];
  totalWeight: number; // kg
  impact: {
    co2Saved: number;
    waterSaved: number;
  };
  settings?: NotificationSettings;
}
