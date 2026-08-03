import { useMemo, useState, type ReactNode } from 'react';
import { Search, Download } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';

export type RecordItem = Record<string, unknown> & { _id?: string; id?: string };

export function text(v: unknown) {
  if (v == null) return '—';
  if (typeof v === 'object') {
    const x = v as Record<string, unknown>;
    return String(x.name || x.title || x.email || '—');
  }
  return String(v);
}

export function DataTable({
  items,
  loading,
  columns,
  onEdit,
  onDelete,
  onExport,
  extraActions,
}: {
  items: RecordItem[];
  loading?: boolean;
  columns?: string[];
  onEdit?: (x: RecordItem) => void;
  onDelete?: (x: RecordItem) => void;
  onExport?: () => void;
  extraActions?: (x: RecordItem) => ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const cols = useMemo(() => {
    if (columns?.length) return columns;
    return Array.from(
      new Set(
        items.flatMap((x) =>
          Object.keys(x).filter((k) => !['_id', '__v', 'password', 'updatedAt', 'createdAt', 'user', 'department', 'course', 'program'].includes(k)),
        ),
      ),
    ).slice(0, 6);
  }, [items, columns]);

  const filtered = items.filter((x) => JSON.stringify(x).toLowerCase().includes(query.toLowerCase()));
  const rows = filtered.slice((page - 1) * 10, page * 10);
  const showActions = !!(onEdit || onDelete || extraActions);

  return (
    <div className="table-card">
      <div className="table-tools">
        <label className="search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search records"
          />
        </label>
        {onExport && (
          <button className="btn secondary" onClick={onExport}>
            <Download size={16} /> Export
          </button>
        )}
      </div>
      {loading ? (
        <div className="skeleton table-skeleton" />
      ) : !filtered.length ? (
        <EmptyState />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {cols.map((c) => (
                  <th key={c}>{c.replace(/([A-Z])/g, ' $1')}</th>
                ))}
                {showActions && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((x, i) => (
                <tr key={String(x._id || x.id || i)}>
                  {cols.map((c) => (
                    <td key={c}>{text(x[c])}</td>
                  ))}
                  {showActions && (
                    <td className="row-actions">
                      {onEdit && <button onClick={() => onEdit(x)}>Edit</button>}
                      {extraActions?.(x)}
                      {onDelete && (
                        <button className="danger-text" onClick={() => onDelete(x)}>
                          Delete
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="pagination">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span>
          Page {page} of {Math.max(1, Math.ceil(filtered.length / 10))}
        </span>
        <button disabled={page * 10 >= filtered.length} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
