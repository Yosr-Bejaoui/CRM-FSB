import React from 'react';

export default function Badge({ children, tone = 'neutral' }) {
  const styles = {
    neutral: { background: '#e2e8f0', color: '#0f172a' },
    success: { background: '#dcfce7', color: '#166534' },
    danger: { background: '#fee2e2', color: '#991b1b' },
    warning: { background: '#fef3c7', color: '#92400e' },
  };

  return (
    <span style={{ display: 'inline-block', padding: '0.25rem 0.6rem', borderRadius: '999px', fontSize: '0.8rem', ...styles[tone] }}>
      {children}
    </span>
  );
}
