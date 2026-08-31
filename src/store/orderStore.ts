import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DemoOrder } from '@/lib/types';

interface OrderStore {
  orders: DemoOrder[];
  addOrder: (order: DemoOrder) => void;
  getOrder: (id: string) => DemoOrder | undefined;
}

export const useOrderStore = create<OrderStore>()(
  persist(
    (set, get) => ({
      orders: [],
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
      getOrder: (id) => get().orders.find((o) => o.id === id || o.orderNumber === id),
    }),
    { name: 'soul-vastra-orders' }
  )
);
