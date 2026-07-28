import React from 'react';

export default function Avatar({ name, size = 40 }) {
  const initials = (name || 'U')
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase();

  return (
    <div style={{ width: size, height: size, borderRadius: '999px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: '#2563eb', color: '#fff', fontWeight: 700 }}>
      {initials}
    </div>
  );
}
