'use client';

import React, { createContext, useContext, useReducer, ReactNode, useCallback, useEffect } from 'react';
import { TimeRange, WarehouseFilter, SKU } from '@/types';

interface FilterState {
  timeRange: TimeRange;
  warehouseFilter: WarehouseFilter;
  selectedSkus: string[];
  startDate: string | null;
  endDate: string | null;
}

interface AppState {
  filters: FilterState;
  skus: SKU[];
  loading: boolean;
  error: string | null;
}

type AppAction =
  | { type: 'SET_TIME_RANGE'; payload: TimeRange }
  | { type: 'SET_WAREHOUSE_FILTER'; payload: WarehouseFilter }
  | { type: 'SET_SELECTED_SKUS'; payload: string[] }
  | { type: 'TOGGLE_SKU'; payload: string }
  | { type: 'SET_DATE_RANGE'; payload: { startDate: string | null; endDate: string | null } }
  | { type: 'SET_SKUS'; payload: SKU[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET_FILTERS' };

const initialFilterState: FilterState = {
  timeRange: '30d',
  warehouseFilter: 'all',
  selectedSkus: [],
  startDate: null,
  endDate: null,
};

const initialState: AppState = {
  filters: initialFilterState,
  skus: [],
  loading: false,
  error: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_TIME_RANGE':
      return {
        ...state,
        filters: {
          ...state.filters,
          timeRange: action.payload,
          startDate: null,
          endDate: null,
        },
      };
    case 'SET_WAREHOUSE_FILTER':
      return {
        ...state,
        filters: {
          ...state.filters,
          warehouseFilter: action.payload,
        },
      };
    case 'SET_SELECTED_SKUS':
      return {
        ...state,
        filters: {
          ...state.filters,
          selectedSkus: action.payload,
        },
      };
    case 'TOGGLE_SKU': {
      const isSelected = state.filters.selectedSkus.includes(action.payload);
      return {
        ...state,
        filters: {
          ...state.filters,
          selectedSkus: isSelected
            ? state.filters.selectedSkus.filter(id => id !== action.payload)
            : [...state.filters.selectedSkus, action.payload],
        },
      };
    }
    case 'SET_DATE_RANGE':
      return {
        ...state,
        filters: {
          ...state.filters,
          ...action.payload,
          timeRange: '30d',
        },
      };
    case 'SET_SKUS':
      return {
        ...state,
        skus: action.payload,
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    case 'RESET_FILTERS':
      return {
        ...state,
        filters: initialFilterState,
      };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  setTimeRange: (range: TimeRange) => void;
  setWarehouseFilter: (filter: WarehouseFilter) => void;
  setSelectedSkus: (skus: string[]) => void;
  toggleSku: (skuId: string) => void;
  setDateRange: (startDate: string | null, endDate: string | null) => void;
  resetFilters: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setTimeRange = useCallback((range: TimeRange) => {
    dispatch({ type: 'SET_TIME_RANGE', payload: range });
  }, []);

  const setWarehouseFilter = useCallback((filter: WarehouseFilter) => {
    dispatch({ type: 'SET_WAREHOUSE_FILTER', payload: filter });
  }, []);

  const setSelectedSkus = useCallback((skus: string[]) => {
    dispatch({ type: 'SET_SELECTED_SKUS', payload: skus });
  }, []);

  const toggleSku = useCallback((skuId: string) => {
    dispatch({ type: 'TOGGLE_SKU', payload: skuId });
  }, []);

  const setDateRange = useCallback((startDate: string | null, endDate: string | null) => {
    dispatch({ type: 'SET_DATE_RANGE', payload: { startDate, endDate } });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: 'RESET_FILTERS' });
  }, []);

  useEffect(() => {
    const fetchSkus = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const response = await fetch('/api/skus?isActive=true');
        if (response.ok) {
          const data = await response.json();
          dispatch({ type: 'SET_SKUS', payload: data.data });
        }
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load SKUs' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    fetchSkus();
  }, []);

  const value = {
    state,
    dispatch,
    setTimeRange,
    setWarehouseFilter,
    setSelectedSkus,
    toggleSku,
    setDateRange,
    resetFilters,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
