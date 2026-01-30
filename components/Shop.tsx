
import React, { useState, useMemo, useRef } from 'react';
import { COIN_TO_INR_RATIO } from '../constants';
import { Product } from '../types';
import { CartItem } from '../App';

interface ShopProps {
  balance: number;
  products: Product[];
  cart: CartItem[];
  onAddToCart: (product: Product, quantity: number) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onCheckout: (items: CartItem[], totalCoinsUsed: number) => void;
  onAddCustomProduct: (product: Product) => void;
}

const Shop: React.FC<ShopProps> = ({ balance, products, cart, onAddToCart, onUpdateQuantity, onRemoveFromCart, onCheckout, onAddCustomProduct }) => {
  const [activeCategory, setActiveCategory] = useState<'All' | 'Drink' | 'Snack' | 'Gear'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, products]);

  const cartCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <div className="flex flex-col gap-12 animate-in fade-in duration-1000 pb-32">
      {/* Floating Cart Hub */}
      <button 
        onClick={() => setIsCheckoutOpen(true)}
        className="fixed bottom-12 right-12 w-24 h-24 bg-[#0F172A] text-white rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.3)] flex items-center justify-center z-[50] hover:scale-110 active:scale-95 transition-all group border-4 border-white haptic-active"
      >
        <div className="relative">
          <i className="fas fa-shopping-basket text-3xl group-hover:rotate-12 transition-transform"></i>
          {cartCount > 0 && (
            <span className="absolute -top-6 -right-6 bg-[#3B82F6] text-white text-[11px] font-black min-w-[36px] h-9 px-2 rounded-2xl border-4 border-white flex items-center justify-center animate-bounce shadow-lg">
              {cartCount}
            </span>
          )}
        </div>
      </button>

      {/* Shop Terminal Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-[#E2E8F0] pb-12">
        <div className="space-y-4">
          <div className="flex items-center gap-3 opacity-50">
             <div className="w-2 h-2 rounded-full bg-[#3B82F6] animate-pulse"></div>
             <span className="text-[10px] font-black uppercase tracking-[0.4em]">Inventory Network Active</span>
          </div>
          <h2 className="heading-italic text-7xl italic text-[#0F172A] tracking-tighter uppercase leading-[0.85]">
            Market <span className="text-[#3B82F6]">Node</span>
          </h2>
          <p className="text-[#94A3B8] text-sm font-bold tracking-wide max-w-md">
            Deploy assets to your order session and leverage your planetary-conscious Eco-Coins for rebates.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <button 
            onClick={() => setIsAddingProduct(true)}
            className="w-full md:w-auto px-10 py-5 bg-[#22C55E] text-white rounded-[1.8rem] text-[10px] font-black uppercase tracking-[0.2em] hover:bg-[#16A34A] transition-all haptic-active flex items-center justify-center gap-4 shadow-xl shadow-emerald-500/20"
          >
            <i className="fas fa-plus text-sm"></i>
            Register New Item
          </button>

          <div className="relative w-full md:w-96 group">
            <i className="fas fa-search absolute left-6 top-1/2 -translate-y-1/2 text-[#94A3B8] group-focus-within:text-[#3B82F6] transition-colors"></i>
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assets..."
              className="w-full bg-white border border-[#E2E8F0] rounded-[1.8rem] py-5 pl-14 pr-8 outline-none focus:border-[#3B82F6] focus:ring-[12px] focus:ring-[#3B82F6]/5 transition-all text-sm font-bold placeholder:text-[#CBD5E1]"
            />
          </div>
        </div>
      </div>

      {/* Category Navigation */}
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        {['All', 'Drink', 'Snack', 'Gear'].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat as any)}
            className={`px-10 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap haptic-active ${
              activeCategory === cat 
                ? 'bg-[#0F172A] text-white shadow-2xl' 
                : 'bg-white text-[#94A3B8] border border-[#E2E8F0] hover:text-[#0F172A] hover:border-[#CBD5E1]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid: Cinematic Product View */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
        {filteredProducts.map((product) => (
          <ProductCard 
            key={product.id} 
            product={product} 
            cartItem={cart.find(i => i.product.id === product.id)}
            onAdd={(q) => onAddToCart(product, q)}
            onUpdateQuantity={(q) => onUpdateQuantity(product.id, q)}
          />
        ))}
      </div>

      {isAddingProduct && (
        <AddProductModal 
          onClose={() => setIsAddingProduct(false)} 
          onSubmit={(p) => {
            onAddCustomProduct(p);
            setIsAddingProduct(false);
          }}
        />
      )}

      {isCheckoutOpen && (
        <CheckoutTerminal 
          cart={cart} 
          balance={balance} 
          onClose={() => setIsCheckoutOpen(false)} 
          onUpdateQuantity={onUpdateQuantity}
          onRemove={onRemoveFromCart}
          onConfirm={(coinsUsed) => {
            onCheckout(cart, coinsUsed);
            setIsCheckoutOpen(false);
          }}
        />
      )}
    </div>
  );
};

const AddProductModal: React.FC<{ onClose: () => void; onSubmit: (p: Product) => void }> = ({ onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [category, setCategory] = useState<'Drink' | 'Snack' | 'Gear'>('Snack');
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || price <= 0 || !image) return alert("All profile parameters required.");
    
    onSubmit({
      id: `asset-${Date.now()}`,
      name,
      cashPrice: price,
      category,
      image,
      ecoRating: 100 
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-500">
      <div className="absolute inset-0 bg-[#0F172A]/90 backdrop-blur-xl" onClick={onClose}></div>
      <form onSubmit={handleSubmit} className="relative w-full max-w-2xl bg-white rounded-[3.5rem] p-12 flex flex-col gap-10 shadow-2xl animate-in zoom-in-95">
        <div className="flex justify-between items-center">
           <h3 className="heading-italic text-4xl italic uppercase tracking-tighter">Asset <span className="text-[#3B82F6]">Registration</span></h3>
           <button type="button" onClick={onClose} className="w-12 h-12 rounded-2xl bg-[#F8FAFC] hover:bg-[#F1F5F9] flex items-center justify-center text-[#94A3B8] transition-colors"><i className="fas fa-times text-xl"></i></button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="flex flex-col gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#CBD5E1] uppercase tracking-[0.3em] pl-1">Visual Profile</label>
              <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-square rounded-[2.5rem] border-2 border-dashed border-[#E2E8F0] hover:border-[#3B82F6] transition-all flex flex-col items-center justify-center gap-4 group relative overflow-hidden bg-[#F8FAFC]"
              >
                {image ? (
                  <img src={image} className="w-full h-full object-cover absolute inset-0 group-hover:scale-105 transition-transform" />
                ) : (
                  <>
                    <i className="fas fa-camera text-4xl text-[#CBD5E1] group-hover:text-[#3B82F6] transition-colors"></i>
                    <span className="text-[9px] font-black text-[#94A3B8] uppercase tracking-[0.2em]">Upload Matrix</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#CBD5E1] uppercase tracking-[0.3em] pl-1">Product Identity</label>
              <input 
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl py-5 px-6 outline-none focus:border-[#3B82F6] transition-all font-bold text-lg"
                placeholder="Asset Designation..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#CBD5E1] uppercase tracking-[0.3em] pl-1">Market Value (₹)</label>
              <input 
                type="number"
                required
                min="1"
                value={price || ''}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl py-5 px-6 outline-none focus:border-[#3B82F6] transition-all font-bold text-lg"
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-[#CBD5E1] uppercase tracking-[0.3em] pl-1">Category Hub</label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl py-5 px-6 outline-none focus:border-[#3B82F6] transition-all font-bold appearance-none text-lg"
              >
                <option value="Snack">Snack</option>
                <option value="Drink">Drink</option>
                <option value="Gear">Gear</option>
              </select>
            </div>
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-8 bg-[#0F172A] text-white rounded-[2rem] text-xl font-black italic uppercase tracking-tighter hover:bg-[#3B82F6] transition-all haptic-active mt-4 shadow-2xl"
        >
          Finalize Node Entry
        </button>
      </form>
    </div>
  );
};

const ProductCard: React.FC<{ 
  product: Product; 
  cartItem?: CartItem;
  onAdd: (q: number) => void;
  onUpdateQuantity: (q: number) => void;
}> = ({ product, cartItem, onAdd, onUpdateQuantity }) => {
  const [prepQuantity, setPrepQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  const handleAddAction = () => {
    onAdd(prepQuantity);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="bg-white rounded-[3.5rem] p-8 flex flex-col group hover:shadow-[0_40px_80px_rgba(0,0,0,0.06)] border border-[#F1F5F9] transition-all duration-700 relative h-full">
      {/* Cinematic Badge */}
      <div className="absolute top-12 left-12 z-10 pointer-events-none">
        <span className="bg-white/90 backdrop-blur-md border border-[#F1F5F9] px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] text-[#0F172A] shadow-xl">
          {product.category}
        </span>
      </div>

      {/* Main Visual Frame - Updated for perfect image scaling and consistent cropping */}
      <div className="aspect-[3/4] rounded-[3rem] overflow-hidden bg-[#F8FAFC] mb-8 relative border border-[#F1F5F9] isolation-auto transform-gpu">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </div>

      <div className="flex flex-col flex-1 px-2">
        <h3 className="text-3xl font-black italic text-[#0F172A] tracking-tighter uppercase leading-none mb-4 group-hover:text-[#3B82F6] transition-colors line-clamp-2">
          {product.name}
        </h3>
        
        <div className="mt-auto pt-8 border-t border-[#F1F5F9] flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-[#CBD5E1] uppercase tracking-[0.2em]">Market Rate</span>
              <span className="text-3xl font-black text-[#0F172A] italic">₹{product.cashPrice}</span>
            </div>
            
            {/* Quantity Selector */}
            <div className="flex items-center bg-[#F8FAFC] rounded-2xl border border-[#F1F5F9] p-1.5 shadow-inner scale-95">
              <button 
                onClick={() => {
                  if (cartItem) onUpdateQuantity(cartItem.quantity - 1);
                  else setPrepQuantity(Math.max(1, prepQuantity - 1));
                }} 
                className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-xl transition-all haptic-active"
              >
                <i className="fas fa-minus text-[8px] text-[#94A3B8]"></i>
              </button>
              <span className="w-8 text-center text-sm font-black text-[#0F172A]">
                {cartItem ? cartItem.quantity : prepQuantity}
              </span>
              <button 
                onClick={() => {
                  if (cartItem) onUpdateQuantity(cartItem.quantity + 1);
                  else setPrepQuantity(prepQuantity + 1);
                }} 
                className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-xl transition-all haptic-active"
              >
                <i className="fas fa-plus text-[8px] text-[#94A3B8]"></i>
              </button>
            </div>
          </div>

          {!cartItem && (
            <button 
              onClick={handleAddAction}
              className={`w-full py-5 rounded-2xl flex items-center justify-center gap-3 transition-all haptic-active shadow-xl group/btn ${
                isAdded ? 'bg-[#22C55E] text-white' : 'bg-[#0F172A] text-white hover:bg-[#3B82F6]'
              }`}
            >
              <i className={`fas ${isAdded ? 'fa-check' : 'fa-cart-plus'} text-sm group-hover/btn:rotate-12 transition-transform`}></i>
              <span className="text-[11px] font-black uppercase tracking-[0.3em]">
                {isAdded ? 'STAGED' : 'ADD TO SESSION'}
              </span>
            </button>
          )}

          {cartItem && (
            <div className="w-full py-5 bg-[#3B82F6]/10 text-[#3B82F6] rounded-2xl flex items-center justify-center gap-3 font-black text-[10px] uppercase tracking-[0.3em] border border-[#3B82F6]/20">
               <i className="fas fa-check-circle"></i>
               In Session Node
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CheckoutTerminal: React.FC<{ 
  cart: CartItem[]; 
  balance: number; 
  onClose: () => void; 
  onUpdateQuantity: (id: string, q: number) => void;
  onRemove: (id: string) => void;
  onConfirm: (coins: number) => void;
}> = ({ cart, balance, onClose, onUpdateQuantity, onRemove, onConfirm }) => {
  const [coinsToUse, setCoinsToUse] = useState(0);

  const totalItemCount = useMemo(() => cart.reduce((acc, curr) => acc + curr.quantity, 0), [cart]);
  const totalCashPrice = useMemo(() => cart.reduce((acc, curr) => acc + (curr.product.cashPrice * curr.quantity), 0), [cart]);
  const maxCoinsForTotal = Math.floor(totalCashPrice / COIN_TO_INR_RATIO);
  const applicableCoins = Math.min(balance, maxCoinsForTotal);
  const discountInCash = coinsToUse * COIN_TO_INR_RATIO;
  const finalPrice = Math.max(0, totalCashPrice - discountInCash);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-500">
      <div className="absolute inset-0 bg-[#0F172A]/85 backdrop-blur-2xl" onClick={onClose}></div>
      
      <div className="relative w-full max-w-6xl bg-white rounded-[4rem] overflow-hidden shadow-[0_60px_120px_rgba(0,0,0,0.4)] flex flex-col md:flex-row animate-in zoom-in-95 duration-700 max-h-[85vh]">
        
        {/* Settlement Ledger (Left) */}
        <div className="w-full md:w-[45%] bg-[#F8FAFC] p-12 border-r border-[#E2E8F0] flex flex-col overflow-hidden">
          <div className="flex justify-between items-center mb-12">
            <button onClick={onClose} className="w-14 h-14 rounded-[1.25rem] bg-white border border-[#E2E8F0] flex items-center justify-center hover:bg-white hover:border-[#3B82F6] transition-all group haptic-active">
              <i className="fas fa-arrow-left text-[#94A3B8] group-hover:text-[#3B82F6]"></i>
            </button>
            <div className="text-right">
              <h3 className="heading-italic text-3xl italic tracking-tighter uppercase leading-none">Session <span className="text-[#3B82F6]">Basket</span></h3>
              <p className="text-[10px] font-black text-[#CBD5E1] uppercase tracking-[0.4em] mt-2">Inventory Sync v3.4</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-3 scrollbar-hide">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center opacity-20 p-12">
                <i className="fas fa-shopping-basket text-8xl mb-8"></i>
                <p className="text-[11px] font-black uppercase tracking-[0.6em]">Ledger Empty</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.product.id} className="bg-white p-6 rounded-[2.5rem] border-l-8 border-l-[#3B82F6] border-y border-r border-[#F1F5F9] flex items-center gap-6 group hover:shadow-xl hover:shadow-black/5 transition-all">
                  <div className="w-20 h-20 rounded-[1.5rem] overflow-hidden bg-[#F1F5F9] shrink-0 border border-[#F1F5F9]">
                    <img src={item.product.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-black text-[#0F172A] truncate leading-none mb-2">{item.product.name}</h4>
                    <div className="flex items-center gap-3">
                       <span className="text-[10px] font-black text-[#3B82F6] uppercase bg-blue-50 px-2 py-0.5 rounded-md">Qty: {item.quantity}</span>
                       <span className="text-[10px] font-bold text-[#94A3B8]">₹{item.product.cashPrice} unit</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black italic text-[#0F172A]">₹{(item.product.cashPrice * item.quantity).toFixed(2)}</p>
                    <button onClick={() => onRemove(item.product.id)} className="text-[9px] font-black uppercase text-red-400 hover:text-red-600 tracking-widest mt-1 haptic-active">Remove Item</button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-8 pt-8 border-t border-[#E2E8F0] space-y-4 bg-white -mx-12 px-12 pb-12 rounded-b-[4rem]">
            <div className="flex justify-between items-center opacity-40">
              <span className="text-[11px] font-black uppercase tracking-[0.3em]">Gross Subtotal</span>
              <span className="text-xl font-bold">₹{totalCashPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-[#22C55E]">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center"><i className="fas fa-leaf text-sm"></i></div>
                 <span className="text-[11px] font-black uppercase tracking-[0.3em]">Eco-Coin Rebate</span>
              </div>
              <span className="text-2xl font-black italic">- ₹{discountInCash.toFixed(2)}</span>
            </div>
            {/* Added dynamic item count display */}
            <div className="pt-4 border-t border-[#F1F5F9] flex justify-between items-center">
              <span className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.4em]">Node Load:</span>
              <span className="text-xs font-black text-[#0F172A] uppercase tracking-widest">{totalItemCount} Units COMMITTED</span>
            </div>
          </div>
        </div>

        {/* Payment Processor (Right) */}
        <div className="flex-1 p-16 flex flex-col bg-white">
          <div className="flex items-center justify-between mb-16">
            <div>
              <h4 className="heading-italic text-2xl italic tracking-tighter uppercase leading-none">Settlement Terminal</h4>
              <p className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.4em] mt-2">Authorization required</p>
            </div>
            <div className="flex flex-col items-end">
               <div className="flex items-center gap-2 bg-[#F8FAFC] px-5 py-3 rounded-2xl border border-[#F1F5F9]">
                  <i className="fas fa-coins text-[#EAB308]"></i>
                  <span className="text-lg font-black italic text-[#0F172A]">{balance} <span className="text-[9px] uppercase not-italic font-bold ml-1">Coins</span></span>
               </div>
            </div>
          </div>

          <div className="space-y-12 flex-1">
            {/* PROMINENT ECO-DISCOUNT SLIDER */}
            <div className="bg-[#F8FAFC] rounded-[3rem] p-10 border border-[#F1F5F9] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#3B82F6]/5 blur-3xl rounded-full"></div>
              
              <div className="flex justify-between items-center mb-8">
                <div className="space-y-1">
                   <h5 className="text-[11px] font-black text-[#0F172A] uppercase tracking-[0.3em]">Eco-Coin Allocation</h5>
                   <p className="text-[9px] font-bold text-[#94A3B8] uppercase tracking-[0.2em]">Scale discount intensity</p>
                </div>
                <div className="text-right">
                  <span className="text-4xl font-black text-[#3B82F6] italic tracking-tighter">{coinsToUse}</span>
                  <p className="text-[9px] font-black uppercase text-[#3B82F6]/50 tracking-widest">Applying</p>
                </div>
              </div>
              
              <div className="relative h-20 flex items-center group/slider">
                <input 
                  type="range"
                  min="0"
                  max={applicableCoins}
                  step="1"
                  value={coinsToUse}
                  onChange={(e) => setCoinsToUse(Number(e.target.value))}
                  className="w-full h-4 bg-[#E2E8F0] rounded-full appearance-none cursor-pointer accent-[#3B82F6] hover:h-6 transition-all"
                />
                
                <div className="absolute -bottom-6 left-0 right-0 flex justify-between text-[10px] font-black text-[#CBD5E1] uppercase tracking-[0.2em]">
                  <span>Neutral Offset</span>
                  <span className="text-[#3B82F6]">Max Reduction (₹{discountInCash.toFixed(2)})</span>
                </div>
              </div>
            </div>

            {/* Price Result - Refined for clear total and price at the bottom */}
            <div className="bg-[#0F172A] rounded-[3.5rem] p-12 text-white relative overflow-hidden shadow-2xl shadow-black/30 group">
              <div className="absolute inset-0 bg-gradient-to-br from-[#1E293B] to-[#0F172A] opacity-50"></div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[100px] rounded-full group-hover:scale-125 transition-transform duration-1000"></div>
              
              <div className="relative z-10 flex flex-col gap-10">
                <div className="flex justify-between items-start">
                   <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/40">Authorized Total ({totalItemCount} Items)</p>
                     <div className="flex items-baseline gap-3">
                        <span className="text-8xl font-black italic tracking-tighter text-white">₹{finalPrice.toFixed(2)}</span>
                     </div>
                   </div>
                   <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                      <i className="fas fa-lock text-[#3B82F6] text-2xl"></i>
                   </div>
                </div>

                <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
                   <div className="w-3 h-3 rounded-full bg-[#22C55E] animate-pulse"></div>
                   <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white/50 italic">Secure Node Settlement Active</span>
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={() => onConfirm(coinsToUse)}
            disabled={cart.length === 0}
            className={`w-full mt-12 py-10 text-3xl heading-italic italic uppercase rounded-[2.5rem] shadow-[0_40px_80px_rgba(59,130,246,0.3)] hover:scale-[1.02] active:scale-[0.95] transition-all haptic-active tracking-tighter group overflow-hidden relative ${
              cart.length > 0 ? 'bg-[#3B82F6] text-white' : 'bg-[#F1F5F9] text-[#CBD5E1] cursor-not-allowed'
            }`}
          >
            <div className="relative z-10 flex items-center justify-center gap-6">
              <span>Authorize Settlement</span>
              <i className="fas fa-bolt group-hover:translate-x-4 transition-transform"></i>
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Shop;
