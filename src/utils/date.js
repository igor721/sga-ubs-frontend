export function formatDate(dateString) {
  if (!dateString) return '-';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}/${year}`;
}

export function formatTime(timeString) {
  return timeString?.slice(0, 5) || '-';
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function isCancelAllowed(date, startTime) {
  const appointmentDate = new Date(`${date}T${startTime}`);
  const diffMs = appointmentDate.getTime() - Date.now();
  const diffHours = diffMs / (1000 * 60 * 60);
  return diffHours >= 24;
}
