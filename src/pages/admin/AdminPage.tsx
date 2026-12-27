import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { stopSmoothScroll } from '../../lib/animations';
import { AdminLoginPage } from './AdminLoginPage';
import { AdminLayout, type AdminSection } from './AdminLayout';
import { AdminOverview } from './AdminOverview';
import { AdminInventory } from './AdminInventory';
import { AdminEnquiries } from './AdminEnquiries';
import { AdminCompliance } from './AdminCompliance';
import { AdminCms } from './AdminCms';
import { AdminIntegrations } from './AdminIntegrations';
import { AdminUsers } from './AdminUsers';

export default function AdminPage() {
  const { session, roles, loading, signOut, refreshProfile } = useAuth();
  const [section, setSection] = useState<AdminSection>('overview');
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => {
    stopSmoothScroll();
    document.title = 'Admin Portal — Malhar Medicals';
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-charcoal-muted">
        Verifying session...
      </div>
    );
  }

  if (!session) {
    return <AdminLoginPage onMfaSuccess={() => void refreshProfile()} />;
  }

  if (roles.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory px-5">
        <div className="max-w-md rounded-3xl border border-stone-line bg-paper p-8 text-center shadow-card">
          <ShieldAlert className="mx-auto h-10 w-10 text-brass-deep" />
          <h1 className="mt-4 font-editorial text-2xl text-charcoal">Access Pending Role Assignment</h1>
          <p className="mt-2 text-xs leading-relaxed text-charcoal-muted">
            Your account is authenticated, but no <code>malhar_user_roles</code> role has been
            assigned yet. Ask the Super Admin to grant your staff role.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" onClick={() => void signOut()} className="rounded-full bg-emerald-deep px-5 py-2 text-xs font-medium text-ivory">
              Sign Out
            </button>
            <Link to="/" className="rounded-full border border-stone-line px-5 py-2 text-xs font-medium text-charcoal">
              Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout
      active={section}
      onNavigate={setSection}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
    >
      {section === 'overview' && <AdminOverview onNavigate={setSection} />}
      {section === 'inventory' && <AdminInventory globalSearch={globalSearch} />}
      {section === 'enquiries' && <AdminEnquiries />}
      {section === 'compliance' && <AdminCompliance />}
      {section === 'cms' && <AdminCms />}
      {section === 'integrations' && <AdminIntegrations />}
      {section === 'users' && <AdminUsers />}
    </AdminLayout>
  );
}
