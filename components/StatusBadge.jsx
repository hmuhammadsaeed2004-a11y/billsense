export default function StatusBadge({ status, lang = 'en', customLabel = null }) {
  const normalized = status === 'Crossed' ? 'Crossed' : status === 'Near Limit' ? 'Near Limit' : 'Safe';

  const styles = {
    Safe: {
      container: 'bg-success-container text-on-success-container',
      dot: 'bg-success',
      ur: 'محفوظ',
    },
    'Near Limit': {
      container: 'bg-warning-container text-on-warning-container',
      dot: 'bg-warning',
      ur: 'حد کے قریب',
    },
    Crossed: {
      container: 'bg-danger-container text-on-danger-container',
      dot: 'bg-danger',
      ur: 'حد عبور',
    },
  };

  const config = styles[normalized];
  const label = customLabel || (lang === 'ur' ? config.ur : normalized);

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${config.container}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dot}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
