'use client';

import { useEffect, useState } from 'react';
import { createClient } from '../../lib/supabase';
import {
  FileText,
  Share2,
  CheckCircle,
  Printer,
  Plus,
  Trash2,
  X,
  MapPin,
} from 'lucide-react';

export default function AdminDashboard() {
  const supabase = createClient();
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Store & Catalog Data
  const [siteSettings, setSiteSettings] = useState<any>(null);
  const [storeAddress, setStoreAddress] = useState('');
  const [mapUrl, setMapUrl] = useState('');

  const [categories, setCategories] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  // Catalog Management Forms
  const [newCatName, setNewCatName] = useState('');
  const [newType, setNewType] = useState({ category_id: '', name: '' });
  const [productForm, setProductForm] = useState({
    category_id: '',
    type_id: '',
    name: '',
    price: '',
  });
  const [productFile, setProductFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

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
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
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
      supabase.from('product_types').select('*, categories(name)'),
      supabase
        .from('products')
        .select('*, categories(name), product_types(name)')
        .order('created_at', { ascending: false }),
      supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);

    if (settings) {
      setSiteSettings(settings);
      setStoreAddress(settings.store_address || '');
      setMapUrl(settings.map_url || '');
    }
    if (cats) setCategories(cats);
    if (pts) setTypes(pts);
    if (prods) setProducts(prods);
    if (ords) setOrders(ords);
  };

  const uploadImage = async (file: File, folder: string) => {
    const fileName = `${folder}/${Date.now()}-${file.name.replace(
      /\s+/g,
      '-'
    )}`;
    const { error } = await supabase.storage
      .from('store-assets')
      .upload(fileName, file);
    if (error) throw error;
    const { data } = supabase.storage
      .from('store-assets')
      .getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleUpdateLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logoFile) return alert('Please choose a logo image first.');
    setLoading(true);
    try {
      const logo_url = await uploadImage(logoFile, 'branding');
      const { error } = await supabase
        .from('site_settings')
        .update({ logo_url })
        .eq('id', 1);
      if (error) throw error;
      setLogoFile(null);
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
        map_url: mapUrl.trim(),
      })
      .eq('id', 1);

    setLoading(false);
    if (error) {
      alert('Error saving shop location: ' + error.message);
    } else {
      await fetchAdminData();
      alert('Shop address & Google Maps location updated in header!');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCatName.trim();
    if (!cleanName) return;
    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const { error } = await supabase
      .from('categories')
      .insert({ name: cleanName, slug });
    if (error) return alert('Error adding category: ' + error.message);
    setNewCatName('');
    await fetchAdminData();
    alert(`Category "${cleanName}" added!`);
  };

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

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productFile) return alert('Please select a product photo.');
    setLoading(true);
    try {
      const photo_url = await uploadImage(productFile, 'products');
      const { error } = await supabase.from('products').insert({
        category_id: productForm.category_id,
        type_id: productForm.type_id || null,
        name: productForm.name.trim(),
        price: parseFloat(productForm.price),
        photo_url,
      });
      if (error) throw error;
      setProductForm({ category_id: '', type_id: '', name: '', price: '' });
      setProductFile(null);
      await fetchAdminData();
      alert('Product published to Sree Poola Jada website!');
    } catch (err: any) {
      alert('Error publishing item: ' + err.message);
    }
    setLoading(false);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete this item from the store?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) alert('Error deleting item: ' + error.message);
    else fetchAdminData();
  };

  // --- Bill Builder Helpers ---
  const addItemToBill = () => {
    if (!selectedBillProductId) return;
    const prod = products.find((p) => p.id === selectedBillProductId);
    if (!prod) return;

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
          type_name: prod.product_types?.name || prod.categories?.name || '',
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

  const billTotal = billItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const handleSubmitBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (billItems.length === 0)
      return alert('Please add at least one item to the bill.');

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

  // --- Invoice Confirmation & WhatsApp Share ---
  const updateOrderStatus = async (id: string, status: string) => {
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
    fetchAdminData();
  };

  const handleConfirmAndShareWhatsApp = async (order: any) => {
    if (order.status === 'Pending') {
      await updateOrderStatus(order.id, 'Confirmed');
    }

    const storeName = siteSettings?.store_name || 'Sree Poola Jada';
    const shopLocationLink =
      siteSettings?.map_url?.trim() ||
      (siteSettings?.store_address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            siteSettings.store_address
          )}`
        : '');

    const itemLines = (order.items || [])
      .map(
        (item: any, idx: number) =>
          `${idx + 1}. *${item.name}*${
            item.type_name ? ` (${item.type_name})` : ''
          } — ${item.qty} × ₹${item.price} = ₹${item.qty * item.price}`
      )
      .join('\n');

    const message = [
      `🌸 *${storeName} — Order Invoice & Confirmation* 🌸`,
      `--------------------------------`,
      `*Invoice / Order #:* ${
        order.order_number || order.id.slice(0, 8).toUpperCase()
      }`,
      `*Customer:* ${order.customer_name}`,
      `*Phone:* ${order.customer_phone}`,
      order.event_date ? `*Event Date:* ${order.event_date}` : null,
      `*Delivery Address:* ${order.delivery_address}`,
      `*Status:* Confirmed ✅`,
      `--------------------------------`,
      `*Order Items:*`,
      itemLines,
      `--------------------------------`,
      `*Grand Total: ₹${order.total_amount}*`,
      siteSettings?.store_address
        ? `\n📍 *Shop Address:* ${siteSettings.store_address}`
        : null,
      shopLocationLink ? `🗺️ *Location Map:* ${shopLocationLink}` : null,
      `\nThank you for choosing *${storeName}*! Your order is confirmed.`,
    ]
      .filter(Boolean)
      .join('\n');

    const digits = (order.customer_phone || '').replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    const waUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(
      message
    )}`;

    window.open(waUrl, '_blank');
  };

  const resolveItemPhoto = (item: any) => {
    if (item.photo_url) return item.photo_url;
    const match = products.find(
      (p) => p.id === item.product_id || p.name === item.name
    );
    return match?.photo_url || '';
  };

  if (!session) {
    return (
      <div className="max-w-sm mx-auto mt-20 bg-white p-6 rounded-2xl border shadow-sm">
        <h1 className="text-xl font-bold text-rose-900 mb-4">
          Sree Poola Jada Admin
        </h1>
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

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-rose-950">
          Admin Control Panel
        </h1>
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

      {/* Store Address & Google Maps Location (Reflects in Customer Top Header) */}
      <section className="bg-white p-6 rounded-2xl border border-amber-300 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="font-bold text-lg text-rose-950 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-rose-800" />
              Shop Address &amp; Location Map (Top Header)
            </h2>
            <p className="text-xs text-stone-500">
              This address and map link appear at the top of the customer
              website header and on invoices.
            </p>
          </div>
          {(storeAddress || mapUrl) && (
            <a
              href={
                mapUrl.trim() ||
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  storeAddress
                )}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-rose-900 underline"
            >
              Test Map Link ↗
            </a>
          )}
        </div>

        <form
          onSubmit={handleSaveStoreLocation}
          className="grid md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-6">
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Shop Address
            </label>
            <input
              placeholder="e.g. Balaji Layout, Gajularamaram, Hyderabad, Telangana"
              value={storeAddress}
              onChange={(e) => setStoreAddress(e.target.value)}
              className="w-full border p-2.5 rounded-lg text-sm"
              required
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Google Maps Link (Optional — auto-generated from address if blank)
            </label>
            <input
              type="url"
              placeholder="https://maps.google.com/..."
              value={mapUrl}
              onChange={(e) => setMapUrl(e.target.value)}
              className="w-full border p-2.5 rounded-lg text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-rose-900 text-white py-2.5 px-4 rounded-lg text-sm font-semibold hover:bg-rose-950"
            >
              Save Location
            </button>
          </div>
        </form>
      </section>

      {/* Create Customer Bill & Generate Invoice */}
      <section className="bg-white p-6 rounded-2xl border-2 border-amber-400 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="font-bold text-lg text-rose-950 flex items-center gap-2">
              <FileText className="w-5 h-5 text-rose-800" />
              Create Customer Bill &amp; Generate Photo Invoice
            </h2>
            <p className="text-xs text-stone-500">
              Submit a new customer order/bill to generate a photo invoice and
              share confirmation via WhatsApp.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmitBill} className="space-y-5">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
            <input
              required
              placeholder="Customer Name *"
              value={billCustomer.name}
              onChange={(e) =>
                setBillCustomer({ ...billCustomer, name: e.target.value })
              }
              className="border p-2.5 rounded-lg text-sm"
            />
            <input
              required
              placeholder="WhatsApp / Phone Number *"
              value={billCustomer.phone}
              onChange={(e) =>
                setBillCustomer({ ...billCustomer, phone: e.target.value })
              }
              className="border p-2.5 rounded-lg text-sm"
            />
            <input
              type="date"
              title="Event / Delivery Date"
              value={billCustomer.event_date}
              onChange={(e) =>
                setBillCustomer({ ...billCustomer, event_date: e.target.value })
              }
              className="border p-2.5 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Delivery Address / City *"
              value={billCustomer.address}
              onChange={(e) =>
                setBillCustomer({ ...billCustomer, address: e.target.value })
              }
              className="border p-2.5 rounded-lg text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-amber-50/70 p-3.5 rounded-xl border border-amber-200">
            <select
              value={selectedBillProductId}
              onChange={(e) => setSelectedBillProductId(e.target.value)}
              className="flex-1 min-w-[220px] border bg-white p-2.5 rounded-lg text-sm"
            >
              <option value="">
                -- Select Poola Jada / Item from Catalog --
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.categories?.name}) — ₹{p.price}
                </option>
              ))}
            </select>

            <input
              type="number"
              min={1}
              value={selectedBillQty}
              onChange={(e) =>
                setSelectedBillQty(Math.max(1, parseInt(e.target.value) || 1))
              }
              className="w-20 border bg-white p-2.5 rounded-lg text-sm text-center"
              placeholder="Qty"
            />

            <button
              type="button"
              onClick={addItemToBill}
              className="bg-stone-900 text-white px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-1.5 hover:bg-stone-800"
            >
              <Plus className="w-4 h-4" /> Add Item
            </button>
          </div>

          {billItems.length > 0 && (
            <div className="border rounded-xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 border-b">
                  <tr>
                    <th className="p-3">Photo</th>
                    <th className="p-3">Item</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Qty</th>
                    <th className="p-3">Subtotal</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {billItems.map((item) => (
                    <tr key={item.product_id}>
                      <td className="p-2.5">
                        {item.photo_url && (
                          <img
                            src={item.photo_url}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg object-cover border"
                          />
                        )}
                      </td>
                      <td className="p-2.5 font-medium">
                        {item.name}
                        {item.type_name && (
                          <span className="block text-xs text-stone-500">
                            {item.type_name}
                          </span>
                        )}
                      </td>
                      <td className="p-2.5">₹{item.price}</td>
                      <td className="p-2.5">{item.qty}</td>
                      <td className="p-2.5 font-bold">
                        ₹{item.price * item.qty}
                      </td>
                      <td className="p-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => removeBillItem(item.product_id)}
                          className="text-red-600 hover:text-red-800 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="bg-rose-50 px-4 py-3 flex flex-wrap items-center justify-between gap-4 border-t">
                <div className="text-lg font-extrabold text-rose-950">
                  Total Bill Amount: ₹{billTotal}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-rose-900 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-rose-950 shadow"
                >
                  {loading ? 'Generating...' : 'Submit Bill & Generate Invoice'}
                </button>
              </div>
            </div>
          )}
        </form>
      </section>

      {/* Customer Orders Table */}
      <div className="bg-white p-6 rounded-2xl border shadow-sm">
        <h2 className="font-bold text-lg mb-4 text-rose-950">
          Customer Orders &amp; Invoices ({orders.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-stone-50">
              <tr>
                <th className="p-3">Order #</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Event Date</th>
                <th className="p-3">Items</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Invoice &amp; Confirm</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="p-3 font-semibold">
                    #{ord.order_number || ord.id.slice(0, 6).toUpperCase()}
                  </td>
                  <td className="p-3">
                    <div className="font-medium">{ord.customer_name}</div>
                    <div className="text-xs text-stone-500">
                      {ord.customer_phone}
                    </div>
                    <div className="text-xs text-stone-500">
                      {ord.delivery_address}
                    </div>
                  </td>
                  <td className="p-3">{ord.event_date || '-'}</td>
                  <td className="p-3">
                    {ord.items?.map((i: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-2 mb-1">
                        {resolveItemPhoto(i) && (
                          <img
                            src={resolveItemPhoto(i)}
                            alt={i.name}
                            className="w-8 h-8 rounded object-cover border"
                          />
                        )}
                        <span>
                          {i.name} {i.type_name ? `(${i.type_name})` : ''} ×{' '}
                          {i.qty}
                        </span>
                      </div>
                    ))}
                  </td>
                  <td className="p-3 font-bold">₹{ord.total_amount}</td>
                  <td className="p-3">
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        updateOrderStatus(ord.id, e.target.value)
                      }
                      className={`border rounded p-1 text-xs font-semibold ${
                        ord.status === 'Confirmed'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          : 'bg-white'
                      }`}
                    >
                      {[
                        'Pending',
                        'Confirmed',
                        'Dispatched',
                        'Delivered',
                        'Cancelled',
                      ].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => setActiveInvoice(ord)}
                      className="inline-flex items-center gap-1 bg-amber-100 hover:bg-amber-200 text-amber-950 px-3 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      <FileText className="w-3.5 h-3.5" /> Invoice
                    </button>
                    <button
                      onClick={() => handleConfirmAndShareWhatsApp(ord)}
                      className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Confirm &amp; Share
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 1. Store Logo, 2. Add Category, 3. Add Type */}
      <div className="grid md:grid-cols-3 gap-6">
        <form
          onSubmit={handleUpdateLogo}
          className="bg-white p-5 rounded-xl border space-y-3"
        >
          <h2 className="font-bold">1. Store Logo</h2>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
            className="text-sm w-full"
            required
          />
          <button
            disabled={loading}
            className="w-full bg-stone-900 text-white py-2 rounded-lg text-sm hover:bg-stone-800"
          >
            {loading ? 'Uploading...' : 'Upload & Update Logo'}
          </button>
        </form>

        <form
          onSubmit={handleAddCategory}
          className="bg-white p-5 rounded-xl border space-y-3"
        >
          <h2 className="font-bold">2. Add Category ({categories.length})</h2>
          <input
            placeholder="e.g. Bridal Poola Jada"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            className="w-full border p-2 rounded-lg text-sm"
            required
          />
          <button className="w-full bg-stone-900 text-white py-2 rounded-lg text-sm hover:bg-stone-800">
            Add Category
          </button>
        </form>

        <form
          onSubmit={handleAddType}
          className="bg-white p-5 rounded-xl border space-y-3"
        >
          <h2 className="font-bold">
            3. Add Filter Type to Category ({types.length})
          </h2>
          <select
            value={newType.category_id}
            onChange={(e) =>
              setNewType({ ...newType, category_id: e.target.value })
            }
            className="w-full border p-2 rounded-lg text-sm"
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
            placeholder="e.g. Fresh Jasmine / Artificial"
            value={newType.name}
            onChange={(e) => setNewType({ ...newType, name: e.target.value })}
            className="w-full border p-2 rounded-lg text-sm"
            required
          />
          <button className="w-full bg-stone-900 text-white py-2 rounded-lg text-sm hover:bg-stone-800">
            Add Type
          </button>
        </form>
      </div>

      {/* 4. Add New Product */}
      <form
        onSubmit={handleAddProduct}
        className="bg-white p-6 rounded-xl border space-y-4"
      >
        <h2 className="font-bold text-lg">4. Add New Poola Jada Item</h2>
        <div className="grid md:grid-cols-4 gap-4">
          <select
            value={productForm.category_id}
            onChange={(e) =>
              setProductForm({
                ...productForm,
                category_id: e.target.value,
                type_id: '',
              })
            }
            className="border p-2.5 rounded-lg text-sm"
            required
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={productForm.type_id}
            onChange={(e) =>
              setProductForm({ ...productForm, type_id: e.target.value })
            }
            className="border p-2.5 rounded-lg text-sm"
          >
            <option value="">Select Type (Optional)</option>
            {types
              .filter((t) => t.category_id === productForm.category_id)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </select>

          <input
            placeholder="Item Name"
            value={productForm.name}
            onChange={(e) =>
              setProductForm({ ...productForm, name: e.target.value })
            }
            className="border p-2.5 rounded-lg text-sm"
            required
          />

          <input
            type="number"
            placeholder="Price (₹)"
            value={productForm.price}
            onChange={(e) =>
              setProductForm({ ...productForm, price: e.target.value })
            }
            className="border p-2.5 rounded-lg text-sm"
            required
          />
        </div>
        <div className="flex items-center gap-4">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setProductFile(e.target.files?.[0] || null)}
            className="text-sm"
            required
          />
          <button
            disabled={loading}
            className="bg-rose-900 text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-rose-950"
          >
            {loading ? 'Uploading...' : 'Publish Item to Store'}
          </button>
        </div>
      </form>

      {/* 5. Manage Catalog Items */}
      <div className="bg-white p-6 rounded-xl border">
        <h2 className="font-bold text-lg mb-4">
          Published Items ({products.length})
        </h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="border rounded-lg p-3 flex flex-col justify-between"
            >
              <div>
                <img
                  src={p.photo_url}
                  alt={p.name}
                  className="w-full h-36 object-cover rounded mb-2"
                />
                <div className="text-xs text-stone-500">
                  {p.categories?.name}{' '}
                  {p.product_types?.name ? `• ${p.product_types.name}` : ''}
                </div>
                <div className="font-semibold text-sm">{p.name}</div>
                <div className="text-rose-900 font-bold text-sm">
                  ₹{p.price}
                </div>
              </div>
              <button
                onClick={() => handleDeleteProduct(p.id)}
                className="mt-3 text-xs text-red-600 border border-red-200 rounded py-1 hover:bg-red-50"
              >
                Delete Item
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* PHOTO INVOICE & CUSTOMER CONFIRMATION MODAL */}
      {activeInvoice && (
        <div
          onClick={() => setActiveInvoice(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            id="printable-invoice"
            onClick={(e) => e.stopPropagation()}
            className="bg-white max-w-2xl w-full rounded-2xl border-2 border-amber-400 shadow-2xl overflow-hidden my-8"
          >
            <div className="bg-rose-950 text-white px-6 py-5 flex items-center justify-between border-b-2 border-amber-400">
              <div className="flex items-center gap-3">
                {siteSettings?.logo_url && (
                  <img
                    src={siteSettings.logo_url}
                    alt="Store Logo"
                    className="h-14 w-14 object-contain bg-white rounded-lg p-1"
                  />
                )}
                <div>
                  <h2 className="text-2xl font-serif font-bold text-amber-200">
                    {siteSettings?.store_name || 'Sree Poola Jada'}
                  </h2>
                  <p className="text-xs text-amber-100/85">
                    Bridal &amp; Traditional Floral Creations • Official Order
                    Invoice
                  </p>
                  {siteSettings?.store_address && (
                    <p className="text-[11px] text-amber-200/90 mt-0.5">
                      📍 {siteSettings.store_address}
                    </p>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                  Invoice #
                </div>
                <div className="text-lg font-bold">
                  {activeInvoice.order_number ||
                    activeInvoice.id.slice(0, 8).toUpperCase()}
                </div>
                <span
                  className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    activeInvoice.status === 'Confirmed'
                      ? 'bg-emerald-500 text-white'
                      : 'bg-amber-400 text-rose-950'
                  }`}
                >
                  {activeInvoice.status}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid sm:grid-cols-2 gap-4 bg-amber-50/70 p-4 rounded-xl border border-amber-200 text-sm">
                <div>
                  <div className="text-xs font-bold uppercase text-stone-500">
                    Billed To
                  </div>
                  <div className="font-bold text-stone-900 text-base mt-0.5">
                    {activeInvoice.customer_name}
                  </div>
                  <div className="text-stone-700">
                    {activeInvoice.customer_phone}
                  </div>
                  <div className="text-stone-600 text-xs mt-1">
                    {activeInvoice.delivery_address}
                  </div>
                </div>
                <div className="sm:text-right">
                  <div className="text-xs font-bold uppercase text-stone-500">
                    Order &amp; Event Details
                  </div>
                  <div className="text-stone-700 mt-0.5">
                    <span className="font-semibold">Date:</span>{' '}
                    {new Date(activeInvoice.created_at).toLocaleDateString(
                      'en-IN'
                    )}
                  </div>
                  {activeInvoice.event_date && (
                    <div className="text-rose-900 font-semibold">
                      Event Date: {activeInvoice.event_date}
                    </div>
                  )}
                </div>
              </div>

              <div className="border rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-100 border-b text-xs uppercase text-stone-600">
                    <tr>
                      <th className="p-3">Design Photo</th>
                      <th className="p-3">Item Description</th>
                      <th className="p-3 text-right">Rate</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {(activeInvoice.items || []).map(
                      (item: any, idx: number) => {
                        const photo = resolveItemPhoto(item);
                        return (
                          <tr key={idx}>
                            <td className="p-3">
                              {photo ? (
                                <img
                                  src={photo}
                                  alt={item.name}
                                  className="w-16 h-16 rounded-lg object-cover border border-amber-200 shadow-sm"
                                />
                              ) : (
                                <div className="w-16 h-16 rounded-lg bg-stone-100 flex items-center justify-center text-xs text-stone-400">
                                  No Photo
                                </div>
                              )}
                            </td>
                            <td className="p-3">
                              <div className="font-bold text-stone-900">
                                {item.name}
                              </div>
                              {item.type_name && (
                                <div className="text-xs text-stone-500">
                                  {item.type_name}
                                </div>
                              )}
                            </td>
                            <td className="p-3 text-right">₹{item.price}</td>
                            <td className="p-3 text-center font-semibold">
                              {item.qty}
                            </td>
                            <td className="p-3 text-right font-bold text-stone-900">
                              ₹{Number(item.price) * Number(item.qty)}
                            </td>
                          </tr>
                        );
                      }
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <div className="bg-rose-950 text-white px-6 py-3 rounded-xl text-right">
                  <span className="text-xs uppercase tracking-wider text-amber-200 block">
                    Grand Total
                  </span>
                  <span className="text-2xl font-extrabold text-amber-300">
                    ₹{activeInvoice.total_amount}
                  </span>
                </div>
              </div>

              <div className="no-print pt-4 border-t flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => setActiveInvoice(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  <X className="w-4 h-4" /> Close
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 bg-stone-800 hover:bg-stone-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold"
                  >
                    <Printer className="w-4 h-4" /> Print / Save PDF
                  </button>

                  {activeInvoice.status !== 'Confirmed' && (
                    <button
                      onClick={() =>
                        updateOrderStatus(activeInvoice.id, 'Confirmed')
                      }
                      className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-rose-950 px-4 py-2.5 rounded-xl text-sm font-bold"
                    >
                      <CheckCircle className="w-4 h-4" /> Confirm Order
                    </button>
                  )}

                  <button
                    onClick={() => handleConfirmAndShareWhatsApp(activeInvoice)}
                    className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow"
                  >
                    <Share2 className="w-4 h-4" /> Confirm &amp; Share on
                    WhatsApp
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
