import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  PlusCircle,
  Route,
  MessageSquare,
  Bell,
  User,
  Settings,
  HelpCircle,
  ShieldCheck,
  LogOut,
  BadgeCheck,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { WheeGoLogo } from '@/components/brand/WheeGoLogo';
import { Avatar } from '@/components/ui/Avatar';
import { VerificationBadge } from '@/components/ui/Badge';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAuth } from '@/hooks/useAuth';
import { useRealtimeSync } from '@/hooks/useRealtimeSync';
import { wheegoApi } from '@/services/api';
import { cn } from '@/lib/utils';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useRealtimeSync(user?.id);

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => wheegoApi.listNotifications(),
    enabled: Boolean(user),
  });

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => wheegoApi.listConversations(),
    enabled: Boolean(user),
  });

  const unreadNotifs = notifications.filter((n) => !n.isRead).length;
  const unreadMessages = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  const desktopNav = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/post-ride', label: 'Post a Ride', icon: PlusCircle },
    { to: '/my-journeys', label: 'My Journeys', icon: Route },
    { to: '/messages', label: 'Messages', icon: MessageSquare, badge: unreadMessages },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Settings },
    { to: '/help', label: 'Help & Support', icon: HelpCircle },
  ];

  const mobileNav = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/post-ride', label: 'Post', icon: PlusCircle },
    { to: '/messages', label: 'Messages', icon: MessageSquare, badge: unreadMessages },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0E] pb-20 text-[#F7F4F5] md:flex md:pb-0">
      {/* Deep Obsidian Consumer Navigation Rail */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:border-r md:border-[#30303A]/65 md:bg-[#111114]">
        <div className="flex h-16 items-center justify-between border-b border-[#30303A]/65 px-5">
          <Link to="/dashboard">
            <WheeGoLogo variant="light" size="sm" />
          </Link>
          <ThemeToggle />
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Workspace navigation">
          {desktopNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-[#F43F70]/14 font-semibold text-[#FF7996]'
                    : 'text-[#8E8E9B] hover:bg-[#1C1C22] hover:text-[#F7F4F5]'
                )
              }
            >
              <span className="flex items-center gap-3">
                <item.icon className="h-4 w-4" />
                {item.label}
              </span>
              {item.badge ? (
                <span className="rounded-full bg-[#F43F70] px-2 py-0.5 text-[11px] font-bold text-[#F7F4F5]">
                  {item.badge}
                </span>
              ) : null}
            </NavLink>
          ))}

          {user?.verificationStatus !== 'VERIFIED' && (
            <NavLink
              to="/verification"
              className={({ isActive }) =>
                cn(
                  'mt-3 flex items-center gap-3 rounded-xl border border-[#F43F70]/30 bg-[#F43F70]/12 px-3.5 py-2.5 text-sm font-semibold text-[#FF7996] shadow-sm',
                  isActive && 'ring-2 ring-[#F43F70]'
                )
              }
            >
              <BadgeCheck className="h-4 w-4" />
              Complete ID Verification
            </NavLink>
          )}

          {user?.isAdmin && (
            <div className="pt-4">
              <p className="px-3.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8E8E9B]">
                Administration
              </p>
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                    isActive
                      ? 'bg-[#F43F70] text-[#F7F4F5]'
                      : 'text-[#C8C8D2] hover:bg-[#1C1C22] hover:text-[#F7F4F5]'
                  )
                }
              >
                <ShieldCheck className="h-4 w-4 text-[#FF7996]" />
                Admin Console
              </NavLink>
            </div>
          )}
        </nav>

        {user && (
          <div className="border-t border-[#30303A]/65 p-3">
            <div className="flex items-center gap-3 rounded-xl border border-[#30303A]/70 bg-[#0B0B0E] p-2.5">
              <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#F7F4F5]">{user.fullName}</p>
                <p className="truncate text-[11px] capitalize text-[#8E8E9B]">{user.accountType}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
                aria-label="Logout"
                className="rounded-lg p-1.5 text-[#8E8E9B] hover:bg-[#F43F70]/15 hover:text-[#FF7996]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#30303A]/65 bg-[#0B0B0E]/92 px-4 backdrop-blur-md md:hidden">
          <Link to="/dashboard">
            <WheeGoLogo size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            {user && <VerificationBadge status={user.verificationStatus} isDemo={user.isDemo} />}
            <ThemeToggle />
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative rounded-full p-2 text-[#F7F4F5] hover:bg-[#16161B]"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifs > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F43F70] px-1 text-[10px] font-bold text-[#F7F4F5]">
                  {unreadNotifs}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 sm:px-6 sm:py-6 lg:px-8">
          <div key={location.pathname} className="animate-fade-up">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#30303A]/70 bg-[#111114]/95 pb-[env(safe-area-inset-bottom)] text-[#F7F4F5] backdrop-blur-xl md:hidden"
      >
        {mobileNav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'relative flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10.5px] font-medium transition-colors',
                isActive ? 'font-semibold text-[#FF7996]' : 'text-[#8E8E9B]'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 h-0.5 w-7 rounded-full bg-[#F43F70]"
                  />
                )}
                <span
                  className={cn(
                    'flex h-7 w-11 items-center justify-center rounded-full transition-colors',
                    isActive && 'bg-[#F43F70]/14'
                  )}
                >
                  <item.icon className="h-[18px] w-[18px]" />
                </span>
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="absolute right-3 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F43F70] px-1 text-[10px] font-bold text-[#F7F4F5]">
                    {item.badge}
                  </span>
                ) : null}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
