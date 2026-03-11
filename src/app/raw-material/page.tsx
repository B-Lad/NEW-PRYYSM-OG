'use client';
import { useState } from 'react';
import { useWorkspace } from '@/hooks/use-workspace';
import { Plus, Trash2, LogIn } from 'lucide-react';

const statusColor: Record<string,string> = { New:'bg-blue-100 text-blue-700',Active:'bg-emerald-100 text-emerald-700',Low:'bg-amber-100 text-amber-700',Critical:'bg-red-100 text-red-700',Empty:'bg-slate-100 text-slate-500' };

export default function RawMaterialPage() {
  const { spools, resins, powders, addSpool, deleteSpool, logSpoolUsage, addResin, deleteResin, logResinUsage, addPowder, deletePowder, logPowderUsage } = useWorkspace();
  const [tab, setTab] = useState<'spools'|'resins'|'powders'>('spools');
  const [logId, setLogId] = useState<number|null>(null);
  const [logAmt, setLogAmt] = useState('');

  const doLog = () => {
    if(!logId||!logAmt)return;
    const amt = parseFloat(logAmt);
    if(tab==='spools')logSpoolUsage(logId,amt);
    if(tab==='resins')logResinUsage(logId,amt);
    if(tab==='powders')logPowderUsage(logId,amt);
    setLogId(null);setLogAmt('');
  };

  return (
    <div className="p-6 space-y-5">
      <div><h1 className="text-2xl font-bold text-slate-800">Raw Material</h1><p className="text-slate-500 text-sm">Track material inventory & usage</p></div>

      <div className="flex gap-1 bg-slate-100 rounded-lg p-1 w-fit">
        {(['spools','resins','powders'] as const).map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${tab===t?'bg-white text-slate-800 shadow-sm':'text-slate-500 hover:text-slate-700'}`}>{t} ({t==='spools'?spools.length:t==='resins'?resins.length:powders.length})</button>
        ))}
      </div>

      {logId&&(
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs p-6">
            <div className="flex justify-between items-center mb-4"><h2 className="font-bold text-slate-800">Log Usage</h2><button onClick={()=>setLogId(null)} className="text-2xl text-slate-400 leading-none">×</button></div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount ({tab==='spools'?'g':tab==='resins'?'ml':'kg'})</label>
            <input type="number" step="any" min="0" value={logAmt} onChange={e=>setLogAmt(e.target.value)} placeholder="0" className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4"/>
            <div className="flex gap-3"><button onClick={()=>setLogId(null)} className="flex-1 border border-slate-200 rounded-lg py-2 text-sm hover:bg-slate-50">Cancel</button><button onClick={doLog} className="flex-1 bg-indigo-600 text-white rounded-lg py-2 text-sm font-medium hover:bg-indigo-700">Log</button></div>
          </div>
        </div>
      )}

      {tab==='spools'&&(
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-50 border-b border-slate-100">{['ID','Name','Material','Color','Brand','Weight','Used','Remaining','Status','Actions'].map(h=><th key={h} className="text-left px-4 py-2.5 font-medium text-slate-500">{h}</th>)}</tr></thead>
            <tbody>
              {spools.map(s=>{const pct=Math.round(((s.weight-s.used)/s.weight)*100);return(
                <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-indigo-600">{s.spoolId}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{s.name}</td>
                  <td className="px-4 py-3 text-slate-500">{s.material}</td>
                  <td className="px-4 py-3"><span className="w-5 h-5 rounded-full inline-block border border-slate-200" style={{backgroundColor:s.color}}/></td>
                  <td className="px-4 py-3 text-slate-500">{s.brand}</td>
                  <td className="px-4 py-3">{s.weight}g</td>
                  <td className="px-4 py-3">{s.used}g</td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="w-16 h-1.5 bg-slate-200 rounded-full"><div className="h-full bg-indigo-600 rounded-full" style={{width:`${pct}%`}}/></div><span>{pct}%</span></div></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[s.status]}`}>{s.status}</span></td>
                  <td className="px-4 py-3 flex gap-1.5">
                    <button onClick={()=>setLogId(s.id)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg border border-indigo-200"><LogIn className="w-3.5 h-3.5"/></button>
                    <button onClick={()=>deleteSpool(s.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg border border-red-200"><Trash2 className="w-3.5 h-3.5"/></button>
                  </td>
                </tr>
              );})}
            </tbody>
          </table>
        </div>
      )}

      {tab==='resins'&&(
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-50 border-b border-slate-100">{['ID','Name','Type','Color','Volume (ml)','Used','Status','Actions'].map(h=><th key={h} className="text-left px-4 py-2.5 font-medium text-slate-500">{h}</th>)}</tr></thead>
            <tbody>
              {resins.map(r=>(
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-indigo-600">{r.resinId}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{r.name}</td>
                  <td className="px-4 py-3 text-slate-500">{r.type}</td>
                  <td className="px-4 py-3"><span className="w-5 h-5 rounded-full inline-block border border-slate-200" style={{backgroundColor:r.color}}/></td>
                  <td className="px-4 py-3">{r.volume}</td>
                  <td className="px-4 py-3">{r.used}ml</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[r.status]}`}>{r.status}</span></td>
                  <td className="px-4 py-3 flex gap-1.5">
                    <button onClick={()=>setLogId(r.id)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg border border-indigo-200"><LogIn className="w-3.5 h-3.5"/></button>
                    <button onClick={()=>deleteResin(r.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg border border-red-200"><Trash2 className="w-3.5 h-3.5"/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab==='powders'&&(
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-50 border-b border-slate-100">{['ID','Name','Material','Weight (kg)','Used','Status','Actions'].map(h=><th key={h} className="text-left px-4 py-2.5 font-medium text-slate-500">{h}</th>)}</tr></thead>
            <tbody>
              {powders.map(p=>(
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-indigo-600">{p.powderId}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{p.name}</td>
                  <td className="px-4 py-3 text-slate-500">{p.material}</td>
                  <td className="px-4 py-3">{p.weight}kg</td>
                  <td className="px-4 py-3">{p.used}kg</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[p.status]}`}>{p.status}</span></td>
                  <td className="px-4 py-3 flex gap-1.5">
                    <button onClick={()=>setLogId(p.id)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg border border-indigo-200"><LogIn className="w-3.5 h-3.5"/></button>
                    <button onClick={()=>deletePowder(p.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg border border-red-200"><Trash2 className="w-3.5 h-3.5"/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
