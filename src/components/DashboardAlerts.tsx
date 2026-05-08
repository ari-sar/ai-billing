"use client";

import { useWeatherAndNews } from "@/hooks/useWeatherAndNews";
import { CloudRain, Info, AlertTriangle } from "lucide-react";

export function DashboardAlerts() {
  const { weatherMsg, newsMsg } = useWeatherAndNews();

  return (
    <div className="flex flex-col gap-2 p-4">
      {weatherMsg && (
        <div className="flex items-center gap-2 p-3 bg-blue-100 text-blue-800 rounded-lg shadow-sm">
          <CloudRain className="w-5 h-5" />
          <span className="font-medium text-sm">{weatherMsg}</span>
        </div>
      )}

      {newsMsg.map(news => (
        <div key={news.title} className={`flex items-center gap-2 p-3 rounded-lg shadow-sm ${news.type === 'alert' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
           {news.type === 'alert' ? <AlertTriangle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
           <span className="font-medium text-sm">{news.title}</span>
        </div>
      ))}
    </div>
  );
}
