'use client';
import { useState } from 'react';
import { useWorkspace, type UnassignedJob } from '@/hooks/use-workspace';
import { Zap, UserCheck } from 'lucide-react';

export default function JobAllotmentPage() {
  const { unassignedJobs, printers, assignJobToPrinter, autoAssignJob, deleteUnassignedJob } = useWorkspace();
  const [assigning, setAssigning] = useState<UnassignedJob | null>(null);
  const [selectedPrinter, setSelectedPrinter] = useState('');

  const compatible = assigning ? printers.filter(p => !assigning.requiredTechnology || p.technology === assigning.requiredTechnology) : [];

  return (
    <div className="p-6 space-y-5">
      <div><h1 className="text-2xl font-bold text-slate-800">Job Allotment</h1><p className="text-slate-500 text-sm">Assign print jobs to printers</p></div>

      {assigning && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4"><h2 className="font-bold text-slate-800">Assign Job</h2><button onClick={()=>{setAssigning(null);setSelectedPrinter('');}} className="text-2xl text-slate-400 leading-none">×</button></div>
            <div className="bg-slate-50 rounded-xl p-3 mb-4 text-sm">
              <p className="font-semibold text-slate-800">{assigning.name}</p>
              <p className="text-slate-400 text-xs">{assigning.requiredTechnology} • {assigning.items} items • Due {assigning.deadline}</p>
            </div>
            <p className="text-xs font-semibold text-slate-600 mb-2">Select Printer:</p>
            <div className="space-y-2 mb-4">
              {compatible.length===0?<p className="text-sm text-slate-400">No compatible printers available</p>:compatible.map(p=>(
                <label key={p.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedPrinter===p.id?'border-indigo-500 bg-indigo-50':'border-slate-200 hover:border-slate-300'}`}>
                  <input type="radio" name="printer" value={p.id} checked={selectedPrinter===p.id} onChange={e=>setSelectedPrinter(e.target.value)} className="text-indigo-600"/>
                  <div className="flex-1"><p className="font-medium text-sm text-slate-800">{p.name}</p><p className="text-xs text-slate-400">{p.codeName} • {p.technology} • {p.location}</p></div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${p.status==='idle'?'bg-emerald-100 text-emerald-700':'bg-amber-100 text-amber-700'}`}>{p.status}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-3">
              <button onClick={()=>{setAssigning(null);setSelectedPrinter('');}} className="px-4 py-2 border border-slate-200 rounded-lg text-sm hover:bg-slate-50">Cancel</button>
              <button disabled={!selectedPrinter} onClick={()=>{if(selectedPrinter){assignJobToPrinter(assigning,selectedPrinter);setAssigning(null);setSelectedPrinter('');}}} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">Assign</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-700 text-sm">Job Queue ({unassignedJobs.length})</h2>
          </div>
          {unassignedJobs.length===0?<p className="text-center py-12 text-slate-400 text-sm">No unassigned jobs 🎉</p>:(
            <div className="divide-y divide-slate-100">
              {unassignedJobs.map(job=>(
                <div key={job.id} className="p-4 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 text-sm truncate">{job.name}</p>
                    <p className="text-xs text-slate-400">{job.requiredTechnology} • {job.items} items • Due {job.deadline}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${job.priority==='high'?'bg-red-100 text-red-700':job.priority==='medium'?'bg-amber-100 text-amber-700':'bg-slate-100 text-slate-600'}`}>{job.priority}</span>
                  <button onClick={()=>autoAssignJob(job)} title="Auto-assign" className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg border border-emerald-200"><Zap className="w-3.5 h-3.5"/></button>
                  <button onClick={()=>setAssigning(job)} title="Manual assign" className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg border border-indigo-200"><UserCheck className="w-3.5 h-3.5"/></button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100"><h2 className="font-semibold text-slate-700 text-sm">Printer Status</h2></div>
          <div className="divide-y divide-slate-100">
            {printers.map(p=>(
              <div key={p.id} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div><p className="font-semibold text-slate-800 text-sm">{p.name}</p><p className="text-xs text-slate-400">{p.codeName} • {p.technology} • {p.location}</p></div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.status==='printing'?'bg-emerald-100 text-emerald-700':p.status==='idle'?'bg-blue-100 text-blue-700':p.status==='maintenance'?'bg-amber-100 text-amber-700':'bg-red-100 text-red-700'}`}>{p.status}</span>
                </div>
                {p.currentJob&&<div className="bg-slate-50 rounded-lg p-2 text-xs"><p className="font-medium text-slate-700">{p.currentJob.name}</p><div className="mt-1 bg-slate-200 rounded-full h-1.5"><div className="bg-indigo-600 h-1.5 rounded-full" style={{width:`${p.currentJob.progress}%`}}/></div><p className="text-slate-400 mt-0.5">{p.currentJob.progress}%</p></div>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
