'use client';

import { useEffect, useState, useRef } from 'react';
import { createClient } from '../../lib/supabase';
import * as XLSX from 'xlsx';
import {
  FileText,
  Share2,
  CheckCircle,
  Printer,
  Plus,
  Trash2,
  X,
  MapPin,
  Pencil,
  Download,
  FileSpreadsheet,
  Upload,
  ChevronDown,
  Check,
  Copy,
  Images,
} from 'lucide-react';

const MAX_IMAGE_SIZE_MB = 10;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

export interface ColourOption {
  name: string;
  hex: string;
}

export interface BulkProductDraft {
  tempId: string;
  category_id: string;
  type_id: string;
  colors: string[];
  name: string;
  price: string;
  is_best_seller: boolean;
  is_trending: boolean;
  is_new_arrival: boolean;
  file: File | null;
  previewUrl: string;
  imageError: string;
}

const FLORAL_COLOUR_OPTIONS: ColourOption[] = [
  { name: 'Jasmine White', hex: '#FAF9F6' },
  { name: 'Ivory Cream', hex: '#FFFDD0' },
  { name: 'Bridal Red', hex: '#DC2626' },
  { name: 'Royal Maroon', hex: '#800020' },
  { name: 'Rani Pink', hex: '#E11D48' },
  { name: 'Lotus Pink', hex: '#F472B6' },
  { name: 'Pastel Pink', hex: '#FBCFE8' },
  { name: 'Peachy Coral', hex: '#FB7185' },
  { name: 'Marigold Yellow', hex: '#FACC15' },
  { name: 'Turmeric Yellow', hex: '#EAB308' },
  { name: 'Sunset Orange', hex: '#F97316' },
  { name: 'Royal Gold', hex: '#D4AF37' },
  { name: 'Champagne Gold', hex: '#F3E5AB' },
  { name: 'Emerald Green', hex: '#059669' },
  { name: 'Mango Leaf Green', hex: '#16A34A' },
  { name: 'Parrot Green', hex: '#84CC16' },
  { name: 'Lavender Purple', hex: '#A855F7' },
  { name: 'Deep Violet', hex: '#6D28D9' },
  { name: 'Sky Blue', hex: '#38BDF8' },
  { name: 'Royal Blue', hex: '#1D4ED8' },
  { name: 'Silver Pearl', hex: '#D1D5DB' },
];

const getColourHex = (colourName: string): string => {
  const clean = colourName.trim().toLowerCase();
  const match = FLORAL_COLOUR_OPTIONS.find((c) => c.name.toLowerCase() === clean);
  if (match) return match.hex;
  if (clean.includes('red')) return '#DC2626';
  if (clean.includes('maroon')) return '#800020';
  if (clean.includes('pink')) return '#F472B6';
  if (clean.includes('yellow') || clean.includes('marigold')) return '#FACC15';
  if (clean.includes('orange')) return '#F97316';
  if (clean.includes('gold')) return '#D4AF37';
  if (clean.includes('green')) return '#16A34A';
  if (clean.includes('purple') || clean.includes('lavender') || clean.includes('violet')) return '#9333EA';
  if (clean.includes('blue')) return '#2563EB';
  if (clean.includes('white') || clean.includes('jasmine') || clean.includes('ivory')) return '#FAF9F6';
  return '#E7E5E4';
};

const createEmptyProductDraft = (defaultCategoryId = ''): BulkProductDraft => ({
  tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  category_id: defaultCategoryId,
  type_id: '',
  colors: [],
  name: '',
  price: '',
  is_best_seller: false,
  is_trending: false,
  is_new_arrival: false,
  file: null,
  previewUrl: '',
  imageError: '',
});

