'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard, ShoppingCart, Users, Printer, Boxes,
  PlusCircle, ListTree, PackageCheck, History,
  Workflow, Bot, ChevronLeft, ChevronRight, Settings, LogOut, Layers
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tracking', label: 'Project Tracking', icon: Workflow },
  { href: '/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/job-allotment', label: 'Job Allotment', icon: ListTree },
  { href: '/printers', label: 'Printer Management', icon: Printer },
  { href: '/add-remove-printer', label: 'Add/Remove Printer', icon: PlusCircle },
  { href: '/raw-material', label: 'Raw Material', icon: Boxes },
  { href: '/material-log', label: 'Material Log', icon: History },
  { href: '/inventory', label: 'Spares & Stores', icon: Boxes },
  { href: '/order-dispatch', label: 'Order Dispatch', icon: PackageCheck },
  { href: '/ai-chat', label: 'AI Chat', icon: Bot },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`${collapsed ? 'w-14' : 'w-60'} bg-slate-900 text-white flex flex-col shrink-0 transition-all duration-200 h-screen sticky top-0`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-3 py-4 border-b border-slate-700/50">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shrink-0">
          <Layers className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="font-bold text-sm text-indigo-300 leading-none">Pryysm</p>
            <p className="text-xs text-slate-400 mt-0.5">by 3D Prodigy</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 scrollbar-hide">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 mx-1 rounded-lg text-xs font-medium transition-colors ${active ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
              title={collapsed ? label : undefined}>
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-700/50 p-3 space-y-1">
        {!collapsed && user && (
          <div className="px-2 py-2 mb-1">
            <p className="text-xs font-medium text-white truncate">{user.name}</p>
            <p className="text-xs text-slate-400 truncate">{user.email}</p>
          </div>
        )}
        <button onClick={() => logout()} className="flex items-center gap-3 w-full px-2 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
        <button onClick={() => setCollapsed(c => !c)} className="flex items-center gap-3 w-full px-2 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
          {collapsed ? <ChevronRight className="w-4 h-4 shrink-0" /> : <ChevronLeft className="w-4 h-4 shrink-0" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
