'use client';

import { useEffect, useState } from 'react';
import { createClient } from '../lib/supabase';
import { ShoppingBag, X, Plus, Minus, CheckCircle2, Sparkles, ZoomIn } from 'lucide-react';

function JasmineFlowerSvg({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={`w-6 h-6 drop-shadow-sm ${className}`}
      aria-hidden="true"
    >
      {/* Tender Green Calyx Stem */}
      <path d="M18 28 L18 34 M14 29 L18 27 L22 29" stroke="#15803d" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      {/* 7 Realistic White Jasmine Petals (Mallepuvvu) */}
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#ffffff" stroke="#e7e5e4" strokeWidth="0.6" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#ffffff" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(51 18 18)" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#fefce8" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(102 18 18)" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#ffffff" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(154 18 18)" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#fefce8" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(205 18 18)" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#ffffff" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(257 18 18)" />
      <ellipse cx="18" cy="8" rx="3.2" ry="7.5" fill="#fefce8" stroke="#e7e5e4" strokeWidth="0.6" transform="rotate(308 18 18)" />
      {/* Warm Cream-Green Center Bud */}
      <circle cx="18" cy="18" r="2.8" fill="#fef08a" stroke="#eab308" strokeWidth="0.7" />
    </svg>
  );
}

export default function Storefront() {
  const supabase = createClient();
  const [categories, setCategories] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedColor, setSelectedColor] = useState<string>('ALL');

  // Full-screen image preview state
  const [previewProduct, setPreviewProduct] = useState<any | null>(null);

  // Cart & Checkout states
  const [cart, setCart] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', event_date: '' });
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    async function loadCatalog() {
      const [{ data: cats }, { data: pts }, { data: prods }] = await Promise.all([
        supabase.from('categories').select('*').order('display_order'),
        supabase.from('product_types').select('*'),
        supabase.from('products').select('*, categories(name), product_types(name)').order('created_at', { ascending: false }),
      ]);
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

  const selectCategoryByName = (keyword: string) => {
    const match = categories.find((c) => c.name.toLowerCase().includes(keyword.toLowerCase()));
    if (match) {
      handleCategoryChange(match.id);
    } else {
      handleCategoryChange('ALL');
    }
  };

  const availableTypes = selectedCategory === 'ALL'
    ? []
    : types.filter((t) => t.category_id === selectedCategory);

  const categoryAndTypeProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'ALL' || p.category_id === selectedCategory;
    const matchType = selectedType === 'ALL' || p.type_id === selectedType;
    return matchCat && matchType;
  });

  const availableColors = Array.from(
    new Map(
      categoryAndTypeProducts
        .filter((p) => p.color && p.color.trim() !== '')
        .map((p) => [p.color.trim().toLowerCase(), p.color.trim()])
    ).values()
  );

  const filteredProducts = categoryAndTypeProducts.filter((p) => {
    if (selectedColor === 'ALL') return true;
    return (p.color || '').trim().toLowerCase() === selectedColor.toLowerCase();
  });

  const addToCart = (product: any) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setPreviewProduct(null);
    setIsCartOpen(true);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const totalAmount = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const { error } = await supabase.from('orders').insert({
      customer_name: customer.name,
      customer_phone: customer.phone,
      delivery_address: customer.address,
      event_date: customer.event_date || null,
      items: cart.map((c) => {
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
      }),
      total_amount: totalAmount,
    });

    if (!error) {
      setCart([]);
      setOrderSuccess(true);
      setTimeout(() => {
        setOrderSuccess(false);
        setIsCartOpen(false);
      }, 3000);
    } else {
      alert('Failed to place order: ' + error.message);
    }
  };

  const signatureCollections = [
    {
      title: 'Poola Jada',
      keyword: 'poola jada',
      subtitle: 'Bridal Jasmine, Rose & Netted Hair Veni Designs',
      cardStyle: 'from-rose-100 via-pink-50 to-amber-50 border-rose-400 hover:border-rose-600',
      badgeStyle: 'bg-rose-900 text-amber-200',
      ctaStyle: 'text-rose-900',
    },
    {
      title: 'Poola Dandalu',
      keyword: 'poola dandalu',
      subtitle: 'Fresh Wedding Garlands, Lotus & Rose Varmalas',
      cardStyle: 'from-amber-100 via-orange-100 to-yellow-50 border-orange-400 hover:border-orange-600',
      badgeStyle: 'bg-orange-700 text-amber-100',
      ctaStyle: 'text-orange-900',
    },
    {
      title: 'Addutera',
      keyword: 'addutera',
      subtitle: 'Traditional Floral Wedding Curtains & Ceremonial Screens',
      cardStyle: 'from-emerald-100 via-teal-50 to-amber-50 border-emerald-500 hover:border-emerald-700',
      badgeStyle: 'bg-emerald-800 text-amber-100',
      ctaStyle: 'text-emerald-900',
    },
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 pt-10 pb-12 relative">
      {/* Falling Real Jasmine Flowers (Mallepuvvu) All Over the Site */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
      >
        <div className="absolute left-[5%] -top-10 anim-jasmine-1">
          <JasmineFlowerSvg className="w-6 h-6" />
        </div>
        <div className="absolute left-[18%] -top-10 anim-jasmine-2">
          <JasmineFlowerSvg className="w-5 h-5" />
        </div>
        <div className="absolute left-[32%] -top-10 anim-jasmine-3">
          <JasmineFlowerSvg className="w-7 h-7" />
        </div>
        <div className="absolute left-[47%] -top-10 anim-jasmine-4">
          <JasmineFlowerSvg className="w-5 h-5" />
        </div>
        <div className="absolute left-[61%] -top-10 anim-jasmine-5">
          <JasmineFlowerSvg className="w-6 h-6" />
        </div>
        <div className="absolute left-[74%] -top-10 anim-jasmine-6">
          <JasmineFlowerSvg className="w-5 h-5" />
        </div>
        <div className="absolute left-[86%] -top-10 anim-jasmine-7">
          <JasmineFlowerSvg className="w-7 h-7" />
        </div>
        <div className="absolute left-[94%] -top-10 anim-jasmine-8">
          <JasmineFlowerSvg className="w-5 h-5" />
        </div>
      </div>

      {/* Floating Cart Button */}
      <button
        onClick={() => setIsCartOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-rose-900 text-white px-5 py-3 rounded-full shadow-lg flex items-center gap-2 hover:bg-rose-950 border border-amber-300/40"
      >
        <ShoppingBag className="w-5 h-5 text-amber-200" />
        <span className="font-semibold">Cart ({cart.reduce((a, b) => a + b.qty, 0)})</span>
      </button>

      {/* Animated Bride & Groom Exchanging Poola Dandalu Surrounded by Family & Guests */}
      <section className="mb-8 rounded-3xl border-2 border-amber-400/80 bg-gradient-to-r from-rose-950 via-rose-900 to-rose-950 p-5 md:p-7 shadow-xl overflow-hidden relative text-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 items-center gap-6">
          <div className="md:col-span-5 space-y-2.5 text-center md:text-left">
            <span className="inline-block bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-semibold px-3 py-1 rounded-full">
              ✿ Shubha Muhurtham Floral Specials
            </span>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-amber-100 leading-snug">
              Handcrafted Bridal Poola Jada, Dandalu &amp; Addutera
            </h1>
            <p className="text-xs md:text-sm text-amber-100/85 leading-relaxed">
              Fresh jasmine, fragrant roses, lotus &amp; marigold garlands woven with love for your auspicious wedding moments.
            </p>
            <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-2.5">
              <button
                onClick={() => selectCategoryByName('poola dandalu')}
                className="bg-amber-400 text-rose-950 hover:bg-amber-300 px-4 py-2 rounded-xl text-xs font-bold shadow transition"
              >
                Explore Poola Dandalu
              </button>
              <button
                onClick={() => selectCategoryByName('poola jada')}
                className="bg-white/15 hover:bg-white/25 border border-amber-200/40 text-amber-100 px-4 py-2 rounded-xl text-xs font-semibold transition"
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
              {/* Grand Mandapam Arch */}
              <path
                d="M20 182 L20 50 Q210 2 400 50 L400 182"
                fill="rgba(254, 243, 199, 0.08)"
                stroke="#fbbf24"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
              {/* Hanging Marigold & Mango Leaf Toran on Arch */}
              <path d="M26 48 Q118 72 210 42 Q302 72 394 48" stroke="#22c55e" strokeWidth="2.5" fill="none" />
              <circle cx="70" cy="58" r="5" fill="#facc15" />
              <circle cx="120" cy="60" r="5" fill="#f97316" />
              <circle cx="165" cy="50" r="4.5" fill="#fef08a" />
              <circle cx="210" cy="44" r="5.5" fill="#facc15" />
              <circle cx="255" cy="50" r="4.5" fill="#fef08a" />
              <circle cx="300" cy="60" r="5" fill="#f97316" />
              <circle cx="350" cy="58" r="5" fill="#facc15" />

              {/* Background Guests */}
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

              {/* Left Guest 1: Elder Uncle / Father */}
              <g className="anim-guest-1">
                <path d="M36 135 L58 135 L60 182 L34 182 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
                <path d="M35 102 Q47 97 59 102 L61 138 L33 138 Z" fill="#fde68a" />
                <path d="M37 102 L57 132" stroke="#b91c1c" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="47" cy="83" r="10" fill="#e5b887" />
                <path d="M38 80 Q47 68 56 80" fill="#57534e" />
                <path d="M56 108 L70 96" stroke="#e5b887" strokeWidth="3.5" strokeLinecap="round" />
              </g>

              {/* Left Guest 2: Aunt / Mother in Kanchipuram Silk Saree */}
              <g className="anim-guest-2">
                <path d="M74 104 L96 104 L101 182 L69 182 Z" fill="#15803d" stroke="#fbbf24" strokeWidth="1.2" />
                <path d="M75 105 L97 146" stroke="#f59e0b" strokeWidth="3" />
                <circle cx="85" cy="86" r="9.5" fill="#f1c27d" />
                <path d="M76 84 Q85 71 94 84" fill="#1c1917" />
                <circle cx="94" cy="85" r="3" fill="#fef9c3" />
                <circle cx="85" cy="82" r="1.5" fill="#dc2626" />
                <path d="M93 112 L106 104" stroke="#f1c27d" strokeWidth="3.2" strokeLinecap="round" />
              </g>

              {/* Right Guest 1: Sister / Friend in Magenta Silk Saree */}
              <g className="anim-guest-1">
                <path d="M322 104 L344 104 L349 182 L317 182 Z" fill="#9333ea" stroke="#fbbf24" strokeWidth="1.2" />
                <path d="M343 105 L321 146" stroke="#facc15" strokeWidth="3" />
                <circle cx="333" cy="86" r="9.5" fill="#f5cba7" />
                <path d="M324 84 Q333 71 342 84" fill="#1c1917" />
                <circle cx="324" cy="85" r="3" fill="#fef9c3" />
                <circle cx="333" cy="82" r="1.5" fill="#dc2626" />
                <path d="M325 112 L312 104" stroke="#f5cba7" strokeWidth="3.2" strokeLinecap="round" />
              </g>

              {/* Right Guest 2: Wedding Purohit (Priest) */}
              <g className="anim-guest-3">
                <path d="M362 135 L384 135 L386 182 L360 182 Z" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1" />
                <path d="M361 102 Q373 97 385 102 L387 137 L359 137 Z" fill="#e5b887" />
                <path d="M383 102 L363 134" stroke="#f97316" strokeWidth="4.5" strokeLinecap="round" />
                <circle cx="373" cy="83" r="10" fill="#e5b887" />
                <path d="M365 78 Q373 70 381 78" fill="#44403c" />
                <line x1="372" y1="78" x2="372" y2="82" stroke="#dc2626" strokeWidth="1.4" />
                <path d="M363 108 L350 96" stroke="#e5b887" strokeWidth="3.5" strokeLinecap="round" />
              </g>

              {/* Showering Flower Petals & Golden Talambralu Rice */}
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

              {/* CENTER BRIDEGROOM */}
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
                <path d="M162 102 L188 92" stroke="#f1c27d" strokeWidth="5" strokeLinecap="round" />
              </g>

              {/* CENTER BRIDE */}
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
                <path d="M256 104 L230 94" stroke="#f5cba7" strokeWidth="4.5" strokeLinecap="round" />
              </g>

              {/* GROOM'S POOLA DANDA */}
              <g className="anim-danda-groom">
                <path d="M168 88 Q182 128 196 88" fill="none" stroke="#facc15" strokeWidth="6" strokeLinecap="round" />
                <path d="M168 88 Q182 128 196 88" fill="none" stroke="#f43f5e" strokeWidth="3" strokeDasharray="3 5" strokeLinecap="round" />
                <circle cx="182" cy="109" r="4.5" fill="#e11d48" stroke="#fef08a" strokeWidth="1.2" />
              </g>

              {/* BRIDE'S POOLA DANDA */}
              <g className="anim-danda-bride">
                <path d="M222 90 Q236 130 250 90" fill="none" stroke="#fef9c3" strokeWidth="6" strokeLinecap="round" />
                <path d="M222 90 Q236 130 250 90" fill="none" stroke="#f97316" strokeWidth="3" strokeDasharray="3 5" strokeLinecap="round" />
                <circle cx="236" cy="111" r="4.5" fill="#f97316" stroke="#fef9c3" strokeWidth="1.2" />
              </g>

              {/* Mandapam Floor Base */}
              <rect x="16" y="182" width="388" height="6" rx="3" fill="#fbbf24" />
            </svg>
          </div>
        </div>
      </section>

      {/* Signature Floral Collections Section (Scrolls Naturally — Not Fixed on Screen, Each Card in Distinct Colour) */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-rose-800" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-rose-950">
            Signature Floral Collections
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {signatureCollections.map((col) => (
            <button
              key={col.title}
              onClick={() => selectCategoryByName(col.keyword)}
              className={`text-left p-5 rounded-2xl border-2 bg-gradient-to-br ${col.cardStyle} shadow-sm hover:shadow-md hover:-translate-y-0.5 transition duration-200`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-lg font-serif font-bold text-rose-950">{col.title}</span>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${col.badgeStyle}`}>
                  Collection
                </span>
              </div>
              <p className="text-xs text-stone-700 mt-1.5">{col.subtitle}</p>
              <span className={`inline-block mt-3 text-xs font-bold ${col.ctaStyle}`}>
                Browse {col.title} →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Compact Sticky Filter Bar (Categories, Type & Colour) */}
      <div className="sticky top-[116px] z-30 bg-amber-50/95 backdrop-blur-md border border-amber-400 rounded-2xl p-3.5 shadow-sm mb-8 space-y-2.5">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleCategoryChange('ALL')}
            className={`px-3.5 py-1.5 rounded-full text-xs md:text-sm font-medium transition ${
              selectedCategory === 'ALL'
                ? 'bg-rose-900 text-white shadow-sm'
                : 'bg-white border border-amber-400 text-stone-800 hover:bg-amber-100'
            }`}
          >
            All Collections
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs md:text-sm font-medium transition ${
                selectedCategory === cat.id
                  ? 'bg-rose-900 text-white shadow-sm'
                  : 'bg-white border border-amber-400 text-stone-800 hover:bg-amber-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {(availableTypes.length > 0 || availableColors.length > 0) && (
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-amber-300/70">
            {availableTypes.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-950 mr-1">
                  Type:
                </span>
                <button
                  onClick={() => {
                    setSelectedType('ALL');
                    setSelectedColor('ALL');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                    selectedType === 'ALL' ? 'bg-rose-900 text-white' : 'bg-white border border-amber-300 text-stone-800'
                  }`}
                >
                  All
                </button>
                {availableTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => {
                      setSelectedType(type.id);
                      setSelectedColor('ALL');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                      selectedType === type.id ? 'bg-rose-900 text-white' : 'bg-white border border-amber-300 text-stone-800'
                    }`}
                  >
                    {type.name}
                  </button>
                ))}
              </div>
            )}

            {availableColors.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-950 mr-1">
                  Colour:
                </span>
                <button
                  onClick={() => setSelectedColor('ALL')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                    selectedColor === 'ALL' ? 'bg-rose-900 text-white' : 'bg-white border border-amber-300 text-stone-800'
                  }`}
                >
                  All
                </button>
                {availableColors.map((colorName) => (
                  <button
                    key={colorName}
                    onClick={() => setSelectedColor(colorName)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                      selectedColor.toLowerCase() === colorName.toLowerCase()
                        ? 'bg-rose-900 text-white'
                        : 'bg-white border border-amber-300 text-stone-800'
                    }`}
                  >
                    {colorName}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white/95 rounded-2xl border border-amber-300 p-12 text-center">
          <p className="text-stone-700 font-medium">No items found in this selection yet.</p>
          <button
            onClick={() => handleCategoryChange('ALL')}
            className="mt-3 text-sm text-rose-900 font-semibold underline"
          >
            View all collections
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white/95 rounded-2xl border border-amber-300 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
            >
              <div
                onClick={() => setPreviewProduct(product)}
                className="relative group cursor-zoom-in overflow-hidden"
              >
                <img
                  src={product.photo_url}
                  alt={product.name}
                  className="w-full h-64 object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute bottom-2.5 right-2.5 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1 opacity-90 group-hover:opacity-100">
                  <ZoomIn className="w-3.5 h-3.5" /> View
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap gap-1.5">
                    {product.categories?.name && (
                      <span className="text-[11px] bg-rose-50 text-rose-900 border border-rose-200 px-2 py-0.5 rounded font-medium">
                        {product.categories.name}
                      </span>
                    )}
                    {product.product_types?.name && (
                      <span className="text-[11px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-medium">
                        {product.product_types.name}
                      </span>
                    )}
                    {product.color && (
                      <span className="text-[11px] bg-emerald-50 text-emerald-900 border border-emerald-200 px-2 py-0.5 rounded font-medium">
                        {product.color}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold mt-2 text-stone-900">{product.name}</h2>
                </div>
                <div className="mt-4 flex items-center justify-between pt-3 border-t border-stone-100">
                  <span className="text-xl font-bold text-rose-900">₹{product.price}</span>
                  <button
                    onClick={() => addToCart(product)}
                    className="bg-rose-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-rose-950"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full-Screen Image Lightbox Popup */}
      {previewProduct && (
        <div
          onClick={() => setPreviewProduct(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
        >
          <button
            onClick={() => setPreviewProduct(null)}
            aria-label="Close full screen image"
            className="fixed top-5 right-5 z-50 bg-white/15 hover:bg-white/30 text-white p-2.5 rounded-full transition"
          >
            <X className="w-7 h-7" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full flex flex-col items-center"
          >
            <img
              src={previewProduct.photo_url}
              alt={previewProduct.name}
              className="max-h-[76vh] w-auto max-w-full object-contain rounded-xl shadow-2xl border border-white/20"
            />
            <div className="mt-4 bg-white/95 px-6 py-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-4 w-full max-w-xl shadow-xl">
              <div>
                <div className="text-xs font-semibold text-rose-800">
                  {previewProduct.categories?.name}
                  {previewProduct.product_types?.name ? ` • ${previewProduct.product_types.name}` : ''}
                  {previewProduct.color ? ` • ${previewProduct.color}` : ''}
                </div>
                <div className="text-lg font-bold text-stone-900">{previewProduct.name}</div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xl font-extrabold text-rose-900">₹{previewProduct.price}</span>
                <button
                  onClick={() => addToCart(previewProduct)}
                  className="bg-rose-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-rose-950"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b pb-4">
                <h3 className="text-xl font-bold text-rose-950">Your Cart</h3>
                <button onClick={() => setIsCartOpen(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>

              {orderSuccess ? (
                <div className="py-12 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
                  <h4 className="text-lg font-bold">Order Placed Successfully!</h4>
                  <p className="text-sm text-stone-600">
                    We will contact you shortly to confirm your order.
                  </p>
                </div>
              ) : cart.length === 0 ? (
                <p className="py-12 text-center text-stone-500">Your cart is empty.</p>
              ) : (
                <>
                  <div className="divide-y my-4">
                    {cart.map((item) => (
                      <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                        <img
                          src={item.photo_url}
                          alt={item.name}
                          className="w-14 h-14 rounded object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{item.name}</p>
                          <p className="text-xs text-stone-500">
                            ₹{item.price} each{item.color ? ` • ${item.color}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQty(item.id, -1)}
                            className="p-1 border rounded"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-semibold">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.id, 1)}
                            className="p-1 border rounded"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4 mb-6 flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>₹{totalAmount}</span>
                  </div>

                  <form onSubmit={placeOrder} className="space-y-3">
                    <h4 className="font-semibold text-sm uppercase text-stone-600">
                      Checkout Details
                    </h4>
                    <input
                      required
                      placeholder="Full Name"
                      value={customer.name}
                      onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                      className="w-full border rounded-lg p-2.5 text-sm"
                    />
                    <input
                      required
                      placeholder="Phone / WhatsApp Number"
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      className="w-full border rounded-lg p-2.5 text-sm"
                    />
                    <input
                      type="date"
                      value={customer.event_date}
                      onChange={(e) => setCustomer({ ...customer, event_date: e.target.value })}
                      className="w-full border rounded-lg p-2.5 text-sm"
                    />
                    <textarea
                      required
                      placeholder="Full Delivery Address"
                      rows={3}
                      value={customer.address}
                      onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                      className="w-full border rounded-lg p-2.5 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full bg-rose-900 text-white py-3 rounded-lg font-semibold hover:bg-rose-950"
                    >
                      Confirm Order (₹{totalAmount})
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