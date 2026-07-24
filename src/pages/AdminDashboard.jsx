import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import { api } from '../services/api.js';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    api.getMetrics().then(setMetrics);
  }, []);

  return (
    <>
      <PageHeader
        title="Dashboard Gerencial"
        description="Acompanhe indicadores agregados de pacientes, profissionais, agendamentos, ocupação e fila de espera."
      />
      <div className="grid grid-4">
        <StatCard label="Pacientes cadastrados" value={metrics?.patients ?? '...'} detail="Usuários com perfil paciente" />
        <StatCard label="Profissionais" value={metrics?.professionals ?? '...'} detail="Equipe cadastrada" />
        <StatCard label="Agendamentos" value={metrics?.appointments ?? '...'} detail={`${metrics?.scheduled ?? 0} ativos`} />
        <StatCard label="Ocupação" value={`${metrics?.occupancy ?? 0}%`} detail="Horários ocupados" />
      </div>
      <div className="grid grid-2" style={{ marginTop: 18 }}>
        <section className="card">
          <h2>Resumo operacional</h2>
          <p>
            O painel gerencial reúne informações importantes para apoiar a administração da UBS,
            permitindo observar a utilização dos horários e a demanda acumulada na fila de espera.
          </p>
          <p><strong>Fila de espera:</strong> {metrics?.waitlist ?? 0} pacientes aguardando vaga.</p>
          <p><strong>Cancelamentos:</strong> {metrics?.cancelled ?? 0} registro(s).</p>
        </section>
        <section className="card">
          <h2>Regras críticas monitoradas</h2>
          <ul>
            <li>Impedimento de duplo agendamento para o mesmo horário.</li>
            <li>Cancelamento apenas com antecedência mínima de 24 horas.</li>
            <li>Fila de espera priorizada por idade e condições específicas.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
