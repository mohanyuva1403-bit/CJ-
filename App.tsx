
import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingCart, Trash2, Printer, Plus, Minus, IceCream, X, Settings, LogOut, PackagePlus, Save, AlertCircle } from 'lucide-react';
import { MENU_DATA as INITIAL_MENU, CATEGORIES } from './constants';
import { BillItem, Category, MenuItem } from './types';

const App: React.FC = () => {
  // --- State ---
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    try {
      const saved = localStorage.getItem('cj_icecreams_menu');
      return saved ? JSON.parse(saved) : INITIAL_MENU;
    } catch (e) {
      return INITIAL_MENU;
    }
  });
  const [activeCategory, setActiveCategory] = useState<Category>(Category.BALL);
  const [cart, setCart] = useState<BillItem[]>([]);
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<BillItem[] | null>(null);

  // New Item Form State
  const [newItem, setNewItem] = useState<Partial<MenuItem>>({
    name: '',
    price: 0,
    category: Category.BALL,
    imageUrl: ''
  });

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('cj_icecreams_menu', JSON.stringify(menuItems));
  }, [menuItems]);

  // --- Memos ---
  const filteredItems = useMemo(() => 
    menuItems.filter(item => item.category === activeCategory),
    [activeCategory, menuItems]
  );

  const subTotal = useMemo(() => 
    cart.reduce((acc, item) => acc + item.amount, 0),
    [cart]
  );

  // --- Handlers ---
  const addToCart = (item: MenuItem, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.name === item.name);
      if (existing) {
        return prev.map(i => i.name === item.name ? {
          ...i,
          qty: i.qty + quantity,
          amount: (i.qty + quantity) * i.price
        } : i);
      }
      return [...prev, {
        id: item.id,
        name: item.name,
        qty: quantity,
        price: item.price,
        amount: quantity * item.price
      }];
    });
  };

  const updateQuantity = (name: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.name === name) {
        const newQty = Math.max(1, item.qty + delta);
        return { ...item, qty: newQty, amount: newQty * item.price };
      }
      return item;
    }));
  };

  const removeFromCart = (name: string) => {
    setCart(prev => prev.filter(item => item.name !== name));
  };

  const handlePrintBill = () => {
    setLastOrder([...cart]);
    setIsBillModalOpen(true);
    setCart([]);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, price, imageUrl, category } = newItem;
    if (!name || price === undefined || !imageUrl) {
        alert("Please fill all fields");
        return;
    }

    const item: MenuItem = {
      id: `custom-${Date.now()}`,
      name: name.toUpperCase(),
      price: Number(price),
      category: category as Category,
      imageUrl: imageUrl
    };

    setMenuItems(prev => [...prev, item]);
    setNewItem({ name: '', price: 0, category: activeCategory, imageUrl: '' });
  };

  const handleDeleteMenuItem = (id: string) => {
    if (confirm('Are you sure you want to remove this item from the menu?')) {
      setMenuItems(prev => prev.filter(item => item.id !== id));
      setCart(prev => prev.filter(item => item.id !== id));
    }
  };

  const resetMenu = () => {
    if (confirm('This will reset all menu items to default. Continue?')) {
      setMenuItems(INITIAL_MENU);
      localStorage.setItem('cj_icecreams_menu', JSON.stringify(INITIAL_MENU));
    }
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-500 ${isAdmin ? 'bg-slate-50' : 'bg-[#fffaf0]'}`}>
      
      {/* Main Content Area */}
      <div className="w-full md:w-2/3 p-4 md:p-8 overflow-y-auto">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl shadow-lg transition-colors ${isAdmin ? 'bg-indigo-600 shadow-indigo-200' : 'bg-pink-500 shadow-pink-200'}`}>
              <IceCream className="text-white w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">CJ ICECREAMS {isAdmin && <span className="text-indigo-600 ml-2">ADMIN</span>}</h1>
              <p className={`${isAdmin ? 'text-indigo-500' : 'text-pink-500'} font-medium`}>
                {isAdmin ? 'Management Dashboard' : 'Sweet moments, frozen in time.'}
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => setIsAdmin(!isAdmin)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all ${
              isAdmin 
              ? 'bg-slate-800 text-white hover:bg-black' 
              : 'bg-white text-gray-600 border border-gray-200 hover:border-pink-300 hover:text-pink-600'
            }`}
          >
            {isAdmin ? <><LogOut size={18} /> Exit Admin</> : <><Settings size={18} /> Admin Mode</>}
          </button>
        </header>

        {/* Admin Form */}
        {isAdmin && (
          <div className="mb-10 bg-white p-6 rounded-3xl border-2 border-indigo-100 shadow-xl animate-in slide-in-from-top-4 duration-300">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2 text-indigo-900">
                <PackagePlus className="text-indigo-600" />
                Add New Menu Item
              </h2>
              <button 
                onClick={resetMenu}
                className="text-xs font-bold text-slate-400 hover:text-red-500 flex items-center gap-1 uppercase tracking-widest"
              >
                <AlertCircle size={14} /> Reset Defaults
              </button>
            </div>
            <form onSubmit={handleAddItem} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Item Name</label>
                <input 
                  type="text"
                  placeholder="e.g. Belgian Chocolate"
                  value={newItem.name}
                  onChange={e => setNewItem({...newItem, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Price (Rs.)</label>
                <input 
                  type="number"
                  placeholder="Price"
                  value={newItem.price === 0 ? '' : newItem.price}
                  onChange={e => setNewItem({...newItem, price: Number(e.target.value)})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Category</label>
                <select 
                  value={newItem.category}
                  onChange={e => setNewItem({...newItem, category: e.target.value as Category})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none cursor-pointer"
                >
                  {Object.values(Category).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1 flex items-end">
                <div className="flex-1 space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Image URL</label>
                  <input 
                    type="url"
                    placeholder="https://..."
                    value={newItem.imageUrl}
                    onChange={e => setNewItem({...newItem, imageUrl: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all rounded-r-none"
                    required
                  />
                </div>
                <button 
                  type="submit"
                  className="bg-indigo-600 text-white p-3.5 rounded-r-xl hover:bg-indigo-700 transition-colors"
                >
                  <Save size={20} />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Categories */}
        <div className="relative mb-8 group">
          <div className="flex overflow-x-auto pb-2 gap-3 no-scrollbar scroll-smooth">
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 px-6 py-3 rounded-xl font-bold transition-all border-2 whitespace-nowrap ${
                  activeCategory === cat.id 
                  ? `${isAdmin ? 'bg-indigo-100 text-indigo-700 border-indigo-200' : cat.color} scale-105 shadow-md` 
                  : 'bg-white text-gray-400 border-transparent hover:border-gray-100 hover:text-gray-600'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-20 md:pb-0">
          {filteredItems.map(item => (
            <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-xl transition-all border border-gray-100 group flex flex-col relative">
              {isAdmin && (
                <button 
                  onClick={() => handleDeleteMenuItem(item.id)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white p-2 rounded-full shadow-lg z-20 hover:scale-110 transition-transform"
                >
                  <Trash2 size={16} />
                </button>
              )}
              
              <div className="relative overflow-hidden rounded-xl aspect-square mb-4 bg-gray-50">
                <img 
                  src={item.imageUrl} 
                  alt={item.name} 
                  className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
                />
                {!isAdmin && (
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <button 
                      onClick={() => addToCart(item)}
                      className="w-full bg-pink-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform"
                    >
                      <Plus size={18} /> Add to Cart
                    </button>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-gray-800 uppercase leading-tight line-clamp-1">{item.name}</h3>
                <div className="flex items-center justify-between mt-2">
                  <p className={`font-extrabold text-xl ${isAdmin ? 'text-indigo-600' : 'text-pink-600'}`}>Rs.{item.price}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart/Admin Panel */}
      <div className={`w-full md:w-1/3 border-l border-gray-100 flex flex-col h-screen sticky top-0 shadow-2xl md:shadow-none transition-colors duration-500 ${isAdmin ? 'bg-slate-100' : 'bg-white'}`}>
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white/80 backdrop-blur-sm z-10">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart className="text-gray-400" />
            {isAdmin ? 'Admin Summary' : 'Current Order'}
          </h2>
          {!isAdmin && (
            <span className="bg-pink-100 text-pink-600 px-3 py-1 rounded-full text-sm font-bold animate-pulse">
              {cart.length} items
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {isAdmin ? (
            <div className="space-y-6">
              <div className="bg-indigo-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-100">
                <h3 className="text-lg font-bold mb-2">Menu Summary</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-indigo-100 text-[10px] font-bold uppercase tracking-widest">Total Items</p>
                    <p className="text-3xl font-black">{menuItems.length}</p>
                  </div>
                  <div>
                    <p className="text-indigo-100 text-[10px] font-bold uppercase tracking-widest">Active Cat</p>
                    <p className="text-3xl font-black">{filteredItems.length}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-50 space-y-4 text-center">
              <IceCream size={48} />
              <p className="font-bold uppercase tracking-tighter">Your cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.name} className="flex items-center justify-between bg-gray-50 p-3 rounded-xl">
                <div className="flex-1">
                  <h4 className="font-bold text-gray-800 text-xs uppercase">{item.name}</h4>
                  <p className="text-[10px] text-gray-500">Rs.{item.price}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-white rounded-lg border border-gray-200">
                    <button onClick={() => updateQuantity(item.name, -1)} className="p-1 px-2 hover:text-pink-600"><Minus size={12} /></button>
                    <span className="w-6 text-center text-xs font-bold">{item.qty}</span>
                    <button onClick={() => updateQuantity(item.name, 1)} className="p-1 px-2 hover:text-pink-600"><Plus size={12} /></button>
                  </div>
                  <div className="w-16 text-right font-bold text-sm">₹{item.amount}</div>
                  <button onClick={() => removeFromCart(item.name)} className="text-gray-300 hover:text-red-500"><Trash2 size={16} /></button>
                </div>
              </div>
            ))
          )}
        </div>

        {!isAdmin && (
          <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-4">
            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <span className="text-xl font-bold text-gray-800 uppercase tracking-widest">Total</span>
              <span className="text-3xl font-black text-pink-600">Rs.{subTotal + Math.round(subTotal * 0.05)}</span>
            </div>
            <button
              disabled={cart.length === 0}
              onClick={handlePrintBill}
              className="w-full bg-pink-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-pink-200 flex items-center justify-center gap-3 hover:bg-pink-600 disabled:opacity-50 transition-all active:scale-95"
            >
              <Printer size={20} /> Print Receipt
            </button>
          </div>
        )}
      </div>

      {/* Bill Modal */}
      {isBillModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-[100]">
          <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden">
            <div className="p-6 bg-pink-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-pink-700 uppercase tracking-widest">Receipt</h2>
              <button onClick={() => setIsBillModalOpen(false)} className="text-pink-500 hover:rotate-90 transition-transform"><X size={24}/></button>
            </div>
            <div className="p-8 space-y-6" style={{ fontFamily: 'monospace' }}>
              <div className="text-center border-b-2 border-dashed pb-4">
                <h3 className="text-xl font-black uppercase">CJ ICECREAMS</h3>
                <p className="text-[10px] text-gray-400">{new Date().toLocaleString()}</p>
              </div>
              <div className="space-y-2">
                {lastOrder?.map(item => (
                  <div key={item.name} className="flex justify-between text-xs font-bold">
                    <span className="uppercase">{item.name} x{item.qty}</span>
                    <span>₹{item.amount}</span>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-dashed pt-4 flex justify-between text-lg font-black">
                <span>TOTAL</span>
                <span>₹{(lastOrder?.reduce((a, b) => a + b.amount, 0) || 0) + Math.round((lastOrder?.reduce((a, b) => a + b.amount, 0) || 0) * 0.05)}</span>
              </div>
            </div>
            <div className="p-6 bg-gray-50">
              <button onClick={() => setIsBillModalOpen(false)} className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black tracking-widest uppercase shadow-lg">Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
