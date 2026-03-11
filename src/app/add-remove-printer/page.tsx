'use client';
import { useState } from 'react';
import { useWorkspace, type Printer } from '@/hooks/use-workspace';
import { Plus, Trash2 } from 'lucide-react';

const blank = { name:'', model:'', codeName:'', location:'', technology:'FDM' as Printer['technology'], capacity:'Standard', material:'PLA', status:'idle' as Printer['status'] };

export default function AddRemovePrinterPage() {
  const { printers, addPrinter, deletePrinter } = useWorkspace();
  const [form, setForm] = useState(blank);
  const [confirm, setConfirm] = useState<string|null>(null);

  const handleAdd = () => {
    if(!form.name||!form.model) return;
    addPrinter(form);
    setForm(blank);
  };

  return (
    <div className="p-6 space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-800">Add / Remove Printer</h1><p className="text-slate-500 text-sm">Manage your printer fleet</p></div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <h2 className="font-semibold text-slate-700 mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-indigo-600"/>Add New Printer</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[{l:'Printer Name *',k:'name',t:'text'},{l:'Model *',k:'model',t:'text'},{l:'Code Name',k:'codeName',t:'text'},{l:'Location',k:'location',t:'text'},{l:'Material',k:'material',t:'text'},{l:'Capacity',k:'capacity',t:'text'}].map(f=>(
            <div key={f.k}><label className="block text-xs font-medium text-slate-600 mb-1.5">{f.l}</label>
              <input value={(form as any)[f.k]} onChange={e=>setForm({...form,[f.k]:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
          ))}
          {[{l:'Technology',k:'technology',opts:['FDM','SLA','SLS','MJF','DLP','DMLS']},{l:'Initial Status',k:'status',opts:['idle','offline']}].map(f=>(
            <div key={f.k}><label className="block text-xs font-medium text-slate-600 mb-1.5">{f.l}</label>
              <select value={(form as any)[f.k]} onChange={e=>setForm({...form,[f.k]:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {f.opts.map(o=><option key={o}>{o}</option>)}
              </select></div>
          ))}
        </div>
        <button onClick={handleAdd} className="mt-4 flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700"><Plus className="w-4 h-4"/>Add Printer</button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100"><h2 className="font-semibold text-slate-700 text-sm">Current Printers ({printers.length})</h2></div>
        <table className="w-full text-xs">
          <thead><tr className="bg-slate-50 border-b border-slate-100">{['Name','Model','Code','Location','Technology','Material','Status','Action'].map(h=><th key={h} className="text-left px-4 py-2.5 font-medium text-slate-500">{h}</th>)}</tr></thead>
          <tbody>
            {printers.map(p=>(
              <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-800">{p.name}</td>
                <td className="px-4 py-3 text-slate-500">{p.model}</td>
                <td className="px-4 py-3 font-mono text-indigo-600">{p.codeName}</td>
                <td className="px-4 py-3 text-slate-500">{p.location}</td>
                <td className="px-4 py-3 text-slate-500">{p.technology}</td>
                <td className="px-4 py-3 text-slate-500">{p.material}</td>
                <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.status==='printing'?'bg-emerald-100 text-emerald-700':p.status==='idle'?'bg-blue-100 text-blue-700':p.status==='maintenance'?'bg-amber-100 text-amber-700':'bg-red-100 text-red-700'}`}>{p.status}</span></td>
                <td className="px-4 py-3">
                  {confirm===p.id?(
                    <div className="flex items-center gap-1.5">
                      <span className="text-red-600 text-xs">Sure?</span>
                      <button onClick={()=>{deletePrinter(p.id);setConfirm(null);}} className="px-2 py-0.5 bg-red-600 text-white rounded text-xs">Yes</button>
                      <button onClick={()=>setConfirm(null)} className="px-2 py-0.5 border border-slate-200 rounded text-xs">No</button>
                    </div>
                  ):(
                    <button onClick={()=>setConfirm(p.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg border border-red-200"><Trash2 className="w-3.5 h-3.5"/></button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
