import { useEffect, useMemo, useState } from 'react';
import Alert from '../components/Alert.jsx';
import DataTable from '../components/DataTable.jsx';
import FormField from '../components/FormField.jsx';
import Modal from '../components/Modal.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import { formatDate, formatTime } from '../utils/date.js';

const emptySchedule = { professionalId: '', specialty: '', date: '', startTime: '', endTime: '', status: 'available' };

export default function SchedulesPage({ adminMode = false }) {
  const { user } = useAuth();
  const [schedules, setSchedules] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [filters, setFilters] = useState({ specialty: '', date: '', status: adminMode ? '' : 'available' });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptySchedule);
  const [message, setMessage] = useState({ type: '', text: '' });

  async function load() {
    const data = await api.listSchedules(adminMode ? {} : { status: 'available' });
    setSchedules(data);
    const profs = await api.listUsers('professional');
    setProfessionals(profs);
  }

  useEffect(() => { load(); }, [adminMode]);

  const specialties = [...new Set(professionals.map((item) => item.specialty).filter(Boolean))];

  const filtered = useMemo(() => schedules.filter((item) => {
    return (!filters.specialty || item.specialty === filters.specialty) &&
      (!filters.date || item.date === filters.date) &&
      (!filters.status || item.status === filters.status);
  }), [schedules, filters]);

  function handleFilter(event) {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function openCreate() {
    setEditing(null);
    setForm(emptySchedule);
    setMessage({ type: '', text: '' });
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ ...row });
    setMessage({ type: '', text: '' });
    setModalOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      if (editing) await api.updateSchedule(editing.id, form);
      else await api.createSchedule(form);
      setModalOpen(false);
      setMessage({ type: 'success', text: 'Horário salvo com sucesso.' });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  async function handleDelete(row) {
    if (!confirm('Deseja excluir este horário?')) return;
    try {
      await api.deleteSchedule(row.id);
      setMessage({ type: 'success', text: 'Horário excluído com sucesso.' });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  async function handleBook(row) {
    setMessage({ type: '', text: '' });
    try {
      await api.createAppointment({ patientId: user.id, scheduleId: row.id });
      setMessage({ type: 'success', text: 'Consulta agendada com sucesso.' });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
  }

  return (
    <>
      <PageHeader
        title={adminMode ? 'Gerenciar Horários Disponíveis' : 'Horários Disponíveis'}
        description={adminMode ? 'Cadastre, consulte, atualize e exclua horários de atendimento dos profissionais.' : 'Consulte horários por data, especialidade e profissional para realizar seu agendamento.'}
        action={adminMode && <button className="btn btn-primary" type="button" onClick={openCreate}>Novo horário</button>}
      />
      <Alert type={message.type || 'info'}>{message.text}</Alert>
      <section className="card">
        <div className="filters">
          <select name="specialty" value={filters.specialty} onChange={handleFilter}>
            <option value="">Todas as especialidades</option>
            {specialties.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <input type="date" name="date" value={filters.date} onChange={handleFilter} />
          {adminMode && <select name="status" value={filters.status} onChange={handleFilter}>
            <option value="">Todos os status</option>
            <option value="available">Disponível</option>
            <option value="busy">Ocupado</option>
          </select>}
        </div>
        <DataTable rows={filtered} columns={[
          { key: 'professional', header: 'Profissional', render: (row) => row.professional?.name },
          { key: 'specialty', header: 'Especialidade' },
          { key: 'date', header: 'Data', render: (row) => formatDate(row.date) },
          { key: 'time', header: 'Horário', render: (row) => `${formatTime(row.startTime)} - ${formatTime(row.endTime)}` },
          { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
          { key: 'actions', header: 'Ações', render: (row) => adminMode ? (
            <div className="actions">
              <button className="btn btn-secondary" type="button" onClick={() => openEdit(row)}>Editar</button>
              <button className="btn btn-danger" type="button" onClick={() => handleDelete(row)}>Excluir</button>
            </div>
          ) : (
            <button className="btn btn-primary" type="button" onClick={() => handleBook(row)} disabled={row.status !== 'available'}>Agendar</button>
          )}
        ]} />
      </section>

      {modalOpen && (
        <Modal title={editing ? 'Editar horário' : 'Novo horário'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <Alert type={message.type || 'info'}>{message.text}</Alert>
            <div className="form-grid">
              <FormField label="Profissional" name="professionalId" value={form.professionalId} onChange={handleChange} required options={professionals.map((item) => ({ value: item.id, label: `${item.name} - ${item.specialty}` }))} />
              <FormField label="Especialidade" name="specialty" value={form.specialty} onChange={handleChange} required />
              <FormField label="Data" name="date" type="date" value={form.date} onChange={handleChange} required />
              <FormField label="Início" name="startTime" type="time" value={form.startTime} onChange={handleChange} required />
              <FormField label="Fim" name="endTime" type="time" value={form.endTime} onChange={handleChange} required />
              <FormField label="Status" name="status" value={form.status} onChange={handleChange} options={[
                { value: 'available', label: 'Disponível' },
                { value: 'busy', label: 'Ocupado' }
              ]} />
            </div>
            <div className="form-actions">
              <button className="btn btn-secondary" type="button" onClick={() => setModalOpen(false)}>Cancelar</button>
              <button className="btn btn-primary" type="submit">Salvar</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
