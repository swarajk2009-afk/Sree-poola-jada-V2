'use client';

import { useEffect, useState } from 'react';
import { createClient } from '../lib/supabase';
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  CheckCircle2,
  Sparkles,
  ZoomIn,
  Share2,
  SlidersHorizontal,
  Flame,
  Clock,
  CheckCircle,
} from 'lucide-react';

function JasmineFlowerSvg({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={`w-6 h-6 drop-shadow-sm ${className}`}
      aria-hidden="true"
    >
      <path d="M18 28 L18 34 M14 29 L18 27 L22 29" stroke="#15803d" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#ffffff" stroke="#e7e5e4" strokeWidth="0.6" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#ffffff" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(51 18 18)" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#fefce8" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(102 18 18)" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#ffffff" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(154 18 18)" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#fefce8" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(205 18 18)" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#ffffff" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(257 18 18)" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#fefce8" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(308 18 18)" />
      <circle cx="18" cy="18" r="2.8" fill="#fef08a" stroke="#eab308" strokeWidth="0.7" />
    </svg>
  );
}

type HighlightFilter = 'ALL' | 'BEST_SELLER' | 'TRENDING' | 'NEW_ARRIVAL';

export default function Storefront() {
  const supabase = createClient();
  const [siteSettings, setSiteSettings] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  // Signature collection highlight + Left-side category/type/colour filters
  const [selectedHighlight, setSelectedHighlight] = useState<HighlightFilter>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedColor, setSelectedColor] = useState<string>('ALL');

  // Floating Filter Drawer state (opens full-height overlay on mobile/tablet when floating button is tapped)
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const [previewProduct, setPreviewProduct] = useState<any | null>(null);
  const [cart, setCart] = useState<any[]>([]);
  const [cartPulse, setCartPulse] = useState(false);

  // Separate states for Cart Drawer (view all cart items) and Confirm Order Popup (customer details)
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', event_date: '' });
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [lastOrderWaUrl, setLastOrderWaUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadCatalog() {
      const [{ data: settings }, { data: cats }, { data: pts }, { data: prods }] = await Promise.all([
        supabase.from('site_settings').select('*').single(),
        supabase.from('categories').select('*').order('display_order'),
        supabase.from('product_types').select('*'),
        supabase.from('products').select('*, categories(name), product_types(name)').order('created_at', { ascending: false }),
      ]);
      if (settings) setSiteSettings(settings);
      if (cats) setCategories(cats);
      if (pts) setTypes(pts);
      if (prods) setProducts(prods);
    }
    loadCatalog();
  }, []);

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    setSelectedType('ALL');
    setSelectedColor('ALL');
  };

  const handleResetAllFilters = () => {
    setSelectedHighlight('ALL');
    setSelectedCategory('ALL');
    setSelectedType('ALL');
    setSelectedColor('ALL');
  };

  const selectCategoryByName = (keyword: string) => {
    const match = categories.find((c) => c.name.toLowerCase().includes(keyword.toLowerCase()));
    if (match) {
      handleCategoryChange(match.id);
    } else {
      handleCategoryChange('ALL');
    }
  };

  const sidebarFiltersCount = [
    selectedCategory !== 'ALL',
    selectedType !== 'ALL',
    selectedColor !== 'ALL',
  ].filter(Boolean).length;

  const anyFilterActive = selectedHighlight !== 'ALL' || sidebarFiltersCount > 0;

  const availableTypes =
    selectedCategory === 'ALL'
      ? []
      : types.filter((t) => t.category_id === selectedCategory);

  const baseFilteredProducts = products.filter((p) => {
    const matchHighlight =
      selectedHighlight === 'ALL' ||
      (selectedHighlight === 'BEST_SELLER' && Boolean(p.is_best_seller)) ||
      (selectedHighlight === 'TRENDING' && Boolean(p.is_trending)) ||
      (selectedHighlight === 'NEW_ARRIVAL' && Boolean(p.is_new_arrival));

    const matchCat = selectedCategory === 'ALL' || p.category_id === selectedCategory;
    const matchType = selectedType === 'ALL' || p.type_id === selectedType;
    return matchHighlight && matchCat && matchType;
  });

  const availableColors = Array.from(
    new Map(
      baseFilteredProducts
        .filter((p) => p.color && p.color.trim() !== '')
        .flatMap((p) =>
          String(p.color)
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean)
            .map((c) => [c.toLowerCase(), c] as [string, string])
        )
    ).values()
  );

  const filteredProducts = baseFilteredProducts.filter((p) => {
    if (selectedColor === 'ALL') return true;
    const itemColors = String(p.color || '')
      .split(',')
      .map((c) => c.trim().toLowerCase());
    return itemColors.includes(selectedColor.toLowerCase());
  });

  const addToCart = (product: any) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setCartPulse(true);
    setTimeout(() => setCartPulse(false), 650);
    setPreviewProduct(null);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleOpenConfirmOrderPopup = () => {
    if (cart.length === 0) {
      setIsCartOpen(true);
      return;
    }
    setOrderSuccess(false);
    setIsCartOpen(false);
    setIsConfirmModalOpen(true);
  };

  const totalItemsCount = cart.reduce((a, b) => a + b.qty, 0);
  const totalAmount = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);

  const buildAdminWhatsAppUrl = (insertedOrder: any, orderItems: any[]) => {
    const adminRawPhone = (siteSettings?.store_phone || '').replace(/\D/g, '');
    if (!adminRawPhone) return '';

    const waAdminPhone = adminRawPhone.length === 10 ? `91${adminRawPhone}` : adminRawPhone;
    const storeName = siteSettings?.store_name || 'Sree Poola Jada';
    const orderRef = insertedOrder?.order_number || insertedOrder?.id?.slice(0, 8).toUpperCase() || 'NEW';

    const itemLines = orderItems
      .map(
        (item, idx) =>
          `${idx + 1}. *${item.name}*${item.type_name ? ` (${item.type_name})` : ''} — ${item.qty} × ₹${item.price} = ₹${item.qty * item.price}`
      )
      .join('\n');

    const msg = [
      `🌸 *New Online Order — ${storeName}* 🌸`,
      `--------------------------------`,
      `*Order #:* ${orderRef}`,
      `*Customer:* ${customer.name}`,
      `*Customer Phone:* ${customer.phone}`,
      customer.event_date ? `*Event Date:* ${customer.event_date}` : null,
      `*Delivery Address:* ${customer.address}`,
      `--------------------------------`,
      `*Items Ordered:*`,
      itemLines,
      `--------------------------------`,
      `*Total Amount: ₹${totalAmount}*`,
      `\nPlease review & confirm this order in the Admin Portal.`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${waAdminPhone}?text=${encodeURIComponent(msg)}`;
  };

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0 || submitting) return;

    setSubmitting(true);
    const formattedItems = cart.map((c) => {
      const metaParts = [c.product_types?.name, c.color].filter(Boolean);
      return {
        product_id: c.id,
        name: c.name,
        type_name: metaParts.join(' • '),
        color: c.color || '',
        photo_url: c.photo_url || '',
        price: c.price,
        qty: c.qty,
      };
    });

    const { data, error } = await supabase
      .from('orders')
      .insert({
        customer_name: customer.name,
        customer_phone: customer.phone,
        delivery_address: customer.address,
        event_date: customer.event_date || null,
        items: formattedItems,
        total_amount: totalAmount,
      })
      .select()
      .single();

    setSubmitting(false);

    if (!error) {
      const waUrl = buildAdminWhatsAppUrl(data, formattedItems);
      setLastOrderWaUrl(waUrl);
      setCart([]);
      setCustomer({ name: '', phone: '', address: '', event_date: '' });
      setOrderSuccess(true);

      if (waUrl) {
        window.open(waUrl, '_blank');
      }
    } else {
      alert('Failed to place order: ' + error.message);
    }
  };

  const signatureCollections = [
    {
      key: 'BEST_SELLER' as HighlightFilter,
      title: 'Best Seller',
      subtitle: 'Most loved bridal & festive floral designs chosen by brides',
      count: products.filter((p) => p.is_best_seller).length,
      icon: Sparkles,
      cardStyle: 'from-rose-100 via-pink-50 to-amber-50 border-rose-400 hover:border-rose-600',
      activeRing: 'ring-2 ring-rose-700',
      badgeStyle: 'bg-rose-900 text-amber-200',
      ctaStyle: 'text-rose-900',
    },
    {
      key: 'TRENDING' as HighlightFilter,
      title: 'Trending Now',
      subtitle: 'Popular wedding season styles & fresh floral combinations',
      count: products.filter((p) => p.is_trending).length,
      icon: Flame,
      cardStyle: 'from-amber-100 via-orange-100 to-yellow-50 border-orange-400 hover:border-orange-600',
      activeRing: 'ring-2 ring-orange-700',
      badgeStyle: 'bg-orange-700 text-amber-100',
      ctaStyle: 'text-orange-900',
    },
    {
      key: 'NEW_ARRIVAL' as HighlightFilter,
      title: 'New Arrivals',
      subtitle: 'Latest handcrafted Poola Jada, Dandalu & Addutera creations',
      count: products.filter((p) => p.is_new_arrival).length,
      icon: Clock,
      cardStyle: 'from-emerald-100 via-teal-50 to-amber-50 border-emerald-500 hover:border-emerald-700',
      activeRing: 'ring-2 ring-emerald-700',
      badgeStyle: 'bg-emerald-800 text-amber-100',
      ctaStyle: 'text-emerald-900',
    },
  ];

  const highlightLabelMap: Record<HighlightFilter, string> = {
    ALL: 'All Floral Designs',
    BEST_SELLER: 'Best Seller Collection',
    TRENDING: 'Trending Now Collection',
    NEW_ARRIVAL: 'New Arrivals Collection',
  };

  // Shared Category + Sub-Filter List (used in both Desktop Left Sidebar and Full-Screen Mobile Drawer)
  const CategoryFilterBody = ({ closeOnSelect = false }: { closeOnSelect?: boolean }) => (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between gap-1 mb-2.5">
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-rose-900" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-950">
              Categories
            </h3>
          </div>
          {sidebarFiltersCount > 0 && (
            <button
              onClick={() => handleCategoryChange('ALL')}
              className="text-xs font-bold text-rose-800 hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <button
            onClick={() => {
              handleCategoryChange('ALL');
              if (closeOnSelect && types.length === 0) setIsFilterDrawerOpen(false);
            }}
            className={`w-full text-left px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-between gap-2 ${
              selectedCategory === 'ALL'
                ? 'bg-rose-900 text-white shadow-sm'
                : 'bg-white border border-amber-300 text-stone-800 hover:bg-amber-100/80'
            }`}
          >
            <span className="truncate">All Categories</span>
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full shrink-0 ${
                selectedCategory === 'ALL'
                  ? 'bg-white/20 text-amber-100'
                  : 'bg-amber-100 text-rose-950'
              }`}
            >
              {products.length}
            </span>
          </button>

          {categories.map((cat) => {
            const count = products.filter((p) => p.category_id === cat.id).length;
            const isActive = selectedCategory === cat.id;
            const catHasTypes = types.some((t) => t.category_id === cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => {
                  handleCategoryChange(cat.id);
                  if (closeOnSelect && !catHasTypes) {
                    setIsFilterDrawerOpen(false);
                  }
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-between gap-2 ${
                  isActive
                    ? 'bg-rose-900 text-white shadow-sm'
                    : 'bg-white border border-amber-300 text-stone-800 hover:bg-amber-100/80'
                }`}
              >
                <span className="truncate">{cat.name}</span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-amber-100'
                      : 'bg-amber-100 text-rose-950'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-filter: Type (shown when selected category has types) */}
      {availableTypes.length > 0 && (
        <div className="pt-3.5 border-t border-amber-300/80">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-950 mb-2">
            Filter by Type
          </h3>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => {
                setSelectedType('ALL');
                setSelectedColor('ALL');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                selectedType === 'ALL'
                  ? 'bg-rose-900 text-white'
                  : 'bg-white border border-amber-300 text-stone-800 hover:bg-amber-100'
              }`}
            >
              All Types
            </button>
            {availableTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => {
                  setSelectedType(type.id);
                  setSelectedColor('ALL');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedType === type.id
                    ? 'bg-rose-900 text-white'
                    : 'bg-white border border-amber-300 text-stone-800 hover:bg-amber-100'
                }`}
              >
                {type.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Sub-filter: Colour */}
      {availableColors.length > 0 && (
        <div className="pt-3.5 border-t border-amber-300/80">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-950 mb-2">
            Filter by Colour
          </h3>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedColor('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                selectedColor === 'ALL'
                  ? 'bg-rose-900 text-white'
                  : 'bg-white border border-amber-300 text-stone-800 hover:bg-amber-100'
              }`}
            >
              All Colours
            </button>
            {availableColors.map((colorName) => (
              <button
                key={colorName}
                onClick={() => setSelectedColor(colorName)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  selectedColor.toLowerCase() === colorName.toLowerCase()
                    ? 'bg-rose-900 text-white'
                    : 'bg-white border border-amber-300 text-stone-800 hover:bg-amber-100'
                }`}
              >
                {colorName}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <main className="w-full px-3 sm:px-5 lg:px-8 pt-8 sm:pt-10 pb-24 relative">
      {/* Falling Real Jasmine Flowers (Mallepuvvu) All Over the Site */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
      >
        <div className="absolute left-[5%] -top-10 anim-jasmine-1"><JasmineFlowerSvg className="w-6 h-6" /></div>
        <div className="absolute left-[18%] -top-10 anim-jasmine-2"><JasmineFlowerSvg className="w-5 h-5" /></div>
        <div className="absolute left-[32%] -top-10 anim-jasmine-3"><JasmineFlowerSvg className="w-7 h-7" /></div>
        <div className="absolute left-[47%] -top-10 anim-jasmine-4"><JasmineFlowerSvg className="w-5 h-5" /></div>
        <div className="absolute left-[61%] -top-10 anim-jasmine-5"><JasmineFlowerSvg className="w-6 h-6" /></div>
        <div className="absolute left-[74%] -top-10 anim-jasmine-6"><JasmineFlowerSvg className="w-5 h-5" /></div>
        <div className="absolute left-[86%] -top-10 anim-jasmine-7"><JasmineFlowerSvg className="w-7 h-7" /></div>
        <div className="absolute left-[94%] -top-10 anim-jasmine-8"><JasmineFlowerSvg className="w-5 h-5" /></div>
      </div>

      {/* FLOATING LEFT-SIDE FILTER BUTTON (Always stays pinned to viewport while scrolling on Mobile & Tablet) */}
      <button
        type="button"
        onClick={() => setIsFilterDrawerOpen(true)}
        aria-label="Open Category Filters"
        className="lg:hidden fixed left-0 top-1/2 -translate-y-1/2 z-40 bg-rose-950/95 hover:bg-rose-900 text-amber-100 border-y-2 border-r-2 border-amber-400 rounded-r-2xl px-2 py-3 shadow-2xl flex flex-col items-center gap-1.5 backdrop-blur-md transition active:scale-95"
      >
        <span className="p-1.5 rounded-lg bg-amber-400 text-rose-950 shadow-xs">
          <SlidersHorizontal className="w-4 h-4" />
        </span>
        {sidebarFiltersCount > 0 && (
          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold flex items-center justify-center border border-white">
            {sidebarFiltersCount}
          </span>
        )}
        <span
          className="text-[10px] font-extrabold uppercase tracking-widest text-amber-200 select-none"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          Filters
        </span>
      </button>

      {/* FULL-SCREEN LEFT-SIDE FILTER DRAWER OVERLAY (Mobile & Tablet) */}
      {isFilterDrawerOpen && (
        <div
          onClick={() => setIsFilterDrawerOpen(false)}
          className="fixed inset-0 z-50 lg:hidden bg-black/65 backdrop-blur-xs flex"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm sm:max-w-md h-full bg-amber-50 border-r-2 border-amber-400 shadow-2xl flex flex-col"
          >
            {/* Drawer Header */}
            <div className="p-4 bg-rose-950 text-amber-100 flex items-center justify-between border-b-2 border-amber-400">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-amber-300" />
                <h2 className="font-serif font-bold text-lg">Filter by Category</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-amber-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Scrollable Categories, Types & Colours */}
            <div className="flex-1 overflow-y-auto p-4">
              <CategoryFilterBody closeOnSelect={true} />
            </div>

            {/* Drawer Bottom Apply Button */}
            <div className="p-4 bg-white border-t-2 border-amber-300 flex items-center gap-2.5">
              {sidebarFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={() => handleCategoryChange('ALL')}
                  className="px-4 py-3 rounded-xl border border-rose-300 text-rose-900 text-xs font-bold hover:bg-rose-50"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="zari-shimmer flex-1 bg-rose-900 hover:bg-rose-950 text-amber-100 py-3 rounded-xl font-bold text-sm shadow transition"
              >
                Show {filteredProducts.length} {filteredProducts.length === 1 ? 'Design' : 'Designs'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM-RIGHT FLOATING ACTION BUTTONS: Cart + Confirm Order */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col sm:flex-row items-end sm:items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setOrderSuccess(false);
            setIsCartOpen(true);
          }}
          className={`zari-shimmer bg-rose-900 text-white px-4 sm:px-5 py-2.5 sm:py-3 rounded-full shadow-xl flex items-center gap-2 hover:bg-rose-950 border-2 border-amber-300/80 transition ${
            cartPulse ? 'anim-cart-pulse' : ''
          }`}
        >
          <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" />
          <span className="font-bold text-xs sm:text-sm">Cart ({totalItemsCount})</span>
        </button>

        <button
          type="button"
          onClick={handleOpenConfirmOrderPopup}
          className="zari-shimmer bg-emerald-700 hover:bg-emerald-800 text-white px-4 sm:px-5 py-2.5 sm:py-3 rounded-full shadow-xl flex items-center gap-2 border-2 border-amber-300/90 transition font-bold text-xs sm:text-sm"
        >
          <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" />
          <span>Confirm Order</span>
        </button>
      </div>

      {/* Wedding Banner with Sacred Brass Deepam (Oil Lamps) */}
      <section className="mb-7 rounded-3xl border-2 border-amber-400/80 bg-gradient-to-r from-rose-950 via-rose-900 to-rose-950 p-4 sm:p-5 md:p-7 shadow-xl overflow-hidden relative text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 items-center gap-5">
          <div className="md:col-span-5 space-y-2.5 text-center md:text-left">
            <span className="inline-block bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-semibold px-3 py-1 rounded-full">
              ✿ Shubha Muhurtham Floral Specials
            </span>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-amber-100 leading-snug">
              Handcrafted Bridal Poola Jada, Dandalu &amp; Addutera
            </h1>
            <p className="text-xs md:text-sm text-amber-100/85 leading-relaxed">
              Fresh jasmine, fragrant roses, lotus &amp; marigold garlands woven with love for your auspicious wedding moments.
            </p>
            <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-2.5">
              <button
                onClick={() => selectCategoryByName('poola dandalu')}
                className="zari-shimmer bg-amber-400 text-rose-950 hover:bg-amber-300 px-4 py-2 rounded-xl text-xs font-bold shadow transition"
              >
                Explore Poola Dandalu
              </button>
              <button
                onClick={() => selectCategoryByName('poola jada')}
                className="zari-shimmer bg-white/15 hover:bg-white/25 border border-amber-200/40 text-amber-100 px-4 py-2 rounded-xl text-xs font-semibold transition"
              >
                Explore Poola Jada
              </button>
            </div>
          </div>

          <div className="md:col-span-7 flex justify-center">
            <svg
              viewBox="0 0 420 195"
              className="w-full max-w-xl h-auto drop-shadow-lg"
              aria-label="Animated South Indian wedding ceremony with bride and groom exchanging Poola Dandalu surrounded by family and guests"
            >
              <path
                d="M20 182 L20 50 Q210 2 400 50 L400 182"
                fill="rgba(254, 243, 199, 0.08)"
                stroke="#fbbf24"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
              <path d="M26 48 Q118 72 210 42 Q302 72 394 48" stroke="#22c55e" strokeWidth="2.5" fill="none" />
              <circle cx="70" cy="58" r="5" fill="#facc15" />
              <circle cx="120" cy="60" r="5" fill="#f97316" />
              <circle cx="165" cy="50" r="4.5" fill="#fef08a" />
              <circle cx="210" cy="44" r="5.5" fill="#facc15" />
              <circle cx="255" cy="50" r="4.5" fill="#fef08a" />
              <circle cx="300" cy="60" r="5" fill="#f97316" />
              <circle cx="350" cy="58" r="5" fill="#facc15" />

              <g>
                <circle className="anim-diya-halo" cx="24" cy="148" r="12" fill="rgba(253, 224, 71, 0.38)" />
                <path className="anim-diya-flame" d="M24 139 C20.5 144, 20.5 149, 24 152 C27.5 149, 27.5 144, 24 139 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="0.8" />
                <path d="M16 153 Q24 159 32 153 Z" fill="#f59e0b" />
                <rect x="22.8" y="156" width="2.4" height="20" fill="#d97706" />
                <path d="M17 182 L31 182 L28 176 L20 176 Z" fill="#fbbf24" />
              </g>

              <g>
                <circle className="anim-diya-halo" cx="396" cy="148" r="12" fill="rgba(253, 224, 71, 0.38)" />
                <path className="anim-diya-flame" d="M396 139 C392.5 144, 392.5 149, 396 152 C399.5 149, 399.5 144, 396 139 Z" fill="#fef08a" stroke="#f59e0b" strokeWidth="0.8" />
                <path d="M388 153 Q396 159 404 153 Z" fill="#f59e0b" />
                <rect x="394.8" y="156" width="2.4" height="20" fill="#d97706" />
                <path d="M389 182 L403 182 L400 176 L392 176 Z" fill="#fbbf24" />
              </g>

              <g opacity="0.65" className="anim-guest-2">
                <circle cx="114" cy="84" r="8.5" fill="#e5b887" />
                <path d="M106 82 Q114 70 122 82" fill="#292524" />
                <path d="M103 95 Q114 91 125 95 L127 145 L101 145 Z" fill="#0d9488" />
              </g>
              <g opacity="0.65" className="anim-guest-3">
                <circle cx="306" cy="84" r="8.5" fill="#f1c27d" />
                <path d="M298 81 Q306 70 314 81" fill="#1c1917" />
                <path d="M295 95 Q306 91 317 95 L319 145 L293 145 Z" fill="#2563eb" />
              </g>

              <g className="anim-guest-1">
                <path d="M42 135 L64 135 L66 182 L40 182 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
                <path d="M41 102 Q53 97 65 102 L67 138 L39 138 Z" fill="#fde68a" />
                <path d="M43 102 L63 132" stroke="#b91c1c" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="53" cy="83" r="10" fill="#e5b887" />
                <path d="M44 80 Q53 68 62 80" fill="#57534e" />
                <path d="M62 108 L76 96" stroke="#e5b887" strokeWidth="3.5" strokeLinecap="round" />
              </g>

              <g className="anim-guest-2">
                <path d="M78 104 L100 104 L105 182 L73 182 Z" fill="#15803d" stroke="#fbbf24" strokeWidth="1.2" />
                <path d="M79 105 L101 146" stroke="#f59e0b" strokeWidth="3" />
                <circle cx="89" cy="86" r="9.5" fill="#f1c27d" />
                <path d="M80 84 Q89 71 98 84" fill="#1c1917" />
                <circle cx="98" cy="85" r="3" fill="#fef9c3" />
                <circle cx="89" cy="82" r="1.5" fill="#dc2626" />
                <path d="M97 112 L110 104" stroke="#f1c27d" strokeWidth="3.2" strokeLinecap="round" />
              </g>

              <g className="anim-guest-1">
                <path d="M318 104 L340 104 L345 182 L313 182 Z" fill="#9333ea" stroke="#fbbf24" strokeWidth="1.2" />
                <path d="M339 105 L317 146" stroke="#facc15" strokeWidth="3" />
                <circle cx="329" cy="86" r="9.5" fill="#f5cba7" />
                <path d="M320 84 Q329 71 338 84" fill="#1c1917" />
                <circle cx="320" cy="85" r="3" fill="#fef9c3" />
                <circle cx="329" cy="82" r="1.5" fill="#dc2626" />
                <path d="M321 112 L308 104" stroke="#f5cba7" strokeWidth="3.2" strokeLinecap="round" />
              </g>

              <g className="anim-guest-3">
                <path d="M356 135 L378 135 L380 182 L354 182 Z" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1" />
                <path d="M355 102 Q367 97 379 102 L381 137 L353 137 Z" fill="#e5b887" />
                <path d="M377 102 L357 134" stroke="#f97316" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="367" cy="83" r="10" fill="#e5b887" />
                <path d="M359 78 Q367 70 375 78" fill="#44403c" />
                <line x1="366" y1="78" x2="366" y2="82" stroke="#dc2626" strokeWidth="1.4" />
                <path d="M357 108 L344 96" stroke="#e5b887" strokeWidth="3.5" strokeLinecap="round" />
              </g>

              <g>
                <ellipse className="anim-petal-1" cx="165" cy="24" rx="4" ry="2.2" fill="#f43f5e" />
                <ellipse className="anim-petal-2" cx="195" cy="18" rx="4.5" ry="2.2" fill="#facc15" />
                <ellipse className="anim-petal-3" cx="225" cy="24" rx="4" ry="2.2" fill="#fb923c" />
                <ellipse className="anim-petal-4" cx="252" cy="20" rx="3.5" ry="1.8" fill="#fef9c3" />
                <circle className="anim-petal-2" cx="182" cy="30" r="2.5" fill="#fda4af" />
                <circle className="anim-petal-3" cx="238" cy="28" r="2.5" fill="#fde047" />
                <ellipse className="anim-petal-1" cx="150" cy="32" rx="2.5" ry="1.2" fill="#fde047" />
                <ellipse className="anim-petal-4" cx="268" cy="30" rx="2.5" ry="1.2" fill="#facc15" />
              </g>

              <g className="anim-groom">
                <path d="M136 132 L164 132 L168 182 L132 182 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
                <line x1="150" y1="134" x2="150" y2="182" stroke="#d97706" strokeWidth="1.5" />
                <path d="M134 94 Q150 88 166 94 L170 136 L130 136 Z" fill="#fffbeb" stroke="#fbbf24" strokeWidth="1.5" />
                <path d="M135 95 L166 132" stroke="#b91c1c" strokeWidth="5" strokeLinecap="round" />
                <path d="M135 95 L166 132" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 2" />
                <circle cx="150" cy="72" r="13" fill="#f1c27d" />
                <path d="M136 67 Q150 48 165 67 Q150 62 136 67 Z" fill="#dc2626" stroke="#fbbf24" strokeWidth="1.5" />
                <circle cx="150" cy="66" r="2.2" fill="#fef08a" />
                <circle cx="154" cy="71" r="1.4" fill="#292524" />
                <path d="M152 76 Q155 78 158 76" stroke="#7c2d12" strokeWidth="1.3" fill="none" strokeLinecap="round" />
                <path className="anim-groom-arm" d="M162 102 L188 94" stroke="#f1c27d" strokeWidth="5" strokeLinecap="round" />
              </g>

              <g className="anim-bride">
                <path d="M254 96 L282 96 L290 182 L246 182 Z" fill="#e11d48" stroke="#fbbf24" strokeWidth="1.8" />
                <rect x="247" y="172" width="42" height="9" fill="#f59e0b" />
                <path d="M255 97 L284 145" stroke="#fbbf24" strokeWidth="4" opacity="0.85" />
                <circle cx="268" cy="74" r="12.5" fill="#f5cba7" />
                <path d="M256 72 Q268 56 280 72" fill="#1c1917" />
                <path d="M279 74 Q286 98 282 126" stroke="#fef9c3" strokeWidth="5.5" strokeLinecap="round" />
                <path d="M279 74 Q286 98 282 126" stroke="#f43f5e" strokeWidth="2.5" strokeDasharray="3 4" strokeLinecap="round" />
                <circle cx="263" cy="66" r="2.2" fill="#facc15" />
                <circle cx="263" cy="73" r="1.4" fill="#292524" />
                <path d="M259 78 Q262 80 265 78" stroke="#881337" strokeWidth="1.3" fill="none" strokeLinecap="round" />
                <path className="anim-bride-arm" d="M256 104 L230 96" stroke="#f5cba7" strokeWidth="4.5" strokeLinecap="round" />
              </g>

              <g className="anim-danda-groom">
                <path d="M166 92 Q180 128 194 92" fill="none" stroke="#facc15" strokeWidth="6" strokeLinecap="round" />
                <path d="M166 92 Q180 128 194 92" fill="none" stroke="#f43f5e" strokeWidth="3" strokeDasharray="3 5" strokeLinecap="round" />
                <circle cx="180" cy="111" r="4.5" fill="#e11d48" stroke="#fef08a" strokeWidth="1.2" />
              </g>

              <g className="anim-danda-bride">
                <path d="M224 94 Q238 130 252 94" fill="none" stroke="#fef9c3" strokeWidth="6" strokeLinecap="round" />
                <path d="M224 94 Q238 130 252 94" fill="none" stroke="#f97316" strokeWidth="3" strokeDasharray="3 5" strokeLinecap="round" />
                <circle cx="238" cy="113" r="4.5" fill="#f97316" stroke="#fef9c3" strokeWidth="1.2" />
              </g>

              <rect x="16" y="182" width="388" height="6" rx="3" fill="#fbbf24" />
            </svg>
          </div>
        </div>
      </section>

      {/* Signature Floral Collections: Best Seller, Trending Now & New Arrivals */}
      <section className="mb-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-rose-800" />
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-rose-950">
              Signature Floral Collections
            </h2>
          </div>
          {selectedHighlight !== 'ALL' && (
            <button
              onClick={() => setSelectedHighlight('ALL')}
              className="text-xs font-bold text-rose-900 underline hover:text-rose-700"
            >
              Show All Collections
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          {signatureCollections.map((col) => {
            const Icon = col.icon;
            const isSelected = selectedHighlight === col.key;
            return (
              <button
                key={col.key}
                onClick={() =>
                  setSelectedHighlight(isSelected ? 'ALL' : col.key)
                }
                className={`zari-shimmer text-left p-4 sm:p-5 rounded-2xl border-2 bg-gradient-to-br ${col.cardStyle} ${
                  isSelected ? col.activeRing : ''
                } shadow-sm hover:shadow-md hover:-translate-y-0.5 transition duration-200`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base sm:text-lg font-serif font-bold text-rose-950 flex items-center gap-2">
                    <Icon className="w-4 h-4 shrink-0" />
                    {col.title}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${col.badgeStyle}`}
                  >
                    {col.count} {col.count === 1 ? 'Item' : 'Items'}
                  </span>
                </div>
                <p className="text-xs text-stone-700 mt-1.5">{col.subtitle}</p>
                <span className={`inline-block mt-2.5 text-xs font-bold ${col.ctaStyle}`}>
                  {isSelected ? '✓ Viewing Collection' : `Browse ${col.title} →`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Traditional Kolam / Muggu Lotus Divider */}
      <div aria-hidden="true" className="flex items-center justify-center gap-3 my-5">
        <div className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-amber-500 to-rose-700" />
        <svg viewBox="0 0 80 32" className="w-16 h-7 anim-kolam-lotus shrink-0">
          <path d="M40 4 C34 12, 34 20, 40 26 C46 20, 46 12, 40 4 Z" fill="#e11d48" stroke="#f59e0b" strokeWidth="1.2" />
          <path d="M40 26 C30 22, 24 14, 26 9 C32 12, 37 18, 40 26 Z" fill="#fb7185" stroke="#f59e0b" strokeWidth="1" />
          <path d="M40 26 C50 22, 56 14, 54 9 C48 12, 43 18, 40 26 Z" fill="#fb7185" stroke="#f59e0b" strokeWidth="1" />
          <circle cx="14" cy="16" r="2.5" fill="#d97706" />
          <circle cx="66" cy="16" r="2.5" fill="#d97706" />
          <path d="M22 28 Q40 31 58 28" stroke="#15803d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
        <div className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-amber-500 to-rose-700" />
      </div>

      {/* DESKTOP LEFT SIDEBAR + FULL-WIDTH PRODUCT GRID */}
      <div className="flex flex-col lg:flex-row items-start gap-6 w-full">
        {/* DESKTOP STICKY LEFT SIDEBAR (Always visible on large screens) */}
        <aside className="hidden lg:block w-60 xl:w-64 shrink-0 sticky top-[116px] self-start max-h-[calc(100vh-132px)] overflow-y-auto bg-amber-50/95 backdrop-blur-md border-2 border-amber-400 rounded-2xl p-4 shadow-md">
          <CategoryFilterBody />
        </aside>

        {/* FULL-SCREEN PRODUCT PHOTO GRID */}
        <section className="flex-1 w-full min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 bg-white/90 px-3.5 sm:px-4 py-2.5 rounded-xl border border-amber-300">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-900 text-amber-100 text-xs font-bold shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter</span>
                {sidebarFiltersCount > 0 && (
                  <span className="bg-amber-400 text-rose-950 text-[10px] font-extrabold px-1.5 rounded-full">
                    {sidebarFiltersCount}
                  </span>
                )}
              </button>

              <div className="text-xs sm:text-sm font-bold text-rose-950 truncate">
                {selectedCategory === 'ALL'
                  ? highlightLabelMap[selectedHighlight]
                  : `${categories.find((c) => c.id === selectedCategory)?.name || 'Selected Category'}${
                      selectedHighlight !== 'ALL' ? ` • ${highlightLabelMap[selectedHighlight]}` : ''
                    }`}
                <span className="ml-1.5 text-xs font-normal text-stone-600">
                  ({filteredProducts.length})
                </span>
              </div>
            </div>

            {anyFilterActive && (
              <button
                onClick={handleResetAllFilters}
                className="text-xs font-semibold text-rose-900 underline hover:text-rose-700 shrink-0"
              >
                Reset
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white/95 rounded-2xl border border-amber-300 p-8 sm:p-12 text-center shadow-sm">
              <p className="text-stone-700 font-semibold text-sm">
                No floral designs match your selected filters right now.
              </p>
              <button
                onClick={handleResetAllFilters}
                className="mt-4 bg-rose-900 text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-rose-950 transition"
              >
                Show All Designs
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
              {filteredProducts.map((product, index) => (
                <div
                  key={product.id}
                  style={{ animationDelay: `${Math.min(index * 40, 400)}ms` }}
                  className="anim-card-reveal group bg-white/95 rounded-2xl border-2 border-amber-300/80 hover:border-rose-700 overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col"
                >
                  {/* Product Photo & Highlight Badges */}
                  <div
                    onClick={() => setPreviewProduct(product)}
                    className="relative aspect-[4/5] bg-amber-50 overflow-hidden cursor-zoom-in"
                  >
                    <img
                      src={product.photo_url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />

                    {/* Signature Collection Badges */}
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 max-w-[82%]">
                      {product.is_best_seller && (
                        <span className="bg-rose-900/95 text-amber-200 border border-amber-300/60 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow">
                          ★ Best Seller
                        </span>
                      )}
                      {product.is_trending && (
                        <span className="bg-orange-600/95 text-white border border-amber-200/60 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow">
                          🔥 Trending Now
                        </span>
                      )}
                      {product.is_new_arrival && (
                        <span className="bg-emerald-700/95 text-white border border-emerald-200/60 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow">
                          ✨ New Arrival
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewProduct(product);
                      }}
                      className="absolute bottom-2.5 right-2.5 bg-white/90 hover:bg-white text-rose-950 p-2 rounded-full shadow border border-amber-300 transition"
                      title="Zoom Image"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Product Info */}
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-rose-800 mb-1">
                        <span className="truncate">{product.categories?.name || 'Floral Design'}</span>
                        {product.color && (
                          <span className="text-stone-500 truncate">• {product.color}</span>
                        )}
                      </div>
                      <h3 className="font-serif font-bold text-base text-stone-900 leading-snug">
                        {product.name}
                      </h3>
                      {product.product_types?.name && (
                        <p className="text-xs text-stone-600 mt-0.5">
                          Type: {product.product_types.name}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-amber-200 flex items-center justify-between gap-2">
                      <span className="text-lg font-extrabold text-rose-950">
                        ₹{Number(product.price).toLocaleString('en-IN')}
                      </span>
                      <button
                        onClick={() => addToCart(product)}
                        className="zari-shimmer bg-rose-900 hover:bg-rose-950 text-amber-100 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Fullscreen Product Preview Modal */}
      {previewProduct && (
        <div
          onClick={() => setPreviewProduct(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden border-2 border-amber-400 shadow-2xl grid md:grid-cols-2"
          >
            <div className="bg-amber-50 aspect-[4/5] md:aspect-auto">
              <img
                src={previewProduct.photo_url}
                alt={previewProduct.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-800">
                    {previewProduct.categories?.name}
                  </span>
                  <button
                    onClick={() => setPreviewProduct(null)}
                    className="p-1.5 rounded-full hover:bg-stone-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <h3 className="text-2xl font-serif font-bold text-stone-900 mt-1">
                  {previewProduct.name}
                </h3>

                <div className="flex flex-wrap gap-1.5 mt-2">
                  {previewProduct.is_best_seller && (
                    <span className="bg-rose-900 text-amber-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      ★ Best Seller
                    </span>
                  )}
                  {previewProduct.is_trending && (
                    <span className="bg-orange-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      🔥 Trending Now
                    </span>
                  )}
                  {previewProduct.is_new_arrival && (
                    <span className="bg-emerald-700 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      ✨ New Arrival
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-1.5 text-sm text-stone-700">
                  {previewProduct.product_types?.name && (
                    <p>
                      <strong>Type:</strong> {previewProduct.product_types.name}
                    </p>
                  )}
                  {previewProduct.color && (
                    <p>
                      <strong>Colour:</strong> {previewProduct.color}
                    </p>
                  )}
                  <p className="text-2xl font-extrabold text-rose-950 pt-2">
                    ₹{Number(previewProduct.price).toLocaleString('en-IN')}
                  </p>
                </div>
              </div>

              <button
                onClick={() => addToCart(previewProduct)}
                className="w-full bg-rose-900 hover:bg-rose-950 text-amber-100 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-md transition"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. CART DRAWER: View All Cart Items + "Confirm Order" Button Inside */}
      {isCartOpen && (
        <div
          onClick={() => setIsCartOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-amber-50 w-full max-w-md h-full flex flex-col border-l-2 border-amber-400 shadow-2xl"
          >
            <div className="p-5 bg-rose-950 text-amber-100 flex items-center justify-between border-b border-amber-400">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-300" />
                <h2 className="font-serif font-bold text-lg">
                  Your Cart ({totalItemsCount} {totalItemsCount === 1 ? 'Item' : 'Items'})
                </h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-16 text-stone-600">
                  <ShoppingBag className="w-10 h-10 text-amber-500 mx-auto mb-2 opacity-70" />
                  <p className="font-semibold text-stone-800">Your cart is empty.</p>
                  <p className="text-xs mt-1">
                    Add any Poola Jada, Dandalu, or Addutera design to view it here.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-3.5 rounded-xl border border-amber-300 flex items-center gap-3 shadow-xs"
                  >
                    <img
                      src={item.photo_url}
                      alt={item.name}
                      className="w-16 h-16 rounded-lg object-cover bg-amber-50 shrink-0 border border-amber-200"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm text-stone-900 truncate">
                        {item.name}
                      </h4>
                      {(item.product_types?.name || item.color) && (
                        <p className="text-[11px] text-stone-500 truncate">
                          {[item.product_types?.name, item.color].filter(Boolean).join(' • ')}
                        </p>
                      )}
                      <p className="text-xs text-rose-900 font-bold mt-1">
                        ₹{item.price} × {item.qty} = ₹{(Number(item.price) * item.qty).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateQty(item.id, -1)}
                        className="p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-rose-950"
                        title="Decrease Quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.id, 1)}
                        className="p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-rose-950"
                        title="Increase Quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 bg-white border-t-2 border-amber-300 space-y-3">
                <div className="flex items-center justify-between font-bold text-base text-rose-950">
                  <span>Grand Total ({totalItemsCount} items)</span>
                  <span className="text-xl">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>

                <button
                  type="button"
                  onClick={handleOpenConfirmOrderPopup}
                  className="zari-shimmer w-full bg-emerald-700 hover:bg-emerald-800 text-white py-3.5 rounded-xl font-bold text-sm shadow-md flex items-center justify-center gap-2 transition"
                >
                  <CheckCircle className="w-4 h-4" />
                  Confirm Order
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. CONFIRM ORDER POPUP MODAL: Customer Delivery Details + Order Submission */}
      {isConfirmModalOpen && (
        <div
          onClick={() => setIsConfirmModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-amber-50 w-full max-w-lg rounded-3xl border-2 border-amber-400 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            <div className="p-5 bg-rose-950 text-amber-100 flex items-center justify-between border-b border-amber-400">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-amber-300" />
                <h2 className="font-serif font-bold text-lg">Confirm Your Floral Order</h2>
              </div>
              <button
                onClick={() => {
                  setIsConfirmModalOpen(false);
                  setOrderSuccess(false);
                }}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {orderSuccess ? (
                <div className="bg-white p-6 rounded-2xl border-2 border-emerald-400 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h3 className="text-lg font-bold text-stone-900">
                    Order Confirmed &amp; Placed!
                  </h3>
                  <p className="text-xs text-stone-600">
                    Thank you for ordering with {siteSettings?.store_name || 'Sree Poola Jada'}. We will contact you shortly to confirm delivery details.
                  </p>
                  {lastOrderWaUrl && (
                    <a
                      href={lastOrderWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl text-xs font-bold shadow"
                    >
                      <Share2 className="w-4 h-4" /> Send Order Details on WhatsApp
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsConfirmModalOpen(false);
                      setOrderSuccess(false);
                    }}
                    className="w-full py-2 text-xs font-semibold text-stone-600 hover:text-stone-900"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : (
                <>
                  <div className="bg-white p-3.5 rounded-2xl border border-amber-300 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-rose-950">
                        Order Summary ({totalItemsCount} {totalItemsCount === 1 ? 'Item' : 'Items'})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsConfirmModalOpen(false);
                          setIsCartOpen(true);
                        }}
                        className="text-xs font-semibold text-rose-800 underline hover:text-rose-950"
                      >
                        Edit Cart Items
                      </button>
                    </div>
                    <div className="max-h-28 overflow-y-auto divide-y divide-amber-100 text-xs">
                      {cart.map((item) => (
                        <div key={item.id} className="py-1.5 flex justify-between gap-2">
                          <span className="text-stone-800 font-medium truncate">
                            {item.name} × {item.qty}
                          </span>
                          <span className="font-bold text-rose-950 shrink-0">
                            ₹{(Number(item.price) * item.qty).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-amber-200 flex justify-between items-center font-bold text-sm text-rose-950">
                      <span>Total Payable</span>
                      <span className="text-base">₹{totalAmount.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <form
                    onSubmit={placeOrder}
                    className="bg-white p-4 rounded-2xl border border-amber-300 space-y-3"
                  >
                    <h3 className="font-bold text-sm text-rose-950">
                      Enter Delivery &amp; Event Details
                    </h3>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Enter your name"
                        value={customer.name}
                        onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                        className="w-full border border-stone-300 p-2.5 rounded-lg text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                        WhatsApp / Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="Enter 10-digit mobile number"
                        value={customer.phone}
                        onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                        className="w-full border border-stone-300 p-2.5 rounded-lg text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                        Event / Wedding Date (Optional)
                      </label>
                      <input
                        type="date"
                        value={customer.event_date}
                        onChange={(e) => setCustomer({ ...customer, event_date: e.target.value })}
                        className="w-full border border-stone-300 p-2.5 rounded-lg text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                        Full Delivery Address *
                      </label>
                      <textarea
                        required
                        rows={2}
                        placeholder="House/Flat No, Street, Area, Landmark"
                        value={customer.address}
                        onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                        className="w-full border border-stone-300 p-2.5 rounded-lg text-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="zari-shimmer w-full bg-rose-900 hover:bg-rose-950 text-amber-100 py-3.5 rounded-xl font-bold text-sm shadow-md transition disabled:opacity-50"
                    >
                      {submitting
                        ? 'Confirming Order...'
                        : `Place Order (₹${totalAmount.toLocaleString('en-IN')}) & Share on WhatsApp`}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
