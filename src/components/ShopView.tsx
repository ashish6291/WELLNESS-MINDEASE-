import React, { useState, useEffect } from 'react';
import { ShoppingBag, BookOpen, Apple, HeartPulse, Plus, Check, Heart } from 'lucide-react';
import { ProductItem, ScreenType } from '../types';
import { INITIAL_PRODUCTS } from '../data/initialData';
import { addToCart, toggleWishlist, fetchWishlist, fetchProducts } from '../lib/supabase';

interface ShopViewProps {
  onNavigate: (screen: ScreenType) => void;
  onCartUpdated: () => void;
}

export const ShopView: React.FC<ShopViewProps> = ({
  onNavigate,
  onCartUpdated,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [addedItemIds, setAddedItemIds] = useState<string[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);

  useEffect(() => {
    async function loadData() {
      const [wishlistData, productsData] = await Promise.all([
        fetchWishlist(),
        fetchProducts(),
      ]);
      setWishlist(wishlistData);
      if (productsData && productsData.length > 0) {
        setProducts(productsData);
      }
    }
    loadData();
  }, []);

  const categories = [
    { id: 'All', label: 'All', icon: ShoppingBag },
    { id: 'Books', label: 'Books', icon: BookOpen },
    { id: 'Organic', label: 'Organic', icon: Apple },
    { id: 'Wellness', label: 'Wellness', icon: HeartPulse },
    { id: 'Yoga Gear', label: 'Yoga Gear', icon: ShoppingBag },
  ];

  const filteredProducts = products.filter(
    (p) => selectedCategory === 'All' || p.category === selectedCategory
  );

  const handleAddToCart = async (product: ProductItem) => {
    await addToCart(product);
    onCartUpdated();
    setAddedItemIds((prev) => [...prev, product.id]);
    setTimeout(() => {
      setAddedItemIds((prev) => prev.filter((id) => id !== product.id));
    }, 1200);
  };

  const handleToggleWishlist = async (productId: string) => {
    const updated = await toggleWishlist(productId);
    setWishlist(updated);
  };

  return (
    <div className="pb-24 pt-4 px-5 text-slate-100 max-w-md mx-auto space-y-6">
      {/* Featured Banner: Morning Rituals */}
      <div className="relative rounded-3xl overflow-hidden h-48 border border-white/10 shadow-2xl">
        <img
          src="https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800"
          alt="Morning Rituals"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f131d] via-[#0f131d]/60 to-transparent" />

        <div className="absolute bottom-4 left-4 right-4">
          <span className="px-3 py-1 rounded-full bg-[#10b981]/20 border border-[#10b981]/30 text-[#4edea3] text-[10px] font-bold uppercase tracking-wider">
            New Arrival
          </span>
          <h3 className="text-xl font-bold text-white mt-1.5">
            Morning Rituals
          </h3>
          <p className="text-xs text-slate-300 mt-1 max-w-xs">
            Curated set to start your day with intention and inner peace.
          </p>
        </div>
      </div>

      {/* Categories Row */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Categories
        </h3>

        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl min-w-[72px] transition-all duration-200 active:scale-95 ${
                  isSelected
                    ? 'bg-[#10b981]/15 border border-[#10b981] text-[#4edea3]'
                    : 'bg-[#171b26] border border-white/5 text-slate-400 hover:bg-[#1c2232]'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    isSelected ? 'bg-[#10b981] text-[#003824]' : 'bg-white/5 text-slate-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold whitespace-nowrap">
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Popular Items List in ₹ */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Popular Items
          </h3>
          <button
            onClick={() => onNavigate('cart')}
            className="text-xs text-[#4edea3] font-semibold hover:underline"
          >
            View Cart
          </button>
        </div>

        <div className="space-y-3">
          {filteredProducts.map((product) => {
            const isAdded = addedItemIds.includes(product.id);
            const isWishlisted = wishlist.includes(product.id);

            return (
              <div
                key={product.id}
                className="p-3.5 rounded-2xl bg-[#171b26] border border-white/5 flex items-center justify-between gap-3 shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-16 h-16 rounded-xl object-cover bg-slate-800"
                  />
                  <div>
                    <span className="text-[10px] font-semibold uppercase text-[#4edea3]">
                      {product.category}
                    </span>
                    <h4 className="text-sm font-bold text-slate-100 line-clamp-1">
                      {product.name}
                    </h4>
                    <p className="text-sm font-extrabold text-[#4edea3] mt-0.5">
                      ₹{product.price_inr.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleWishlist(product.id)}
                    className={`p-2 rounded-xl transition-colors ${
                      isWishlisted
                        ? 'text-red-400 bg-red-500/10'
                        : 'text-slate-400 bg-white/5 hover:text-slate-200'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`}
                    />
                  </button>

                  <button
                    onClick={() => handleAddToCart(product)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 ${
                      isAdded
                        ? 'bg-emerald-400 text-[#003824]'
                        : 'bg-[#10b981] hover:bg-[#0ea5e9] text-[#003824]'
                    }`}
                  >
                    {isAdded ? (
                      <Check className="w-5 h-5 stroke-[3]" />
                    ) : (
                      <Plus className="w-5 h-5 stroke-[3]" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
