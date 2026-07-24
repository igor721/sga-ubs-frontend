import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={`/${user.role}`} replace />;

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const authenticatedUser = await login(form);
      navigate(`/${authenticatedUser.role}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-hero">
        <div className="logo-mark">UBS</div>
        <h1>Sistema de Gestão de Agendamentos para UBS</h1>
        <p>
          Plataforma web para organização de horários, agendamentos, histórico de atendimentos,
          fila de espera e indicadores gerenciais, seguindo a proposta apresentada no TCC.
        </p>
      </section>
      <section className="auth-card-wrap">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h2>Acessar sistema</h2>
          <p className="hint">Paciente acessa com CPF. Profissional e administrador acessam com e-mail.</p>
          <Alert type="error">{error}</Alert>
          <FormField label="CPF ou e-mail" name="identifier" value={form.identifier} onChange={handleChange} required />
          <FormField label="Senha" name="password" type="password" value={form.password} onChange={handleChange} required />
          <div className="form-actions">
            <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </div>
          <p className="hint" style={{ marginTop: 18 }}>
            Ainda não tem cadastro? <Link to="/register"><strong>Cadastrar paciente</strong></Link>
          </p>
          <div className="demo-users">
            <strong>Usuários de teste:</strong><br />
            Paciente: 12345678900 / paciente123<br />
            Profissional: professional@sgaubs.com / prof123<br />
            Admin: admin@sgaubs.com / admin123
          </div>
        </form>
      </section>
    </main>
  );
}
