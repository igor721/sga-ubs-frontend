import { useEffect, useMemo, useState } from 'react';
import Alert from '../components/Alert.jsx';
import DataTable from '../components/DataTable.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import { formatDate, formatTime } from '../utils/date.js';

export default function AppointmentsPage({ patientMode = false }) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  async function load() {
    const filters = patientMode ? { patientId: user.id } : {};
    const data = await api.listAppointments(filters);
    setAppointments(data);
  }

  useEffect(() => { load(); }, [patientMode, user.id]);

  const filtered = useMemo(() => {
    if (!status) return appointments;
    return appointments.filter((item) => item.status === status);
  }, [appointments, status]);

  async function handleCancel(row) {
    if (!confirm('Deseja cancelar este agendamento?')) return;
    setMessage({ type: '', text: '' });
    try {
      await api.cancelAppointment(row.id);
      setMessage({ type: 'success', text: 'Agendamento cancelado com sucesso.' });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  const columns = [
    ...(!patientMode ? [{ key: 'patient', header: 'Paciente', render: (row) => row.patient?.name }] : []),
    { key: 'professional', header: 'Profissional', render: (row) => row.professional?.name },
    { key: 'specialty', header: 'Especialidade', render: (row) => row.schedule?.specialty },
    { key: 'date', header: 'Data', render: (row) => formatDate(row.schedule?.date) },
    { key: 'time', header: 'Horário', render: (row) => `${formatTime(row.schedule?.startTime)} - ${formatTime(row.schedule?.endTime)}` },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    ...(patientMode ? [{ key: 'actions', header: 'Ações', render: (row) => row.status === 'scheduled' ? <button className="btn btn-danger" type="button" onClick={() => handleCancel(row)}>Cancelar</button> : '-' }] : [])
  ];

  return (
    <>
      <PageHeader
        title={patientMode ? 'Histórico de Agendamentos' : 'Agendamentos'}
        description={patientMode ? 'Acompanhe seus agendamentos ativos, passados e cancelados.' : 'Consulte os agendamentos realizados no sistema.'}
      />
      <Alert type={message.type || 'info'}>{message.text}</Alert>
      <section className="card">
        <div className="filters">
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Todos os status</option>
            <option value="scheduled">Agendado</option>
            <option value="cancelled">Cancelado</option>
            <option value="done">Realizado</option>
            <option value="missed">Faltou</option>
          </select>
        </div>
        <DataTable rows={filtered} columns={columns} />
      </section>
    </>
  );
}
