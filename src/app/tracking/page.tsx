'use client';
import { useState, useMemo } from 'react';
import { useWorkspace, type Order } from '@/hooks/use-workspace';
import { QrCode } from 'lucide-react';

const COLS = [
  { id: 'pending' as const, label: 'Order Received', color: 'bg-blue-50 border-blue-200' },
  { id: 'printing' as const, label: 'Printing', color: 'bg-indigo-50 border-indigo-200' },
  { id: 'qc' as const, label: 'Quality Control', color: 'bg-purple-50 border-purple-200' },
  { id: 'packing' as const, label: 'Packing', color: 'bg-orange-50 border-orange-200' },
  { id: 'dispatched' as const, label: 'Dispatched', color: 'bg-teal-50 border-teal-200' },
];
const statusToCol: Record<string, string> = { pending:'pending','in-progress':'printing',overdue:'printing',qc:'qc',packing:'packing',dispatched:'dispatched',completed:'dispatched' };
const colToStatus: Record<string, Order['status']> = { pending:'pending',printing:'in-progress',qc:'qc',packing:'packing',dispatched:'dispatched' };

export default function TrackingPage() {
  const { orders, updateOrderStatus } = useWorkspace();
  const [dragging, setDragging] = useState<number | null>(null);
  const [selected, setSelected] = useState<Order | null>(null);

  const colOrders = (col: string) => orders.filter(o => statusToCol[o.status] === col);

  const onDrop = (col: string) => {
    if (dragging == null) return;
    updateOrderStatus(dragging, colToStatus[col]);
    setDragging(null);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div><h1 className="text-2xl font-bold text-slate-800">Project Tracking</h1><p className="text-slate-500 text-sm">Drag cards to update status</p></div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLS.map(col => (
          <div key={col.id} className={`min-w-[220px] flex-1 rounded-xl border-2 ${col.color} p-3`}
            onDragOver={e=>e.preventDefault()} onDrop={()=>onDrop(col.id)}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-700 text-sm">{col.label}</h3>
              <span className="bg-white/80 text-slate-600 rounded-full px-2 py-0.5 text-xs font-semibold border border-slate-200">{colOrders(col.id).length}</span>
            </div>
            <div className="space-y-2 min-h-[200px]">
              {colOrders(col.id).map(o => (
                <div key={o.id} draggable onDragStart={()=>setDragging(o.id)} onClick={()=>setSelected(o)}
                  className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm cursor-grab hover:shadow-md transition-all active:opacity-75">
                  <p className="font-mono font-bold text-xs text-indigo-600">{o.orderNumber}</p>
                  <p className="font-medium text-slate-800 text-xs mt-0.5">{o.customer}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-slate-400">{o.printerTech}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${o.priority==='high'?'bg-red-100 text-red-700':o.priority==='medium'?'bg-amber-100 text-amber-700':'bg-slate-100 text-slate-600'}`}>{o.priority}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5">Due: {o.deadline}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4"><h2 className="font-bold text-slate-800 text-lg">Order Details</h2><button onClick={()=>setSelected(null)} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">×</button></div>
            <div className="space-y-2 text-sm mb-5">
              {[['Order #', selected.orderNumber],['Customer', selected.customer],['Project', selected.projectCode],['Items', selected.items],['Technology', selected.printerTech],['Order Date', selected.orderDate],['Deadline', selected.deadline],['Priority', selected.priority],['Status', selected.status],['Sales Person', selected.salesPerson]].map(([l,v])=>(
                <div key={String(l)} className="flex gap-2"><span className="text-slate-400 w-28 shrink-0 text-xs">{l}:</span><span className="font-medium text-slate-800 text-xs">{String(v)}</span></div>
              ))}
            </div>
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-slate-600 mb-2">Move to:</p>
              <div className="flex flex-wrap gap-2">
                {(['pending','in-progress','qc','packing','dispatched','completed'] as Order['status'][]).map(s=>(
                  <button key={s} onClick={()=>{updateOrderStatus(selected.id,s);setSelected({...selected,status:s});}}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${selected.status===s?'bg-indigo-600 text-white border-indigo-600':'border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'}`}>{s}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
