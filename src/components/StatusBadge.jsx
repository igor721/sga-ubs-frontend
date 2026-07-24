const map = {
  available: ['Disponível', 'success'],
  busy: ['Ocupado', 'warning'],
  scheduled: ['Agendado', 'info'],
  cancelled: ['Cancelado', 'danger'],
  done: ['Realizado', 'success'],
  missed: ['Faltou', 'warning'],
  aguardando: ['Aguardando', 'info'],
  alta: ['Prioridade alta', 'danger'],
  media: ['Prioridade média', 'warning'],
  baixa: ['Prioridade baixa', 'muted'],
  patient: ['Paciente', 'info'],
  professional: ['Profissional', 'success'],
  admin: ['Administrador', 'warning']
};

export default function StatusBadge({ status }) {
  const [label, type] = map[status] || [status || '-', 'muted'];
  return <span className={`badge badge-${type}`}>{label}</span>;
}
