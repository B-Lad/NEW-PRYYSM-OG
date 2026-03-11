'use client';
import { useWorkspace } from '@/hooks/use-workspace';

const statusColor: Record<string,string> = { New:'bg-blue-100 text-blue-700',Active:'bg-emerald-100 text-emerald-700',Low:'bg-amber-100 text-amber-700',Critical:'bg-red-100 text-red-700',Empty:'bg-slate-100 text-slate-500' };

export default function MaterialLogPage() {
  const { spools, resins, powders, printers } = useWorkspace();
  const printerName = (id?: string|null) => id ? printers.find(p=>p.id===id)?.name||id : '—';

  const allMats = [
    ...spools.map(s=>({id:s.spoolId,name:s.name,type:'Spool',material:s.material,totalUnit:`${s.weight}g`,usedUnit:`${s.used}g`,remainPct:Math.round(((s.weight-s.used)/s.weight)*100),status:s.status,assigned:printerName(s.assignedToPrinterId),location:s.location||'—'})),
    ...resins.map(r=>({id:r.resinId,name:r.name,type:'Resin',material:r.type,totalUnit:`${r.volume}ml`,usedUnit:`${r.used}ml`,remainPct:Math.round(((r.volume-r.used)/r.volume)*100),status:r.status,assigned:printerName(r.assignedToPrinterId),location:r.location||'—'})),
    ...powders.map(p=>({id:p.powderId,name:p.name,type:'Powder',material:p.material,totalUnit:`${p.weight}kg`,usedUnit:`${p.used}kg`,remainPct:Math.round(((p.weight-p.used)/p.weight)*100),status:p.status,assigned:printerName(p.assignedToPrinterId),location:p.location||'—'})),
  ];

  return (
    <div className="p-6 space-y-5">
      <div><h1 className="text-2xl font-bold text-slate-800">Material Log</h1><p className="text-slate-500 text-sm">Full audit of all materials ({allMats.length} items)</p></div>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead><tr className="bg-slate-50 border-b border-slate-100">{['ID','Name','Type','Material','Total','Used','Remaining','Status','Assigned To','Location'].map(h=><th key={h} className="text-left px-4 py-2.5 font-medium text-slate-500 whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody>
              {allMats.map(m=>(
                <tr key={m.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-indigo-600 whitespace-nowrap">{m.id}</td>
                  <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{m.name}</td>
                  <td className="px-4 py-3"><span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-600">{m.type}</span></td>
                  <td className="px-4 py-3 text-slate-500">{m.material}</td>
                  <td className="px-4 py-3">{m.totalUnit}</td>
                  <td className="px-4 py-3">{m.usedUnit}</td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="w-14 h-1.5 bg-slate-200 rounded-full"><div className={`h-full rounded-full ${m.remainPct>50?'bg-emerald-500':m.remainPct>20?'bg-amber-500':'bg-red-500'}`} style={{width:`${m.remainPct}%`}}/></div><span>{m.remainPct}%</span></div></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[m.status]}`}>{m.status}</span></td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{m.assigned}</td>
                  <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{m.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
