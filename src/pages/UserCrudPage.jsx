import { useEffect, useMemo, useState } from 'react';
import Alert from '../components/Alert.jsx';
import DataTable from '../components/DataTable.jsx';
import FormField from '../components/FormField.jsx';
import Modal from '../components/Modal.jsx';
import PageHeader from '../components/PageHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { api } from '../services/api.js';

const labels = {
  patient: { singular: 'Paciente', plural: 'Pacientes' },
  professional: { singular: 'Profissional', plural: 'Profissionais' },
  admin: { singular: 'Administrador', plural: 'Administradores' }
};

const emptyByRole = {
  patient: { name: '', cpf: '', email: '', password: '', birthDate: '', phone: '', address: '', priorityGroup: 'nenhum' },
  professional: { name: '', cpf: '', email: '', password: '', phone: '', specialty: '', council: '' },
  admin: { name: '', cpf: '', email: '', password: '', phone: '' }
};

export default function UserCrudPage({ role }) {
  const [rows, setRows] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyByRole[role]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('');

  const title = labels[role];

  async function load() {
    const data = await api.listUsers(role);
    setRows(data);
  }

  useEffect(() => { load(); }, [role]);

  function openCreate() {
    setEditing(null);
    setForm(emptyByRole[role]);
    setError('');
    setModalOpen(true);
  }

  function openEdit(row) {
    setEditing(row);
    setForm({ ...emptyByRole[role], ...row, password: '' });
    setError('');
    setModalOpen(true);
  }

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      if (editing) {
        await api.updateUser(editing.id, payload);
        setSuccess(`${title.singular} atualizado com sucesso.`);
      } else {
        await api.createUser(role, payload);
        setSuccess(`${title.singular} cadastrado com sucesso.`);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(row) {
    if (!confirm(`Deseja excluir ${row.name}?`)) return;
    setError('');
    setSuccess('');
    try {
      await api.deleteUser(row.id);
      setSuccess(`${title.singular} excluído com sucesso.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const filtered = useMemo(() => {
    const q = filter.toLowerCase();
    return rows.filter((row) => [row.name, row.cpf, row.email, row.specialty].filter(Boolean).some((value) => value.toLowerCase().includes(q)));
  }, [rows, filter]);

  const columns = [
    { key: 'name', header: 'Nome' },
    { key: 'cpf', header: 'CPF' },
    { key: 'email', header: 'E-mail' },
    ...(role === 'professional' ? [{ key: 'specialty', header: 'Especialidade' }] : []),
    ...(role === 'patient' ? [{ key: 'priorityGroup', header: 'Prioridade', render: (row) => <StatusBadge status={row.priorityGroup === 'nenhum' ? 'baixa' : row.priorityGroup === 'idoso' ? 'alta' : 'media'} /> }] : []),
    { key: 'actions', header: 'Ações', render: (row) => (
      <div className="actions">
        <button className="btn btn-secondary" onClick={() => openEdit(row)} type="button">Editar</button>
        <button className="btn btn-danger" onClick={() => handleDelete(row)} type="button">Excluir</button>
      </div>
    )}
  ];

  return (
    <>
      <PageHeader
        title={title.plural}
        description={`Gerencie o cadastro, consulta, atualização e exclusão de ${title.plural.toLowerCase()}.`}
        action={<button className="btn btn-primary" onClick={openCreate} type="button">Novo {title.singular}</button>}
      />
      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>
      <div className="card">
        <div className="filters">
          <input placeholder="Buscar por nome, CPF, e-mail ou especialidade" value={filter} onChange={(event) => setFilter(event.target.value)} />
        </div>
        <DataTable columns={columns} rows={filtered} />
      </div>

      {modalOpen && (
        <Modal title={editing ? `Editar ${title.singular}` : `Cadastrar ${title.singular}`} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit}>
            <Alert type="error">{error}</Alert>
            <div className="form-grid">
              <FormField className="full" label="Nome completo" name="name" value={form.name} onChange={handleChange} required />
              <FormField label="CPF" name="cpf" value={form.cpf} onChange={handleChange} required />
              <FormField label="E-mail" name="email" type="email" value={form.email} onChange={handleChange} required />
              <FormField label="Telefone" name="phone" value={form.phone} onChange={handleChange} />
              {role === 'patient' && <>
                <FormField label="Data de nascimento" name="birthDate" type="date" value={form.birthDate} onChange={handleChange} />
                <FormField label="Grupo prioritário" name="priorityGroup" value={form.priorityGroup} onChange={handleChange} options={[
                  { value: 'nenhum', label: 'Não se aplica' },
                  { value: 'idoso', label: 'Pessoa com 60 anos ou mais' },
                  { value: 'gestante', label: 'Gestante' },
                  { value: 'pcd', label: 'Pessoa com deficiência' },
                  { value: 'cadeirante', label: 'Cadeirante' }
                ]} />
                <FormField className="full" label="Endereço" name="address" value={form.address} onChange={handleChange} />
              </>}
              {role === 'professional' && <>
                <FormField label="Especialidade" name="specialty" value={form.specialty} onChange={handleChange} required />
                <FormField label="Registro profissional" name="council" value={form.council} onChange={handleChange} />
              </>}
              <FormField className="full" label={editing ? 'Nova senha (opcional)' : 'Senha'} name="password" type="password" value={form.password} onChange={handleChange} required={!editing} />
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
