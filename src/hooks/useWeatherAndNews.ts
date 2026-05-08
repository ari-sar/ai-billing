"use client";

import { useState, useEffect } from "react";

export function useWeatherAndNews() {
  const [weatherMsg, setWeatherMsg] = useState<string | null>(null);
  const [newsMsg, setNewsMsg] = useState<{title: string, type: string}[]>([]);

  useEffect(() => {
    // Fetch News
    fetch("/api/news")
      .then((res) => res.json())
      .then((data) => {
        if (data.articles) {
          setNewsMsg(data.articles);
        }
      })
      .catch(console.error);

    // Fetch Weather from Open-Meteo API (Latitude and Longitude roughly for Kolkata as an example)
    // 22.5726° N, 88.3639° E
    fetch("https://api.open-meteo.com/v1/forecast?latitude=22.5726&longitude=88.3639&daily=precipitation_sum&timezone=auto")
      .then(res => res.json())
      .then(data => {
        if (data.daily && data.daily.precipitation_sum) {
          const todayRain = data.daily.precipitation_sum[0];
          if (todayRain > 5) {
            setWeatherMsg(`ভারী বৃষ্টির সম্ভাবনা (${todayRain}mm)! স্টকের খেয়াল রাখুন।`); // Heavy rain possible! Take care of stock.
          } else if (todayRain > 0) {
             setWeatherMsg(`হালকা বৃষ্টির সম্ভাবনা।`); // Light rain possible.
          } else {
             setWeatherMsg(null); // No rain
          }
        }
      })
      .catch(console.error);

  }, []);

  return { weatherMsg, newsMsg };
}
