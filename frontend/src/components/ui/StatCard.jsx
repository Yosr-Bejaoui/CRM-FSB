import React from 'react';

export default function StatCard({ title, value, subtitle }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem', minWidth: '180px' }}>
      <div style={{ fontSize: '0.9rem', color: '#64748b' }}>{title}</div>
      <div style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '0.25rem' }}>{value}</div>
      {subtitle ? <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.25rem' }}>{subtitle}</div> : null}
    </div>
  );
}
