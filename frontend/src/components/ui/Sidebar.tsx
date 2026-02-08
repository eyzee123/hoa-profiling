'use client';

import React from 'react';
import Link from 'next/link';

export const Sidebar: React.FC = () => {
  const menuItems = [
    { href: '/dashboard', label: '📊 Dashboard' },
    { href: '/homeowners', label: '👥 Homeowners' },
    { href: '/properties', label: '🏠 Properties' },
    { href: '/reports', label: '📋 Reports' },
    { href: '/settings', label: '⚙️ Settings' },
  ];

  return (
    <aside className="w-64 bg-gray-100 border-r border-gray-200 min-h-screen p-4">
      <nav className="space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-200 transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};
