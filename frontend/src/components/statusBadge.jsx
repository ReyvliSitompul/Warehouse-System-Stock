import React from 'react';

const statusConfig = {
  // Purchase Orders
  draft:            { label: 'Draft',            className: 'bg-gray-100 text-gray-600' },
  pending:          { label: 'Pending',          className: 'bg-yellow-100 text-yellow-700' },
  pending_approval: { label: 'Pending Approval', className: 'bg-amber-100 text-amber-700' },
  approved:         { label: 'Approved',         className: 'bg-blue-100 text-blue-700' },
  received:         { label: 'Received',         className: 'bg-green-100 text-green-700' },
  cancelled:        { label: 'Cancelled',        className: 'bg-red-100 text-red-700' },
  // Waste
  rejected:         { label: 'Rejected',         className: 'bg-red-100 text-red-700' },
  // Generic
  active:           { label: 'Active',           className: 'bg-green-100 text-green-700' },
  inactive:         { label: 'Inactive',         className: 'bg-gray-100 text-gray-500' },
  success:          { label: 'Success',          className: 'bg-green-100 text-green-700' },
  warning:          { label: 'Warning',          className: 'bg-yellow-100 text-yellow-700' },
  danger:           { label: 'Danger',           className: 'bg-red-100 text-red-700' },
};

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] ?? {
    label: status ?? '—',
    className: 'bg-gray-100 text-gray-600',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
};

export default StatusBadge;