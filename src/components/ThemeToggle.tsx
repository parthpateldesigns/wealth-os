// ============================================================
// WealthOS — Theme Toggle (Dark / Light)
// ============================================================

'use client';

import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    // Check saved preference
    const saved = localStorage.getItem('wealthos_theme');
    if (saved === 'light') {
      setIsDark(false);
      document.documentElement.classList.add('light');
    }
  }, []);

  const toggle = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    if (newDark) {
      document.documentElement.classList.remove('light');
      localStorage.setItem('wealthos_theme', 'dark');
    } else {
      document.documentElement.classList.add('light');
      localStorage.setItem('wealthos_theme', 'light');
    }
  };

  return (
    <button
      onClick={toggle}
      className="btn-secondary"
      style={{ padding: '8px 10px', fontSize: '1rem' }}
      aria-label="Toggle theme"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  );
}
