import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export default function SortableHeader({
  label,
  field,
  sortBy,
  sortOrder,
  onSort,
  align = 'left',
}) {
  const isActive = sortBy === field;

  return (
    <th
      scope="col"
      className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 select-none ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`inline-flex items-center gap-1.5 rounded px-1 py-0.5 transition hover:text-indigo-600 ${
          isActive ? 'text-indigo-700' : ''
        }`}
      >
        <span>{label}</span>
        {isActive ? (
          sortOrder === 'asc' ? (
            <ArrowUp className="h-3.5 w-3.5 text-indigo-600" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 text-indigo-600" />
          )
        ) : (
          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
        )}
      </button>
    </th>
  );
}
