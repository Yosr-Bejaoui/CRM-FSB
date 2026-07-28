import React from 'react';

export default function PageHeader({ title, subtitle, children }) {
  return (
    <div style={{ marginBottom: '1rem' }}>
      <h1 style={{ margin: 0, fontSize: '1.5rem' }}>{title}</h1>
      {subtitle ? <p style={{ margin: '0.25rem 0 0', color: '#64748b' }}>{subtitle}</p> : null}
      {children}
    </div>
  );
}
