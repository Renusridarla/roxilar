import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import UpdatePasswordModal from './UpdatePasswordModal';

const ROLE_BADGE_MAP = {
  ADMIN: {
    label: 'System Admin',
    classes: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  STORE_OWNER: {
    label: 'Store Owner',
    classes: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  USER: {
    label: 'Normal User',
    classes: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  if (!user) return null;

  const badge = ROLE_BADGE_MAP[user.role] || ROLE_BADGE_MAP.USER;
  const canUpdatePassword = user.role === 'USER' || user.role === 'STORE_OWNER';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  StoreRate
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
                >
                  {badge.label}
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">
                Signed in as <span className="font-medium text-slate-700">{user.name}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {canUpdatePassword && (
              <button
                type="button"
                onClick={() => setPasswordModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <KeyRound className="h-4 w-4 text-slate-500" />
                <span className="hidden sm:inline">Update Password</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <UpdatePasswordModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
      />
    </>
  );
}
