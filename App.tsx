
import React, { useState, useEffect } from 'react';
import { UserState, Transaction, ScanResult, Product, Voucher, NotificationSettings } from './types';
import { COIN_TO_INR_RATIO, CO2_KG_PER_KG, WATER_L_PER_KG, MOCK_PRODUCTS } from './constants';
import { triggerEventNotification, DEFAULT_NOTIFICATION_SETTINGS } from './notificationService';
import AuthScreen from './components/Auth';
import Landing from './components/Landing';
import Scanner from './components/Scanner';
import Shop from './components/Shop';
import ImpactDashboard from './components/Impact';
import Vault from './components/Vault';
import Wallet from './components/Wallet';
import History from './components/History';
import Settings from './components/Settings';

export interface CartItem {
  product: Product;
  quantity: number;
}

const App: React.FC = () => {
  const [users, setUsers] = useState<UserState[]>(() => {
    const saved = localStorage.getItem('ecovend_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [customProducts, setCustomProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('ecovend_custom_products');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState<UserState | null>(() => {
    const saved = localStorage.getItem('ecovend_current_user_id');
    if (saved && users) {
      return users.find(u => u.id === saved) || null;
    }
    return null;
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [showLanding, setShowLanding] = useState(!currentUser);
  const [showAuth, setShowAuth] = useState(false);
  const [activeTab, setActiveTab] = useState<'impact' | 'scan' | 'shop' | 'wallet' | 'vault' | 'history' | 'settings'>('shop');

  useEffect(() => {
    localStorage.setItem('ecovend_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('ecovend_custom_products', JSON.stringify(customProducts));
  }, [customProducts]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ecovend_current_user_id', currentUser.id);
      setUsers(prev => prev.map(u => u.id === currentUser.id ? currentUser : u));
    } else {
      localStorage.removeItem('ecovend_current_user_id');
    }
  }, [currentUser]);

  const handleLogin = (user: UserState) => {
    if (!user.settings) {
      user.settings = DEFAULT_NOTIFICATION_SETTINGS;
    }
    if (!users.find(u => u.id === user.id)) {
      setUsers(prev => [...prev, user]);
    }
    setCurrentUser(user);
    setShowLanding(false);
    setShowAuth(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowLanding(true);
    setActiveTab('shop');
    setCart([]);
  };

  const handleSelectAction = (action: 'scan' | 'shop') => {
    setActiveTab(action as any);
    if (!currentUser) setShowAuth(true);
    else setShowLanding(false);
  };

  const handleAddCustomProduct = (product: Product) => {
    setCustomProducts(prev => [product, ...prev]);
  };

  const allProducts = [...customProducts, ...MOCK_PRODUCTS];

  const addCoins = (result: ScanResult) => {
    if (!currentUser) return;
    const newTransaction: Transaction = {
      id: `t-${Date.now()}`,
      type: 'deposit',
      amount: result.coins,
      currency: 'coins',
      description: `Recycled ${result.material} (${result.weightEst}g)`,
      timestamp: Date.now()
    };
    const weightKg = result.weightEst / 1000;
    
    triggerEventNotification(
      'transactions', 
      currentUser.settings, 
      'Deposit Verified', 
      `Earned ${result.coins} coins for ${result.material} recycling.`
    );

    setCurrentUser(prev => prev ? ({
      ...prev,
      balance: prev.balance + result.coins,
      transactions: [newTransaction, ...prev.transactions],
      totalWeight: prev.totalWeight + weightKg,
      impact: {
        co2Saved: prev.impact.co2Saved + (weightKg * CO2_KG_PER_KG),
        waterSaved: prev.impact.waterSaved + (weightKg * WATER_L_PER_KG)
      }
    }) : null);
  };

  const completeCheckout = (items: CartItem[], totalCoinsUsed: number) => {
    if (!currentUser) return;
    const totalItemsCount = items.reduce((acc, curr) => acc + curr.quantity, 0);
    const itemNames = items.map(i => `${i.quantity}x ${i.product.name}`).join(', ');
    const transaction: Transaction = {
      id: `p-${Date.now()}`,
      type: 'purchase',
      amount: totalCoinsUsed,
      currency: 'coins',
      description: `Bulk Purchase: ${itemNames}`,
      timestamp: Date.now()
    };

    const newBalance = currentUser.balance - totalCoinsUsed;
    
    if (newBalance < 50) {
      triggerEventNotification(
        'lowBalance',
        currentUser.settings,
        'Low Coin Warning',
        `Your balance is currently ${newBalance}. Recycle more to keep shopping!`
      );
    }

    setCurrentUser(prev => prev ? ({
      ...prev,
      balance: newBalance,
      transactions: [transaction, ...prev.transactions]
    }) : null);
    setCart([]);
    alert(`Checkout complete. Dispensing ${totalItemsCount} total items (${items.length} unique types). Eco-coins applied!`);
  };

  const handleWithdrawal = (coins: number, method: string, address: string) => {
    if (!currentUser) return;
    const transaction: Transaction = {
      id: `w-${Date.now()}`,
      type: 'withdrawal',
      amount: coins,
      currency: 'coins',
      description: `Cashout via ${method} to ${address}`,
      timestamp: Date.now(),
      method,
      recipient: address
    };

    triggerEventNotification(
      'transactions',
      currentUser.settings,
      'Withdrawal Processed',
      `Payout of ₹${(coins * COIN_TO_INR_RATIO).toFixed(2)} sent via ${method}.`
    );

    setCurrentUser(prev => prev ? ({
      ...prev,
      balance: prev.balance - coins,
      transactions: [transaction, ...prev.transactions]
    }) : null);
  };

  const handleRedeemVoucher = (voucher: Voucher) => {
    if (!currentUser) return;
    if (currentUser.balance < voucher.cost) {
      alert("Insufficient Eco-Coins for this reward.");
      return;
    }
    
    const transaction: Transaction = {
      id: `r-${Date.now()}`,
      type: 'redemption',
      amount: voucher.cost,
      currency: 'coins',
      description: `Redeemed ${voucher.brand} ${voucher.value} Voucher`,
      timestamp: Date.now()
    };
    
    triggerEventNotification(
      'rewards',
      currentUser.settings,
      'Voucher Secured',
      `Enjoy your ${voucher.brand} reward. Check your Vault for the code.`
    );

    setCurrentUser(prev => prev ? ({
      ...prev,
      balance: prev.balance - voucher.cost,
      transactions: [transaction, ...prev.transactions],
      vouchers: [...prev.vouchers, voucher]
    }) : null);
    alert(`Success! Your ${voucher.brand} voucher is now available in your Vault.`);
  };

  const updateSettings = (newSettings: NotificationSettings) => {
    if (!currentUser) return;
    setCurrentUser(prev => prev ? ({
      ...prev,
      settings: newSettings
    }) : null);
  };

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, { product, quantity }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) return removeFromCart(productId);
    setCart(prev => prev.map(item => item.product.id === productId ? { ...item, quantity } : item));
  };

  if (showLanding && !currentUser && !showAuth) {
    return <Landing onSelectAction={handleSelectAction} onSignIn={() => setShowAuth(true)} />;
  }

  if (showAuth && !currentUser) {
    return <AuthScreen onLogin={handleLogin} existingUsers={users} />;
  }

  return (
    <div className="flex h-screen bg-[#F8F9FB] text-[#0F172A] overflow-hidden">
      <aside className="w-72 bg-white border-r border-[#E2E8F0] flex flex-col p-8 z-20">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-[#22C55E] rounded-xl flex items-center justify-center text-white">
            <i className="fas fa-leaf text-xl"></i>
          </div>
          <h1 className="heading-italic text-2xl italic tracking-tighter uppercase">EcoVend</h1>
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          <NavItem active={activeTab === 'impact'} icon="fa-house" label="Dashboard" onClick={() => setActiveTab('impact')} />
          <NavItem active={activeTab === 'scan'} icon="fa-camera" label="Recycle Item" onClick={() => setActiveTab('scan')} />
          <NavItem active={activeTab === 'shop'} icon="fa-bag-shopping" label="Vending Shop" onClick={() => setActiveTab('shop')} />
          <NavItem active={activeTab === 'wallet'} icon="fa-wallet" label="Wallet & Cash" onClick={() => setActiveTab('wallet')} />
          <NavItem active={activeTab === 'vault'} icon="fa-award" label="Rewards Catalog" onClick={() => setActiveTab('vault')} />
          <NavItem active={activeTab === 'history'} icon="fa-clock-rotate-left" label="History" onClick={() => setActiveTab('history')} />
          <NavItem active={activeTab === 'settings'} icon="fa-gear" label="Settings" onClick={() => setActiveTab('settings')} />
        </nav>

        <div className="mt-auto space-y-6">
          <div className="bg-[#F8F9FB] p-5 rounded-3xl border border-[#E2E8F0]">
            <p className="text-[9px] text-[#94A3B8] font-black uppercase tracking-widest mb-1">Signed in as</p>
            <p className="text-xs font-bold text-[#0F172A] truncate mb-2">{currentUser?.email || 'Guest User'}</p>
            <button onClick={handleLogout} className="text-[10px] text-red-500 font-black uppercase tracking-widest hover:underline">Logout</button>
          </div>

          <div className="bg-[#22C55E] p-6 rounded-[2rem] text-white shadow-[0_10px_20px_rgba(34,197,94,0.2)]">
            <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1">Current Balance</p>
            <div className="flex items-center gap-2">
              <i className="fas fa-coins text-xl"></i>
              <span className="text-3xl font-black italic">{currentUser?.balance || 0}</span>
              <span className="text-[10px] font-bold uppercase ml-1">coins</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-12 relative">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'scan' && <Scanner onScanSuccess={addCoins} />}
          {activeTab === 'shop' && (
            <Shop 
              balance={currentUser?.balance || 0} 
              products={allProducts}
              cart={cart}
              onAddToCart={addToCart}
              onUpdateQuantity={updateCartQuantity}
              onRemoveFromCart={removeFromCart}
              onCheckout={completeCheckout}
              onAddCustomProduct={handleAddCustomProduct}
            />
          )}
          {activeTab === 'impact' && (
            currentUser 
              ? <ImpactDashboard impact={currentUser.impact} weight={currentUser.totalWeight} />
              : <div className="p-12 text-center bg-white rounded-[3rem] border border-[#E2E8F0]">Authorize to view metrics.</div>
          )}
          {activeTab === 'wallet' && (
             <Wallet 
               balance={currentUser?.balance || 0} 
               transactions={currentUser?.transactions || []} 
               onWithdraw={handleWithdrawal}
               onTransfer={() => {}} 
             />
          )}
          {activeTab === 'vault' && (
            <Vault 
              transactions={currentUser?.transactions || []} 
              vouchers={currentUser?.vouchers || []} 
              onRedeem={handleRedeemVoucher} 
              balance={currentUser?.balance || 0}
            />
          )}
          {activeTab === 'history' && (
            <History transactions={currentUser?.transactions || []} />
          )}
          {activeTab === 'settings' && currentUser && (
            <Settings 
              settings={currentUser.settings || DEFAULT_NOTIFICATION_SETTINGS} 
              onUpdateSettings={updateSettings}
            />
          )}
        </div>
      </main>
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; icon: string; label: string; onClick: () => void }> = ({ active, icon, label, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-4 px-6 py-4 rounded-2xl transition-all haptic-active ${
      active 
        ? 'bg-[#F0FDF4] text-[#22C55E]' 
        : 'text-[#94A3B8] hover:bg-[#F8F9FB] hover:text-[#0F172A]'
    }`}
  >
    <i className={`fas ${icon} text-lg w-6`}></i>
    <span className="text-sm font-bold">{label}</span>
  </button>
);

export default App;
