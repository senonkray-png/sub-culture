'use client';

import { useEffect } from 'react';

function getVisitorId(): string {
  const key = 'sc_visitor_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

export default function ProductViewTracker({ productId }: { productId: string }) {
  useEffect(() => {
    const visitorId = getVisitorId();

    fetch('/api/analytics/productview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId, visitor_id: visitorId }),
    }).catch(() => {
      // Ignore analytics errors silently
    });
  }, [productId]);

  return null;
}
