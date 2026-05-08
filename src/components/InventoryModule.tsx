"use client";

import { useAppContext } from "@/context/AppContext";
import { useBengaliSpeech } from "@/hooks/useBengaliSpeech";
import { parseVoiceInput } from "@/lib/parser";
import { Mic, AlertTriangle } from "lucide-react";
import fuzzysort from "fuzzysort";
import { useState } from "react";
import { addMonths } from "date-fns";

export function InventoryModule() {
  const { inventory, updateInventoryQuantity, addInventoryItem } = useAppContext();
  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const handleVoiceResult = (text: string) => {
    setMsg(null);
    const { itemName, quantity } = parseVoiceInput(text);

    const results = fuzzysort.go(itemName, inventory, { keys: ["name", "englishName"] });

    if (results.length > 0) {
      // Existing item, update quantity
      const bestMatch = results[0].obj;
      updateInventoryQuantity(bestMatch.id, quantity);
      setMsg({ text: `${bestMatch.name} এর স্টক ${quantity} বাড়ানো হয়েছে।`, type: "success" });
    } else {
      // New item - Adding with parsed name and checking for basic expiry mentions
      const isNextMonth = text.includes("পরের মাস") || text.includes("next month");
      const expiry = isNextMonth ? addMonths(new Date(), 1) : addMonths(new Date(), 6);

      const parsedItemName = itemName || text;

      addInventoryItem({
          name: parsedItemName,
          englishName: parsedItemName,
          quantity: quantity,
          unit: "পিস", // Defaulting to piece for unknown items
          pricePerUnit: 10, // Default mock price
          expiryDate: expiry
      });
      setMsg({ text: `নতুন আইটেম (${parsedItemName}) যোগ করা হয়েছে।`, type: "success" });
    }
  };

  const { isRecording, startRecording } = useBengaliSpeech({ onResult: handleVoiceResult });

  // Expiry check (mocked logic - items expiring in < 2 months)
  const today = new Date();
  const twoMonthsFromNow = addMonths(today, 2);

  return (
    <div className="flex flex-col p-4 h-full">
        <div className="flex justify-center mb-4 mt-2">
            <button
            onClick={startRecording}
            disabled={isRecording}
            className={`flex items-center justify-center gap-2 px-6 py-3 rounded-full shadow-md transition-all ${
                isRecording ? "bg-red-500 animate-pulse" : "bg-blue-600 active:scale-95"
            }`}
            >
            <Mic className="w-6 h-6 text-white" />
            <span className="text-white font-bold text-sm">{isRecording ? "শুনছি..." : "স্টক যোগ করুন (Add Stock)"}</span>
            </button>
        </div>

        {msg && (
            <div className={`p-3 rounded-lg flex items-center gap-2 mb-4 text-sm font-medium ${msg.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {msg.text}
            </div>
        )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex-1 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
              <h2 className="text-lg font-bold">বর্তমান স্টক (Inventory)</h2>
          </div>

          <ul className="flex-1 overflow-y-auto p-4 space-y-3">
              {inventory.map((item) => {
                  const isLowStock = item.quantity < 10;
                  const isExpiringSoon = item.expiryDate && item.expiryDate < twoMonthsFromNow;

                  return (
                      <li key={item.id} className="flex flex-col p-3 border border-gray-200 rounded-lg">
                          <div className="flex justify-between items-center mb-1">
                              <span className="font-bold text-gray-800 text-lg">{item.name}</span>
                              <span className="font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{item.quantity} {item.unit}</span>
                          </div>

                          {(isLowStock || isExpiringSoon) && (
                              <div className="flex gap-2 mt-2">
                                  {isLowStock && (
                                      <span className="flex items-center gap-1 text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                                          <AlertTriangle className="w-3 h-3" /> স্টক কম (Low Stock)
                                      </span>
                                  )}
                                  {isExpiringSoon && (
                                       <span className="flex items-center gap-1 text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">
                                          <AlertTriangle className="w-3 h-3" /> মেয়াদ শেষ হতে চলেছে (Expiring)
                                      </span>
                                  )}
                              </div>
                          )}
                      </li>
                  )
              })}
          </ul>
      </div>
    </div>
  );
}
