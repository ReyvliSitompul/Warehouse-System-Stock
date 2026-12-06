import React from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({ value, onChange, onSearch, placeholder = 'Search...' }) => {
  const handleChange = (e) => {
    if (onChange) onChange(e.target.value);
    if (onSearch) onSearch(e.target.value);
  };

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
      <input
        type="text"
        value={value ?? ''}
        placeholder={placeholder}
        className="input pl-10 w-full"
        style={{ paddingLeft: '2.5rem' }}
        onChange={handleChange}
      />
    </div>
  );
};

export default SearchBar;