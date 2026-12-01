import { useEffect, useState } from 'react';
import { Store, X } from 'lucide-react';
import api from '../api/axios';
import { validateAddress, validateEmail, validateName } from '../utils/validators';

const INITIAL_FORM = {
  name: '',
  email: '',
  address: '',
  ownerId: '',
};

export default function AddStoreModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    api
      .get('/admin/store-owners')
      .then((res) => setOwners(res.data.owners || []))
      .catch(() => setOwners([]));
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmedNameLength = form.name.trim().length;

  const handleClose = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setServerError('');
    onClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextErrors = {};
    const nameErr = validateName(form.name, 'Store name');
    if (nameErr) nextErrors.name = nameErr;

    const emailErr = validateEmail(form.email);
    if (emailErr) nextErrors.email = emailErr;

    const addrErr = validateAddress(form.address);
    if (addrErr) nextErrors.address = addrErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        address: form.address,
        ownerId: form.ownerId ? Number(form.ownerId) : null,
      };
      const res = await api.post('/admin/stores', payload);
      onCreated(res.data.store);
      handleClose();
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) setErrors(data.errors);
      setServerError(data?.message || 'Unable to register store.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Store className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Register New Store</h2>
              <p className="text-xs text-slate-500">Add a store and optionally assign a Store Owner</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {serverError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {serverError}
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="add-store-name" className="text-sm font-medium text-slate-700">
                Store Name
              </label>
              <span
                className={`text-xs ${
                  trimmedNameLength >= 20 && trimmedNameLength <= 60
                    ? 'text-emerald-600'
                    : 'text-slate-500'
                }`}
              >
                {trimmedNameLength}/60 (min 20)
              </span>
            </div>
            <input
              id="add-store-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Minimum 20 characters store name"
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 ${
                errors.name
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="add-store-email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Store Email
            </label>
            <input
              id="add-store-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="contact@storename.com"
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 ${
                errors.email
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
              }`}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="add-store-address" className="text-sm font-medium text-slate-700">
                Store Address
              </label>
              <span className="text-xs text-slate-500">{form.address.trim().length}/400</span>
            </div>
            <textarea
              id="add-store-address"
              name="address"
              rows={2}
              value={form.address}
              onChange={handleChange}
              placeholder="Store street, city, state, postal code"
              className={`w-full rounded-lg border px-3.5 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 ${
                errors.address
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
              }`}
            />
            {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address}</p>}
          </div>

          <div>
            <label htmlFor="add-store-owner" className="mb-1.5 block text-sm font-medium text-slate-700">
              Link Store Owner <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <select
              id="add-store-owner"
              name="ownerId"
              value={form.ownerId}
              onChange={handleChange}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 ${
                errors.ownerId
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
              }`}
            >
              <option value="">-- No Store Owner Assigned --</option>
              {owners.map((owner) => (
                <option
                  key={owner.id}
                  value={owner.id}
                  disabled={Boolean(owner.store)}
                >
                  {owner.name} ({owner.email})
                  {owner.store ? ` — Assigned to ${owner.store.name}` : ''}
                </option>
              ))}
            </select>
            {errors.ownerId && <p className="mt-1 text-xs text-rose-600">{errors.ownerId}</p>}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Registering...' : 'Register Store'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
