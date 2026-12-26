import React from 'react';

export function StatCard({ label, value, meta, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        {Icon && (
          <div className="stat-card__icon">
            <Icon size={18} />
          </div>
        )}
      </div>
      <div className="stat-card__value tabular-nums">{value}</div>
      {meta && <div className="stat-card__meta">{meta}</div>}
    </div>
  );
}
