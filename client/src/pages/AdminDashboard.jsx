import { useCallback, useEffect, useState } from 'react';
import {
  FilterX,
  Plus,
  Search,
  Star,
  Store,
  UserPlus,
  Users,
} from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import SortableHeader from '../components/SortableHeader';
import StarRating from '../components/StarRating';
import AddUserModal from '../components/AddUserModal';
import AddStoreModal from '../components/AddStoreModal';
import UserDetailModal from '../components/UserDetailModal';

const ROLE_PILL_CLASSES = {
  ADMIN: 'bg-purple-100 text-purple-800 border-purple-200',
  STORE_OWNER: 'bg-amber-100 text-amber-800 border-amber-200',
  USER: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });
  const [activeTab, setActiveTab] = useState('stores');

  // Stores state
  const [stores, setStores] = useState([]);
  const [storesLoading, setStoresLoading] = useState(true);
  const [storeFilters, setStoreFilters] = useState({
    name: '',
    email: '',
    address: '',
  });
  const [storeSort, setStoreSort] = useState({ sortBy: 'name', sortOrder: 'asc' });

  // Users state
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userFilters, setUserFilters] = useState({
    name: '',
    email: '',
    address: '',
    role: '',
  });
  const [userSort, setUserSort] = useState({ sortBy: 'name', sortOrder: 'asc' });

  // Modals
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [addStoreOpen, setAddStoreOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get('/admin/dashboard');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    }
  }, []);

  const fetchStores = useCallback(async () => {
    setStoresLoading(true);
    try {
      const res = await api.get('/admin/stores', {
        params: {
          ...storeFilters,
          ...storeSort,
        },
      });
      setStores(res.data.stores || []);
    } catch (err) {
      console.error('Failed to fetch stores', err);
    } finally {
      setStoresLoading(false);
    }
  }, [storeFilters, storeSort]);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const res = await api.get('/admin/users', {
        params: {
          ...userFilters,
          ...userSort,
        },
      });
      setUsers(res.data.users || []);
    } catch (err) {
      console.error('Failed to fetch users', err);
    } finally {
      setUsersLoading(false);
    }
  }, [userFilters, userSort]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStores();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchStores]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleStoreSort = (field) => {
    setStoreSort((prev) => ({
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleUserSort = (field) => {
    setUserSort((prev) => ({
      sortBy: field,
      sortOrder: prev.sortBy === field && prev.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleOpenUserDetail = async (userId) => {
    setDetailLoading(true);
    setSelectedUser(null);
    try {
      const res = await api.get(`/admin/users/${userId}`);
      setSelectedUser(res.data.user);
    } catch (err) {
      console.error('Failed to fetch user detail', err);
      setDetailLoading(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const summaryCards = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Stores',
      value: stats.totalStores,
      icon: Store,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Submitted Ratings',
      value: stats.totalRatings,
      icon: Star,
      accent: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Header & Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              System Administrator Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage platform users, registered stores, and rating analytics
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAddUserOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50"
            >
              <UserPlus className="h-4 w-4 text-indigo-600" />
              <span>Add New User</span>
            </button>
            <button
              type="button"
              onClick={() => setAddStoreOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Store</span>
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            );
          })}
        </section>

        {/* Directory Switcher & Tables */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex border-b border-slate-200 bg-slate-50/70 px-4 pt-3 sm:px-6">
            <button
              type="button"
              onClick={() => setActiveTab('stores')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                activeTab === 'stores'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Store className="h-4 w-4" />
              <span>Stores Directory</span>
              <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-xs text-slate-700">
                {stores.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                activeTab === 'users'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Users Directory</span>
              <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-xs text-slate-700">
                {users.length}
              </span>
            </button>
          </div>

          {activeTab === 'stores' ? (
            <div>
              {/* Stores Filters */}
              <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-white p-4 sm:grid-cols-4 sm:px-6">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={storeFilters.name}
                    onChange={(e) =>
                      setStoreFilters((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Filter by Store Name..."
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  />
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={storeFilters.email}
                    onChange={(e) =>
                      setStoreFilters((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="Filter by Email..."
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  />
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={storeFilters.address}
                    onChange={(e) =>
                      setStoreFilters((prev) => ({ ...prev, address: e.target.value }))
                    }
                    placeholder="Filter by Address..."
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setStoreFilters({ name: '', email: '', address: '' })}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <FilterX className="h-4 w-4" />
                  <span>Reset Filters</span>
                </button>
              </div>

              {/* Stores Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <SortableHeader
                        label="Store Name"
                        field="name"
                        sortBy={storeSort.sortBy}
                        sortOrder={storeSort.sortOrder}
                        onSort={handleStoreSort}
                      />
                      <SortableHeader
                        label="Email"
                        field="email"
                        sortBy={storeSort.sortBy}
                        sortOrder={storeSort.sortOrder}
                        onSort={handleStoreSort}
                      />
                      <SortableHeader
                        label="Address"
                        field="address"
                        sortBy={storeSort.sortBy}
                        sortOrder={storeSort.sortOrder}
                        onSort={handleStoreSort}
                      />
                      <SortableHeader
                        label="Overall Rating"
                        field="rating"
                        sortBy={storeSort.sortBy}
                        sortOrder={storeSort.sortOrder}
                        onSort={handleStoreSort}
                      />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {storesLoading ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-500">
                          Loading stores...
                        </td>
                      </tr>
                    ) : stores.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-500">
                          No stores match the current filters.
                        </td>
                      </tr>
                    ) : (
                      stores.map((store) => (
                        <tr key={store.id} className="hover:bg-slate-50/80 transition">
                          <td className="px-4 py-3.5 text-sm font-semibold text-slate-900">
                            <div>{store.name}</div>
                            {store.owner && (
                              <div className="text-xs font-normal text-slate-500">
                                Owner: {store.owner.name}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-sm text-slate-600">{store.email}</td>
                          <td className="px-4 py-3.5 text-sm text-slate-600 max-w-xs">
                            {store.address}
                          </td>
                          <td className="px-4 py-3.5 text-sm">
                            {store.averageRating !== null ? (
                              <div className="inline-flex items-center gap-2">
                                <StarRating value={store.averageRating} size="sm" />
                                <span className="font-semibold text-slate-900">
                                  {store.averageRating.toFixed(1)}
                                </span>
                                <span className="text-xs text-slate-500">
                                  ({store.totalRatings})
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs font-medium text-slate-400">
                                No ratings yet
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div>
              {/* Users Filters */}
              <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-white p-4 sm:grid-cols-5 sm:px-6">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={userFilters.name}
                    onChange={(e) =>
                      setUserFilters((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Filter by Name..."
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  />
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={userFilters.email}
                    onChange={(e) =>
                      setUserFilters((prev) => ({ ...prev, email: e.target.value }))
                    }
                    placeholder="Filter by Email..."
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  />
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={userFilters.address}
                    onChange={(e) =>
                      setUserFilters((prev) => ({ ...prev, address: e.target.value }))
                    }
                    placeholder="Filter by Address..."
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  />
                </div>
                <select
                  value={userFilters.role}
                  onChange={(e) =>
                    setUserFilters((prev) => ({ ...prev, role: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="">All Roles</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="USER">USER</option>
                  <option value="STORE_OWNER">STORE_OWNER</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setUserFilters({ name: '', email: '', address: '', role: '' })
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <FilterX className="h-4 w-4" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Users Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <SortableHeader
                        label="Name"
                        field="name"
                        sortBy={userSort.sortBy}
                        sortOrder={userSort.sortOrder}
                        onSort={handleUserSort}
                      />
                      <SortableHeader
                        label="Email"
                        field="email"
                        sortBy={userSort.sortBy}
                        sortOrder={userSort.sortOrder}
                        onSort={handleUserSort}
                      />
                      <SortableHeader
                        label="Address"
                        field="address"
                        sortBy={userSort.sortBy}
                        sortOrder={userSort.sortOrder}
                        onSort={handleUserSort}
                      />
                      <SortableHeader
                        label="Role"
                        field="role"
                        sortBy={userSort.sortBy}
                        sortOrder={userSort.sortOrder}
                        onSort={handleUserSort}
                      />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {usersLoading ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-500">
                          Loading users...
                        </td>
                      </tr>
                    ) : users.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-500">
                          No users match the current filters.
                        </td>
                      </tr>
                    ) : (
                      users.map((u) => (
                        <tr
                          key={u.id}
                          onClick={() => handleOpenUserDetail(u.id)}
                          className="cursor-pointer hover:bg-indigo-50/50 transition"
                          title="Click to view user details"
                        >
                          <td className="px-4 py-3.5 text-sm font-semibold text-indigo-700 hover:underline">
                            {u.name}
                          </td>
                          <td className="px-4 py-3.5 text-sm text-slate-600">{u.email}</td>
                          <td className="px-4 py-3.5 text-sm text-slate-600 max-w-xs">
                            {u.address}
                          </td>
                          <td className="px-4 py-3.5 text-sm">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                ROLE_PILL_CLASSES[u.role] || ''
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-2.5 text-xs text-slate-500">
                Tip: Click any user row to view full profile details and Store Owner rating metrics.
              </div>
            </div>
          )}
        </section>
      </main>

      <AddUserModal
        isOpen={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        onCreated={() => {
          fetchStats();
          fetchUsers();
        }}
      />

      <AddStoreModal
        isOpen={addStoreOpen}
        onClose={() => setAddStoreOpen(false)}
        onCreated={() => {
          fetchStats();
          fetchStores();
          fetchUsers();
        }}
      />

      <UserDetailModal
        user={selectedUser}
        loading={detailLoading}
        onClose={() => {
          setSelectedUser(null);
          setDetailLoading(false);
        }}
      />
    </div>
  );
}
