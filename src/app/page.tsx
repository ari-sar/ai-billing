"use client";

import { useState } from "react";
import { DashboardAlerts } from "@/components/DashboardAlerts";
import { BillingModule } from "@/components/BillingModule";
import { InventoryModule } from "@/components/InventoryModule";
import { LayoutDashboard, ShoppingCart, Package } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState<"billing" | "inventory">("billing");

  return (
    <div className="flex flex-col flex-1 h-full relative">
      <header className="bg-blue-600 text-white p-4 shadow-md flex justify-between items-center z-10">
         <div className="flex items-center gap-2">
           <LayoutDashboard className="w-6 h-6" />
           <h1 className="text-xl font-bold">আমার দোকান (My Shop)</h1>
         </div>
      </header>

      <DashboardAlerts />

      <div className="flex-1 overflow-y-auto pb-20">
        {activeTab === "billing" ? <BillingModule /> : <InventoryModule />}
      </div>

      <nav className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around p-3 z-10 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <button
          onClick={() => setActiveTab("billing")}
          className={`flex flex-col items-center p-2 w-full ${activeTab === 'billing' ? 'text-blue-600' : 'text-gray-500'}`}
        >
          <ShoppingCart className="w-6 h-6 mb-1" />
          <span className="text-xs font-semibold">বিলিং (Billing)</span>
        </button>
        <button
          onClick={() => setActiveTab("inventory")}
          className={`flex flex-col items-center p-2 w-full ${activeTab === 'inventory' ? 'text-blue-600' : 'text-gray-500'}`}
        >
          <Package className="w-6 h-6 mb-1" />
          <span className="text-xs font-semibold">স্টক (Inventory)</span>
        </button>
      </nav>
    </div>
  );
}
