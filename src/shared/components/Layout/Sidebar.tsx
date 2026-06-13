import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Gauge,
  Upload,
  TrendingUp,
  AlertTriangle,
  Users,
  Target,
  Layers,
  FileBarChart,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: '仪表盘', icon: <Gauge size={20} /> },
  { to: '/data-ingestion', label: '数据接入', icon: <Upload size={20} /> },
  { to: '/oee-trend', label: 'OEE 趋势', icon: <TrendingUp size={20} /> },
  { to: '/downtime-analysis', label: '停机分析', icon: <AlertTriangle size={20} /> },
  { to: '/shift-comparison', label: '班次对比', icon: <Users size={20} /> },
  { to: '/target-tracking', label: '目标追踪', icon: <Target size={20} /> },
  { to: '/hierarchy-drill', label: '层级下钻', icon: <Layers size={20} /> },
  { to: '/report-center', label: '报表中心', icon: <FileBarChart size={20} /> },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full bg-white border-r border-slate-200 transition-all duration-300 z-40',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-industrial-700 rounded-lg flex items-center justify-center">
              <Gauge size={18} className="text-white" />
            </div>
            <span className="font-bold text-industrial-800">OEE 平台</span>
          </div>
        )}
        <button
          onClick={onToggle}
          className={cn(
            'p-2 rounded-lg hover:bg-slate-100 transition-colors',
            collapsed && 'mx-auto'
          )}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav className="p-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'nav-item',
                isActive && 'nav-item-active',
                collapsed && 'justify-center px-2'
              )
            }
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200">
          <div className="bg-industrial-50 rounded-lg p-3">
            <p className="text-xs text-industrial-600 font-medium">系统状态</p>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm text-slate-700">数据实时同步中</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
