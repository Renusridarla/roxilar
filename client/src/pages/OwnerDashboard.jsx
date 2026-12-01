import { useCallback, useEffect, useState } from 'react';
import { MapPin, MessageSquare, Star, Store } from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import SortableHeader from '../components/SortableHeader';
import StarRating from '../components/StarRating';

export default function OwnerDashboard() {
  const [dashboard, setDashboard] = useState({
    store: null,
    averageRating: null,
    totalRatings: 0,
    ratings: [],
  });
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ sortBy: 'date', sortOrder: 'desc' });

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/owner/dashboard', {
        params: sort,
      });
      setDashboard(res.data);
    } catch (err) {
      console.error('Failed to load owner dashboard', err);
    } finally {
      setLoading(false);
    }
  }, [sort]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleSort = (field) => {
    setSort((prev) => ({
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Store Owner Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Monitor your store&apos;s customer satisfaction and submitted ratings
          </p>
        </div>

        {loading && !dashboard.store ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
            Loading store analytics...
          </div>
        ) : !dashboard.store ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
            <Store className="mx-auto h-10 w-10 text-amber-500" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">
              No Store Linked Yet
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Ask a System Administrator to link your account to a registered store.
            </p>
          </div>
        ) : (
          <>
            {/* Prominent Store & Rating Summary */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-1">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Store className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Your Store
                    </p>
                    <h2 className="text-lg font-bold text-slate-900">
                      {dashboard.store.name}
                    </h2>
                  </div>
                </div>
                <div className="mt-4 flex items-start gap-2 text-sm text-slate-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  <span>{dashboard.store.address}</span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Average Store Rating
                  </p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-3xl font-bold tracking-tight text-slate-900">
                      {dashboard.averageRating !== null
                        ? dashboard.averageRating.toFixed(1)
                        : 'No ratings yet'}
                    </span>
                    {dashboard.averageRating !== null && (
                      <span className="text-sm font-medium text-slate-400">/ 5.0</span>
                    )}
                  </div>
                  {dashboard.averageRating !== null && (
                    <div className="mt-2">
                      <StarRating value={dashboard.averageRating} size="md" />
                    </div>
                  )}
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                  <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Total Submitted Ratings
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {dashboard.totalRatings}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    From verified StoreRate customers
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <MessageSquare className="h-6 w-6" />
                </div>
              </div>
            </section>

            {/* Users Who Submitted Ratings Table */}
            <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Users Who Submitted Ratings
                </h2>
                <p className="text-xs text-slate-500">
                  Click any column header to sort ascending or descending
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <SortableHeader
                        label="User Name"
                        field="userName"
                        sortBy={sort.sortBy}
                        sortOrder={sort.sortOrder}
                        onSort={handleSort}
                      />
                      <SortableHeader
                        label="User Email"
                        field="userEmail"
                        sortBy={sort.sortBy}
                        sortOrder={sort.sortOrder}
                        onSort={handleSort}
                      />
                      <SortableHeader
                        label="Submitted Rating"
                        field="rating"
                        sortBy={sort.sortBy}
                        sortOrder={sort.sortOrder}
                        onSort={handleSort}
                      />
                      <SortableHeader
                        label="Date"
                        field="date"
                        sortBy={sort.sortBy}
                        sortOrder={sort.sortOrder}
                        onSort={handleSort}
                      />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {dashboard.ratings.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-12 text-center text-sm text-slate-500"
                        >
                          No users have submitted a rating for this store yet.
                        </td>
                      </tr>
                    ) : (
                      dashboard.ratings.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition">
                          <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">
                            {item.userName}
                          </td>
                          <td className="px-4 py-3.5 text-sm text-slate-600">
                            {item.userEmail}
                          </td>
                          <td className="px-4 py-3.5 text-sm">
                            <div className="inline-flex items-center gap-2">
                              <StarRating value={item.rating} size="sm" />
                              <span className="font-semibold text-slate-800">
                                {item.rating} / 5
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-sm text-slate-600">
                            {new Date(item.date).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
