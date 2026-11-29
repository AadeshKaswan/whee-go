import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { WheeGoLogo } from '@/components/brand/WheeGoLogo';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAuth } from '@/hooks/useAuth';

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-[#1C1C22] text-[#F7F4F5]'
        : 'text-[#8E8E9B] hover:bg-[#16161B] hover:text-[#F7F4F5]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#30303A]/60 bg-[#0B0B0E]/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="Whee-Go Home">
          <WheeGoLogo variant="light" size="md" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          <NavLink to={user ? '/explore' : '/login'} className={navLinkClass}>
            Discover
          </NavLink>
          <NavLink to="/how-it-works" className={navLinkClass}>
            How It Works
          </NavLink>
          <NavLink to="/verification-status" className={navLinkClass}>
            Community
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <ThemeToggle />
          {user ? (
            <Link to="/dashboard">
              <Button size="sm">Open Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Join Whee-Go</Button>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="rounded-xl p-2 text-[#F7F4F5] hover:bg-[#16161B]"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="animate-fade-up border-t border-[#30303A]/60 bg-[#0B0B0E] px-4 py-4 text-[#F7F4F5] lg:hidden">
          <div className="flex flex-col gap-1.5">
            <Link to={user ? '/explore' : '/login'} onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-[#16161B]">
              Discover
            </Link>
            <Link to="/how-it-works" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-[#16161B]">
              How It Works
            </Link>
            <Link to="/verification-status" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-[#16161B]">
              Community
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-[#16161B]">
              About
            </Link>
            <div className="mt-2 flex gap-2 border-t border-[#30303A]/60 pt-3">
              {user ? (
                <Link to="/dashboard" className="w-full" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Open Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">Login</Button>
                  </Link>
                  <Link to="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full">Join Whee-Go</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
