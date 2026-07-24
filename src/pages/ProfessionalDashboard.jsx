import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import { formatDate, formatTime, todayISO } from '../utils/date.js';

export default function ProfessionalDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [date, setDate] = useState(todayISO());

  useEffect(() => {
    api.listAppointments({ professionalId: user.id }).then(setAppointments);
  }, [user.id]);

  const filtered = useMemo(() => appointments.filter((row) => !date || row.schedule?.date === date), [appointments, date]);

  return (
    <>
      <PageHeader
        title="Agenda do Profissional"
        description="Visualize os pacientes agendados por dia e acompanhe sua agenda semanal ou diária."
      />
      <section className="card">
        <div className="filters">
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          <button className="btn btn-secondary" type="button" onClick={() => setDate('')}>Ver todos</button>
        </div>
        <DataTable rows={filtered} columns={[
          { key: 'patient', header: 'Paciente', render: (row) => row.patient?.name },
          { key: 'cpf', header: 'CPF', render: (row) => row.patient?.cpf },
          { key: 'date', header: 'Data', render: (row) => formatDate(row.schedule?.date) },
          { key: 'time', header: 'Horário', render: (row) => `${formatTime(row.schedule?.startTime)} - ${formatTime(row.schedule?.endTime)}` },
          { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
        ]} />
      </section>
    </>
  );
}
