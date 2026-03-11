'use client';
import { useState } from 'react';
import { useWorkspace, type InventoryItem } from '@/hooks/use-workspace';
import { Plus, Trash2, Minus } from 'lucide-react';

const statusColor: Record<string,string> = { 'In Stock':'bg-emerald-100 text-emerald-700','Low Stock':'bg-amber-100 text-amber-700','Out of Stock':'bg-red-100 text-red-700' };

export default function InventoryPage() {
  const { inventory, addInventoryItem, deleteInventoryItem, useInventoryItem } = useWorkspace();
  const [showForm, setShowForm] = useState(false);
  const [useQty, setUseQty] = useState<{id:string,qty:string}|null>(null);
  const [form, setForm] = useState({ name:'', description:'', category:'Packing Material' as InventoryItem['category'], quantity:'1', minStock:'5', minOrder:'10', location:'' });

  const handleAdd = () => {
    if(!form.name) return;
    addInventoryItem(form as any);
    setShowForm(false);
    setForm({ name:'', description:'', category:'Packing Material', quantity:'1', minStock:'5', minOrder:'10', location:'' });
  };

  const lowItems = inventory.filter(i => i.status !== 'In Stock');

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-slate-800">Spares & Stores</h1><p className="text-slate-500 text-sm">{inventory.length} items tracked</p></div>
        <button onClick={()=>setShowForm(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"><Plus className="w-4 h-4"/>Add Item</button>
      </div>

      {lowItems.length>0&&<div className="bg-amber-50 border border-amber-200 rounded-xl p-4"><p className="font-semibold text-amber-800 text-sm mb-2">⚠️ {lowItems.length} item(s) need attention</p><div className="flex gap-2 flex-wrap">{lowItems.map(i=><span key={i.id} className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[i.status]}`}>{i.name}</span>)}</div></div>}

      {showForm&&(
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-5"><h2 className="font-bold text-slate-800 text-lg">Add Inventory Item</h2><button onClick={()=>setShowForm(false)} className="text-2xl text-slate-400 leading-none">×</button></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><label className="block text-xs font-medium text-slate-600 mb-1.5">Item Name *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
              <div className="col-span-2"><label className="block text-xs font-medium text-slate-600 mb-1.5">Description</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
              <div><label className="block text-xs font-medium text-slate-600 mb-1.5">Category</label>
                <select value={form.category} onChange={e=>setForm({...form,category:e.target.value as any})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  {['Packing Material','Electronics','Tools','Miscellaneous'].map(c=><option key={c}>{c}</option>)}
                </select></div>
              <div><label className="block text-xs font-medium text-slate-600 mb-1.5">Location</label><input value={form.location} onChange={e=>setForm({...form,location:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
              {[{l:'Quantity',k:'quantity'},{l:'Min Stock',k:'minStock'},{l:'Min Order',k:'minOrder'}].map(f=>(
                <div key={f.k}><label className="block text-xs font-medium text-slate-600 mb-1.5">{f.l}</label><input type="number" min="0" value={(form as any)[f.k]} onChange={e=>setForm({...form,[f.k]:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
              ))}
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={()=>setShowForm(false)} className="px-4 py-2 border border-slate-200 rounded-lg text-sm hover:bg-slate-50">Cancel</button>
              <button onClick={handleAdd} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">Add Item</button>
            </div>
          </div>
        </div>
      )}

      {useQty&&(
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs p-6">
            <div className="flex justify-between items-center mb-4"><h2 className="font-bold text-slate-800">Use Item</h2><button onClick={()=>setUseQty(null)} className="text-2xl text-slate-400 leading-none">×</button></div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Quantity to Use</label>
            <input type="number" min="1" value={useQty.qty} onChange={e=>setUseQty({...useQty,qty:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"/>
            <div className="flex gap-3"><button onClick={()=>setUseQty(null)} className="flex-1 border border-slate-200 rounded-lg py-2 text-sm hover:bg-slate-50">Cancel</button><button onClick={()=>{useInventoryItem(useQty.id,parseInt(useQty.qty));setUseQty(null);}} className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700">Use</button></div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-xs">
          <thead><tr className="bg-slate-50 border-b border-slate-100">{['Barcode','Name','Category','Location','Qty','Min Stock','Status','Actions'].map(h=><th key={h} className="text-left px-4 py-2.5 font-medium text-slate-500">{h}</th>)}</tr></thead>
          <tbody>
            {inventory.map(item=>(
              <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-indigo-600">{item.barcode}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{item.name}</td>
                <td className="px-4 py-3 text-slate-500">{item.category}</td>
                <td className="px-4 py-3 text-slate-400">{item.location||'—'}</td>
                <td className="px-4 py-3 font-bold text-slate-800">{item.quantity}</td>
                <td className="px-4 py-3 text-slate-400">{item.minStock}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[item.status]}`}>{item.status}</span></td>
                <td className="px-4 py-3 flex gap-1.5">
                  <button onClick={()=>setUseQty({id:item.id,qty:'1'})} className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg border border-amber-200"><Minus className="w-3.5 h-3.5"/></button>
                  <button onClick={()=>deleteInventoryItem(item.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg border border-red-200"><Trash2 className="w-3.5 h-3.5"/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {inventory.length===0&&<p className="text-center py-12 text-slate-400 text-sm">No items in inventory</p>}
      </div>
    </div>
  );
}
