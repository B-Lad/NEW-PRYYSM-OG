'use client';
import { useState, useRef, useEffect } from 'react';
import { useWorkspace } from '@/hooks/use-workspace';
import { useAuth } from '@/hooks/use-auth';
import { Bot, Send, Plus, Loader2, User } from 'lucide-react';

interface Message { role: 'user' | 'assistant'; content: string; }
interface Conversation { id: string; title: string; messages: Message[]; }

export default function AiChatPage() {
  const { user } = useAuth();
  const { orders, printers, customers, spools, resins, inventory, unassignedJobs } = useWorkspace();
  const [conversations, setConversations] = useState<Conversation[]>([{ id: '1', title: 'New Chat', messages: [] }]);
  const [activeId, setActiveId] = useState('1');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const active = conversations.find(c => c.id === activeId)!;

  const workspaceContext = `You are Pryysm AI, the intelligent assistant for ${user?.name}'s 3D printing farm.
Current workspace snapshot:
- Orders: ${orders.length} total (${orders.filter(o=>o.status==='pending').length} pending, ${orders.filter(o=>o.status==='in-progress').length} in-progress, ${orders.filter(o=>o.status==='overdue').length} overdue)
- Printers: ${printers.length} total (${printers.filter(p=>p.status==='printing').length} printing, ${printers.filter(p=>p.status==='idle').length} idle, ${printers.filter(p=>p.status==='maintenance').length} maintenance)
- Customers: ${customers.length} customers
- Materials: ${spools.length} spools, ${resins.length} resins
- Inventory alerts: ${inventory.filter(i=>i.status!=='In Stock').length} items below minimum
- Unassigned jobs: ${unassignedJobs.length}
Recent orders: ${orders.slice(0,5).map(o=>`${o.orderNumber} (${o.customer}, ${o.status}, due ${o.deadline})`).join('; ')}
Critical materials: ${[...spools,...resins].filter(m=>m.status==='Critical'||m.status==='Low').slice(0,5).map(m=>m.name).join(', ')||'None'}
Answer questions about production, materials, scheduling, and business insights. Be concise and professional.`;

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [active.messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg: Message = { role: 'user', content: input };
    const newMsgs = [...active.messages, userMsg];
    const title = active.messages.length === 0 ? input.slice(0, 40) : active.title;
    setConversations(prev => prev.map(c => c.id === activeId ? { ...c, messages: newMsgs, title } : c));
    setInput(''); setLoading(true);

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMsgs, systemPrompt: workspaceContext }),
      });
      const data = await resp.json();
      const aiMsg: Message = { role: 'assistant', content: data.content || 'Sorry, I encountered an error.' };
      setConversations(prev => prev.map(c => c.id === activeId ? { ...c, messages: [...newMsgs, aiMsg] } : c));
    } catch {
      setConversations(prev => prev.map(c => c.id === activeId ? { ...c, messages: [...newMsgs, { role: 'assistant', content: 'Failed to connect. Please check your API key.' }] } : c));
    } finally { setLoading(false); }
  };

  const newChat = () => {
    const id = Date.now().toString();
    setConversations(prev => [...prev, { id, title: 'New Chat', messages: [] }]);
    setActiveId(id);
  };

  return (
    <div className="flex h-[calc(100vh-0px)] bg-slate-50">
      {/* Sidebar */}
      <div className="w-56 bg-slate-900 flex flex-col border-r border-slate-700">
        <div className="p-3 border-b border-slate-700/50">
          <button onClick={newChat} className="flex items-center gap-2 w-full bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors">
            <Plus className="w-4 h-4"/> New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {[...conversations].reverse().map(c=>(
            <button key={c.id} onClick={()=>setActiveId(c.id)} className={`w-full text-left px-3 py-2 mx-1 rounded-lg text-xs transition-colors truncate ${activeId===c.id?'bg-slate-700 text-white':'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
              {c.title}
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-white flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center"><Bot className="w-4 h-4 text-indigo-600"/></div>
          <div><p className="font-semibold text-slate-800 text-sm">Pryysm AI</p><p className="text-xs text-slate-400">Knows your workspace in real-time</p></div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {active.messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 gap-3 text-center">
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center"><Bot className="w-8 h-8 text-indigo-600"/></div>
              <h3 className="font-semibold text-slate-700">Ask Pryysm AI anything</h3>
              <p className="text-slate-400 text-sm max-w-sm">Your AI has live access to your orders, printers, materials, and customers.</p>
              <div className="flex flex-wrap gap-2 justify-center mt-2">
                {['Which orders are overdue?','What materials are running low?','How many printers are idle?','Summarize today\'s status'].map(q=>(
                  <button key={q} onClick={()=>setInput(q)} className="text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-full text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-colors">{q}</button>
                ))}
              </div>
            </div>
          )}

          {active.messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role==='user'?'justify-end':''}`}>
              {m.role==='assistant'&&<div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5"><Bot className="w-4 h-4 text-indigo-600"/></div>}
              <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${m.role==='user'?'bg-indigo-600 text-white rounded-br-none':'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-sm'}`}>
                {m.content}
              </div>
              {m.role==='user'&&<div className="w-8 h-8 bg-slate-200 rounded-lg flex items-center justify-center shrink-0 mt-0.5"><User className="w-4 h-4 text-slate-600"/></div>}
            </div>
          ))}

          {loading&&<div className="flex gap-3"><div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center shrink-0"><Bot className="w-4 h-4 text-indigo-600"/></div><div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm"><Loader2 className="w-4 h-4 animate-spin text-slate-400"/></div></div>}
          <div ref={bottomRef}/>
        </div>

        <div className="p-4 bg-white border-t border-slate-200">
          <div className="flex gap-2">
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Ask about your print farm…" className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
            <button onClick={send} disabled={!input.trim()||loading} className="w-11 h-11 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-colors">
              <Send className="w-4 h-4"/>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
