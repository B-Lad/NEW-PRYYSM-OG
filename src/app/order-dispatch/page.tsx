'use client';
import { useState } from 'react';
import { useWorkspace } from '@/hooks/use-workspace';
import { Package } from 'lucide-react';

export default function OrderDispatchPage() {
  const { orders, shippingLogs, addShippingLog, updateOrderStatus } = useWorkspace();
  const [tab, setTab] = useState<'create'|'log'>('create');
  const [form, setForm] = useState({ orderId:'', from:'', to:'', weight:'', contents:'' });
  const [created, setCreated] = useState<{trackingNumber:string,label:string}|null>(null);

  const readyOrders = orders.filter(o=>o.status==='packing'||o.status==='qc');

  const handleCreate = ()=>{
    if(!form.orderId||!form.from||!form.to) return;
    const trackingNumber = `PRY-${Date.now().toString(36).toUpperCase()}`;
    addShippingLog({ orderId:form.orderId, from:form.from, to:form.to, trackingNumber, weight:form.weight, contents:form.contents });
    updateOrderStatus(parseInt(form.orderId), 'dispatched');
    setCreated({ trackingNumber, label:`SHIP-${form.orderId}` });
    setForm({ orderId:'', from:'', to:'', weight:'', contents:'' });
  };

  return (
    <div className="p-6 space-y-5">
      <div><h1 className="text-2xl font-bold text-slate-800">Order Dispatch</h1><p className="text-slate-500 text-sm">Generate shipping labels & dispatch orders</p></div>

      <div className="flex gap-1 bg-slate-100 rounded-lg p-1 w-fit">
        {([['create','Create Label'],['log','Shipping Log']] as const).map(([t,l])=>(
          <button key={t} onClick={()=>setTab(t)} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${tab===t?'bg-white text-slate-800 shadow-sm':'text-slate-500 hover:text-slate-700'}`}>{l}</button>
        ))}
      </div>

      {tab==='create'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="font-semibold text-slate-700 mb-4 flex items-center gap-2"><Package className="w-4 h-4 text-indigo-600"/>Create Shipping Label</h2>
            <div className="space-y-3">
              <div><label className="block text-xs font-medium text-slate-600 mb-1.5">Order *</label>
                <select value={form.orderId} onChange={e=>setForm({...form,orderId:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select order…</option>
                  {readyOrders.map(o=><option key={o.id} value={o.id}>{o.orderNumber} — {o.customer}</option>)}
                </select>
              </div>
              {[{l:'From Address *',k:'from',ph:'Sender address'},{l:'To Address *',k:'to',ph:'Recipient address'},{l:'Weight',k:'weight',ph:'e.g. 2.5 kg'},{l:'Contents',k:'contents',ph:'Brief description'}].map(f=>(
                <div key={f.k}><label className="block text-xs font-medium text-slate-600 mb-1.5">{f.l}</label>
                  <input value={(form as any)[f.k]} onChange={e=>setForm({...form,[f.k]:e.target.value})} placeholder={f.ph} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                </div>
              ))}
              <button onClick={handleCreate} className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 mt-2">Generate Label & Dispatch</button>
            </div>
          </div>

          {created&&(
            <div className="bg-white rounded-xl border-2 border-indigo-200 shadow-sm p-5 flex flex-col items-center justify-center gap-3 text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center"><Package className="w-8 h-8 text-emerald-600"/></div>
              <h3 className="font-bold text-slate-800 text-lg">Label Created!</h3>
              <div className="bg-slate-50 rounded-xl p-4 w-full text-sm space-y-2 border border-slate-200">
                <p className="text-slate-500 text-xs">Tracking Number</p>
                <p className="font-mono font-bold text-indigo-600 text-lg">{created.trackingNumber}</p>
              </div>
              <p className="text-slate-400 text-sm">Order has been marked as Dispatched</p>
              <button onClick={()=>{setCreated(null);setTab('log');}} className="text-sm text-indigo-600 hover:underline">View in log →</button>
            </div>
          )}
        </div>
      )}

      {tab==='log'&&(
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-50 border-b border-slate-100">{['Tracking #','Order ID','From','To','Weight','Contents','Created'].map(h=><th key={h} className="text-left px-4 py-2.5 font-medium text-slate-500">{h}</th>)}</tr></thead>
            <tbody>
              {shippingLogs.map(log=>(
                <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-bold text-indigo-600">{log.trackingNumber}</td>
                  <td className="px-4 py-3 text-slate-500">{log.orderId}</td>
                  <td className="px-4 py-3 text-slate-600 max-w-[140px] truncate">{log.from}</td>
                  <td className="px-4 py-3 text-slate-600 max-w-[140px] truncate">{log.to}</td>
                  <td className="px-4 py-3">{log.weight||'—'}</td>
                  <td className="px-4 py-3 text-slate-500">{log.contents||'—'}</td>
                  <td className="px-4 py-3 text-slate-400">{new Date(log.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {shippingLogs.length===0&&<p className="text-center py-12 text-slate-400 text-sm">No shipping logs yet</p>}
        </div>
      )}
    </div>
  );
}
