import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Order, Package, OrderStatus, ProductionPhase, LoadingState, AppError } from '@/types';
import { mockOrders, mockPackages, createPhasesForOrder } from '@/data/mockData';
import { generateId } from '@/utils';

interface AppState {
  orders: Order[];
  packages: Package[];
  loadingState: LoadingState;
  error: AppError | null;
  selectedOrderId: string | null;
}

type AppAction =
  | { type: 'SET_LOADING'; payload: LoadingState }
  | { type: 'SET_ERROR'; payload: AppError | null }
  | { type: 'SET_ORDERS'; payload: Order[] }
  | { type: 'SET_PACKAGES'; payload: Package[] }
  | { type: 'ADD_ORDER'; payload: Order }
  | { type: 'UPDATE_ORDER'; payload: Order }
  | { type: 'DELETE_ORDER'; payload: string }
  | { type: 'SELECT_ORDER'; payload: string | null }
  | { type: 'UPDATE_ORDER_PHASE'; payload: { orderId: string; newPhase: ProductionPhase } };

const initialState: AppState = {
  orders: [],
  packages: [],
  loadingState: 'idle',
  error: null,
  selectedOrderId: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loadingState: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_ORDERS':
      return { ...state, orders: action.payload };
    case 'SET_PACKAGES':
      return { ...state, packages: action.payload };
    case 'ADD_ORDER':
      return { ...state, orders: [...state.orders, action.payload] };
    case 'UPDATE_ORDER':
      return {
        ...state,
        orders: state.orders.map((order) =>
          order.id === action.payload.id ? action.payload : order
        ),
      };
    case 'DELETE_ORDER':
      return {
        ...state,
        orders: state.orders.filter((order) => order.id !== action.payload),
        selectedOrderId: state.selectedOrderId === action.payload ? null : state.selectedOrderId,
      };
    case 'SELECT_ORDER':
      return { ...state, selectedOrderId: action.payload };
    case 'UPDATE_ORDER_PHASE': {
      const order = state.orders.find((o) => o.id === action.payload.orderId);
      if (!order) return state;

      const phaseOrder = [
        ProductionPhase.BOOKED,
        ProductionPhase.PRE_PRODUCTION,
        ProductionPhase.SHOOT_DAY,
        ProductionPhase.POST_PRODUCTION,
        ProductionPhase.REVIEW,
        ProductionPhase.DELIVERY,
        ProductionPhase.COMPLETED,
      ];

      const newPhaseIndex = phaseOrder.indexOf(action.payload.newPhase);
      const progressPercent = Math.round((newPhaseIndex / (phaseOrder.length - 1)) * 100);

      let newStatus = order.status;
      if (action.payload.newPhase === ProductionPhase.POST_PRODUCTION || action.payload.newPhase === ProductionPhase.REVIEW) {
        newStatus = OrderStatus.IN_PRODUCTION;
      } else if (action.payload.newPhase === ProductionPhase.DELIVERY) {
        newStatus = OrderStatus.DELIVERED;
      } else if (action.payload.newPhase === ProductionPhase.COMPLETED) {
        newStatus = OrderStatus.COMPLETED;
      }

      const updatedPhases = order.phases?.map((phase, index) => {
        const phaseIndex = phaseOrder.indexOf(phase.name);
        if (phaseIndex < newPhaseIndex) {
          return { ...phase, isActive: false, completedAt: new Date() };
        } else if (phaseIndex === newPhaseIndex) {
          return { ...phase, isActive: true, startedAt: new Date() };
        }
        return { ...phase, isActive: false };
      });

      const updatedOrder: Order = {
        ...order,
        currentPhase: action.payload.newPhase,
        progressPercent,
        status: newStatus,
        updatedAt: new Date(),
        phases: updatedPhases,
      };

      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === action.payload.orderId ? updatedOrder : o
        ),
      };
    }
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  loadData: () => Promise<void>;
  createOrder: (orderData: Partial<Order>) => Promise<Order>;
  updateOrder: (order: Order) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  moveToNextPhase: (orderId: string) => Promise<void>;
  moveToPreviousPhase: (orderId: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const loadData = async () => {
    dispatch({ type: 'SET_LOADING', payload: 'loading' });
    try {
      // 模拟 API 延迟
      await new Promise((resolve) => setTimeout(resolve, 500));
      dispatch({ type: 'SET_ORDERS', payload: mockOrders });
      dispatch({ type: 'SET_PACKAGES', payload: mockPackages });
      dispatch({ type: 'SET_LOADING', payload: 'success' });
    } catch (error) {
      dispatch({
        type: 'SET_ERROR',
        payload: { message: '加载数据失败', code: 'LOAD_ERROR' },
      });
      dispatch({ type: 'SET_LOADING', payload: 'error' });
    }
  };

  const createOrder = async (orderData: Partial<Order>): Promise<Order> => {
    const newId = generateId();
    const pkg = state.packages.find((p) => p.id === orderData.packageId);

    const newOrder: Order = {
      id: `order_${newId}`,
      clientName: orderData.clientName || '',
      clientPhone: orderData.clientPhone || '',
      clientEmail: orderData.clientEmail,
      shootDate: orderData.shootDate || new Date(),
      shootLocation: orderData.shootLocation,
      packageId: orderData.packageId || '',
      depositAmount: orderData.depositAmount || 0,
      depositPaid: orderData.depositPaid || false,
      contractFileName: orderData.contractFileName,
      contractFileUrl: orderData.contractFileUrl,
      notes: orderData.notes,
      status: OrderStatus.PENDING,
      currentPhase: ProductionPhase.BOOKED,
      progressPercent: 0,
      totalPaid: orderData.totalPaid || 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      package: pkg,
      phases: createPhasesForOrder(`order_${newId}`, ProductionPhase.BOOKED, orderData.shootDate || new Date()),
    };

    dispatch({ type: 'ADD_ORDER', payload: newOrder });
    return newOrder;
  };

  const updateOrder = async (order: Order) => {
    dispatch({ type: 'UPDATE_ORDER', payload: { ...order, updatedAt: new Date() } });
  };

  const deleteOrder = async (orderId: string) => {
    dispatch({ type: 'DELETE_ORDER', payload: orderId });
  };

  const moveToNextPhase = async (orderId: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;

    const phaseOrder = [
      ProductionPhase.BOOKED,
      ProductionPhase.PRE_PRODUCTION,
      ProductionPhase.SHOOT_DAY,
      ProductionPhase.POST_PRODUCTION,
      ProductionPhase.REVIEW,
      ProductionPhase.DELIVERY,
      ProductionPhase.COMPLETED,
    ];

    const currentIndex = phaseOrder.indexOf(order.currentPhase);
    if (currentIndex < phaseOrder.length - 1) {
      dispatch({
        type: 'UPDATE_ORDER_PHASE',
        payload: { orderId, newPhase: phaseOrder[currentIndex + 1] },
      });
    }
  };

  const moveToPreviousPhase = async (orderId: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;

    const phaseOrder = [
      ProductionPhase.BOOKED,
      ProductionPhase.PRE_PRODUCTION,
      ProductionPhase.SHOOT_DAY,
      ProductionPhase.POST_PRODUCTION,
      ProductionPhase.REVIEW,
      ProductionPhase.DELIVERY,
      ProductionPhase.COMPLETED,
    ];

    const currentIndex = phaseOrder.indexOf(order.currentPhase);
    if (currentIndex > 0) {
      dispatch({
        type: 'UPDATE_ORDER_PHASE',
        payload: { orderId, newPhase: phaseOrder[currentIndex - 1] },
      });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        loadData,
        createOrder,
        updateOrder,
        deleteOrder,
        moveToNextPhase,
        moveToPreviousPhase,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
