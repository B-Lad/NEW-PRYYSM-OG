'use client';
import { useWorkspace } from '@/hooks/use-workspace';
import { useAuth } from '@/hooks/use-auth';
import { isThisMonth } from 'date-fns';
import { ShoppingCart, DollarSign, Printer, AlertTriangle } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const { orders, printers, inventory, documents, spools, resins, isLoading } = useWorkspace();

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"/></div>;

  const thisMonthOrders = orders.filter(o => isThisMonth(new Date(o.orderDate)));
  const revenue = documents.filter(d => d.type === 'Tax Invoice' && isThisMonth(new Date(d.date))).reduce((s, d) => s + d.amount, 0);
  const activePrinters = printers.filter(p => p.status === 'printing').length;
  const lowStock = inventory.filter(i => i.status !== 'In Stock').length;
  const statusCounts = orders.reduce((acc: Record<string, number>, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc; }, {});

  const criticalMats = [
    ...spools.filter(s => s.status === 'Critical' || s.status === 'Low').slice(0, 3),
    ...resins.filter(r => r.status === 'Critical' || r.status === 'Low').slice(0, 2),
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back, {user?.name} 👋</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Orders This Month', value: thisMonthOrders.length, icon: ShoppingCart, color: 'indigo', sub: `${statusCounts['in-progress'] || 0} in progress` },
          { label: 'Monthly Revenue', value: `$${Math.round(revenue).toLocaleString()}`, icon: DollarSign, color: 'emerald', sub: 'from invoices' },
          { label: 'Active Printers', value: `${activePrinters}/${printers.length}`, icon: Printer, color: 'blue', sub: `${printers.length - activePrinters} idle/offline` },
          { label: 'Stock Alerts', value: lowStock, icon: AlertTriangle, color: 'amber', sub: 'items below minimum' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-slate-500">{s.label}</p>
              <div className={`w-9 h-9 rounded-lg bg-${s.color}-50 flex items-center justify-center`}>
                <s.icon className={`w-4 h-4 text-${s.color}-600`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-800">{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100"><h2 className="font-semibold text-slate-800">Recent Orders</h2></div>
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-50 border-b border-slate-100">{['Order #','Customer','Date','Status','Priority'].map(h=><th key={h} className="text-left px-4 py-3 font-medium text-slate-500">{h}</th>)}</tr></thead>
            <tbody>
              {orders.slice(0,8).map(o=>(
                <tr key={o.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-indigo-600">{o.orderNumber}</td>
                  <td className="px-4 py-3 text-slate-700">{o.customer}</td>
                  <td className="px-4 py-3 text-slate-400">{o.orderDate}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    o.status==='completed'?'bg-emerald-100 text-emerald-700':o.status==='overdue'?'bg-red-100 text-red-700':o.status==='in-progress'?'bg-indigo-100 text-indigo-700':'bg-slate-100 text-slate-600'
                  }`}>{o.status}</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${o.priority==='high'?'bg-red-100 text-red-700':o.priority==='medium'?'bg-amber-100 text-amber-700':'bg-slate-100 text-slate-600'}`}>{o.priority}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-4">
          {/* Printer Status */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h2 className="font-semibold text-slate-800 mb-3 text-sm">Printer Status</h2>
            <div className="space-y-2">
              {printers.map(p=>(
                <div key={p.id} className="flex items-center justify-between text-xs">
                  <div><p className="font-medium text-slate-700">{p.codeName}</p><p className="text-slate-400">{p.technology}</p></div>
                  <span className={`px-2 py-0.5 rounded-full border text-xs ${
                    p.status==='printing'?'bg-emerald-50 text-emerald-700 border-emerald-200':
                    p.status==='idle'?'bg-blue-50 text-blue-700 border-blue-200':
                    p.status==='maintenance'?'bg-amber-50 text-amber-700 border-amber-200':
                    'bg-red-50 text-red-700 border-red-200'
                  }`}>{p.status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Order Status Summary */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h2 className="font-semibold text-slate-800 mb-3 text-sm">Order Overview</h2>
            <div className="space-y-1.5">
              {Object.entries(statusCounts).map(([s,c])=>(
                <div key={s} className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 capitalize">{s}</span>
                  <span className="font-bold text-slate-800">{c as number}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Material Alerts */}
          {criticalMats.length > 0 && (
            <div className="bg-amber-50 rounded-xl border border-amber-200 p-4">
              <h2 className="font-semibold text-amber-800 mb-2 text-sm flex items-center gap-1.5"><AlertTriangle className="w-4 h-4"/>Material Alerts</h2>
              {criticalMats.map((m,i)=>(
                <div key={i} className="flex justify-between text-xs py-1">
                  <span className="text-slate-700">{m.name}</span>
                  <span className={`px-1.5 rounded text-xs ${m.status==='Critical'?'bg-red-100 text-red-700':'bg-amber-100 text-amber-700'}`}>{m.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
