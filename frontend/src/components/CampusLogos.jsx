import { PARTNER_CAMPUSES, resolveCampusMeta } from '../constants/campuses';

export function CampusLogoStrip({ size = 'md', showLabels = false, dark = false, compact = false }) {
  return (
    <div
      className={`campus-logo-strip campus-logo-strip--${size}${dark ? ' campus-logo-strip--dark' : ''}${compact ? ' campus-logo-strip--compact' : ''}`}
    >
      {PARTNER_CAMPUSES.map((campus) => (
        <div key={campus.code} className="campus-logo-chip" title={campus.fullName}>
          <img src={campus.logo} alt={campus.alt} className="campus-logo-img" loading="lazy" />
          {showLabels && <span className="campus-logo-label">{campus.shortName}</span>}
        </div>
      ))}
    </div>
  );
}

export function CampusBadge({ campus }) {
  const meta = resolveCampusMeta(campus);
  if (!meta) return null;

  return (
    <span className="campus-inline-badge" title={meta.fullName}>
      {meta.logo && <img src={meta.logo} alt={meta.alt} className="campus-inline-logo" loading="lazy" />}
      <span>{meta.displayName || meta.shortName}</span>
    </span>
  );
}

export function CampusFilterBar({ selected, onSelect }) {
  return (
    <div className="filter-chip-row">
      <button
        type="button"
        className={`btn btn-sm ${selected === '' ? 'btn-primary' : 'btn-secondary'}`}
        onClick={() => onSelect('')}
      >
        Semua Kampus
      </button>
      {PARTNER_CAMPUSES.map((c) => (
        <button
          key={c.code}
          type="button"
          className={`btn btn-sm ${selected === c.code ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => onSelect(c.code)}
        >
          <img src={c.logo} alt="" className="campus-inline-logo" />
          {c.shortName}
        </button>
      ))}
    </div>
  );
}
