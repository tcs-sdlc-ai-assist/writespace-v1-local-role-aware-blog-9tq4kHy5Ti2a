import PropTypes from 'prop-types';

export function StatCard({
  label,
  value,
  icon,
  colorClass = 'bg-indigo-600',
}) {
  return (
    <article
      aria-label={`${label}: ${value}`}
      className={`${colorClass} overflow-hidden rounded-2xl p-5 text-white shadow-sm sm:p-6`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white/90">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight">
            {value}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20 text-2xl shadow-sm"
        >
          {icon}
        </span>
      </div>
    </article>
  );
}

StatCard.propTypes = {
  colorClass: PropTypes.string,
  icon: PropTypes.node.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.string,
  ]).isRequired,
};