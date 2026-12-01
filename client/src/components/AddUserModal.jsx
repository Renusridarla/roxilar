import { useState } from 'react';
import { Check, UserPlus, X } from 'lucide-react';
import api from '../api/axios';
import PasswordInput from './PasswordInput';
import {
  getPasswordChecklist,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
  validateRole,
} from '../utils/validators';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  address: '',
  role: 'USER',
};

export default function AddUserModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const checklist = getPasswordChecklist(form.password);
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

  const validateAll = () => {
    const nextErrors = {};
    const nameErr = validateName(form.name);
    if (nameErr) nextErrors.name = nameErr;

    const emailErr = validateEmail(form.email);
    if (emailErr) nextErrors.email = emailErr;

    const addrErr = validateAddress(form.address);
    if (addrErr) nextErrors.address = addrErr;

    const pwdErr = validatePassword(form.password);
    if (pwdErr) nextErrors.password = pwdErr;

    const roleErr = validateRole(form.role);
    if (roleErr) nextErrors.role = roleErr;

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextErrors = validateAll();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/admin/users', form);
      onCreated(res.data.user);
      handleClose();
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) setErrors(data.errors);
      setServerError(data?.message || 'Unable to create user.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="my-8 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Add New User</h2>
              <p className="text-xs text-slate-500">Create an Admin, User, or Store Owner account</p>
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
              <label htmlFor="add-user-name" className="text-sm font-medium text-slate-700">
                Full Name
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
              id="add-user-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Minimum 20 characters full name"
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 ${
                errors.name
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="add-user-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                Email Address
              </label>
              <input
                id="add-user-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="user@example.com"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 ${
                  errors.email
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
                }`}
              />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="add-user-role" className="mb-1.5 block text-sm font-medium text-slate-700">
                Account Role
              </label>
              <select
                id="add-user-role"
                name="role"
                value={form.role}
                onChange={handleChange}
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 ${
                  errors.role
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
                }`}
              >
                <option value="USER">Normal User (USER)</option>
                <option value="STORE_OWNER">Store Owner (STORE_OWNER)</option>
                <option value="ADMIN">System Admin (ADMIN)</option>
              </select>
              {errors.role && <p className="mt-1 text-xs text-rose-600">{errors.role}</p>}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="add-user-address" className="text-sm font-medium text-slate-700">
                Address
              </label>
              <span className="text-xs text-slate-500">{form.address.trim().length}/400</span>
            </div>
            <textarea
              id="add-user-address"
              name="address"
              rows={2}
              value={form.address}
              onChange={handleChange}
              placeholder="Street, city, state, postal code"
              className={`w-full rounded-lg border px-3.5 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 ${
                errors.address
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
              }`}
            />
            {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address}</p>}
          </div>

          <div>
            <label htmlFor="add-user-password" className="mb-1.5 block text-sm font-medium text-slate-700">
              Password
            </label>
            <PasswordInput
              id="add-user-password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="8-16 chars, 1 uppercase, 1 special"
              error={errors.password}
              autoComplete="new-password"
            />
            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password}</p>}
            <ul className="mt-2 space-y-1 rounded-lg bg-slate-50 p-2.5 border border-slate-100">
              {checklist.map((rule) => (
                <li
                  key={rule.label}
                  className={`flex items-center gap-1.5 text-xs ${
                    rule.met ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  <Check
                    className={`h-3.5 w-3.5 ${
                      rule.met ? 'text-emerald-600' : 'text-slate-300'
                    }`}
                  />
                  <span>{rule.label}</span>
                </li>
              ))}
            </ul>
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
              {submitting ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
