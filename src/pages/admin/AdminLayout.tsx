import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  ExternalLink,
  FileBadge2,
  FileEdit,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Pill,
  RefreshCw,
  Search,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { BrandMark } from '../../components/ui/BrandMark';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

export type AdminSection =
  | 'overview'
  | 'inventory'
  | 'enquiries'
  | 'compliance'
  | 'cms'
  | 'integrations'
  | 'users';

interface NotificationRow {
  id: string;
  title: string;
  body: string;
  severity: 'info' | 'warning' | 'critical';
  is_read: boolean;
  created_at: string;
}

const NAV_ITEMS: Array<{ id: AdminSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'inventory', label: 'Inventory & Batches', icon: Pill },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
  { id: 'compliance', label: 'Pharmacist & Licences', icon: FileBadge2 },
  { id: 'cms', label: 'CMS & Profile', icon: FileEdit },
  { id: 'integrations', label: 'Sheets & Sync', icon: RefreshCw },
  { id: 'users', label: 'Roles, Security & Audit', icon: Shield },
];

export function AdminLayout({
  active,
  onNavigate,
  globalSearch,
  onGlobalSearchChange,
  children,
}: {
  active: AdminSection;
  onNavigate: (section: AdminSection) => void;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  children: ReactNode;
}) {
  const { profile, roles, signOut, signOutAllDevices } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    return () => document.documentElement.classList.remove('dark');
  }, [dark]);

  useEffect(() => {
    if (!supabase) return;
    const loadNotifs = async () => {
      const { data } = await supabase!
        .from('malhar_notifications')
        .select('id,title,body,severity,is_read,created_at')
        .order('created_at', { ascending: false })
        .limit(12);
      setNotifications((data ?? []) as NotificationRow[]);
    };
    void loadNotifs();

    const ch = supabase
      .channel('malhar-admin-notifs')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'malhar_notifications' }, () => {
        void loadNotifs();
      })
      .subscribe();
    return () => {
      void supabase?.removeChannel(ch);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAllRead = async () => {
    if (!supabase || unreadCount === 0) return;
    await supabase.from('malhar_notifications').update({ is_read: true }).eq('is_read', false);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const activeLabel = NAV_ITEMS.find((i) => i.id === active)?.label ?? 'Overview';

  return (
    <div className="min-h-screen bg-[#F3F1EA] text-charcoal dark:bg-[#0F1715] dark:text-ivory">
      {/* Sidebar Desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-stone-line bg-paper transition-all duration-300 dark:border-white/10 dark:bg-[#141E1C] lg:flex ${
          collapsed ? 'w-[4.5rem]' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-stone-line px-4 dark:border-white/10">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <BrandMark className="h-8 w-8 shrink-0" />
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate font-editorial text-base leading-none">Malhar Admin</p>
                <p className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-wider text-charcoal-muted dark:text-ivory/50">
                  Pharmacy OS
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-charcoal-muted hover:bg-cream hover:text-charcoal dark:text-ivory/60 dark:hover:bg-white/10"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                title={collapsed ? item.label : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-deep text-ivory shadow-sm'
                    : 'text-charcoal-soft hover:bg-cream hover:text-charcoal dark:text-ivory/70 dark:hover:bg-white/10 dark:hover:text-ivory'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-stone-line p-3 dark:border-white/10">
          <Link
            to="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-charcoal-muted hover:bg-cream hover:text-emerald-deep dark:text-ivory/60 dark:hover:bg-white/10"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            {!collapsed && <span>View Public Site</span>}
          </Link>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-charcoal/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-paper p-4 shadow-2xl dark:bg-[#141E1C]">
            <div className="mb-4 flex items-center justify-between border-b border-stone-line pb-3 dark:border-white/10">
              <div className="flex items-center gap-2">
                <BrandMark className="h-8 w-8" />
                <span className="font-editorial text-lg">Malhar Admin</span>
              </div>
              <button type="button" onClick={() => setMobileOpen(false)} className="rounded-lg p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                      active === item.id ? 'bg-emerald-deep text-ivory' : 'text-charcoal-soft dark:text-ivory/75'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className={`transition-all duration-300 ${collapsed ? 'lg:pl-[4.5rem]' : 'lg:pl-64'}`}>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-stone-line bg-paper px-4 dark:border-white/10 dark:bg-[#141E1C] sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
              className="rounded-lg p-2 text-charcoal hover:bg-cream dark:text-ivory dark:hover:bg-white/10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden items-center gap-1.5 text-xs text-charcoal-muted dark:text-ivory/60 sm:flex">
              <span>Admin</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-medium text-charcoal dark:text-ivory">{activeLabel}</span>
            </div>
          </div>

          <div className="relative hidden max-w-sm flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => onGlobalSearchChange(e.target.value)}
              placeholder="Search inventory, SKU, salt..."
              className="w-full rounded-full border border-stone-line bg-ivory py-1.5 pl-9 pr-4 text-xs text-charcoal dark:border-white/10 dark:bg-white/5 dark:text-ivory"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label="Toggle light/dark theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-line bg-ivory text-charcoal dark:border-white/10 dark:bg-white/5 dark:text-ivory"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-line bg-ivory text-charcoal dark:border-white/10 dark:bg-white/5 dark:text-ivory"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brass px-1 font-mono text-[9px] font-bold text-paper">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-stone-line bg-paper shadow-elevated dark:border-white/10 dark:bg-[#192623]">
                  <div className="flex items-center justify-between border-b border-stone-line px-4 py-3 dark:border-white/10">
                    <span className="text-xs font-semibold">Notifications</span>
                    <button type="button" onClick={() => void markAllRead()} className="text-[11px] text-emerald-deep dark:text-emerald-300">
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-stone-line/60 dark:divide-white/10">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-xs text-charcoal-muted">No notifications yet.</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className={`p-3 text-xs ${n.is_read ? 'opacity-65' : 'bg-emerald-mist/35 dark:bg-white/5'}`}>
                          <p className="font-medium">{n.title}</p>
                          <p className="mt-0.5 text-charcoal-muted dark:text-ivory/60">{n.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-full border border-stone-line bg-ivory py-1 pl-1 pr-3 text-xs dark:border-white/10 dark:bg-white/5"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-deep font-mono text-[11px] font-medium text-ivory">
                  {(profile?.full_name || profile?.email || 'A').slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-[110px] truncate font-medium sm:inline">
                  {profile?.full_name || profile?.email}
                </span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-stone-line bg-paper p-2 shadow-elevated dark:border-white/10 dark:bg-[#192623]">
                  <div className="border-b border-stone-line px-3 py-2 dark:border-white/10">
                    <p className="truncate text-xs font-semibold">{profile?.email}</p>
                    <p className="mt-0.5 font-mono text-[10px] uppercase text-emerald-deep dark:text-emerald-300">
                      {roles.join(', ') || 'No Role'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs hover:bg-cream dark:hover:bg-white/10"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOutAllDevices()}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out All Devices
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
