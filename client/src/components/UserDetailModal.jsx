import { Mail, MapPin, Shield, Star, Store, User, X } from 'lucide-react';
import StarRating from './StarRating';

const ROLE_LABELS = {
  ADMIN: 'System Administrator',
  USER: 'Normal User',
  STORE_OWNER: 'Store Owner',
};

export default function UserDetailModal({ user, loading, onClose }) {
  if (!user && !loading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">User Details</h2>
              <p className="text-xs text-slate-500">Account profile & role information</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Loading user details...
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Full Name
                </p>
                <p className="mt-0.5 text-base font-semibold text-slate-900">{user.name}</p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="truncate text-sm font-medium text-slate-800">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Shield className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">Role</p>
                    <p className="text-sm font-medium text-slate-800">
                      {ROLE_LABELS[user.role] || user.role}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 pt-1">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Address</p>
                  <p className="text-sm text-slate-700">{user.address}</p>
                </div>
              </div>
            </div>

            {user.role === 'STORE_OWNER' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                <div className="flex items-center gap-2 text-amber-900">
                  <Store className="h-4 w-4" />
                  <h3 className="text-sm font-semibold">Assigned Store Rating</h3>
                </div>
                {user.store ? (
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {user.store.name}
                      </p>
                      <p className="text-xs text-slate-600">{user.store.address}</p>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 border border-amber-200 shadow-sm">
                      {user.store.averageRating !== null ? (
                        <>
                          <StarRating value={user.store.averageRating} size="sm" />
                          <span className="text-sm font-bold text-slate-900">
                            {user.store.averageRating.toFixed(1)}
                          </span>
                          <span className="text-xs text-slate-500">
                            ({user.store.totalRatings})
                          </span>
                        </>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <Star className="h-4 w-4 text-slate-300" />
                          <span>No ratings yet</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-amber-800">
                    This store owner is not currently linked to any store.
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
