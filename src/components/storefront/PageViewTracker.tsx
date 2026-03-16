'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

function getVisitorId(): string {
  const key = 'sc_visitor_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Не трекаем admin-страницы и API
    if (pathname.includes('/admin')) return;

    const visitorId = getVisitorId();

    fetch('/api/analytics/pageview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page_path: pathname, visitor_id: visitorId }),
    }).catch(() => {
      // Ignore analytics errors silently
    });
  }, [pathname]);

  return null;
}
