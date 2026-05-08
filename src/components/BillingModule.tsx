"use client";

import { useAppContext } from "@/context/AppContext";
import { useBengaliSpeech } from "@/hooks/useBengaliSpeech";
import { parseVoiceInput } from "@/lib/parser";
import { Mic, Trash2, CheckCircle, PlusCircle, MinusCircle, AlertCircle } from "lucide-react";
import fuzzysort from "fuzzysort";
import { useState } from "react";

export function BillingModule() {
  const { inventory, bill, addBillItem, updateBillItem, removeBillItem, checkoutBill } = useAppContext();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleVoiceResult = (text: string) => {
    setErrorMsg(null);
    const { itemName, quantity } = parseVoiceInput(text);

    // Fuzzy match item name with inventory
    const results = fuzzysort.go(itemName, inventory, { keys: ["name", "englishName"] });

    if (results.length > 0) {
      const bestMatch = results[0].obj;
      const success = addBillItem(bestMatch.id, quantity);
      if (!success) {
        setErrorMsg(`স্টকে পর্যাপ্ত ${bestMatch.name} নেই! (Not enough stock)`);
      }
    } else {
      setErrorMsg(`"${text}" স্টকে পাওয়া যায়নি। (Not found in inventory)`);
    }
  };

  const { isRecording, startRecording } = useBengaliSpeech({ onResult: handleVoiceResult });

  const totalAmount = bill.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="flex flex-col p-4 h-full">
      <div className="flex justify-center mb-6 mt-4">
        <button
          onClick={startRecording}
          disabled={isRecording}
          className={`flex flex-col items-center justify-center w-32 h-32 rounded-full shadow-lg transition-all ${
            isRecording ? "bg-red-500 animate-pulse scale-110" : "bg-blue-600 active:scale-95"
          }`}
        >
          <Mic className="w-12 h-12 text-white mb-2" />
          <span className="text-white font-bold text-sm">{isRecording ? "শুনছি..." : "বলুন (Record)"}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="bg-red-100 text-red-800 p-3 rounded-lg flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{errorMsg}</span>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex-1 flex flex-col mb-4">
        <h2 className="text-lg font-bold mb-4 border-b pb-2 flex justify-between items-center">
            <span>বর্তমান বিল (Current Bill)</span>
            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">{bill.length} items</span>
        </h2>

        {bill.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <p>বিল খালি। মাইক বোতাম টিপুন।</p>
          </div>
        ) : (
          <ul className="flex-1 overflow-y-auto space-y-3">
            {bill.map((item) => (
              <li key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-bold text-gray-800">{item.name}</p>
                  <p className="text-sm text-gray-500">₹{item.price / item.quantity} / {item.unit}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center bg-white rounded-md border border-gray-200">
                      <button onClick={() => updateBillItem(item.id, Math.max(1, item.quantity - 1))} className="p-1 text-blue-600"><MinusCircle className="w-5 h-5" /></button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <button onClick={() => updateBillItem(item.id, item.quantity + 1)} className="p-1 text-blue-600"><PlusCircle className="w-5 h-5" /></button>
                  </div>
                  <span className="font-bold w-16 text-right">₹{item.price.toFixed(2)}</span>
                  <button onClick={() => removeBillItem(item.id)} className="text-red-500 p-2"><Trash2 className="w-5 h-5" /></button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {bill.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex justify-between items-center mb-4 text-xl font-bold">
                <span>মোট (Total):</span>
                <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            <button
                onClick={checkoutBill}
                className="w-full bg-green-600 text-white font-bold py-3 rounded-lg shadow-md flex justify-center items-center gap-2 hover:bg-green-700 active:scale-95 transition-all"
            >
                <CheckCircle className="w-6 h-6" />
                বিল পেমেন্ট করুন (Checkout)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