function ColourMultiSelect({
  selectedColours,
  onChange,
}: {
  selectedColours: string[];
  onChange: (colours: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [customColour, setCustomColour] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleColour = (name: string) => {
    if (selectedColours.includes(name)) {
      onChange(selectedColours.filter((c) => c !== name));
    } else {
      onChange([...selectedColours, name]);
    }
  };

  const handleAddCustomColour = () => {
    const trimmed = customColour.trim();
    if (!trimmed) return;
    if (!selectedColours.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...selectedColours, trimmed]);
    }
    setCustomColour('');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full min-h-[42px] border border-stone-300 bg-white px-3 py-2 rounded-lg text-sm flex items-center justify-between gap-2 text-left hover:border-amber-500 focus:outline-none focus:ring-2 focus:ring-rose-800/30"
      >
        <div className="flex flex-wrap items-center gap-1.5 flex-1">
          {selectedColours.length === 0 ? (
            <span className="text-stone-400">Select one or more colours...</span>
          ) : (
            selectedColours.map((col) => (
              <span
                key={col}
                className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-300 text-stone-900 px-2 py-0.5 rounded-full text-xs font-semibold"
              >
                <span
                  className="w-3 h-3 rounded-full border border-stone-400 shrink-0"
                  style={{ backgroundColor: getColourHex(col) }}
                />
                <span>{col}</span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleColour(col);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.stopPropagation();
                      toggleColour(col);
                    }
                  }}
                  className="text-stone-500 hover:text-rose-800 ml-0.5 cursor-pointer"
                >
                  ×
                </span>
              </span>
            ))
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute z-40 mt-1.5 w-full bg-white border-2 border-amber-400 rounded-xl shadow-xl overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 bg-amber-50 border-b border-amber-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-950">
              Select Colours ({selectedColours.length} selected)
            </span>
            {selectedColours.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="text-[11px] font-semibold text-rose-800 hover:underline"
              >
                Clear All
              </button>
            )}
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-stone-100">
            {FLORAL_COLOUR_OPTIONS.map((option) => {
              const isChecked = selectedColours.includes(option.name);
              return (
                <button
                  key={option.name}
                  type="button"
                  onClick={() => toggleColour(option.name)}
                  className={`w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-amber-50/80 transition ${
                    isChecked ? 'bg-rose-50/70 font-semibold text-rose-950' : 'text-stone-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-5 h-5 rounded-full border border-stone-400 shadow-xs shrink-0"
                      style={{ backgroundColor: option.hex }}
                    />
                    <span>{option.name}</span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded flex items-center justify-center border ${
                      isChecked
                        ? 'bg-rose-900 border-rose-900 text-white'
                        : 'border-stone-300 bg-white'
                    }`}
                  >
                    {isChecked && <Check className="w-3 h-3" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-2 bg-stone-50 border-t border-stone-200 flex gap-1.5">
            <input
              type="text"
              value={customColour}
              onChange={(e) => setCustomColour(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomColour();
                }
              }}
              placeholder="Other colour name..."
              className="flex-1 border border-stone-300 px-2.5 py-1 rounded-lg text-xs bg-white"
            />
            <button
              type="button"
              onClick={handleAddCustomColour}
              className="bg-rose-900 text-white px-2.5 py-1 rounded-lg text-xs font-semibold hover:bg-rose-950"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const supabase = createClient();
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Store, Location & Social Media Settings
  const [siteSettings, setSiteSettings] = useState<any>(null);
  const [storeAddress, setStoreAddress] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');

  const [categories, setCategories] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  // Track inline checkbox toggle saving state per product card
  const [togglingProductIds, setTogglingProductIds] = useState<Record<string, boolean>>({});

  // Category & Type Add + Edit States
  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');

  const [newType, setNewType] = useState({ category_id: '', name: '' });
  const [editingTypeId, setEditingTypeId] = useState<string | null>(null);
  const [editingTypeForm, setEditingTypeForm] = useState({ category_id: '', name: '' });

  // Multi-Item Bulk Product Drafts
  const [productDrafts, setProductDrafts] = useState<BulkProductDraft[]>([
    createEmptyProductDraft(),
  ]);
  const [publishProgress, setPublishProgress] = useState<string>('');
  const bulkPhotosInputRef = useRef<HTMLInputElement | null>(null);

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  // Image Validation Messages
  const [logoError, setLogoError] = useState<string>('');
  const [editImageError, setEditImageError] = useState<string>('');

  // Excel Import Input Ref
  const excelImportRef = useRef<HTMLInputElement | null>(null);
  const [importingExcel, setImportingExcel] = useState(false);

  // Edit Existing Product Modal States
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({
    category_id: '',
    type_id: '',
    colors: [] as string[],
    name: '',
    price: '',
    is_best_seller: false,
    is_trending: false,
    is_new_arrival: false,
  });
  const [editFile, setEditFile] = useState<File | null>(null);

  // Manual Bill / Invoice Builder States
  const [billCustomer, setBillCustomer] = useState({
    name: '',
    phone: '',
    address: '',
    event_date: '',
  });
  const [selectedBillProductId, setSelectedBillProductId] = useState('');
  const [selectedBillQty, setSelectedBillQty] = useState(1);
  const [billItems, setBillItems] = useState<any[]>([]);

  // Active Invoice Modal State
  const [activeInvoice, setActiveInvoice] = useState<any | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) fetchAdminData();
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert('Login failed: ' + error.message);
    } else {
      setSession(data.session);
      fetchAdminData();
    }
  };

  const fetchAdminData = async () => {
    const [
      { data: settings },
      { data: cats },
      { data: pts },
      { data: prods },
      { data: ords },
    ] = await Promise.all([
      supabase.from('site_settings').select('*').single(),
      supabase.from('categories').select('*').order('created_at'),
      supabase.from('product_types').select('*, categories(name)').order('created_at'),
      supabase.from('products').select('*, categories(name), product_types(name)').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
    ]);

    if (settings) {
      setSiteSettings(settings);
      setStoreAddress(settings.store_address || '');
      setStorePhone(settings.store_phone || '');
      setMapUrl(settings.map_url || '');
      setInstagramUrl(settings.instagram_url || '');
      setFacebookUrl(settings.facebook_url || '');
      setYoutubeUrl(settings.youtube_url || '');
      setWhatsappUrl(settings.whatsapp_url || '');
    }
    if (cats) setCategories(cats);
    if (pts) setTypes(pts);
    if (prods) setProducts(prods);
    if (ords) setOrders(ords);
  };

  // --- Direct Inline Checkbox Toggle on Catalog Item Cards ---
  const handleToggleCatalogFlag = async (
    productId: string,
    field: 'is_best_seller' | 'is_trending' | 'is_new_arrival',
    nextValue: boolean
  ) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, [field]: nextValue } : p))
    );
    setTogglingProductIds((prev) => ({ ...prev, [productId]: true }));

    const { error } = await supabase
      .from('products')
      .update({ [field]: nextValue })
      .eq('id', productId);

    setTogglingProductIds((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });

    if (error) {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, [field]: !nextValue } : p))
      );
      alert('Error updating item tag: ' + error.message);
    }
  };

  // --- 10 MB Image File Validation Helper ---
  const validateImageFile = (
    file: File | null,
    setErrorMsg?: (msg: string) => void
  ): { file: File | null; error: string } => {
    if (setErrorMsg) setErrorMsg('');
    if (!file) return { file: null, error: '' };

    if (!file.type.startsWith('image/')) {
      const msg = 'Invalid file format. Please upload an image file (JPG, PNG, or WebP).';
      if (setErrorMsg) setErrorMsg(msg);
      return { file: null, error: msg };
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      const sizeInMb = (file.size / (1024 * 1024)).toFixed(2);
      const msg = `Image size (${sizeInMb} MB) exceeds the 10 MB limit.`;
      if (setErrorMsg) setErrorMsg(msg);
      return { file: null, error: msg };
    }

    return { file, error: '' };
  };

  const uploadImage = async (file: File, folder: string) => {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new Error(`Image size exceeds ${MAX_IMAGE_SIZE_MB} MB limit.`);
    }
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${file.name.replace(/\s+/g, '-')}`;
    const { error } = await supabase.storage.from('store-assets').upload(fileName, file);
    if (error) throw error;
    const { data } = supabase.storage.from('store-assets').getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleUpdateLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logoFile) return alert('Please choose a valid logo image under 10 MB first.');
    setLoading(true);
    try {
      const logo_url = await uploadImage(logoFile, 'branding');
      const { error } = await supabase.from('site_settings').update({ logo_url }).eq('id', 1);
      if (error) throw error;
      setLogoFile(null);
      setLogoError('');
      await fetchAdminData();
      alert('Logo updated successfully!');
    } catch (err: any) {
      alert('Logo upload error: ' + err.message);
    }
    setLoading(false);
  };

  const handleSaveStoreLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase
      .from('site_settings')
      .update({
        store_address: storeAddress.trim(),
        store_phone: storePhone.trim(),
        map_url: mapUrl.trim(),
        instagram_url: instagramUrl.trim(),
        facebook_url: facebookUrl.trim(),
        youtube_url: youtubeUrl.trim(),
        whatsapp_url: whatsappUrl.trim(),
      })
      .eq('id', 1);

    setLoading(false);
    if (error) {
      alert('Error saving shop contact, location & social links: ' + error.message);
    } else {
      await fetchAdminData();
      alert('Shop address, phone, Google Maps & social media links updated in header!');
    }
  };

  // --- Category Add / Edit / Delete Handlers ---
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCatName.trim();
    if (!cleanName) return;
    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const { error } = await supabase.from('categories').insert({ name: cleanName, slug });
    if (error) return alert('Error adding category: ' + error.message);
    setNewCatName('');
    await fetchAdminData();
    alert(`Category "${cleanName}" added!`);
  };

  const startEditCategory = (cat: any) => {
    setEditingCatId(cat.id);
    setEditingCatName(cat.name);
  };

  const handleUpdateCategory = async (catId: string) => {
    const cleanName = editingCatName.trim();
    if (!cleanName) return alert('Category name cannot be empty.');
    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setLoading(true);
    const { error } = await supabase
      .from('categories')
      .update({ name: cleanName, slug })
      .eq('id', catId);
    setLoading(false);

    if (error) {
      alert('Error updating category: ' + error.message);
      return;
    }

    setEditingCatId(null);
    setEditingCatName('');
    await fetchAdminData();
    alert(`Category updated to "${cleanName}" across the entire application!`);
  };

  const handleDeleteCategory = async (cat: any) => {
    const linkedProductsCount = products.filter((p) => p.category_id === cat.id).length;
    if (linkedProductsCount > 0) {
      return alert(
        `Cannot delete "${cat.name}" because ${linkedProductsCount} product(s) are currently assigned to it. Reassign or edit those products first.`
      );
    }
    if (!confirm(`Delete category "${cat.name}"?`)) return;

    const { error } = await supabase.from('categories').delete().eq('id', cat.id);
    if (error) {
      alert('Error deleting category: ' + error.message);
    } else {
      if (editingCatId === cat.id) setEditingCatId(null);
      await fetchAdminData();
    }
  };

  // --- Filter Type Add / Edit / Delete Handlers ---
  const handleAddType = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newType.name.trim();
    if (!newType.category_id || !cleanName) return;
    const { error } = await supabase.from('product_types').insert({
      category_id: newType.category_id,
      name: cleanName,
    });
    if (error) return alert('Error adding type: ' + error.message);
    setNewType({ category_id: '', name: '' });
    await fetchAdminData();
    alert(`Filter type "${cleanName}" added!`);
  };

  const startEditType = (t: any) => {
    setEditingTypeId(t.id);
    setEditingTypeForm({
      category_id: t.category_id || '',
      name: t.name || '',
    });
  };

  const handleUpdateType = async (typeId: string) => {
    const cleanName = editingTypeForm.name.trim();
    if (!editingTypeForm.category_id || !cleanName) {
      return alert('Please select a category and enter a filter type name.');
    }
    setLoading(true);
    const { error } = await supabase
      .from('product_types')
      .update({
        category_id: editingTypeForm.category_id,
        name: cleanName,
      })
      .eq('id', typeId);
    setLoading(false);

    if (error) {
      alert('Error updating filter type: ' + error.message);
      return;
    }

    setEditingTypeId(null);
    setEditingTypeForm({ category_id: '', name: '' });
    await fetchAdminData();
    alert(`Filter type updated to "${cleanName}" across the entire application!`);
  };

  const handleDeleteType = async (t: any) => {
    if (!confirm(`Delete filter type "${t.name}"? Products using it will have their type cleared.`)) {
      return;
    }
    await supabase.from('products').update({ type_id: null }).eq('type_id', t.id);
    const { error } = await supabase.from('product_types').delete().eq('id', t.id);
    if (error) {
      alert('Error deleting filter type: ' + error.message);
    } else {
      if (editingTypeId === t.id) setEditingTypeId(null);
      await fetchAdminData();
    }
  };

  // --- Multi-Item Bulk Draft Helpers ---
  const updateDraft = (tempId: string, patch: Partial<BulkProductDraft>) => {
    setProductDrafts((prev) =>
      prev.map((draft) => (draft.tempId === tempId ? { ...draft, ...patch } : draft))
    );
  };

  const handleAddAnotherDraft = () => {
    const lastCategory = productDrafts[productDrafts.length - 1]?.category_id || '';
    setProductDrafts((prev) => [...prev, createEmptyProductDraft(lastCategory)]);
  };

  const handleDuplicateDraft = (draft: BulkProductDraft) => {
    const copy: BulkProductDraft = {
      ...draft,
      tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: draft.name ? `${draft.name} (Copy)` : '',
      file: null,
      previewUrl: '',
      imageError: '',
    };
    setProductDrafts((prev) => [...prev, copy]);
  };

  const handleRemoveDraft = (tempId: string) => {
    setProductDrafts((prev) => {
      const target = prev.find((d) => d.tempId === tempId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      const remaining = prev.filter((d) => d.tempId !== tempId);
      return remaining.length > 0 ? remaining : [createEmptyProductDraft()];
    });
  };

  const handleDraftFileChange = (tempId: string, rawFile: File | null) => {
    const { file, error } = validateImageFile(rawFile);
    setProductDrafts((prev) =>
      prev.map((draft) => {
        if (draft.tempId !== tempId) return draft;
        if (draft.previewUrl) URL.revokeObjectURL(draft.previewUrl);
        return {
          ...draft,
          file,
          previewUrl: file ? URL.createObjectURL(file) : '',
          imageError: error,
        };
      })
    );
  };

  const handleSelectMultiplePhotos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const defaultCategory = productDrafts[0]?.category_id || categories[0]?.id || '';
    const defaultType = productDrafts[0]?.type_id || '';
    const defaultColors = productDrafts[0]?.colors || [];
    const defaultBestSeller = productDrafts[0]?.is_best_seller || false;
    const defaultTrending = productDrafts[0]?.is_trending || false;
    const defaultNewArrival = productDrafts[0]?.is_new_arrival || false;

    const newDrafts: BulkProductDraft[] = files.map((rawFile) => {
      const { file, error } = validateImageFile(rawFile);
      const cleanTitle = rawFile.name
        .replace(/\.[^/.]+$/, '')
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
        .trim();

      return {
        tempId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        category_id: defaultCategory,
        type_id: defaultType,
        colors: [...defaultColors],
        name: cleanTitle,
        price: '',
        is_best_seller: defaultBestSeller,
        is_trending: defaultTrending,
        is_new_arrival: defaultNewArrival,
        file,
        previewUrl: file ? URL.createObjectURL(file) : '',
        imageError: error,
      };
    });

    setProductDrafts((prev) => {
      const isSingleBlankRow =
        prev.length === 1 &&
        !prev[0].name.trim() &&
        !prev[0].price.trim() &&
        !prev[0].file;

      return isSingleBlankRow ? newDrafts : [...prev, ...newDrafts];
    });

    e.target.value = '';
  };

  const handlePublishMultipleProducts = async (e: React.FormEvent) => {
    e.preventDefault();
    if (productDrafts.length === 0) return;

    for (let i = 0; i < productDrafts.length; i++) {
      const item = productDrafts[i];
      const num = i + 1;
      if (!item.category_id) {
        return alert(`Item #${num}: Please select a Category.`);
      }
      if (!item.name.trim()) {
        return alert(`Item #${num}: Please enter a Design Name.`);
      }
      if (!item.price || isNaN(parseFloat(item.price)) || parseFloat(item.price) <= 0) {
        return alert(`Item #${num} ("${item.name}"): Please enter a valid Price.`);
      }
      if (!item.file) {
        return alert(`Item #${num} ("${item.name}"): Please select a valid product photo under 10 MB.`);
      }
      if (item.imageError) {
        return alert(`Item #${num}: ${item.imageError}`);
      }
    }

    setLoading(true);
    try {
      const rowsToInsert = [];

      for (let i = 0; i < productDrafts.length; i++) {
        const item = productDrafts[i];
        setPublishProgress(`Uploading & preparing item ${i + 1} of ${productDrafts.length}...`);

        const photo_url = await uploadImage(item.file!, 'products');
        const colorString = item.colors.length > 0 ? item.colors.join(', ') : null;

        rowsToInsert.push({
          category_id: item.category_id,
          type_id: item.type_id || null,
          color: colorString,
          name: item.name.trim(),
          price: parseFloat(item.price),
          photo_url,
          is_best_seller: item.is_best_seller,
          is_trending: item.is_trending,
          is_new_arrival: item.is_new_arrival,
        });
      }

      setPublishProgress(`Publishing ${rowsToInsert.length} items to storefront...`);
      const { error } = await supabase.from('products').insert(rowsToInsert);
      if (error) throw error;

      productDrafts.forEach((d) => {
        if (d.previewUrl) URL.revokeObjectURL(d.previewUrl);
      });

      setProductDrafts([createEmptyProductDraft()]);
      setPublishProgress('');
      await fetchAdminData();
      alert(
        `${rowsToInsert.length} ${
          rowsToInsert.length === 1 ? 'item' : 'items'
        } published to Sree Poola Jada website!`
      );
    } catch (err: any) {
      alert('Error publishing items: ' + err.message);
    } finally {
      setPublishProgress('');
      setLoading(false);
    }
  };

  // --- Edit Product Handlers ---
  const openEditModal = (product: any) => {
    setEditingProduct(product);
    const parsedColors = product.color
      ? String(product.color)
          .split(',')
          .map((c: string) => c.trim())
          .filter(Boolean)
      : [];

    setEditForm({
      category_id: product.category_id || '',
      type_id: product.type_id || '',
      colors: parsedColors,
      name: product.name || '',
      price: String(product.price ?? ''),
      is_best_seller: Boolean(product.is_best_seller),
      is_trending: Boolean(product.is_trending),
      is_new_arrival: Boolean(product.is_new_arrival),
    });
    setEditFile(null);
    setEditImageError('');
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (editImageError) return alert(editImageError);
    setLoading(true);
    try {
      let photo_url = editingProduct.photo_url;
      if (editFile) {
        photo_url = await uploadImage(editFile, 'products');
      }

      const colorString =
        editForm.colors.length > 0 ? editForm.colors.join(', ') : null;

      const { error } = await supabase
        .from('products')
        .update({
          category_id: editForm.category_id,
          type_id: editForm.type_id || null,
          color: colorString,
          name: editForm.name.trim(),
          price: parseFloat(editForm.price),
          photo_url,
          is_best_seller: editForm.is_best_seller,
          is_trending: editForm.is_trending,
          is_new_arrival: editForm.is_new_arrival,
        })
        .eq('id', editingProduct.id);

      if (error) throw error;

      setEditingProduct(null);
      setEditFile(null);
      setEditImageError('');
      await fetchAdminData();
      alert('Item updated successfully!');
    } catch (err: any) {
      alert('Error updating item: ' + err.message);
    }
    setLoading(false);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete this item from the store?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) alert('Error deleting item: ' + error.message);
    else fetchAdminData();
  };

  // --- Excel Export for Customer Orders & Invoices ---
  const handleExportOrdersExcel = () => {
    if (orders.length === 0) {
      return alert('No orders available to export.');
    }

    const rows = orders.map((ord) => {
      const itemsText = (ord.items || [])
        .map(
          (i: any) =>
            `${i.name}${i.type_name ? ` (${i.type_name})` : ''} x${i.qty} @ ₹${i.price}`
        )
        .join('; ');

      return {
        Order_ID: ord.id,
        Order_Number: ord.order_number || ord.id.slice(0, 6).toUpperCase(),
        Order_Date: ord.created_at
          ? new Date(ord.created_at).toLocaleDateString('en-IN')
          : '',
        Customer_Name: ord.customer_name || '',
        Customer_Phone: ord.customer_phone || '',
        Delivery_Address: ord.delivery_address || '',
        Event_Date: ord.event_date || '',
        Items_Summary: itemsText,
        Total_Amount: Number(ord.total_amount || 0),
        Status: ord.status || 'Pending',
        Items_JSON: JSON.stringify(ord.items || []),
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [
      { wch: 36 },
      { wch: 14 },
      { wch: 14 },
      { wch: 22 },
      { wch: 16 },
      { wch: 32 },
      { wch: 14 },
      { wch: 45 },
      { wch: 14 },
      { wch: 14 },
      { wch: 30 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Customer Orders');

    const dateStamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `Sree-Poola-Jada-Orders-${dateStamp}.xlsx`);
  };

  // --- Excel Import for Customer Orders & Invoices ---
  const handleImportOrdersExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportingExcel(true);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rows: any[] = XLSX.utils.sheet_to_json(worksheet);

      if (rows.length === 0) {
        alert('The selected Excel file is empty.');
        setImportingExcel(false);
        e.target.value = '';
        return;
      }

      const validStatuses = ['Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'];
      let updatedCount = 0;
      let insertedCount = 0;

      for (const row of rows) {
        const customerName = String(row.Customer_Name || row['Customer Name'] || '').trim();
        const customerPhone = String(row.Customer_Phone || row['Customer Phone'] || '').trim();
        if (!customerName || !customerPhone) continue;

        const deliveryAddress = String(row.Delivery_Address || row['Delivery Address'] || '').trim();
        const rawEventDate = String(row.Event_Date || row['Event Date'] || '').trim();
        const eventDate = /^\d{4}-\d{2}-\d{2}$/.test(rawEventDate) ? rawEventDate : null;

        const rawStatus = String(row.Status || 'Pending').trim();
        const status =
          validStatuses.find((s) => s.toLowerCase() === rawStatus.toLowerCase()) || 'Pending';

        let parsedItems: any[] = [];
        if (row.Items_JSON) {
          try {
            const candidate = JSON.parse(String(row.Items_JSON));
            if (Array.isArray(candidate)) parsedItems = candidate;
          } catch {
            parsedItems = [];
          }
        }

        if (parsedItems.length === 0) {
          const summaryText = String(row.Items_Summary || row.Items || 'Custom Floral Order').trim();
          const fallbackTotal = Number(row.Total_Amount || row.Total || 0);
          parsedItems = [
            {
              product_id: '',
              name: summaryText,
              type_name: '',
              color: '',
              photo_url: '',
              price: fallbackTotal,
              qty: 1,
            },
          ];
        }

        const totalAmount =
          Number(row.Total_Amount ?? row.Total) ||
          parsedItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 1), 0);

        const existingId = String(row.Order_ID || '').trim();
        const existingMatch = existingId ? orders.find((o) => o.id === existingId) : null;

        if (existingMatch) {
          const { error } = await supabase
            .from('orders')
            .update({
              customer_name: customerName,
              customer_phone: customerPhone,
              delivery_address: deliveryAddress,
              event_date: eventDate,
              items: parsedItems,
              total_amount: totalAmount,
              status,
            })
            .eq('id', existingId);
          if (!error) updatedCount++;
        } else {
          const { error } = await supabase.from('orders').insert({
            customer_name: customerName,
            customer_phone: customerPhone,
            delivery_address: deliveryAddress,
            event_date: eventDate,
            items: parsedItems,
            total_amount: totalAmount,
            status,
          });
          if (!error) insertedCount++;
        }
      }

      await fetchAdminData();
      alert(
        `Excel import complete!\n• New orders added: ${insertedCount}\n• Existing orders updated: ${updatedCount}`
      );
    } catch (err: any) {
      alert('Error importing Excel file: ' + err.message);
    }
    setImportingExcel(false);
    e.target.value = '';
  };

  // --- Bill Builder Helpers ---
  const addItemToBill = () => {
    if (!selectedBillProductId) return;
    const prod = products.find((p) => p.id === selectedBillProductId);
    if (!prod) return;

    const metaParts = [prod.product_types?.name, prod.color].filter(Boolean);

    setBillItems((prev) => {
      const existing = prev.find((i) => i.product_id === prod.id);
      if (existing) {
        return prev.map((i) =>
          i.product_id === prod.id ? { ...i, qty: i.qty + selectedBillQty } : i
        );
      }
      return [
        ...prev,
        {
          product_id: prod.id,
          name: prod.name,
          type_name: metaParts.join(' • ') || prod.categories?.name || '',
          color: prod.color || '',
          photo_url: prod.photo_url || '',
          price: Number(prod.price),
          qty: selectedBillQty,
        },
      ];
    });
    setSelectedBillProductId('');
    setSelectedBillQty(1);
  };

  const removeBillItem = (productId: string) => {
    setBillItems((prev) => prev.filter((i) => i.product_id !== productId));
  };

  const billTotal = billItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleSubmitBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (billItems.length === 0) return alert('Please add at least one item to the bill.');

    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .insert({
        customer_name: billCustomer.name.trim(),
        customer_phone: billCustomer.phone.trim(),
        delivery_address: billCustomer.address.trim(),
        event_date: billCustomer.event_date || null,
        items: billItems,
        total_amount: billTotal,
        status: 'Pending',
      })
      .select()
      .single();

    setLoading(false);

    if (error) {
      alert('Error creating bill: ' + error.message);
      return;
    }

    setBillCustomer({ name: '', phone: '', address: '', event_date: '' });
    setBillItems([]);
    await fetchAdminData();
    setActiveInvoice(data);
  };

  const resolveItemPhoto = (item: any) => {
    if (item.photo_url) return item.photo_url;
    const match = products.find((p) => p.id === item.product_id || p.name === item.name);
    return match?.photo_url || '';
  };

  // --- Generate High-Res Photo Invoice PNG & Download Automatically ---
  const loadImageSafe = (url: string): Promise<HTMLImageElement | null> =>
    new Promise((resolve) => {
      if (!url) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });

  const generateAndDownloadInvoicePng = async (order: any, statusLabel: string) => {
    const storeName = siteSettings?.store_name || 'Sree Poola Jada';
    const orderRef = order.order_number || order.id.slice(0, 8).toUpperCase();
    const items = order.items || [];

    const canvas = document.createElement('canvas');
    const width = 900;
    const rowHeight = 110;
    const headerHeight = 295;
    const footerHeight = 150;
    const height = headerHeight + Math.max(1, items.length) * rowHeight + footerHeight;

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    ctx.fillStyle = '#4c0519';
    ctx.fillRect(13, 13, width - 26, 135);

    const logoImg = await loadImageSafe(siteSettings?.logo_url || '');
    let textStartX = 40;
    if (logoImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(82, 78, 44, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.clip();
      ctx.drawImage(logoImg, 38, 34, 88, 88);
      ctx.restore();
      textStartX = 148;
    }

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(storeName, textStartX, 72);

    ctx.fillStyle = '#fef3c7';
    ctx.font = '15px sans-serif';
    ctx.fillText('Bridal & Traditional Floral Creations • Official Photo Invoice', textStartX, 98);

    const contactLine = [
      siteSettings?.store_address ? `Address: ${siteSettings.store_address}` : '',
      siteSettings?.store_phone ? `Phone: ${siteSettings.store_phone}` : '',
    ]
      .filter(Boolean)
      .join('  |  ');
    if (contactLine) {
      ctx.font = '13px sans-serif';
      ctx.fillStyle = '#fcd34d';
      ctx.fillText(contactLine.slice(0, 88), textStartX, 122);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fcd34d';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`INVOICE #${orderRef}`, width - 38, 62);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(statusLabel.toUpperCase(), width - 38, 92);

    ctx.fillStyle = '#fde68a';
    ctx.font = '13px sans-serif';
    ctx.fillText(new Date(order.created_at).toLocaleDateString('en-IN'), width - 38, 118);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(32, 165, width - 64, 102);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(32, 165, width - 64, 102);

    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('BILLED TO:', 48, 190);

    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`${order.customer_name}  (${order.customer_phone})`, 48, 215);

    ctx.fillStyle = '#44403c';
    ctx.font = '14px sans-serif';
    ctx.fillText(`Delivery Address: ${order.delivery_address || '-'}`, 48, 240);
    if (order.event_date) {
      ctx.fillStyle = '#881337';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`Event Date: ${order.event_date}`, 48, 260);
    }

    let y = headerHeight;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(32, y - 24, width - 64, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('PHOTO', 48, y - 5);
    ctx.fillText('ITEM DESCRIPTION', 155, y - 5);
    ctx.fillText('QTY', 600, y - 5);
    ctx.textAlign = 'right';
    ctx.fillText('AMOUNT', width - 48, y - 5);
    ctx.textAlign = 'left';

    y += 14;

    for (const item of items) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(32, y, width - 64, rowHeight - 10);
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1;
      ctx.strokeRect(32, y, width - 64, rowHeight - 10);

      const photoUrl = resolveItemPhoto(item);
      const itemImg = await loadImageSafe(photoUrl);
      if (itemImg) {
        ctx.drawImage(itemImg, 44, y + 10, 80, 80);
      } else {
        ctx.fillStyle = '#f5f5f4';
        ctx.fillRect(44, y + 10, 80, 80);
      }

      ctx.fillStyle = '#1c1917';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(item.name, 145, y + 42);

      if (item.type_name) {
        ctx.fillStyle = '#57534e';
        ctx.font = '14px sans-serif';
        ctx.fillText(item.type_name, 145, y + 66);
      }

      ctx.fillStyle = '#1c1917';
      ctx.font = '15px sans-serif';
      ctx.fillText(`₹${item.price} × ${item.qty}`, 590, y + 54);

      ctx.textAlign = 'right';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillStyle = '#881337';
      ctx.fillText(`₹${Number(item.price) * Number(item.qty)}`, width - 48, y + 54);
      ctx.textAlign = 'left';

      y += rowHeight;
    }

    y += 12;
    ctx.fillStyle = '#4c0519';
    ctx.fillRect(width - 340, y, 308, 62);
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('GRAND TOTAL', width - 320, y + 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`₹${order.total_amount}`, width - 48, y + 48);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#78350f';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(`Thank you for choosing ${storeName}!`, 36, y + 40);

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `Invoice-${orderRef}-${statusLabel}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Open Customer's WhatsApp Chat Automatically with Pre-filled Message ---
  const openCustomerWhatsAppApp = (order: any, statusLabel: string) => {
    const storeName = siteSettings?.store_name || 'Sree Poola Jada';
    const orderRef = order.order_number || order.id.slice(0, 8).toUpperCase();
    const shopLocationLink =
      siteSettings?.map_url?.trim() ||
      (siteSettings?.store_address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteSettings.store_address)}`
        : '');

    const statusNotes: Record<string, string> = {
      Pending: `⏳ *Order Received (Pending Review)* — We have received your order (#${orderRef}) and will confirm availability shortly.`,
      Confirmed: `✅ *Order Confirmed & Invoice Attached!* — Your floral order (#${orderRef}) is confirmed. Please find your official photo invoice attached.`,
      Dispatched: `🚚 *Order Dispatched / Out for Delivery!* — Your order (#${orderRef}) is on the way to your address.`,
      Delivered: `🎉 *Order Delivered!* — Your order (#${orderRef}) has been delivered. Wishing you an auspicious celebration!`,
      Cancelled: `❌ *Order Cancelled* — Your order (#${orderRef}) has been cancelled. Contact us if you need any assistance.`,
    };

    const itemLines = (order.items || [])
      .map(
        (item: any, idx: number) =>
          `${idx + 1}. *${item.name}*${item.type_name ? ` (${item.type_name})` : ''} — ${item.qty} × ₹${item.price} = ₹${Number(item.price) * Number(item.qty)}`
      )
      .join('\n');

    const message = [
      `🌸 *${storeName}* 🌸`,
      statusNotes[statusLabel] || `*Order Status: ${statusLabel}*`,
      `--------------------------------`,
      `*Invoice / Order #:* ${orderRef}`,
      `*Customer:* ${order.customer_name}`,
      order.event_date ? `*Event Date:* ${order.event_date}` : null,
      `*Delivery Address:* ${order.delivery_address}`,
      `--------------------------------`,
      `*Items:*`,
      itemLines,
      `--------------------------------`,
      `*Grand Total: ₹${order.total_amount}*`,
      siteSettings?.store_address ? `\n📍 *Shop:* ${siteSettings.store_address}` : null,
      siteSettings?.store_phone ? `📞 *Contact:* ${siteSettings.store_phone}` : null,
      shopLocationLink ? `🗺️ *Google Maps:* ${shopLocationLink}` : null,
      `\n_(Please attach the downloaded Invoice-${orderRef}-${statusLabel}.png image before sending)_`,
    ]
      .filter(Boolean)
      .join('\n');

    const digits = (order.customer_phone || '').replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;

    window.open(waUrl, '_blank');
  };

  const updateOrderStatus = async (id: string, status: string, openWhatsApp = true) => {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      alert('Error updating status: ' + error.message);
      return;
    }

    if (activeInvoice && activeInvoice.id === id && data) {
      setActiveInvoice(data);
    }
    await fetchAdminData();

    if (openWhatsApp && data) {
      await generateAndDownloadInvoicePng(data, status);
      openCustomerWhatsAppApp(data, status);
    }
  };

  const handleConfirmAndShareWhatsApp = async (order: any) => {
    const nextStatus = order.status === 'Pending' ? 'Confirmed' : order.status;
    await updateOrderStatus(order.id, nextStatus, true);
  };

  const getStatusBadgeClasses = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300';
      case 'Dispatched':
        return 'bg-blue-50 text-blue-800 border-blue-300';
      case 'Delivered':
        return 'bg-purple-50 text-purple-800 border-purple-300';
      case 'Cancelled':
        return 'bg-red-50 text-red-700 border-red-300';
      default:
        return 'bg-amber-50 text-amber-900 border-amber-300';
    }
  };

  if (!session) {
    return (
      <div className="max-w-sm mx-auto mt-20 bg-white p-6 rounded-2xl border shadow-sm">
        <h1 className="text-xl font-bold text-rose-900 mb-4">Sree Poola Jada Admin</h1>
        <form onSubmit={handleLogin} className="space-y-3">
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-2.5 rounded-lg"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-2.5 rounded-lg"
            required
          />
          <button className="w-full bg-rose-900 text-white py-2.5 rounded-lg font-semibold">
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-10">
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-invoice,
          #printable-invoice * {
            visibility: visible;
          }
          #printable-invoice {
            position: fixed;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Top Admin Header with Round Logo */}
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-amber-200 shadow-xs">
        <div className="flex items-center gap-3">
          {siteSettings?.logo_url && (
            <div className="h-12 w-12 aspect-square rounded-full overflow-hidden border-2 border-amber-500 shrink-0">
              <img
                src={siteSettings.logo_url}
                alt="Store Logo"
                className="h-full w-full object-cover rounded-full"
              />
            </div>
          )}
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-rose-950">Admin Control Panel</h1>
            <p className="text-xs text-stone-500">Manage catalog, social links, categories, orders &amp; invoices</p>
          </div>
        </div>
        <button
          onClick={() => {
            supabase.auth.signOut();
            setSession(null);
          }}
          className="text-sm bg-white border border-stone-300 px-4 py-2 rounded-lg hover:bg-stone-100"
        >
          Logout
        </button>
      </div>

      {/* Store Address, Phone, Google Maps & Social Media Links (Header) */}
      <section className="bg-white p-6 rounded-2xl border border-amber-300 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="font-bold text-lg text-rose-950 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-rose-800" />
              Shop Address, Location &amp; Social Media Links (Header)
            </h2>
            <p className="text-xs text-stone-500">
              Address, phone, Google Maps, Instagram, Facebook, YouTube &amp; WhatsApp icons appear in the website header.
            </p>
          </div>
          {(storeAddress || mapUrl) && (
            <a
              href={
                mapUrl.trim() ||
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(storeAddress)}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-rose-900 underline"
            >
              Test Map Link ↗
            </a>
          )}
        </div>

        <form onSubmit={handleSaveStoreLocation} className="space-y-4">
          <div className="grid md:grid-cols-12 gap-3">
            <div className="md:col-span-5">
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Shop Address *
              </label>
              <input
                placeholder="e.g. Balaji Layout, Gajularamaram, Hyderabad"
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                className="w-full border p-2.5 rounded-lg text-sm"
                required
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Shop Phone Number
              </label>
              <input
                placeholder="e.g. +91 98765 43210"
                value={storePhone}
                onChange={(e) => setStorePhone(e.target.value)}
                className="w-full border p-2.5 rounded-lg text-sm"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Google Maps Link (Optional)
              </label>
              <input
                placeholder="https://maps.app.goo.gl/..."
                value={mapUrl}
                onChange={(e) => setMapUrl(e.target.value)}
                className="w-full border p-2.5 rounded-lg text-sm"
              />
            </div>
          </div>

          {/* Social Media URL Inputs */}
          <div className="pt-3 border-t border-amber-200/80 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-stone-700">Instagram URL</label>
                {instagramUrl.trim() && (
                  <a
                    href={instagramUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-pink-700 hover:underline"
                  >
                    Open ↗
                  </a>
                )}
              </div>
              <input
                type="url"
                placeholder="https://instagram.com/sreepoolajada"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                className="w-full border p-2.5 rounded-lg text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-stone-700">Facebook URL</label>
                {facebookUrl.trim() && (
                  <a
                    href={facebookUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-blue-700 hover:underline"
                  >
                    Open ↗
                  </a>
                )}
              </div>
              <input
                type="url"
                placeholder="https://facebook.com/sreepoolajada"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                className="w-full border p-2.5 rounded-lg text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-stone-700">YouTube URL</label>
                {youtubeUrl.trim() && (
                  <a
                    href={youtubeUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-red-700 hover:underline"
                  >
                    Open ↗
                  </a>
                )}
              </div>
              <input
                type="url"
                placeholder="https://youtube.com/@sreepoolajada"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                className="w-full border p-2.5 rounded-lg text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-stone-700">WhatsApp Link</label>
                {whatsappUrl.trim() && (
                  <a
                    href={whatsappUrl.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-emerald-700 hover:underline"
                  >
                    Open ↗
                  </a>
                )}
              </div>
              <input
                type="url"
                placeholder="https://wa.me/919876543210"
                value={whatsappUrl}
                onChange={(e) => setWhatsappUrl(e.target.value)}
                className="w-full border p-2.5 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-rose-900 text-white py-2.5 px-6 rounded-lg text-sm font-semibold hover:bg-rose-950 transition"
            >
              {loading ? 'Saving...' : 'Save Header & Social Links'}
            </button>
          </div>
        </form>
      </section>

      {/* Brand Logo Uploader + Manage Categories (Add/Edit) + Manage Filter Types (Add/Edit) */}
      <div className="grid md:grid-cols-3 gap-6 items-start">
        <form onSubmit={handleUpdateLogo} className="bg-white p-5 rounded-2xl border shadow-sm space-y-3">
          <h2 className="font-bold text-rose-900">1. Brand Logo (Round)</h2>
          {siteSettings?.logo_url && (
            <div className="flex items-center gap-3">
              <div className="h-16 w-16 aspect-square rounded-full overflow-hidden border-2 border-amber-400 shadow-xs shrink-0">
                <img
                  src={siteSettings.logo_url}
                  alt="Current Logo"
                  className="h-full w-full object-cover rounded-full"
                />
              </div>
              <span className="text-xs text-stone-500">Circular logo preview</span>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const { file, error } = validateImageFile(e.target.files?.[0] || null, setLogoError);
              setLogoFile(file);
              if (!file) e.target.value = '';
              if (error) alert(error);
            }}
            className="text-sm w-full"
          />
          {logoError && <p className="text-xs text-red-600 font-medium">{logoError}</p>}
          <button
            disabled={loading}
            className="w-full bg-amber-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-amber-700"
          >
            Update Logo
          </button>
        </form>

        {/* 2. Manage Categories (Add + Edit + Delete) */}
        <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
          <form onSubmit={handleAddCategory} className="space-y-3">
            <h2 className="font-bold text-rose-900">2. Manage Categories ({categories.length})</h2>
            <input
              placeholder="e.g. Poola Jada, Poola Dandalu, Addutera"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="w-full border p-2.5 rounded-lg text-sm"
              required
            />
            <button className="w-full bg-rose-900 text-white py-2 rounded-lg text-sm font-semibold hover:bg-rose-950">
              + Add Category
            </button>
          </form>

          {categories.length > 0 && (
            <div className="pt-3 border-t border-stone-200 space-y-2 max-h-60 overflow-y-auto">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Existing Categories (Edit updates site-wide)
              </p>
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-2 rounded-lg border border-stone-200 bg-stone-50/70 flex items-center justify-between gap-2"
                >
                  {editingCatId === cat.id ? (
                    <div className="flex-1 flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editingCatName}
                        onChange={(e) => setEditingCatName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleUpdateCategory(cat.id);
                          }
                        }}
                        className="flex-1 border border-amber-400 bg-white px-2 py-1 rounded text-xs font-medium"
                        autoFocus
                      />
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => handleUpdateCategory(cat.id)}
                        className="px-2 py-1 rounded bg-emerald-700 text-white text-[11px] font-semibold hover:bg-emerald-800"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCatId(null)}
                        className="p-1 rounded hover:bg-stone-200 text-stone-600"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="text-xs font-semibold text-stone-800 truncate">
                        {cat.name}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditCategory(cat)}
                          className="p-1 rounded hover:bg-amber-100 text-stone-700"
                          title="Edit Category Name"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          className="p-1 rounded hover:bg-red-100 text-red-600"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Manage Filter Types (Add + Edit + Delete) */}
        <div className="bg-white p-5 rounded-2xl border shadow-sm space-y-4">
          <form onSubmit={handleAddType} className="space-y-3">
            <h2 className="font-bold text-rose-900">3. Manage Filter Types ({types.length})</h2>
            <select
              value={newType.category_id}
              onChange={(e) => setNewType({ ...newType, category_id: e.target.value })}
              className="w-full border p-2.5 rounded-lg text-sm bg-white"
              required
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              placeholder="e.g. Bridal, Muhurtham, Reception"
              value={newType.name}
              onChange={(e) => setNewType({ ...newType, name: e.target.value })}
              className="w-full border p-2.5 rounded-lg text-sm"
              required
            />
            <button className="w-full bg-rose-900 text-white py-2 rounded-lg text-sm font-semibold hover:bg-rose-950">
              + Add Type
            </button>
          </form>

          {types.length > 0 && (
            <div className="pt-3 border-t border-stone-200 space-y-2 max-h-60 overflow-y-auto">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Existing Filter Types (Edit updates site-wide)
              </p>
              {types.map((t) => (
                <div
                  key={t.id}
                  className="p-2 rounded-lg border border-stone-200 bg-stone-50/70 space-y-1.5"
                >
                  {editingTypeId === t.id ? (
                    <div className="space-y-1.5">
                      <select
                        value={editingTypeForm.category_id}
                        onChange={(e) =>
                          setEditingTypeForm({ ...editingTypeForm, category_id: e.target.value })
                        }
                        className="w-full border border-amber-400 bg-white px-2 py-1 rounded text-xs"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={editingTypeForm.name}
                          onChange={(e) =>
                            setEditingTypeForm({ ...editingTypeForm, name: e.target.value })
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleUpdateType(t.id);
                            }
                          }}
                          className="flex-1 border border-amber-400 bg-white px-2 py-1 rounded text-xs font-medium"
                          autoFocus
                        />
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => handleUpdateType(t.id)}
                          className="px-2 py-1 rounded bg-emerald-700 text-white text-[11px] font-semibold hover:bg-emerald-800"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTypeId(null)}
                          className="p-1 rounded hover:bg-stone-200 text-stone-600"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-stone-800 block truncate">
                          {t.name}
                        </span>
                        <span className="text-[10px] text-rose-800 font-medium">
                          {t.categories?.name ||
                            categories.find((c) => c.id === t.category_id)?.name ||
                            'Unassigned'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditType(t)}
                          className="p-1 rounded hover:bg-amber-100 text-stone-700"
                          title="Edit Filter Type"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteType(t)}
                          className="p-1 rounded hover:bg-red-100 text-red-600"
                          title="Delete Filter Type"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 4. ADD MULTIPLE FLORAL ITEMS AT ONCE & PUBLISH TOGETHER */}
      <section className="bg-white p-6 rounded-2xl border-2 border-amber-400 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200 pb-3">
          <div>
            <h2 className="font-bold text-lg text-rose-950">
              4. Add &amp; Publish Floral Items ({productDrafts.length}{' '}
              {productDrafts.length === 1 ? 'Item' : 'Items'} Ready)
            </h2>
            <p className="text-xs text-stone-500">
              Add one item or queue multiple items at the same time and publish them all together.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={bulkPhotosInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleSelectMultiplePhotos}
              className="hidden"
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => bulkPhotosInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-400 bg-amber-50 hover:bg-amber-100 text-rose-950 text-xs font-bold transition"
            >
              <Images className="w-4 h-4 text-rose-800" />
              + Select Multiple Photos at Once
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={handleAddAnotherDraft}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-900 hover:bg-rose-950 text-amber-100 text-xs font-bold transition"
            >
              <Plus className="w-4 h-4" />
              Add Another Item
            </button>
          </div>
        </div>

        <form onSubmit={handlePublishMultipleProducts} className="space-y-6">
          {productDrafts.map((draft, index) => (
            <div
              key={draft.tempId}
              className="p-5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 space-y-4 relative"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/80 pb-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-950">
                  <span className="w-6 h-6 rounded-full bg-rose-900 text-amber-200 flex items-center justify-center text-xs">
                    {index + 1}
                  </span>
                  Item #{index + 1} {draft.name ? `— ${draft.name}` : ''}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleDuplicateDraft(draft)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 text-xs font-semibold"
                    title="Duplicate details to a new item"
                  >
                    <Copy className="w-3.5 h-3.5" /> Duplicate
                  </button>

                  {productDrafts.length > 1 && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleRemoveDraft(draft.tempId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Category *
                  </label>
                  <select
                    value={draft.category_id}
                    onChange={(e) =>
                      updateDraft(draft.tempId, {
                        category_id: e.target.value,
                        type_id: '',
                      })
                    }
                    className="w-full border border-stone-300 p-2.5 rounded-lg text-sm bg-white"
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Filter Type
                  </label>
                  <select
                    value={draft.type_id}
                    onChange={(e) => updateDraft(draft.tempId, { type_id: e.target.value })}
                    className="w-full border border-stone-300 p-2.5 rounded-lg text-sm bg-white"
                  >
                    <option value="">Select Type (Optional)</option>
                    {types
                      .filter((t) => t.category_id === draft.category_id)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Colours (Multi-Select with Sample Swatches)
                  </label>
                  <ColourMultiSelect
                    selectedColours={draft.colors}
                    onChange={(colors) => updateDraft(draft.tempId, { colors })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Design Name *
                  </label>
                  <input
                    placeholder="e.g. Bridal Rose & Jasmine Poola Jada"
                    value={draft.name}
                    onChange={(e) => updateDraft(draft.tempId, { name: e.target.value })}
                    className="w-full border border-stone-300 p-2.5 rounded-lg text-sm bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="2500"
                    value={draft.price}
                    onChange={(e) => updateDraft(draft.tempId, { price: e.target.value })}
                    className="w-full border border-stone-300 p-2.5 rounded-lg text-sm bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Product Photo (Max 10 MB) *
                  </label>
                  <div className="flex items-center gap-2.5">
                    {draft.previewUrl && (
                      <img
                        src={draft.previewUrl}
                        alt="Preview"
                        className="w-11 h-11 rounded-lg object-cover border border-amber-400 shrink-0 bg-white"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        handleDraftFileChange(draft.tempId, e.target.files?.[0] || null);
                      }}
                      className="w-full border border-stone-300 p-2 rounded-lg text-sm bg-white"
                    />
                  </div>
                  {draft.imageError && (
                    <p className="text-xs text-red-600 mt-1 font-medium">{draft.imageError}</p>
                  )}
                </div>
              </div>

              <div className="bg-white border border-amber-300 rounded-xl p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-950 mb-2">
                  List Under Signature Floral Collections:
                </p>
                <div className="flex flex-wrap gap-6">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-stone-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.is_best_seller}
                      onChange={(e) =>
                        updateDraft(draft.tempId, { is_best_seller: e.target.checked })
                      }
                      className="w-4 h-4 rounded border-amber-400 text-rose-900 focus:ring-rose-800"
                    />
                    <span>★ Best Seller</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-stone-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.is_trending}
                      onChange={(e) =>
                        updateDraft(draft.tempId, { is_trending: e.target.checked })
                      }
                      className="w-4 h-4 rounded border-amber-400 text-orange-600 focus:ring-orange-500"
                    />
                    <span>🔥 Trending Now</span>
                  </label>

                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-stone-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.is_new_arrival}
                      onChange={(e) =>
                        updateDraft(draft.tempId, { is_new_arrival: e.target.checked })
                      }
                      className="w-4 h-4 rounded border-amber-400 text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>✨ New Arrivals</span>
                  </label>
                </div>
              </div>
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-200">
            <button
              type="button"
              disabled={loading}
              onClick={handleAddAnotherDraft}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-rose-900 text-rose-950 hover:bg-rose-50 text-xs font-bold transition"
            >
              <Plus className="w-4 h-4" />
              Add Another Item (#{productDrafts.length + 1})
            </button>

            <div className="flex items-center gap-3">
              {publishProgress && (
                <span className="text-xs font-semibold text-rose-900 animate-pulse">
                  {publishProgress}
                </span>
              )}
              <button
                type="submit"
                disabled={loading}
                className="bg-emerald-700 hover:bg-emerald-800 text-white px-7 py-3 rounded-xl font-bold text-sm shadow-md transition disabled:opacity-50"
              >
                {loading
                  ? 'Publishing...'
                  : productDrafts.length === 1
                  ? '+ Publish Item to Store'
                  : `+ Publish All ${productDrafts.length} Items to Store`}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* 5. Manage Existing Store Items WITH SINGLE-LINE CHECKBOXES ON EVERY CARD */}
      <section className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2">
          <h2 className="font-bold text-lg text-rose-950">
            5. Catalog Items ({products.length})
          </h2>
          <p className="text-xs text-stone-500">
            Check or uncheck Best Seller, Trending Now, or New Arrivals directly on any item card.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((prod) => {
            const itemColors = prod.color
              ? String(prod.color)
                  .split(',')
                  .map((c: string) => c.trim())
                  .filter(Boolean)
              : [];
            const isSavingCard = Boolean(togglingProductIds[prod.id]);

            return (
              <div
                key={prod.id}
                className="border border-stone-200 rounded-xl p-3.5 flex flex-col justify-between gap-3 bg-white hover:border-amber-300 transition"
              >
                <div className="flex gap-3 items-start justify-between">
                  <div className="flex gap-3 min-w-0">
                    <img
                      src={prod.photo_url}
                      alt={prod.name}
                      className="w-16 h-16 rounded-lg object-cover bg-stone-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-stone-900 truncate">{prod.name}</h3>
                      <p className="text-xs text-stone-500">
                        {prod.categories?.name}{' '}
                        {prod.product_types?.name ? `• ${prod.product_types.name}` : ''}
                      </p>
                      <p className="text-sm font-bold text-rose-900 mt-0.5">₹{prod.price}</p>

                      {itemColors.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {itemColors.map((col: string) => (
                            <span
                              key={col}
                              className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-stone-700"
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-stone-400"
                                style={{ backgroundColor: getColourHex(col) }}
                              />
                              {col}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      onClick={() => openEditModal(prod)}
                      className="p-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-stone-700"
                      title="Edit Item"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(prod.id)}
                      className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                      title="Delete Item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Single-Line Compact Checkboxes on Item Card */}
                <div className="pt-2 border-t border-amber-200/80 bg-amber-50/60 -mx-3.5 -mb-3.5 px-2.5 py-2 rounded-b-xl">
                  <div className="flex items-center justify-between gap-1.5 flex-nowrap overflow-x-auto">
                    <label className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-950 cursor-pointer select-none whitespace-nowrap shrink-0">
                      <input
                        type="checkbox"
                        checked={Boolean(prod.is_best_seller)}
                        disabled={isSavingCard}
                        onChange={(e) =>
                          handleToggleCatalogFlag(prod.id, 'is_best_seller', e.target.checked)
                        }
                        className="w-3 h-3 rounded border-amber-400 text-rose-900 focus:ring-rose-800 cursor-pointer"
                      />
                      <span>★ Best Seller</span>
                    </label>

                    <label className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-950 cursor-pointer select-none whitespace-nowrap shrink-0">
                      <input
                        type="checkbox"
                        checked={Boolean(prod.is_trending)}
                        disabled={isSavingCard}
                        onChange={(e) =>
                          handleToggleCatalogFlag(prod.id, 'is_trending', e.target.checked)
                        }
                        className="w-3 h-3 rounded border-amber-400 text-orange-600 focus:ring-orange-500 cursor-pointer"
                      />
                      <span>🔥 Trending Now</span>
                    </label>

                    <label className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-950 cursor-pointer select-none whitespace-nowrap shrink-0">
                      <input
                        type="checkbox"
                        checked={Boolean(prod.is_new_arrival)}
                        disabled={isSavingCard}
                        onChange={(e) =>
                          handleToggleCatalogFlag(prod.id, 'is_new_arrival', e.target.checked)
                        }
                        className="w-3 h-3 rounded border-amber-400 text-emerald-700 focus:ring-emerald-600 cursor-pointer"
                      />
                      <span>✨ New Arrivals</span>
                    </label>
                  </div>
                  {isSavingCard && (
                    <p className="text-[9px] font-semibold text-rose-800 mt-0.5 leading-none">
                      Updating...
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Edit Product Modal WITH MULTI-SELECT COLOUR SWATCHES & CHECKBOXES */}
      {editingProduct && (
        <div
          onClick={() => setEditingProduct(null)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[92vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-lg text-rose-950">Edit Floral Item</h3>
              <button onClick={() => setEditingProduct(null)} className="p-1 hover:bg-stone-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProduct} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Category</label>
                  <select
                    value={editForm.category_id}
                    onChange={(e) =>
                      setEditForm({ ...editForm, category_id: e.target.value, type_id: '' })
                    }
                    className="w-full border border-stone-300 p-2 rounded-lg text-sm bg-white"
                    required
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Type</label>
                  <select
                    value={editForm.type_id}
                    onChange={(e) => setEditForm({ ...editForm, type_id: e.target.value })}
                    className="w-full border border-stone-300 p-2 rounded-lg text-sm bg-white"
                  >
                    <option value="">None</option>
                    {types
                      .filter((t) => t.category_id === editForm.category_id)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Design Name</label>
                  <input
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full border border-stone-300 p-2 rounded-lg text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                    className="w-full border border-stone-300 p-2 rounded-lg text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Colours (Multi-Select with Sample Swatches)
                </label>
                <ColourMultiSelect
                  selectedColours={editForm.colors}
                  onChange={(colors) => setEditForm({ ...editForm, colors })}
                />
              </div>

              <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 space-y-2">
                <p className="text-xs font-bold uppercase text-rose-950">
                  Signature Floral Collections
                </p>
                <div className="flex flex-wrap gap-4">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.is_best_seller}
                      onChange={(e) =>
                        setEditForm({ ...editForm, is_best_seller: e.target.checked })
                      }
                      className="w-4 h-4 rounded text-rose-900"
                    />
                    <span>★ Best Seller</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.is_trending}
                      onChange={(e) =>
                        setEditForm({ ...editForm, is_trending: e.target.checked })
                      }
                      className="w-4 h-4 rounded text-orange-600"
                    />
                    <span>🔥 Trending Now</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editForm.is_new_arrival}
                      onChange={(e) =>
                        setEditForm({ ...editForm, is_new_arrival: e.target.checked })
                      }
                      className="w-4 h-4 rounded text-emerald-700"
                    />
                    <span>✨ New Arrivals</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Replace Photo (Optional, Max 10 MB)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const { file, error } = validateImageFile(
                      e.target.files?.[0] || null,
                      setEditImageError
                    );
                    setEditFile(file);
                    if (!file) e.target.value = '';
                    if (error) alert(error);
                  }}
                  className="w-full border border-stone-300 p-2 rounded-lg text-sm"
                />
                {editImageError && <p className="text-xs text-red-600 mt-1">{editImageError}</p>}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 rounded-lg border text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-lg bg-rose-900 text-white text-sm font-semibold hover:bg-rose-950"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Manual Bill / Invoice Builder */}
      <section className="bg-white p-6 rounded-2xl border border-amber-300 shadow-sm space-y-4">
        <h2 className="font-bold text-lg text-rose-950 border-b pb-2 flex items-center gap-2">
          <FileText className="w-5 h-5 text-rose-800" />
          6. Create Manual Customer Bill / Invoice
        </h2>

        <form onSubmit={handleSubmitBill} className="space-y-4">
          <div className="grid md:grid-cols-4 gap-3">
            <input
              placeholder="Customer Name *"
              value={billCustomer.name}
              onChange={(e) => setBillCustomer({ ...billCustomer, name: e.target.value })}
              className="border p-2.5 rounded-lg text-sm"
              required
            />
            <input
              placeholder="Customer Phone *"
              value={billCustomer.phone}
              onChange={(e) => setBillCustomer({ ...billCustomer, phone: e.target.value })}
              className="border p-2.5 rounded-lg text-sm"
              required
            />
            <input
              type="date"
              value={billCustomer.event_date}
              onChange={(e) => setBillCustomer({ ...billCustomer, event_date: e.target.value })}
              className="border p-2.5 rounded-lg text-sm"
            />
            <input
              placeholder="Delivery Address *"
              value={billCustomer.address}
              onChange={(e) => setBillCustomer({ ...billCustomer, address: e.target.value })}
              className="border p-2.5 rounded-lg text-sm"
              required
            />
          </div>

          <div className="flex flex-wrap gap-2 items-center bg-amber-50/70 p-3 rounded-xl border border-amber-200">
            <select
              value={selectedBillProductId}
              onChange={(e) => setSelectedBillProductId(e.target.value)}
              className="flex-1 min-w-[200px] border p-2.5 rounded-lg text-sm bg-white"
            >
              <option value="">Select Product to Add...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ₹{p.price}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={selectedBillQty}
              onChange={(e) => setSelectedBillQty(Math.max(1, Number(e.target.value)))}
              className="w-20 border p-2.5 rounded-lg text-sm"
            />
            <button
              type="button"
              onClick={addItemToBill}
              className="bg-amber-600 text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-amber-700 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Item
            </button>
          </div>

          {billItems.length > 0 && (
            <div className="border rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-stone-100 text-left text-xs uppercase">
                  <tr>
                    <th className="p-2.5">Item</th>
                    <th className="p-2.5">Price</th>
                    <th className="p-2.5">Qty</th>
                    <th className="p-2.5">Subtotal</th>
                    <th className="p-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {billItems.map((item) => (
                    <tr key={item.product_id} className="border-t">
                      <td className="p-2.5 font-medium">{item.name}</td>
                      <td className="p-2.5">₹{item.price}</td>
                      <td className="p-2.5">{item.qty}</td>
                      <td className="p-2.5 font-bold">₹{item.price * item.qty}</td>
                      <td className="p-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => removeBillItem(item.product_id)}
                          className="text-red-600 hover:underline text-xs"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="p-3 bg-rose-50 flex justify-between items-center font-bold text-rose-950">
                <span>Bill Total: ₹{billTotal}</span>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-rose-900 text-white px-5 py-2 rounded-lg text-sm hover:bg-rose-950"
                >
                  Generate Invoice
                </button>
              </div>
            </div>
          )}
        </form>
      </section>

      {/* 7. Customer Orders, Excel Import/Export & WhatsApp Photo Invoices */}
      <section className="bg-white p-6 rounded-2xl border shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <h2 className="font-bold text-lg text-rose-950 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
            7. Customer Orders &amp; Invoices ({orders.length})
          </h2>

          <div className="flex flex-wrap gap-2">
            <input
              ref={excelImportRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleImportOrdersExcel}
              className="hidden"
            />
            <button
              type="button"
              disabled={importingExcel}
              onClick={() => excelImportRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 text-xs font-semibold hover:bg-stone-50"
            >
              <Upload className="w-4 h-4" />
              {importingExcel ? 'Importing...' : 'Import Excel'}
            </button>
            <button
              type="button"
              onClick={handleExportOrdersExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
            >
              <Download className="w-4 h-4" />
              Export Excel
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="border border-stone-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-stone-900">
                    #{order.order_number || order.id.slice(0, 8).toUpperCase()} — {order.customer_name}
                  </span>
                  <span className="text-xs text-stone-600">({order.customer_phone})</span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadgeClasses(
                      order.status || 'Pending'
                    )}`}
                  >
                    {order.status || 'Pending'}
                  </span>
                </div>
                <p className="text-xs text-stone-600">
                  Address: {order.delivery_address} {order.event_date ? `• Event: ${order.event_date}` : ''}
                </p>
                <p className="text-sm font-bold text-rose-900">Total: ₹{order.total_amount}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={order.status || 'Pending'}
                  onChange={(e) => updateOrderStatus(order.id, e.target.value, true)}
                  className="border border-stone-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <button
                  onClick={() => setActiveInvoice(order)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-rose-950 text-xs font-semibold hover:bg-amber-100"
                >
                  <Printer className="w-3.5 h-3.5" /> View Invoice
                </button>

                <button
                  onClick={() => handleConfirmAndShareWhatsApp(order)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                >
                  <Share2 className="w-3.5 h-3.5" /> WhatsApp Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Printable Invoice Modal */}
      {activeInvoice && (
        <div
          onClick={() => setActiveInvoice(null)}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div
            id="printable-invoice"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 border-2 border-amber-400 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-3">
                {siteSettings?.logo_url && (
                  <img
                    src={siteSettings.logo_url}
                    alt="Logo"
                    className="h-12 w-12 aspect-square rounded-full object-cover border border-amber-400"
                  />
                )}
                <div>
                  <h3 className="font-serif font-bold text-xl text-rose-950">
                    {siteSettings?.store_name || 'Sree Poola Jada'}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Invoice #{activeInvoice.order_number || activeInvoice.id.slice(0, 8).toUpperCase()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveInvoice(null)}
                className="no-print p-1.5 rounded-lg hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-1 bg-amber-50 p-3 rounded-xl border border-amber-200">
              <p>
                <strong>Customer:</strong> {activeInvoice.customer_name} ({activeInvoice.customer_phone})
              </p>
              <p>
                <strong>Address:</strong> {activeInvoice.delivery_address}
              </p>
              {activeInvoice.event_date && (
                <p>
                  <strong>Event Date:</strong> {activeInvoice.event_date}
                </p>
              )}
            </div>

            <table className="w-full text-sm border rounded-xl overflow-hidden">
              <thead className="bg-rose-950 text-amber-100 text-xs">
                <tr>
                  <th className="p-2 text-left">Item</th>
                  <th className="p-2 text-right">Price</th>
                  <th className="p-2 text-right">Qty</th>
                  <th className="p-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {(activeInvoice.items || []).map((item: any, idx: number) => (
                  <tr key={idx} className="border-t">
                    <td className="p-2 font-medium">{item.name}</td>
                    <td className="p-2 text-right">₹{item.price}</td>
                    <td className="p-2 text-right">{item.qty}</td>
                    <td className="p-2 text-right font-bold">₹{item.price * item.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between items-center pt-2 border-t font-bold text-lg text-rose-950">
              <span>Grand Total</span>
              <span>₹{activeInvoice.total_amount}</span>
            </div>

            <div className="no-print flex justify-end gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-semibold hover:bg-stone-50"
              >
                <Printer className="w-4 h-4" /> Print PDF
              </button>
              <button
                onClick={() => handleConfirmAndShareWhatsApp(activeInvoice)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
              >
                <CheckCircle className="w-4 h-4" /> Confirm &amp; Share WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
