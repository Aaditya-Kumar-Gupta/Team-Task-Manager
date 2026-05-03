export function StatusBadge({ status }) {
  const label = {
    todo: 'To do',
    in_progress: 'In progress',
    done: 'Done'
  }[status];

  return <span className={`badge status-${status}`}>{label || status}</span>;
}
