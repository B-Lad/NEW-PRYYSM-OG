'use client';
import { useWorkspace, type PrinterStatus } from '@/hooks/use-workspace';

const statusColor: Record<string, string> = { printing:'bg-emerald-100 text-emerald-700 border-emerald-200',idle:'bg-blue-100 text-blue-700 border-blue-200',maintenance:'bg-amber-100 text-amber-700 border-amber-200',offline:'bg-red-100 text-red-700 border-red-200' };

export default function PrintersPage() {
  const { printers, updatePrinterStatus } = useWorkspace();
  const counts = ['printing','idle','maintenance','offline'].reduce((acc:Record<string,number>,s)=>{acc[s]=printers.filter(p=>p.status===s).length;return acc;},{});

  return (
    <div className="p-6 space-y-5">
      <div><h1 className="text-2xl font-bold text-slate-800">Printer Management</h1><p className="text-slate-500 text-sm">{printers.length} printers total</p></div>
      <div className="grid grid-cols-4 gap-3">
        {Object.entries(counts).map(([s,c])=>(
          <div key={s} className={`rounded-xl border p-3 ${statusColor[s]}`}><p className="text-2xl font-bold">{c}</p><p className="text-xs font-medium capitalize">{s}</p></div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {printers.map(p=>(
          <div key={p.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className="flex justify-between items-start mb-3">
              <div><p className="font-bold text-slate-800">{p.name}</p><p className="text-xs text-slate-400">{p.codeName} • {p.location}</p></div>
              <span className={`text-xs px-2 py-1 rounded-full border font-medium ${statusColor[p.status]}`}>{p.status}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-xs mb-4">
              {[['Model',p.model],['Technology',p.technology],['Material',p.material],['Capacity',p.capacity]].map(([l,v])=>(
                <div key={String(l)}><p className="text-slate-400">{l}</p><p className="font-medium text-slate-700">{String(v)}</p></div>
              ))}
            </div>
            {p.currentJob&&<div className="bg-slate-50 rounded-lg p-2 mb-3 text-xs"><p className="font-medium text-slate-700 truncate">{p.currentJob.name}</p><div className="mt-1 bg-slate-200 rounded-full h-1.5"><div className="bg-indigo-600 h-1.5 rounded-full" style={{width:`${p.currentJob.progress}%`}}/></div><p className="text-slate-400 mt-0.5">{p.currentJob.progress}% complete</p></div>}
            <div className="flex gap-1.5 flex-wrap">
              {(['printing','idle','maintenance','offline'] as PrinterStatus[]).filter(s=>s!==p.status).map(s=>(
                <button key={s} onClick={()=>updatePrinterStatus(p.id,s)} className="px-2 py-1 text-xs border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600 transition-colors capitalize">{s}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
