import { NextResponse } from 'next/server';

export async function GET() {
  // Mock News data simulating real events impacting Kirana items.
  const news = [
    {
      id: "1",
      title: "Market Update: Onion prices expected to drop next week.",
      type: "info"
    },
    {
      id: "2",
      title: "Warning: Transport strike might affect Dal supply.",
      type: "alert"
    }
  ];

  return NextResponse.json({ articles: news });
}
