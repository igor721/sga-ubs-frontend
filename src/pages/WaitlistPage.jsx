import { useEffect, useMemo, useState } from 'react';
import Alert from '../components/Alert.jsx';
import DataTable from '../components/DataTable.jsx';
import FormField from '../components/FormField.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';

export default function WaitlistPage({ patientMode = false }) {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [specialty, setSpecialty] = useState('Clínico Geral');
  const [message, setMessage] = useState({ type: '', text: '' });

  async function load() {
    const data = await api.listWaitlist();
    setRows(data);
  }

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => patientMode ? rows.filter((row) => row.patientId === user.id) : rows, [rows, patientMode, user.id]);

  async function handleJoin(event) {
    event.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      await api.joinWaitlist({ patientId: user.id, specialty });
      setMessage({ type: 'success', text: 'Entrada na fila de espera registrada com sucesso.' });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  return (
    <>
      <PageHeader
        title="Fila de Espera"
        description={patientMode ? 'Entre na fila de espera quando não houver horários disponíveis para a especialidade desejada.' : 'Acompanhe pacientes em fila de espera por prioridade e data de solicitação.'}
      />
      <Alert type={message.type || 'info'}>{message.text}</Alert>
      {patientMode && (
        <form className="card" onSubmit={handleJoin} style={{ marginBottom: 18 }}>
          <div className="form-grid">
            <FormField label="Especialidade desejada" name="specialty" value={specialty} onChange={(event) => setSpecialty(event.target.value)} options={[
              { value: 'Clínico Geral', label: 'Clínico Geral' },
              { value: 'Pediatria', label: 'Pediatria' },
              { value: 'Enfermagem', label: 'Enfermagem' },
              { value: 'Odontologia', label: 'Odontologia' }
            ]} />
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">Entrar na fila</button>
          </div>
        </form>
      )}
      <section className="card">
        <DataTable rows={filtered} columns={[
          { key: 'patient', header: 'Paciente', render: (row) => row.patient?.name || user.name },
          { key: 'specialty', header: 'Especialidade' },
          { key: 'priority', header: 'Prioridade', render: (row) => <StatusBadge status={row.priority} /> },
          { key: 'createdAt', header: 'Entrada', render: (row) => new Date(row.createdAt).toLocaleString('pt-BR') },
          { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> }
        ]} />
      </section>
    </>
  );
}
