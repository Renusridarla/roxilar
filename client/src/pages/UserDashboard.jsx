import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  MapPin,
  Search,
  Star,
  Store,
} from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import StarRating from '../components/StarRating';

export default function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [savingStoreId, setSavingStoreId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/stores', {
        params: {
          name: filters.name,
          address: filters.address,
          sortBy,
          sortOrder,
        },
      });
      setStores(res.data.stores || []);
    } catch (err) {
      console.error('Failed to fetch stores', err);
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStores();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchStores]);

  const handleRateStore = async (storeId, ratingValue) => {
    setSavingStoreId(storeId);
    setFeedback(null);
    try {
      const res = await api.post(`/stores/${storeId}/rate`, {
        rating: ratingValue,
      });

      setStores((prev) =>
        prev.map((store) =>
          store.id === storeId
            ? {
                ...store,
                userRating: res.data.userRating,
                averageRating: res.data.averageRating,
                totalRatings: res.data.totalRatings,
              }
            : store
        )
      );

      setFeedback({
        type: 'success',
        message: `Your rating (${ratingValue}/5) has been saved!`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to submit rating.',
      });
    } finally {
      setSavingStoreId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Explore & Rate Stores
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Search registered stores by name or address and submit or update your rating
            </p>
          </div>
          <div className="text-sm font-medium text-slate-500">
            Showing <span className="font-semibold text-slate-800">{stores.length}</span>{' '}
            {stores.length === 1 ? 'store' : 'stores'}
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {feedback.message}
          </div>
        )}

        {/* Search & Sorting Toolbar */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filters.name}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Search by Store Name..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filters.address}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, address: e.target.value }))
                }
                placeholder="Search by Address..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort stores by"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            >
              <option value="name">Sort by: Store Name</option>
              <option value="address">Sort by: Address</option>
              <option value="rating">Sort by: Overall Rating</option>
            </select>

            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {sortOrder === 'asc' ? (
                <>
                  <ArrowUp className="h-4 w-4 text-indigo-600" />
                  <span>Ascending</span>
                </>
              ) : (
                <>
                  <ArrowDown className="h-4 w-4 text-indigo-600" />
                  <span>Descending</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Store Cards */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500">
            Loading stores...
          </div>
        ) : stores.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
            <Store className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              No stores found matching your search.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => {
              const isRated = store.userRating !== null;
              const isSaving = savingStoreId === store.id;

              return (
                <article
                  key={store.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg font-bold text-slate-900 leading-snug">
                        {store.name}
                      </h2>
                      <div className="shrink-0 rounded-lg bg-amber-50 px-2.5 py-1 border border-amber-200 flex items-center gap-1">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        <span className="text-sm font-bold text-slate-900">
                          {store.averageRating !== null
                            ? store.averageRating.toFixed(1)
                            : 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-start gap-2 text-sm text-slate-600">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span>{store.address}</span>
                    </div>

                    <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 border border-slate-100">
                      <span className="text-xs font-medium text-slate-500">
                        Overall Rating
                      </span>
                      {store.averageRating !== null ? (
                        <div className="flex items-center gap-1.5">
                          <StarRating value={store.averageRating} size="sm" />
                          <span className="text-xs font-semibold text-slate-700">
                            {store.averageRating.toFixed(1)} ({store.totalRatings})
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-slate-400">
                          No ratings yet
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Your Submitted Rating
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isRated
                            ? 'bg-indigo-50 text-indigo-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {isRated ? `${store.userRating} / 5` : 'Not rated'}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <StarRating
                        value={store.userRating || 0}
                        interactive
                        disabled={isSaving}
                        onSelect={(star) => handleRateStore(store.id, star)}
                        size="lg"
                      />
                      <span className="text-xs font-medium text-indigo-600">
                        {isSaving
                          ? 'Saving...'
                          : isRated
                          ? 'Click star to modify'
                          : 'Click star to rate'}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
