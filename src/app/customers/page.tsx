'use client';
import { useState, useMemo } from 'react';
import { useWorkspace, type Customer } from '@/hooks/use-workspace';
import { Plus, Search, Edit2, X } from 'lucide-react';

export default function CustomersPage() {
  const { customers, documents, addCustomer, updateCustomer, deleteCustomer } = useWorkspace();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Customer | null>(null);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', phone:'', address:'', company:'', taxId:'' });

  const filtered = customers.filter(c=>{const q=search.toLowerCase();return !q||c.name.toLowerCase().includes(q)||c.email.toLowerCase().includes(q)||c.company?.toLowerCase().includes(q)||'';});

  const custDocs = useMemo(()=>selected?documents.filter(d=>d.customerId===selected.id):[], [selected, documents]);

  const handleSave = ()=>{
    if(!form.name||!form.email)return;
    if(editing){updateCustomer({...editing,...form});}
    else{addCustomer(form);}
    setShowForm(false);setEditing(null);setForm({name:'',email:'',phone:'',address:'',company:'',taxId:''});
  };

  const openEdit=(c:Customer)=>{setEditing(c);setForm({name:c.name,email:c.email,phone:c.phone||'',address:c.address||'',company:c.company||'',taxId:c.taxId||''});setShowForm(true);};

  return(
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-slate-800">Customers</h1><p className="text-slate-500 text-sm">{customers.length} customers</p></div>
        <button onClick={()=>{setEditing(null);setForm({name:'',email:'',phone:'',address:'',company:'',taxId:''});setShowForm(true);}} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700"><Plus className="w-4 h-4"/>Add Customer</button>
      </div>

      {showForm&&(
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-5"><h2 className="font-bold text-slate-800 text-lg">{editing?'Edit':'New'} Customer</h2><button onClick={()=>{setShowForm(false);setEditing(null);}} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">×</button></div>
            <div className="grid grid-cols-2 gap-3">
              {[{l:'Full Name *',k:'name',span:2},{l:'Email *',k:'email',span:2},{l:'Phone',k:'phone',span:1},{l:'Company',k:'company',span:1},{l:'Tax ID',k:'taxId',span:1}].map(f=>(
                <div key={f.k} className={f.span===2?'col-span-2':''}>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">{f.l}</label>
                  <input value={(form as any)[f.k]} onChange={e=>setForm({...form,[f.k]:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                </div>
              ))}
              <div className="col-span-2"><label className="block text-xs font-medium text-slate-600 mb-1.5">Address</label><textarea value={form.address} onChange={e=>setForm({...form,address:e.target.value})} rows={2} className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"/></div>
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={()=>{setShowForm(false);setEditing(null);}} className="px-4 py-2 border border-slate-200 rounded-lg text-sm hover:bg-slate-50">Cancel</button>
              <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">Save</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-3 border-b border-slate-100">
            <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search…" className="w-full pl-9 border border-slate-200 rounded-lg py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"/></div>
          </div>
          <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
            {filtered.map(c=>(
              <div key={c.id} onClick={()=>setSelected(c)} className={`p-3 cursor-pointer hover:bg-slate-50 transition-colors ${selected?.id===c.id?'bg-indigo-50 border-l-2 border-indigo-500':''}`}>
                <p className="font-semibold text-slate-800 text-sm">{c.name}</p>
                <p className="text-xs text-slate-400">{c.email}</p>
                {c.company&&<p className="text-xs text-slate-400">{c.company}</p>}
              </div>
            ))}
          </div>
        </div>

        {selected?(
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
              <div className="flex justify-between items-start mb-4">
                <div><h2 className="font-bold text-slate-800 text-xl">{selected.name}</h2><p className="text-slate-400 text-sm">{selected.customerCode}</p></div>
                <button onClick={()=>openEdit(selected)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50"><Edit2 className="w-3 h-3"/>Edit</button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[['Email',selected.email],['Phone',selected.phone],['Company',selected.company],['Tax ID',selected.taxId],['Address',selected.address]].filter(([,v])=>v).map(([l,v])=>(
                  <div key={String(l)}><p className="text-xs text-slate-400 mb-0.5">{l}</p><p className="font-medium text-slate-800 text-sm">{String(v)}</p></div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100"><h3 className="font-semibold text-slate-700 text-sm">Documents ({custDocs.length})</h3></div>
              {custDocs.length===0?<p className="text-center py-8 text-slate-400 text-sm">No documents yet</p>:(
                <table className="w-full text-xs"><thead><tr className="bg-slate-50">{['ID','Type','Order #','Date','Amount'].map(h=><th key={h} className="text-left px-4 py-2.5 font-medium text-slate-500">{h}</th>)}</tr></thead>
                  <tbody>{custDocs.map(d=>(
                    <tr key={d.id} className="border-t border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-mono text-indigo-600">{d.id}</td>
                      <td className="px-4 py-2.5"><span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700">{d.type}</span></td>
                      <td className="px-4 py-2.5">{d.orderNumber}</td>
                      <td className="px-4 py-2.5 text-slate-400">{d.date}</td>
                      <td className="px-4 py-2.5 font-semibold">${d.amount.toLocaleString(undefined,{maximumFractionDigits:0})}</td>
                    </tr>
                  ))}</tbody>
                </table>
              )}
            </div>
          </div>
        ):(
          <div className="lg:col-span-2 flex items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-300 h-48">
            <p className="text-slate-400 text-sm">Select a customer to view details</p>
          </div>
        )}
      </div>
    </div>
  );
}
