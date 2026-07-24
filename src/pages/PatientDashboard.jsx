import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DataTable from '../components/DataTable.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import { formatDate, formatTime } from '../utils/date.js';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [waitlist, setWaitlist] = useState([]);

  useEffect(() => {
    api.listAppointments({ patientId: user.id }).then(setAppointments);
    api.listWaitlist().then((rows) => setWaitlist(rows.filter((row) => row.patientId === user.id)));
  }, [user.id]);

  const active = appointments.filter((item) => item.status === 'scheduled');

  return (
    <>
      <PageHeader
        title="Área do Paciente"
        description="Consulte horários disponíveis, realize agendamentos, acompanhe seu histórico e entre em fila de espera."
        action={<Link className="btn btn-primary" to="/patient/schedules">Agendar consulta</Link>}
      />
      <div className="grid grid-3">
        <StatCard label="Agendamentos ativos" value={active.length} detail="Consultas confirmadas" />
        <StatCard label="Histórico total" value={appointments.length} detail="Ativos, cancelados e realizados" />
        <StatCard label="Fila de espera" value={waitlist.length} detail="Solicitações em andamento" />
      </div>
      <section className="card" style={{ marginTop: 18 }}>
        <div className="card-title">
          <h2>Próximas consultas</h2>
          <Link to="/patient/history">Ver histórico</Link>
        </div>
        <DataTable rows={active} columns={[
          { key: 'specialty', header: 'Especialidade', render: (row) => row.schedule?.specialty },
          { key: 'professional', header: 'Profissional', render: (row) => row.professional?.name },
          { key: 'date', header: 'Data', render: (row) => formatDate(row.schedule?.date) },
          { key: 'time', header: 'Horário', render: (row) => `${formatTime(row.schedule?.startTime)} - ${formatTime(row.schedule?.endTime)}` },
          { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
        ]} />
      </section>
    </>
  );
}
