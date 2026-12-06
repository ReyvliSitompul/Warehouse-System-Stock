import { useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Pencil, Trash2 } from 'lucide-react';

export default function DataTable({
  columns,
  data,
  onRowClick,
  onEdit,
  onDelete,
  isLoading = false,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  if (isLoading) return <LoadingState />;

  if (!data || data.length === 0) {
    return (
      <div className="table-container">
        <div className="empty-state">
          <p className="text-sm">No data found</p>
        </div>
      </div>
    );
  }

  const totalPages = Math.ceil(data.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = data.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="table-container">
      <div className="overflow-x-auto">
        <table className="table w-full">
          <thead>
            <tr>
              {columns.map((col, i) => (
                <th key={i}>{col.header}</th>
              ))}
              {(onEdit || onDelete) && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {currentData.map((row, rowIdx) => (
              <tr
                key={rowIdx}
                onClick={() => onRowClick?.(row)}
                className={onRowClick ? 'cursor-pointer' : ''}
              >
                {columns.map((col, colIdx) => (
                  <td key={colIdx}>
                    {col.accessor ? row[col.accessor] ?? '—' : col.render?.(row)}
                  </td>
                ))}
                {(onEdit || onDelete) && (
                  <td>
                    <div className="flex items-center gap-1">
                      {onEdit && (
                        <button
                          onClick={(e) => { e.stopPropagation(); onEdit(row); }}
                          className="p-1.5 rounded-md text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          onClick={(e) => { e.stopPropagation(); onDelete(row); }}
                          className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 bg-gray-50">
          <p className="text-xs text-gray-500">
            Showing <span className="font-medium text-gray-700">{startIndex + 1}–{Math.min(startIndex + itemsPerPage, data.length)}</span> of <span className="font-medium text-gray-700">{data.length}</span> results
          </p>
          <div className="flex items-center gap-1">
            {[
              { icon: ChevronsLeft, action: () => setCurrentPage(1), disabled: currentPage === 1 },
              { icon: ChevronLeft, action: () => setCurrentPage(p => Math.max(1, p - 1)), disabled: currentPage === 1 },
              { icon: ChevronRight, action: () => setCurrentPage(p => Math.min(totalPages, p + 1)), disabled: currentPage === totalPages },
              { icon: ChevronsRight, action: () => setCurrentPage(totalPages), disabled: currentPage === totalPages },
            ].map(({ icon: Icon, action, disabled }, i) => (
              <button
                key={i}
                onClick={action}
                disabled={disabled}
                className="p-1.5 rounded-md text-gray-500 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
            <span className="text-xs text-gray-500 ml-2">
              Page {currentPage} / {totalPages}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="table-container">
      <div className="space-y-0 divide-y divide-gray-100">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex gap-4 px-5 py-3.5 animate-pulse">
            <div className="h-4 bg-gray-100 rounded w-1/6" />
            <div className="h-4 bg-gray-100 rounded w-2/6" />
            <div className="h-4 bg-gray-100 rounded w-1/6" />
            <div className="h-4 bg-gray-100 rounded w-1/6" />
            <div className="h-4 bg-gray-100 rounded w-1/6" />
          </div>
        ))}
      </div>
    </div>
  );
}