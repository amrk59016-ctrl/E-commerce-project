import { useEffect, useState } from 'react';
import { deliveryDuration } from "../data/orderDisplay";
import { api } from '../api';
import { useApp } from '../context/AppContext';
import ProductGalleryEditor from '../components/ProductGalleryEditor';
import { uniqueImages } from '../data/productGallery';

const empty = {
  id: '', nameEn: '', nameAr: '', category: 'gaming', price: 0, image: '', inStock: true,
  section: 'explore', descriptionEn: '', descriptionAr: '', colors: [], sizes: [], colorImages: {}, gallery: [],
};
const statuses = ['Under Review', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const tabs = ['Products', 'Orders', 'Messages', 'Customers'];

function AdminDashboard({ onLogout }) {
  const { refreshProducts } = useApp();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('Products');
  const [error, setError] = useState('');
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deliveryDays, setDeliveryDays] = useState({});

  const load = async () => setData(await api('/admin'));
  useEffect(() => { load().catch((e) => setError(e.message)); }, []);

  const action = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      await load();
      if (typeof refreshProducts === 'function') await refreshProducts();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const [editingId, setEditingId] = useState(null);
  const edit = (p) => { setEditingId(p.id || null); setDraft({ ...p, gallery: uniqueImages(p.gallery), colorImages: {...(p.colorImages || {})} }); };
  const change = (k, v) => setDraft((p) => ({ ...p, [k]: v }));

  const save = (e) => {
    e.preventDefault();
    action(async () => {
      const colorImages = draft.colorImages || {};
      if (!colorImages || Array.isArray(colorImages) || typeof colorImages !== 'object') throw Error('Color galleries must be a JSON object');
      const colors = Object.keys(colorImages);
      if (colors.some((c) => !/^#[0-9a-f]{6}$/i.test(c) || !Array.isArray(colorImages[c]) || !colorImages[c].length || colorImages[c].some((x) => typeof x !== 'string' || !x.trim()))) {
        throw Error('Use hex color keys and non-empty image URL lists');
      }
      const image = colorImages[colors[0]]?.[0] || draft.image || draft.gallery?.[0];
      const payload = { ...draft, id: draft.id.trim(), nameEn: draft.nameEn.trim(), image, gallery: uniqueImages(draft.gallery), colors, colorImages, sizes: (draft.sizes || []).map(s => s.trim()).filter(Boolean), price: Number(draft.price) };
      if (!/^[a-z0-9-]+$/.test(payload.id)) throw Error('Product ID must use lowercase letters, numbers and hyphens.');
      if (!editingId && data.products.some(p => p.id === payload.id)) throw Error('A product with this ID already exists. Edit the existing product instead.');
      if (!payload.nameEn || !Number.isFinite(payload.price) || payload.price < 0) throw Error('Enter a name and valid price.');
      if (!image) throw Error('Add at least one product photo.');
      if (new TextEncoder().encode(JSON.stringify(payload)).length > 3900000) throw Error('Product photo data is too large. Remove some photos.');
      await api('/admin/products', 'POST', payload);
      setDraft(null);
    });
  };

  const button = 'rounded-xl px-4 py-2 bg-[#DB4444] text-white disabled:opacity-50';

  return (
    <main className="max-w-6xl mx-auto p-5 py-10 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Exclusive Admin</h1>
        <button className={button} disabled={busy} onClick={async () => { setBusy(true); setError(''); try { await onLogout(); } catch(e) { setError(e.message); setBusy(false); } }}>Logout</button>
      </header>

      {error && <p role="alert" className="text-red-600">{error}</p>}

      {!data ? <div><p>{error ? 'Unable to load dashboard.' : 'Loading dashboard…'}</p>{error && <button className={button} onClick={() => { setError(''); load().catch(e => setError(e.message)); }}>Retry</button>}</div> : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {tabs.map((item) => (
              <button key={item} onClick={() => setTab(item)} className={'border rounded-2xl p-4 text-left transition ' + (tab === item ? 'bg-[#DB4444] text-white' : 'bg-white dark:bg-[#101015]')}>
                <div>{item}</div>
                <strong className="text-2xl">{data[item.toLowerCase()].length}</strong>
              </button>
            ))}
          </div>

          {tab === 'Products' && (
            <>
              <button className={button} onClick={() => edit(empty)}>Add product</button>
              {draft && (
                <form onSubmit={save} className="border rounded-2xl p-4 grid md:grid-cols-2 gap-3">
                  {['id', 'nameEn', 'nameAr', 'category', 'descriptionEn', 'descriptionAr'].map((k) => (
                    <label key={k} className="flex flex-col gap-1">{k}<input required={['id', 'nameEn', 'category'].includes(k)} readOnly={k === 'id' && !!editingId} className="border rounded-xl p-2" value={draft[k] || ''} onChange={(e) => change(k, e.target.value)} /></label>
                  ))}
                  <label>Price<input className="border rounded-xl p-2 w-full" type="number" min="0" step="0.01" required value={draft.price} onChange={(e) => change('price', e.target.value)} /></label>
                  <label>Sizes (comma separated)<input className="border rounded-xl p-2 w-full" value={(draft.sizes || []).join(',')} onChange={(e) => change('sizes', e.target.value.split(',').map((x) => x.trim()))} /></label>
                  <ProductGalleryEditor key={editingId || "new"} draft={draft} setDraft={setDraft} />
                  <label><input type="checkbox" checked={!!draft.inStock} onChange={(e) => change('inStock', e.target.checked)} /> In stock</label>
                  <div className="flex gap-2"><button disabled={busy} className={button}>Save</button><button type="button" onClick={() => setDraft(null)}>Cancel</button></div>
                </form>
              )}

              <div className="space-y-2">
                {data.products.map((p) => (
                  <div className="border rounded-2xl p-3 flex items-center gap-3" key={p.id}>
                    <img src={p.image} alt="" className="w-12 h-12 object-contain" />
                    <div className="flex-1">{p.nameEn}<p className="text-sm">${p.price} · {p.category}</p></div>
                    <button disabled={busy} onClick={() => edit(p)}>Edit</button>
                    <button disabled={busy} className="text-red-600" onClick={() => { if (confirm('Delete this product?')) action(() => api('/admin/products/' + encodeURIComponent(p.id), 'DELETE')); }}>Delete</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'Orders' && [...data.orders].sort((a,b)=>String(b.date).localeCompare(String(a.date))).map((order) => (
            <article key={order.id} className="border rounded-2xl p-5 space-y-4 bg-white dark:bg-[#101015] shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <strong className="text-lg">Order #{order.orderNumber ?? "Awaiting number"}</strong>
                  <p className="text-black/65 dark:text-white/65">{order.customer} · ${order.amount}</p>
                </div>
                <div className="text-sm text-right">
                  <p><strong>Method:</strong> {order.method === 'cod' ? 'Cash on delivery' : order.method === 'instapay' ? 'InstaPay' : 'Vodafone Cash'}</p>
                  <p><strong>Status:</strong> {order.status}</p>
                  <p><strong>Payment:</strong> {order.paymentStatus || 'Unpaid'}{order.demoPayment ? ' (Demo)' : ''}</p>
                </div>
              </div>

              {order.paymentNumber && (
                <p className="rounded-xl bg-[#FFF8F8] dark:bg-[#1a1010] border border-[#DB4444]/20 p-3">
                  Transfer number shown to customer: <strong>{order.paymentNumber}</strong>
                </p>
              )}

              {order.paymentReference && <p><strong>Transfer reference:</strong> {order.paymentReference}</p>}

              {order.proofImage && (
                <div className="space-y-2">
                  <p className="font-medium">Payment proof</p>
                  <img src={order.proofImage} alt={order.proofName || 'Payment proof'} className="max-h-56 rounded-xl border border-black/10 dark:border-white/10" />
                  {order.proofName && <p className="text-sm text-black/60 dark:text-white/60">File: {order.proofName}</p>}
                </div>
              )}

              <div className="rounded-xl border p-4 space-y-2">
                <p className="font-medium">Customer details</p>
                <p>{order.info?.firstName}</p>
                <p>{order.info?.streetAddress}, {order.info?.townCity}</p>
                <p>{order.info?.phoneNumber} · {order.info?.emailAddress}</p>
              </div>

              <div>
                <p className="font-medium mb-2">Items</p>
                <div className="space-y-2">{(order.items || []).map((i,index)=>{const image=i.image||data.products.find(p=>p.id===i.productId)?.colorImages?.[i.color]?.[0]||data.products.find(p=>p.id===i.productId)?.image;return <div key={index} className="flex items-center gap-3 border rounded-xl p-3">{image&&<img src={image} alt={i.name} className="w-16 h-16 object-contain"/>}<div className="flex-1"><p className="font-medium">{i.name}</p><p className="text-sm">Quantity: {i.quantity} · Unit price: ${i.price}</p>{i.size&&<p className="text-sm">Size: {i.size}</p>}{i.color&&<p className="flex items-center gap-2 text-sm">Color: <span className="inline-block w-4 h-4 rounded-full border" style={{backgroundColor:i.color}} aria-label={i.color}/></p>}</div><strong>${(i.price*i.quantity).toFixed(2)}</strong></div>})}</div>
              </div>

              {order.estimatedDelivery && <div className="rounded-xl border p-3">{deliveryDuration(order) !== null && <p>Delivery duration: <strong>{deliveryDuration(order)} days</strong></p>}<p>Estimated arrival: <strong>{new Date(order.estimatedDelivery).toLocaleDateString()}</strong></p></div>}
              <div className="grid md:grid-cols-[1fr_auto] gap-3 items-end">
                <label className="block">Delivery days
                  <input type="number" min="1" max="90" className="border rounded-xl p-2 w-28 block mt-2" placeholder="Enter days" value={deliveryDays[order.id] ?? ''} onChange={(e) => setDeliveryDays((v) => ({ ...v, [order.id]: e.target.value }))} />
                </label>
                <div className="flex flex-wrap gap-2">
                  <button disabled={busy || ['Cancelled','Delivered'].includes(order.status) || !Number.isInteger(Number(deliveryDays[order.id])) || Number(deliveryDays[order.id]) < 1 || Number(deliveryDays[order.id]) > 90} className={button} onClick={() => action(() => api('/admin/orders/' + order.id, 'PATCH', { action: 'markInTransit', deliveryDays: Number(deliveryDays[order.id]) }))}>Send delivery notification</button>
                  {order.method !== 'cod' && order.paymentStatus !== 'Rejected' && order.status !== 'Delivered' && (
                    <button disabled={busy} className="border rounded-xl px-3 py-2" onClick={() => action(() => api('/admin/orders/' + order.id, 'PATCH', { action: 'rejectPayment' }))}>Reject proof</button>
                  )}
                </div>
              </div>

              <label className="block">Manual order status
                <select disabled={busy} value={order.status} onChange={(e) => action(() => api('/admin/orders/' + order.id, 'PATCH', { status: e.target.value }))} className="border p-2 rounded-xl mt-2 w-full md:w-60">
                  {statuses.map((status) => <option key={status} disabled={status === 'Shipped' && order.status !== 'Shipped'}>{status}</option>)}
                </select>
              </label>
            </article>
          ))}

          {tab === 'Messages' && data.messages.map((message) => (
            <article key={message.id} className="border p-4 rounded-2xl space-y-2 bg-white dark:bg-[#101015]">
              <strong>{message.name} · {message.email}</strong>
              <p>{message.phone}</p>
              <p className="whitespace-pre-wrap">{message.message}</p>
              <button disabled={busy || message.read} className={button} onClick={() => action(() => api('/admin/messages/' + message.id, 'PATCH'))}>{message.read ? 'Read' : 'Mark as read'}</button>
            </article>
          ))}

          {tab === 'Customers' && data.customers.map((customer) => (
            <article key={customer.id} className="border p-4 rounded-2xl bg-white dark:bg-[#101015]"><strong>{customer.name}</strong><p>{customer.email}</p></article>
          ))}

          {data[tab.toLowerCase()].length === 0 && <p>No {tab.toLowerCase()} yet.</p>}
        </>
      )}
    </main>
  );
}

// Admin-only login is deliberately isolated from the customer auth pages so
// the existing feature branches can be merged without replacing their code.
export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    let active = true;
    api('/me').then(account => {
      if (!active) return;
      if (account?.role === 'admin') setSession(account);
      else if (account) setError('You are signed in as a customer. Use an admin account.');
    }).catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, []);

  const signIn = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const account = await api('/login', 'POST', { email: email.trim(), password });
      if (account?.role !== 'admin') {
        await api('/logout', 'POST');
        throw Error('Admin access only.');
      }
      setSession(account);
    } catch (e) {
      setError(e.message);
    } finally {
      setPassword('');
      setBusy(false);
    }
  };

  const logout = async () => {
    await api('/logout', 'POST');
    setSession(null);
    setPassword('');
    setError('');
  };

  if (checking) return <p className="p-8 text-center">Checking admin session…</p>;
  if (session) return <AdminDashboard onLogout={logout} />;

  return (
    <section className="max-w-md mx-auto px-5 py-16">
      <form onSubmit={signIn} className="border border-black/15 dark:border-white/15 rounded-2xl p-7 space-y-5">
        <h1 className="text-3xl font-semibold">Exclusive Admin</h1>
        <p className="text-sm opacity-75">Sign in with your configured administrator account.</p>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <label className="block">Email
          <input type="email" autoComplete="username" required value={email}
            onChange={e => setEmail(e.target.value)} className="block border rounded-xl p-3 mt-2 w-full bg-transparent" />
        </label>
        <label className="block">Password
          <input type="password" autoComplete="current-password" required value={password}
            onChange={e => setPassword(e.target.value)} className="block border rounded-xl p-3 mt-2 w-full bg-transparent" />
        </label>
        <button type="submit" disabled={busy} className="w-full rounded-xl px-4 py-3 bg-[#DB4444] text-white disabled:opacity-50">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </section>
  );
}
