import { useState } from 'react';
import { uniqueImages } from '../data/productGallery';

const maxPhotos = 24;
async function preparePhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw Error('Choose JPG, PNG or WebP images.');
  if (file.size > 12 * 1024 * 1024) throw Error('Each original image must be smaller than 12 MB.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 800 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    for (const quality of [.85,.72,.58,.42,.25]) {
      const result = canvas.toDataURL('image/jpeg', quality);
      if (result.length <= 115000) return result;
    }
    throw Error('This photo is too large after compression. Choose a smaller image.');
  } finally { URL.revokeObjectURL(url); }
}
export default function ProductGalleryEditor({ draft, setDraft }) {
  const colors = Object.keys(draft.colorImages || {});
  const [color, setColor] = useState(colors[0] || '');
  const [newColor, setNewColor] = useState('#000000');
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const photos = uniqueImages(color ? draft.colorImages?.[color] : [draft.image, ...uniqueImages(draft.gallery)]);
  const replace = (items) => {
    const next = uniqueImages(items);
    setDraft(p => color ? {...p, colorImages:{...p.colorImages,[color]:next}} : {...p,image:next[0] || '',gallery:next});
  };
  const count = photos.length + Object.entries(draft.colorImages || {}).filter(([key]) => key !== color).reduce((n,[,v])=>n+uniqueImages(v).length,0) + (color ? uniqueImages([draft.image,...uniqueImages(draft.gallery)]).length : 0);
  const append = (items) => {
    if (count + items.length > maxPhotos) throw Error('Maximum 24 photos per product, across all colors.');
    replace([...photos,...items]);
  };
  const upload = async e => {
    const files = [...e.target.files]; e.target.value = '';
    if (!files.length) return;
    setError(''); setLoading(true);
    try { if (count + files.length > maxPhotos) throw Error('Maximum 24 photos per product.'); append(await Promise.all(files.map(preparePhoto))); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };
  const addLink = () => {
    setError('');
    try { if (!/^(https:\/\/|\/assets\/)/i.test(link.trim())) throw Error('Use an HTTPS image URL or a local /assets/ path.'); append([link.trim()]); setLink(''); }
    catch(err) { setError(err.message); }
  };
  const move = (index, step) => { const next=[...photos]; [next[index],next[index+step]]=[next[index+step],next[index]]; replace(next); };
  return <section className="md:col-span-2 border rounded-2xl p-4 space-y-4">
    <div><h3 className="text-xl font-semibold">Product photos</h3><p className="text-sm opacity-70">Upload real photos in order: front, back, sides, top or detail views. Only upload views that exist for this product and color. The first photo is the cover.</p></div>
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={loading} onClick={()=>setColor('')} className={'border rounded px-3 py-2 '+(!color?'border-[#DB4444]':'')}>Default photos</button>
      {colors.map(c=><button type="button" disabled={loading} key={c} onClick={()=>setColor(c)} className={'border rounded px-3 py-2 flex items-center gap-2 '+(color===c?'border-[#DB4444]':'')}><span className="w-4 h-4 rounded-full border" style={{backgroundColor:c}}/>{c}</button>)}
      <input aria-label="New product color" type="color" disabled={loading} value={newColor} onChange={e=>setNewColor(e.target.value)}/>
      <button type="button" disabled={loading} className="border rounded px-3 py-2" onClick={()=>{setDraft(p=>({...p,colorImages:{...p.colorImages,[newColor]:p.colorImages?.[newColor]||[]}}));setColor(newColor);}}>Add color</button>
      {color&&<button type="button" disabled={loading} className="text-[#DB4444]" onClick={()=>{setDraft(p=>{const images={...p.colorImages};delete images[color];return {...p,colorImages:images};});setColor('');}}>Remove color</button>}
    </div>
    <div className="flex flex-wrap gap-3 items-center"><label className="border rounded p-3 cursor-pointer">{loading?'Preparing photos…':'Upload images'}<input type="file" className="block text-sm mt-2" multiple accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={loading}/></label><input type="text" aria-label="Photo URL" placeholder="https://…" className="border rounded p-2 flex-1" value={link} onChange={e=>setLink(e.target.value)}/><button type="button" disabled={loading} className="border rounded p-2" onClick={addLink}>Add URL</button></div>
    {error&&<p role="alert" className="text-red-600">{error}</p>}
    <p className="text-sm">{photos.length} photo(s) in this gallery</p>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{photos.map((src,i)=><div key={src} className="border rounded-lg p-2 space-y-2"><img src={src} alt={'Product photo '+(i+1)} className="w-full h-32 object-contain bg-white rounded"/><p className="text-xs">{i===0?'Cover photo':'Photo '+(i+1)}</p><div className="flex flex-wrap gap-2 text-sm"><button type="button" disabled={loading||i===0} onClick={()=>move(i,-1)} aria-label="Move earlier">↑</button><button type="button" disabled={loading||i===photos.length-1} onClick={()=>move(i,1)} aria-label="Move later">↓</button><button type="button" disabled={loading} onClick={()=>replace(photos.filter((_,j)=>j!==i))} className="text-red-600">Remove</button></div></div>)}</div>
    <p className="text-xs opacity-70">Photos are saved in MongoDB when you click Save. A color must have at least one photo.</p>
  </section>;
}
