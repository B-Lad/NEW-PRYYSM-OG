'use client';
import { useState } from 'react';
import { useWorkspace, type Order } from '@/hooks/use-workspace';
import { format } from 'date-fns';
import { Plus, Search } from 'lucide-react';

const statusColors: Record<string, string> = {
  pending: 'bg-blue-100 text-blue-700', 'in-progress': 'bg-indigo-100 text-indigo-700',
  completed: 'bg-emerald-100 text-emerald-700', overdue: 'bg-red-100 text-red-700',
  qc: 'bg-purple-100 text-purple-700', packing: 'bg-orange-100 text-orange-700', dispatched: 'bg-teal-100 text-teal-700',
};

export default function OrdersPage() {
  const { orders, customers, addOrder, updateOrderStatus } = useWorkspace();
  const [search, setSearch] = useState('');
  const [statusF, setStatusF] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const today = format(new Date(), 'yyyy-MM-dd');
  const [form, setForm] = useState({ customer: '', orderNumber: '', projectCode: '', items: '1', printerTech: 'FDM', orderDate: today, deadline: today, priority: 'medium', salesPerson: '', notes: '' });

  const filtered = orders.filter(o => {
    const q = search.toLowerCase();
    return (statusF === 'all' || o.status === statusF) && (!q || o.orderNumber.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q) || o.projectCode.toLowerCase().includes(q));
  });

  const handleAdd = () => {
    if (!form.customer || !form.orderNumber) return;
    addOrder({ ...form, items: parseInt(form.items) } as any);
    setShowForm(false);
    setForm({ customer: '', orderNumber: '', projectCode: '', items: '1', printerTech: 'FDM', orderDate: today, deadline: today, priority: 'medium', salesPerson: '', notes: '' });
  };

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
          <p className="text-slate-500 text-sm">{orders.length} total orders</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
          <Plus className="w-4 h-4"/> New Order
        </button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search orders…" className="pl-9 pr-4 border border-slate-200 rounded-lg py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
        <select value={statusF} onChange={e=>setStatusF(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          {['all','pending','in-progress','overdue','qc','packing','dispatched','completed'].map(s=><option key={s}>{s}</option>)}
        </select>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl p-6">
            <div className="flex justify-between items-center mb-5"><h2 className="font-bold text-slate-800 text-lg">New Order</h2><button onClick={()=>setShowForm(false)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">×</button></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2"><label className="block text-xs font-medium text-slate-600 mb-1.5">Customer *</label>
                <select value={form.customer} onChange={e=>setForm({...form,customer:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select customer…</option>
                  {customers.map(c=><option key={c.id}>{c.name}</option>)}
                </select>
              </div>
              {[{l:'Order Number *',k:'orderNumber'},{l:'Project Code',k:'projectCode'},{l:'Sales Person',k:'salesPerson'}].map(f=>(
                <div key={f.k}><label className="block text-xs font-medium text-slate-600 mb-1.5">{f.l}</label>
                  <input value={(form as any)[f.k]} onChange={e=>setForm({...form,[f.k]:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                </div>
              ))}
              <div><label className="block text-xs font-medium text-slate-600 mb-1.5">Items</label><input type="number" min="1" value={form.items} onChange={e=>setForm({...form,items:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
              <div><label className="block text-xs font-medium text-slate-600 mb-1.5">Technology</label>
                <select value={form.printerTech} onChange={e=>setForm({...form,printerTech:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  {['FDM','SLA','SLS','MJF','DLP'].map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-medium text-slate-600 mb-1.5">Priority</label>
                <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  {['low','medium','high'].map(p=><option key={p}>{p}</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-medium text-slate-600 mb-1.5">Order Date</label><input type="date" value={form.orderDate} onChange={e=>setForm({...form,orderDate:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
              <div><label className="block text-xs font-medium text-slate-600 mb-1.5">Deadline</label><input type="date" value={form.deadline} onChange={e=>setForm({...form,deadline:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
              <div className="col-span-2"><label className="block text-xs font-medium text-slate-600 mb-1.5">Notes</label><textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} rows={2} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"/></div>
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={()=>setShowForm(false)} className="px-4 py-2 border border-slate-200 rounded-lg text-sm hover:bg-slate-50 transition-colors">Cancel</button>
              <button onClick={handleAdd} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">Create Order</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-50 border-b border-slate-200">{['Order #','Customer','Project','Date','Deadline','Items','Tech','Priority','Status','Update'].map(h=><th key={h} className="text-left px-4 py-3 font-medium text-slate-500">{h}</th>)}</tr></thead>
            <tbody>
              {filtered.map(o=>(
                <tr key={o.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-600">{o.orderNumber}</td>
                  <td className="px-4 py-3 text-slate-700 font-medium">{o.customer}</td>
                  <td className="px-4 py-3 text-slate-400">{o.projectCode}</td>
                  <td className="px-4 py-3 text-slate-400">{o.orderDate}</td>
                  <td className="px-4 py-3 text-slate-400">{o.deadline}</td>
                  <td className="px-4 py-3 text-center font-medium">{o.items}</td>
                  <td className="px-4 py-3 text-slate-500">{o.printerTech}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${o.priority==='high'?'bg-red-100 text-red-700':o.priority==='medium'?'bg-amber-100 text-amber-700':'bg-slate-100 text-slate-600'}`}>{o.priority}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[o.status]||'bg-slate-100 text-slate-600'}`}>{o.status}</span></td>
                  <td className="px-4 py-3">
                    <select value={o.status} onChange={e=>updateOrderStatus(o.id, e.target.value as Order['status'])} className="border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500">
                      {['pending','in-progress','qc','packing','dispatched','completed','overdue'].map(s=><option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length===0&&<div className="text-center py-12 text-slate-400 text-sm">No orders found</div>}
        </div>
      </div>
      <p className="text-xs text-slate-400">{filtered.length} of {orders.length} orders</p>
    </div>
  );
}
