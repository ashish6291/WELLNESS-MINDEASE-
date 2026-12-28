import React, { useState, useEffect } from 'react';
import { ShoppingBag, Trash2, ArrowLeft, CheckCircle2, ShieldCheck, Tag } from 'lucide-react';
import { ScreenType, CartItem } from '../types';
import { fetchCartItems, updateCartQuantity, placeOrder } from '../lib/supabase';

interface CartModalProps {
  onNavigate: (screen: ScreenType) => void;
  onCartUpdated: () => void;
}

export const CartModal: React.FC<CartModalProps> = ({
  onNavigate,
  onCartUpdated,
}) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoMsg, setPromoMsg] = useState('');

  useEffect(() => {
    async function loadCart() {
      const data = await fetchCartItems();
      setItems(data);
    }
    loadCart();
  }, []);

  const subtotalINR = items.reduce(
    (acc, item) => acc + item.product.price_inr * item.quantity,
    0
  );

  const discountINR = Math.round((subtotalINR * discountPercent) / 100);
  const shippingINR = subtotalINR > 0 ? (subtotalINR > 1999 ? 0 : 99) : 0;
  const grandTotalINR = Math.max(0, subtotalINR - discountINR + shippingINR);

  const handleQuantityChange = async (productId: string, delta: number) => {
    const updated = await updateCartQuantity(productId, delta);
    setItems([...updated]);
    onCartUpdated();
  };

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'MINDEASE10') {
      setDiscountPercent(10);
      setPromoMsg('10% Sanctuary Discount Applied!');
    } else if (promoCode.trim().toUpperCase() === 'CALM20') {
      setDiscountPercent(20);
      setPromoMsg('20% Wellness Discount Applied!');
    } else {
      setPromoMsg('Invalid code. Try MINDEASE10');
    }
  };

  const handleCheckout = async () => {
    await placeOrder(items, grandTotalINR);
    setOrderPlaced(true);
    onCartUpdated();
  };

  if (orderPlaced) {
    return (
      <div className="pb-24 pt-12 px-6 text-slate-100 max-w-md mx-auto text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-[#4edea3] flex items-center justify-center mx-auto border border-emerald-500/30 shadow-xl">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-2xl font-bold font-serif text-white">Order Confirmed!</h2>
          <p className="text-xs text-slate-400 mt-2">
            Your wellness products are being prepared with care in our organic sanctuary.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#171b26] border border-white/5 text-left text-xs space-y-2">
          <div className="flex justify-between text-slate-400">
            <span>Order Reference:</span>
            <span className="font-mono text-slate-200">#ME-{Math.floor(100000 + Math.random() * 900000)}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Estimated Delivery:</span>
            <span className="text-[#4edea3] font-semibold">2-3 Business Days</span>
          </div>
        </div>

        <button
          onClick={() => onNavigate('home')}
          className="w-full py-3.5 rounded-2xl bg-[#10b981] hover:bg-[#0ea5e9] text-[#003824] font-bold text-sm shadow-lg shadow-[#10b981]/20 transition-all active:scale-95"
        >
          Return to Sanctuary Home
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24 pt-4 px-5 text-slate-100 max-w-md mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <button
          onClick={() => onNavigate('shop')}
          className="flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Continue Shopping
        </button>
        <span className="text-xs text-[#4edea3] font-bold">
          {items.reduce((sum, i) => sum + i.quantity, 0)} Items
        </span>
      </div>

      {items.length === 0 ? (
        <div className="py-16 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#1c1f2a] text-slate-400 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-200">Your Cart is Empty</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Explore our curated wellness books, organic essentials, and yoga gear.
          </p>
          <button
            onClick={() => onNavigate('shop')}
            className="px-6 py-3 rounded-xl bg-[#10b981] text-[#003824] font-bold text-xs shadow-lg"
          >
            Browse Sanctuary Shop
          </button>
        </div>
      ) : (
        <>
          {/* Cart Items List */}
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.product.id}
                className="p-3.5 rounded-2xl bg-[#171b26] border border-white/5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.product.image_url}
                    alt={item.product.name}
                    className="w-14 h-14 rounded-xl object-cover"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-100 line-clamp-1">
                      {item.product.name}
                    </h4>
                    <p className="text-xs text-[#4edea3] font-bold mt-0.5">
                      ₹{item.product.price_inr.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* Quantity buttons */}
                <div className="flex items-center gap-2 bg-[#0f131d] px-2 py-1 rounded-xl border border-white/10">
                  <button
                    onClick={() => handleQuantityChange(item.product.id, -1)}
                    className="w-6 h-6 rounded-lg text-slate-300 hover:bg-white/10 flex items-center justify-center font-bold"
                  >
                    -
                  </button>
                  <span className="text-xs font-bold w-4 text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityChange(item.product.id, 1)}
                    className="w-6 h-6 rounded-lg text-slate-300 hover:bg-white/10 flex items-center justify-center font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Promo Code Input */}
          <div className="p-3 rounded-2xl bg-[#171b26] border border-white/5 space-y-2">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#4edea3]" />
              <input
                type="text"
                placeholder="Promo code (e.g. MINDEASE10)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="flex-1 bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none uppercase"
              />
              <button
                onClick={handleApplyPromo}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-[#4edea3]"
              >
                Apply
              </button>
            </div>
            {promoMsg && (
              <p className="text-[11px] text-[#4edea3] font-medium">{promoMsg}</p>
            )}
          </div>

          {/* Price Summary */}
          <div className="p-4 rounded-2xl bg-[#171b26] border border-white/5 space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal:</span>
              <span>₹{subtotalINR.toLocaleString('en-IN')}</span>
            </div>
            {discountINR > 0 && (
              <div className="flex justify-between text-[#4edea3]">
                <span>Discount:</span>
                <span>-₹{discountINR.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-400">
              <span>Shipping:</span>
              <span>{shippingINR === 0 ? 'FREE' : `₹${shippingINR}`}</span>
            </div>
            <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-bold text-white">
              <span>Grand Total:</span>
              <span className="text-[#4edea3]">
                ₹{grandTotalINR.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Checkout Button */}
          <button
            onClick={handleCheckout}
            className="w-full py-4 rounded-2xl bg-[#10b981] hover:bg-[#0ea5e9] text-[#003824] font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#10b981]/25 transition-all active:scale-95"
          >
            <ShieldCheck className="w-5 h-5" />
            <span>Place Order • ₹{grandTotalINR.toLocaleString('en-IN')}</span>
          </button>
        </>
      )}
    </div>
  );
};
