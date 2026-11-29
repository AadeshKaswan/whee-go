import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BadgeCheck,
  Route,
  Flag,
  MessageSquareText,
  BarChart3,
  Settings,
  ArrowLeft,
} from 'lucide-react';
import { WheeGoLogo } from '@/components/brand/WheeGoLogo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cn } from '@/lib/utils';

const ADMIN_LINKS = [
  { to: '/admin', end: true, label: 'Admin Dashboard', icon: LayoutDashboard },
  { to: '/admin/verifications', label: 'ID Verification', icon: BadgeCheck },
  { to: '/admin/members', label: 'Member Management', icon: Users },
  { to: '/admin/rides', label: 'Ride Moderation', icon: Route },
  { to: '/admin/reports', label: 'User Reports', icon: Flag },
  { to: '/admin/feedback', label: 'Reviews & Feedback', icon: MessageSquareText },
  { to: '/admin/analytics', label: 'Platform Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Admin Settings', icon: Settings },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-[#0B0B0E] text-[#F7F4F5] md:flex">
      <aside className="border-b border-[#30303A]/65 bg-[#111114] text-[#F7F4F5] md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex h-16 items-center justify-between border-b border-[#30303A]/65 px-5">
          <WheeGoLogo variant="light" size="sm" />
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#F43F70]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FF7996]">
              Admin
            </span>
            <ThemeToggle />
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col" aria-label="Admin navigation">
          {ADMIN_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors',
                  isActive
                    ? 'bg-[#F43F70]/16 text-[#FF7996]'
                    : 'text-[#8E8E9B] hover:bg-[#1C1C22] hover:text-[#F7F4F5]'
                )
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[#30303A]/65 p-3">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-[#FF7996] hover:bg-[#1C1C22]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Member App
          </Link>
        </div>
      </aside>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
