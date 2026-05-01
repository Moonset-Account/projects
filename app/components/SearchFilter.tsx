import { FiSearch, FiFilter, FiX } from "react-icons/fi";
import { useState } from "react";

interface SearchFilterProps {
  searchPlaceholder?: string;
  filters?: {
    label: string;
    key: string;
    options: { label: string; value: string }[];
  }[];
  onSearch?: (value: string) => void;
  onFilterChange?: (filters: Record<string, string>) => void;
}

export function SearchFilter({
  searchPlaceholder = "搜索...",
  filters = [],
  onSearch,
  onFilterChange,
}: SearchFilterProps) {
  const [searchValue, setSearchValue] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({});
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    onSearch?.(value);
  };

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...selectedFilters, [key]: value === "all" ? "" : value };
    if (!newFilters[key]) delete newFilters[key];
    setSelectedFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const activeFiltersCount = Object.keys(selectedFilters).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={handleSearch}
            className="input pl-10"
          />
          {searchValue && (
            <button
              onClick={() => {
                setSearchValue("");
                onSearch?.("");
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-4 h-4" />
            </button>
          )}
        </div>
        {filters.length > 0 && (
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary relative ${activeFiltersCount > 0 ? "ring-2 ring-primary-500 ring-offset-2" : ""}`}
          >
            <FiFilter className="w-4 h-4" />
            筛选
            {activeFiltersCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>
        )}
      </div>

      {showFilters && filters.length > 0 && (
        <div className="card p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filters.map((filter) => (
              <div key={filter.key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {filter.label}
                </label>
                <select
                  value={selectedFilters[filter.key] || "all"}
                  onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                  className="input"
                >
                  <option value="all">全部</option>
                  {filter.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          {activeFiltersCount > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => {
                  setSelectedFilters({});
                  onFilterChange?.({});
                }}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                清除所有筛选
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
