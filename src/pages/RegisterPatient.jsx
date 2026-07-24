import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import FormField from '../components/FormField.jsx';
import { api } from '../services/api.js';

const initialForm = {
  name: '', cpf: '', email: '', password: '', birthDate: '', phone: '', address: '', priorityGroup: 'nenhum'
};

export default function RegisterPatient() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.registerPatient(form);
      setSuccess('Cadastro realizado com sucesso. Faça login para acessar o sistema.');
      setTimeout(() => navigate('/login'), 900);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-hero">
        <div className="logo-mark">UBS</div>
        <h1>Cadastro de Paciente</h1>
        <p>Informe os dados básicos para criar uma credencial de acesso e utilizar o agendamento online.</p>
      </section>
      <section className="auth-card-wrap">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h2>Novo cadastro</h2>
          <Alert type="error">{error}</Alert>
          <Alert type="success">{success}</Alert>
          <div className="form-grid">
            <FormField className="full" label="Nome completo" name="name" value={form.name} onChange={handleChange} required />
            <FormField label="CPF" name="cpf" value={form.cpf} onChange={handleChange} required />
            <FormField label="Data de nascimento" name="birthDate" type="date" value={form.birthDate} onChange={handleChange} required />
            <FormField label="E-mail" name="email" type="email" value={form.email} onChange={handleChange} required />
            <FormField label="Telefone" name="phone" value={form.phone} onChange={handleChange} />
            <FormField label="Grupo prioritário" name="priorityGroup" value={form.priorityGroup} onChange={handleChange} options={[
              { value: 'nenhum', label: 'Não se aplica' },
              { value: 'idoso', label: 'Pessoa com 60 anos ou mais' },
              { value: 'gestante', label: 'Gestante' },
              { value: 'pcd', label: 'Pessoa com deficiência' },
              { value: 'cadeirante', label: 'Cadeirante' }
            ]} />
            <FormField className="full" label="Endereço" name="address" value={form.address} onChange={handleChange} />
            <FormField className="full" label="Senha" name="password" type="password" value={form.password} onChange={handleChange} required />
          </div>
          <div className="form-actions">
            <Link className="btn btn-secondary" to="/login">Voltar</Link>
            <button className="btn btn-primary" type="submit">Cadastrar</button>
          </div>
        </form>
      </section>
    </main>
  );
}
