
import { Product, Voucher } from './types';

export const COIN_TO_INR_RATIO = 0.1; // 10 Eco-Coins = ₹1.00 (Standard: 1 bottle = 2 coins = ₹0.20)
export const CO2_KG_PER_KG = 1.6;
export const WATER_L_PER_KG = 25;

export const MOCK_PRODUCTS: Product[] = [
  { id: 's1', name: 'Coca-Cola (500ml)', cashPrice: 45.00, image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=400&h=400', ecoRating: 45, category: 'Drink' },
  { id: 's6', name: 'Pepsi (500ml)', cashPrice: 45.00, image: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?auto=format&fit=crop&q=80&w=400&h=400', ecoRating: 42, category: 'Drink' },
  { id: 's7', name: 'Sprite (500ml)', cashPrice: 45.00, image: 'https://images.unsplash.com/photo-1625772290748-390911df267b?auto=format&fit=crop&q=80&w=400&h=400', ecoRating: 40, category: 'Drink' },
  { id: 's8', name: 'Thums Up (500ml)', cashPrice: 45.00, image: 'https://images.unsplash.com/photo-1624517452488-0486728fa0b6?auto=format&fit=crop&q=80&w=400&h=400', ecoRating: 43, category: 'Drink' },
  { id: 's2', name: 'Kurkure Masala Munch', cashPrice: 10.00, image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&q=80&w=400&h=400', ecoRating: 30, category: 'Snack' },
  { id: 's3', name: 'Lays Magic Masala', cashPrice: 20.00, image: 'https://images.unsplash.com/photo-1621444541669-0f1d9471fc56?auto=format&fit=crop&q=80&w=400&h=400', ecoRating: 35, category: 'Snack' },
  { id: 's4', name: 'Bisleri Water (1L)', cashPrice: 20.00, image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&q=80&w=400&h=400', ecoRating: 85, category: 'Drink' },
  { id: 's10', name: 'Munch Chocolate Bar', cashPrice: 10.00, image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&q=80&w=400&h=400', ecoRating: 20, category: 'Snack' },
  { id: 's11', name: 'KitKat 4-Finger', cashPrice: 25.00, image: 'https://images.unsplash.com/photo-1517060195028-3b4e39bbdbdc?auto=format&fit=crop&q=80&w=400&h=400', ecoRating: 22, category: 'Snack' },
  { id: 's12', name: 'Red Bull (250ml)', cashPrice: 110.00, image: 'https://images.unsplash.com/photo-1622543925917-763c34d1538e?auto=format&fit=crop&q=80&w=400&h=400', ecoRating: 38, category: 'Drink' },
];

export const MOCK_REWARDS: Voucher[] = [
  { 
    id: 'v1', 
    brand: 'Swiggy', 
    value: '₹250', 
    description: '₹250 Food Delivery Credit',
    code: 'SWIG-ECO-250', 
    cost: 2500, 
    expiry: '2025-12-31',
    category: 'Food',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600'
  },
  { 
    id: 'v2', 
    brand: 'Amazon India', 
    value: '₹500', 
    description: '₹500 Online Shopping Voucher',
    code: 'AMZN-ECO-500', 
    cost: 5000, 
    expiry: '2025-06-30',
    category: 'Shopping',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600'
  },
  { 
    id: 'v3', 
    brand: 'Zomato', 
    value: '₹300', 
    description: '₹300 Restaurant Credit',
    code: 'ZOM-ECO-300', 
    cost: 3000, 
    expiry: '2024-12-31',
    category: 'Food',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=600'
  },
  { 
    id: 'v4', 
    brand: 'BigBasket', 
    value: '₹200', 
    description: '₹200 Grocery Discount',
    code: 'BB-ECO-SAVER', 
    cost: 2000, 
    expiry: '2026-01-01',
    category: 'Mall',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600'
  },
];
