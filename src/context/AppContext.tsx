"use client";

import React, { createContext, useContext, useState } from "react";
import { addMonths } from "date-fns";

export interface InventoryItem {
  id: string;
  name: string;      // Bengali name e.g. "চাল"
  englishName: string; // e.g. "Chal"
  quantity: number;
  unit: string;
  expiryDate?: Date;
  pricePerUnit: number;
}

export interface BillItem {
  id: string;
  inventoryId: string;
  name: string;
  quantity: number;
  unit: string;
  price: number;
}

interface AppState {
  inventory: InventoryItem[];
  bill: BillItem[];
  addInventoryItem: (item: Omit<InventoryItem, "id">) => void;
  updateInventoryQuantity: (id: string, qtyDelta: number) => void;
  addBillItem: (inventoryId: string, quantity: number) => boolean;
  updateBillItem: (id: string, quantity: number) => void;
  removeBillItem: (id: string) => void;
  clearBill: () => void;
  checkoutBill: () => void;
}

const defaultInventory: InventoryItem[] = [
  { id: "1", name: "চাল", englishName: "Chal", quantity: 500, unit: "kg", pricePerUnit: 50, expiryDate: addMonths(new Date(), 6) },
  { id: "2", name: "ডাল", englishName: "Dal", quantity: 100, unit: "kg", pricePerUnit: 120, expiryDate: addMonths(new Date(), 8) },
  { id: "3", name: "তেল", englishName: "Tel", quantity: 50, unit: "L", pricePerUnit: 160, expiryDate: addMonths(new Date(), 1) },
  { id: "4", name: "চিনি", englishName: "Chini", quantity: 5, unit: "kg", pricePerUnit: 40, expiryDate: addMonths(new Date(), 12) }, // Low stock
];

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [inventory, setInventory] = useState<InventoryItem[]>(defaultInventory);
  const [bill, setBill] = useState<BillItem[]>([]);

  // Simple local storage sync could go here, omitting for brevity and focusing on core requirements.

  const addInventoryItem = (item: Omit<InventoryItem, "id">) => {
    setInventory((prev) => [...prev, { ...item, id: Math.random().toString(36).substr(2, 9) }]);
  };

  const updateInventoryQuantity = (id: string, qtyDelta: number) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(0, item.quantity + qtyDelta) } : item
      )
    );
  };

  const addBillItem = (inventoryId: string, quantity: number) => {
    const item = inventory.find((i) => i.id === inventoryId);
    if (!item) return false;

    // Check if enough stock
    if (item.quantity < quantity) {
      return false;
    }

    setBill((prev) => {
      const existing = prev.find((b) => b.inventoryId === inventoryId);
      if (existing) {
        return prev.map((b) =>
          b.inventoryId === inventoryId ? { ...b, quantity: b.quantity + quantity, price: (b.quantity + quantity) * item.pricePerUnit } : b
        );
      }
      return [
        ...prev,
        {
          id: Math.random().toString(36).substr(2, 9),
          inventoryId: item.id,
          name: item.name,
          quantity,
          unit: item.unit,
          price: quantity * item.pricePerUnit,
        },
      ];
    });
    return true;
  };

  const updateBillItem = (id: string, quantity: number) => {
    setBill((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const invItem = inventory.find(i => i.id === b.inventoryId);
          const price = invItem ? invItem.pricePerUnit * quantity : b.price;
          return { ...b, quantity, price };
        }
        return b;
      })
    );
  };

  const removeBillItem = (id: string) => {
    setBill((prev) => prev.filter((b) => b.id !== id));
  };

  const clearBill = () => {
    setBill([]);
  };

  const checkoutBill = () => {
    // Deduct from inventory
    bill.forEach(b => {
      updateInventoryQuantity(b.inventoryId, -b.quantity);
    });
    clearBill();
  };

  return (
    <AppContext.Provider
      value={{
        inventory,
        bill,
        addInventoryItem,
        updateInventoryQuantity,
        addBillItem,
        updateBillItem,
        removeBillItem,
        clearBill,
        checkoutBill
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
