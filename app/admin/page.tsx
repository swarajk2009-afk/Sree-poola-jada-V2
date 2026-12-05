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
} from 'lucide-react';

const MAX_IMAGE_SIZE_MB = 10;
const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

export default function AdminDashboard() {
  const supabase = createClient();
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Store & Catalog Data
  const [siteSettings, setSiteSettings] = useState<any>(null);
  const [storeAddress, setStoreAddress] = useState('');
  const [storePhone, setStorePhone] = useState('');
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
    color: '',
    name: '',
    price: '',
  });
  const [productFile, setProductFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  // Image Validation Messages
  const [logoError, setLogoError] = useState<string>('');
  const [productImageError, setProductImageError] = useState<string>('');
  const [editImageError, setEditImageError] = useState<string>('');

  // Excel Import Input Ref
  const excelImportRef = useRef<HTMLInputElement | null>(null);
  const [importingExcel, setImportingExcel] = useState(false);

  // Edit Existing Product Modal States
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({
    category_id: '',
    type_id: '',
    color: '',
    name: '',
    price: '',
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
      supabase.from('product_types').select('*, categories(name)'),
      supabase.from('products').select('*, categories(name), product_types(name)').order('created_at', { ascending: false }),
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
    ]);

    if (settings) {
      setSiteSettings(settings);
      setStoreAddress(settings.store_address || '');
      setStorePhone(settings.store_phone || '');
      setMapUrl(settings.map_url || '');
    }
    if (cats) setCategories(cats);
    if (pts) setTypes(pts);
    if (prods) setProducts(prods);
    if (ords) setOrders(ords);
  };

  // --- 10 MB Image File Validation Helper ---
  const validateImageFile = (
    file: File | null,
    setErrorMsg: (msg: string) => void
  ): File | null => {
    setErrorMsg('');
    if (!file) return null;

    if (!file.type.startsWith('image/')) {
      const msg = 'Invalid file format. Please upload an image file (JPG, PNG, or WebP).';
      setErrorMsg(msg);
      alert(msg);
      return null;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      const sizeInMb = (file.size / (1024 * 1024)).toFixed(2);
      const msg = `Image size (${sizeInMb} MB) exceeds the 10 MB limit. Please select an image smaller than 10 MB.`;
      setErrorMsg(msg);
      alert(msg);
      return null;
    }

    return file;
  };

  const uploadImage = async (file: File, folder: string) => {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new Error(`Image size exceeds ${MAX_IMAGE_SIZE_MB} MB limit.`);
    }
    const fileName = `${folder}/${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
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
      })
      .eq('id', 1);

    setLoading(false);
    if (error) {
      alert('Error saving shop contact & location: ' + error.message);
    } else {
      await fetchAdminData();
      alert('Shop address, phone number & Google Maps location updated in header!');
    }
  };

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
    if (!productFile) return alert('Please select a valid product photo under 10 MB.');
    setLoading(true);
    try {
      const photo_url = await uploadImage(productFile, 'products');
      const { error } = await supabase.from('products').insert({
        category_id: productForm.category_id,
        type_id: productForm.type_id || null,
        color: productForm.color.trim() || null,
        name: productForm.name.trim(),
        price: parseFloat(productForm.price),
        photo_url,
      });
      if (error) throw error;
      setProductForm({ category_id: '', type_id: '', color: '', name: '', price: '' });
      setProductFile(null);
      setProductImageError('');
      await fetchAdminData();
      alert('Product published to Sree Poola Jada website!');
    } catch (err: any) {
      alert('Error publishing item: ' + err.message);
    }
    setLoading(false);
  };

  // --- Edit Product Handlers ---
  const openEditModal = (product: any) => {
    setEditingProduct(product);
    setEditForm({
      category_id: product.category_id || '',
      type_id: product.type_id || '',
      color: product.color || '',
      name: product.name || '',
      price: String(product.price ?? ''),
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

      const { error } = await supabase
        .from('products')
        .update({
          category_id: editForm.category_id,
          type_id: editForm.type_id || null,
          color: editForm.color.trim() || null,
          name: editForm.name.trim(),
          price: parseFloat(editForm.price),
          photo_url,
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
      { wch: 36 }, // Order_ID
      { wch: 14 }, // Order_Number
      { wch: 14 }, // Order_Date
      { wch: 22 }, // Customer_Name
      { wch: 16 }, // Customer_Phone
      { wch: 32 }, // Delivery_Address
      { wch: 14 }, // Event_Date
      { wch: 45 }, // Items_Summary
      { wch: 14 }, // Total_Amount
      { wch: 14 }, // Status
      { wch: 30 }, // Items_JSON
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
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(36, 32, 92, 92);
      ctx.drawImage(logoImg, 40, 36, 84, 84);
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

  // --- Status Change Handler: Saves Status + Downloads Photo Invoice + Opens Customer WhatsApp ---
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

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-rose-950">Admin Control Panel</h1>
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

      {/* Store Address, Phone Number & Google Maps Location */}
      <section className="bg-white p-6 rounded-2xl border border-amber-300 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="font-bold text-lg text-rose-950 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-rose-800" />
              Shop Address, Phone &amp; Location Map (Header)
            </h2>
            <p className="text-xs text-stone-500">
              This address, phone number, and Google Maps link appear in the customer website header and on invoices.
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

        <form onSubmit={handleSaveStoreLocation} className="grid md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Shop Address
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
              type="tel"
              placeholder="e.g. +91 98765 43210"
              value={storePhone}
              onChange={(e) => setStorePhone(e.target.value)}
              className="w-full border p-2.5 rounded-lg text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Google Maps Link (Optional)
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
              Save Details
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
              Submit a new customer order/bill to generate a photo invoice and share directly via WhatsApp.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmitBill} className="space-y-5">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
            <input
              required
              placeholder="Customer Name *"
              value={billCustomer.name}
              onChange={(e) => setBillCustomer({ ...billCustomer, name: e.target.value })}
              className="border p-2.5 rounded-lg text-sm"
            />
            <input
              required
              placeholder="WhatsApp / Phone Number *"
              value={billCustomer.phone}
              onChange={(e) => setBillCustomer({ ...billCustomer, phone: e.target.value })}
              className="border p-2.5 rounded-lg text-sm"
            />
            <input
              type="date"
              title="Event / Delivery Date"
              value={billCustomer.event_date}
              onChange={(e) => setBillCustomer({ ...billCustomer, event_date: e.target.value })}
              className="border p-2.5 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Delivery Address / City *"
              value={billCustomer.address}
              onChange={(e) => setBillCustomer({ ...billCustomer, address: e.target.value })}
              className="border p-2.5 rounded-lg text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-amber-50/70 p-3.5 rounded-xl border border-amber-200">
            <select
              value={selectedBillProductId}
              onChange={(e) => setSelectedBillProductId(e.target.value)}
              className="flex-1 min-w-[220px] border bg-white p-2.5 rounded-lg text-sm"
            >
              <option value="">-- Select Poola Jada / Item from Catalog --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.categories?.name}{p.color ? ` • ${p.color}` : ''}) — ₹{p.price}
                </option>
              ))}
            </select>

            <input
              type="number"
              min={1}
              value={selectedBillQty}
              onChange={(e) => setSelectedBillQty(Math.max(1, parseInt(e.target.value) || 1))}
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
                          <span className="block text-xs text-stone-500">{item.type_name}</span>
                        )}
                      </td>
                      <td className="p-2.5">₹{item.price}</td>
                      <td className="p-2.5">{item.qty}</td>
                      <td className="p-2.5 font-bold">₹{item.price * item.qty}</td>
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

      {/* Customer Orders & Invoices Table with Excel Export & Excel Import */}
      <div className="bg-white p-6 rounded-2xl border shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-bold text-lg text-rose-950">
              Customer Orders &amp; Invoices ({orders.length})
            </h2>
            <p className="text-xs text-stone-500">
              Changing status automatically downloads the Photo Invoice PNG &amp; opens the customer&apos;s WhatsApp chat.
            </p>
          </div>

          {/* Excel Export & Import Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={excelImportRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleImportOrdersExcel}
              className="hidden"
            />
            <button
              type="button"
              disabled={importingExcel}
              onClick={() => excelImportRef.current?.click()}
              className="inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-400 px-3.5 py-2 rounded-lg text-xs font-bold transition"
            >
              <Upload className="w-4 h-4" />
              {importingExcel ? 'Importing...' : 'Import Excel (.xlsx)'}
            </button>

            <button
              type="button"
              onClick={handleExportOrdersExcel}
              className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-lg text-xs font-bold shadow-sm transition"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export Excel (.xlsx)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-stone-50">
              <tr>
                <th className="p-3">Order #</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Event Date</th>
                <th className="p-3">Items</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status (Opens WhatsApp)</th>
                <th className="p-3 text-right">Invoice &amp; Share</th>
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
                    <div className="text-xs text-stone-500">{ord.customer_phone}</div>
                    <div className="text-xs text-stone-500">{ord.delivery_address}</div>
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
                          {i.name} {i.type_name ? `(${i.type_name})` : ''} × {i.qty}
                        </span>
                      </div>
                    ))}
                  </td>
                  <td className="p-3 font-bold">₹{ord.total_amount}</td>
                  <td className="p-3">
                    <select
                      value={ord.status}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value, true)}
                      className={`border rounded-lg p-1.5 text-xs font-semibold cursor-pointer ${getStatusBadgeClasses(ord.status)}`}
                    >
                      {['Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'].map((s) => (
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
                      <Share2 className="w-3.5 h-3.5" />
                      {ord.status === 'Pending' ? 'Confirm & Share' : 'Share Update'}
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
        <form onSubmit={handleUpdateLogo} className="bg-white p-5 rounded-xl border space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">1. Store Logo</h2>
            <span className="text-[11px] font-semibold text-stone-500">Max 10 MB</span>
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const valid = validateImageFile(e.target.files?.[0] || null, setLogoError);
              setLogoFile(valid);
              if (!valid) e.target.value = '';
            }}
            className="text-sm w-full"
            required
          />
          {logoError && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">
              {logoError}
            </p>
          )}
          <button
            disabled={loading}
            className="w-full bg-stone-900 text-white py-2 rounded-lg text-sm hover:bg-stone-800"
          >
            {loading ? 'Uploading...' : 'Upload & Update Logo'}
          </button>
        </form>

        <form onSubmit={handleAddCategory} className="bg-white p-5 rounded-xl border space-y-3">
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

        <form onSubmit={handleAddType} className="bg-white p-5 rounded-xl border space-y-3">
          <h2 className="font-bold">3. Add Filter Type to Category ({types.length})</h2>
          <select
            value={newType.category_id}
            onChange={(e) => setNewType({ ...newType, category_id: e.target.value })}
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
      <form onSubmit={handleAddProduct} className="bg-white p-6 rounded-xl border space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">4. Add New Poola Jada Item</h2>
          <span className="text-xs font-semibold text-stone-500">Photo size limit: Max 10 MB</span>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-5 gap-3">
          <select
            value={productForm.category_id}
            onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value, type_id: '' })}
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
            onChange={(e) => setProductForm({ ...productForm, type_id: e.target.value })}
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
            placeholder="Item Colour (e.g. Red & White)"
            value={productForm.color}
            onChange={(e) => setProductForm({ ...productForm, color: e.target.value })}
            className="border p-2.5 rounded-lg text-sm"
          />

          <input
            placeholder="Item Name"
            value={productForm.name}
            onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
            className="border p-2.5 rounded-lg text-sm"
            required
          />

          <input
            type="number"
            placeholder="Price (₹)"
            value={productForm.price}
            onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
            className="border p-2.5 rounded-lg text-sm"
            required
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const valid = validateImageFile(e.target.files?.[0] || null, setProductImageError);
              setProductFile(valid);
              if (!valid) e.target.value = '';
            }}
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
        {productImageError && (
          <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">
            {productImageError}
          </p>
        )}
      </form>

      {/* 5. Manage Catalog Items (with Update & Delete buttons) */}
      <div className="bg-white p-6 rounded-xl border">
        <h2 className="font-bold text-lg mb-4">Published Items ({products.length})</h2>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((p) => (
            <div key={p.id} className="border rounded-lg p-3 flex flex-col justify-between">
              <div>
                <img src={p.photo_url} alt={p.name} className="w-full h-36 object-cover rounded mb-2" />
                <div className="text-xs text-stone-500">
                  {p.categories?.name}
                  {p.product_types?.name ? ` • ${p.product_types.name}` : ''}
                  {p.color ? ` • ${p.color}` : ''}
                </div>
                <div className="font-semibold text-sm">{p.name}</div>
                <div className="text-rose-900 font-bold text-sm">₹{p.price}</div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => openEditModal(p)}
                  className="inline-flex items-center justify-center gap-1 text-xs font-medium text-amber-950 bg-amber-100 border border-amber-300 rounded py-1.5 hover:bg-amber-200"
                >
                  <Pencil className="w-3 h-3" /> Update
                </button>
                <button
                  onClick={() => handleDeleteProduct(p.id)}
                  className="inline-flex items-center justify-center gap-1 text-xs font-medium text-red-600 border border-red-200 rounded py-1.5 hover:bg-red-50"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* EDIT PUBLISHED ITEM MODAL */}
      {editingProduct && (
        <div
          onClick={() => setEditingProduct(null)}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white max-w-lg w-full rounded-2xl border-2 border-amber-400 shadow-2xl overflow-hidden"
          >
            <div className="bg-rose-950 text-white px-6 py-4 flex items-center justify-between border-b border-amber-400">
              <h3 className="text-lg font-bold text-amber-200 flex items-center gap-2">
                <Pencil className="w-4 h-4" /> Update Published Item
              </h3>
              <button onClick={() => setEditingProduct(null)} className="text-amber-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProduct} className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={editFile ? URL.createObjectURL(editFile) : editingProduct.photo_url}
                  alt={editForm.name}
                  className="w-20 h-20 rounded-xl object-cover border border-amber-300 shrink-0"
                />
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Replace Photo (Optional — Max 10 MB)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const valid = validateImageFile(e.target.files?.[0] || null, setEditImageError);
                      setEditFile(valid);
                      if (!valid) e.target.value = '';
                    }}
                    className="text-xs w-full"
                  />
                </div>
              </div>

              {editImageError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">
                  {editImageError}
                </p>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Category *</label>
                  <select
                    value={editForm.category_id}
                    onChange={(e) =>
                      setEditForm({ ...editForm, category_id: e.target.value, type_id: '' })
                    }
                    className="w-full border p-2.5 rounded-lg text-sm"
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
                    Type (Optional)
                  </label>
                  <select
                    value={editForm.type_id}
                    onChange={(e) => setEditForm({ ...editForm, type_id: e.target.value })}
                    className="w-full border p-2.5 rounded-lg text-sm"
                  >
                    <option value="">No Type</option>
                    {types
                      .filter((t) => t.category_id === editForm.category_id)
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Item Colour
                  </label>
                  <input
                    placeholder="e.g. Red & White"
                    value={editForm.color}
                    onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                    className="w-full border p-2.5 rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    step="any"
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                    className="w-full border p-2.5 rounded-lg text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Item Name *</label>
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full border p-2.5 rounded-lg text-sm"
                  required
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5 border-t">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 rounded-lg border border-stone-300 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-rose-900 hover:bg-rose-950 text-white px-5 py-2 rounded-lg text-sm font-semibold"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PHOTO INVOICE & CUSTOMER WHATSAPP SHARE MODAL */}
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
                    Bridal &amp; Traditional Floral Creations • Official Order Invoice
                  </p>
                  {(siteSettings?.store_address || siteSettings?.store_phone) && (
                    <p className="text-[11px] text-amber-200/90 mt-0.5">
                      {siteSettings?.store_address ? `📍 ${siteSettings.store_address}` : ''}
                      {siteSettings?.store_address && siteSettings?.store_phone ? '  •  ' : ''}
                      {siteSettings?.store_phone ? `📞 ${siteSettings.store_phone}` : ''}
                    </p>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                  Invoice #
                </div>
                <div className="text-lg font-bold">
                  {activeInvoice.order_number || activeInvoice.id.slice(0, 8).toUpperCase()}
                </div>
                <select
                  value={activeInvoice.status}
                  onChange={(e) => updateOrderStatus(activeInvoice.id, e.target.value, true)}
                  className="no-print mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-400 text-rose-950 cursor-pointer"
                >
                  {['Pending', 'Confirmed', 'Dispatched', 'Delivered', 'Cancelled'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid sm:grid-cols-2 gap-4 bg-amber-50/70 p-4 rounded-xl border border-amber-200 text-sm">
                <div>
                  <div className="text-xs font-bold uppercase text-stone-500">Billed To</div>
                  <div className="font-bold text-stone-900 text-base mt-0.5">
                    {activeInvoice.customer_name}
                  </div>
                  <div className="text-stone-700">{activeInvoice.customer_phone}</div>
                  <div className="text-stone-600 text-xs mt-1">{activeInvoice.delivery_address}</div>
                </div>
                <div className="sm:text-right">
                  <div className="text-xs font-bold uppercase text-stone-500">Order &amp; Event Details</div>
                  <div className="text-stone-700 mt-0.5">
                    <span className="font-semibold">Date:</span>{' '}
                    {new Date(activeInvoice.created_at).toLocaleDateString('en-IN')}
                  </div>
                  {activeInvoice.event_date && (
                    <div className="text-rose-900 font-semibold">
                      Event Date: {activeInvoice.event_date}
                    </div>
                  )}
                  <div className="text-xs font-bold text-rose-900 mt-1">
                    Status: {activeInvoice.status}
                  </div>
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
                    {(activeInvoice.items || []).map((item: any, idx: number) => {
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
                            <div className="font-bold text-stone-900">{item.name}</div>
                            {item.type_name && (
                              <div className="text-xs text-stone-500">{item.type_name}</div>
                            )}
                          </td>
                          <td className="p-3 text-right">₹{item.price}</td>
                          <td className="p-3 text-center font-semibold">{item.qty}</td>
                          <td className="p-3 text-right font-bold text-stone-900">
                            ₹{Number(item.price) * Number(item.qty)}
                          </td>
                        </tr>
                      );
                    })}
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
                    onClick={() => generateAndDownloadInvoicePng(activeInvoice, activeInvoice.status)}
                    className="inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200 text-amber-950 px-4 py-2.5 rounded-xl text-sm font-semibold"
                  >
                    <Download className="w-4 h-4" /> Save Invoice PNG
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 bg-stone-800 hover:bg-stone-900 text-white px-4 py-2.5 rounded-xl text-sm font-semibold"
                  >
                    <Printer className="w-4 h-4" /> Print / PDF
                  </button>

                  {activeInvoice.status === 'Pending' && (
                    <button
                      onClick={() => updateOrderStatus(activeInvoice.id, 'Confirmed', true)}
                      className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-rose-950 px-4 py-2.5 rounded-xl text-sm font-bold"
                    >
                      <CheckCircle className="w-4 h-4" /> Confirm Order
                    </button>
                  )}

                  <button
                    onClick={() => handleConfirmAndShareWhatsApp(activeInvoice)}
                    className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow"
                  >
                    <Share2 className="w-4 h-4" /> Open WhatsApp &amp; Invoice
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