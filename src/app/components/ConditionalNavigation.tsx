"use client";

import { usePathname } from 'next/navigation';
import Navigation from './Navigation';

export function ConditionalNavigation() {
  const pathname = usePathname();
  
  // Don't show navigation on login page
  const hideNavigation = pathname === '/login';
  
  if (hideNavigation) {
    return null;
  }
  
  return <Navigation />;
}
