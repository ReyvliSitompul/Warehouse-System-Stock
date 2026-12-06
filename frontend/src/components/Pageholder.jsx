import React from 'react';

const colorMap = {
  blue:   { bg: 'bg-blue-600',   light: 'bg-blue-50',   text: 'text-blue-600',   border: 'border-blue-100' },
  green:  { bg: 'bg-green-600',  light: 'bg-green-50',  text: 'text-green-600',  border: 'border-green-100' },
  purple: { bg: 'bg-purple-600', light: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100' },
  amber:  { bg: 'bg-amber-500',  light: 'bg-amber-50',  text: 'text-amber-600',  border: 'border-amber-100' },
  red:    { bg: 'bg-red-600',    light: 'bg-red-50',    text: 'text-red-600',    border: 'border-red-100' },
  indigo: { bg: 'bg-indigo-600', light: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100' },
  teal:   { bg: 'bg-teal-600',   light: 'bg-teal-50',   text: 'text-teal-600',   border: 'border-teal-100' },
  gray:   { bg: 'bg-gray-600',   light: 'bg-gray-50',   text: 'text-gray-600',   border: 'border-gray-100' },
};

/**
 * @param {string} title       
 * @param {string} subtitle    
 * @param {React.Node} icon    
 * @param {string} color       
 * @param {React.Node} actions 
 */
const Pageholder = ({ title, subtitle, icon, color = 'blue', actions }) => {
  const c = colorMap[color] ?? colorMap.blue;

  return (
    <div className={`flex items-center justify-between rounded-xl border ${c.border} ${c.light} px-6 py-5 mb-6`}>
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl ${c.bg} flex items-center justify-center shadow-sm`}>
          <span className="text-white [&>svg]:w-6 [&>svg]:h-6">{icon}</span>
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 leading-tight">{title}</h1>
          {subtitle && <p className={`text-sm mt-0.5 ${c.text}`}>{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
};

export default Pageholder;