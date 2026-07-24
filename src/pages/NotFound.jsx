import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="content">
      <section className="card">
        <h1>Página não encontrada</h1>
        <p>A rota solicitada não existe no sistema.</p>
        <Link className="btn btn-primary" to="/login">Voltar para o login</Link>
      </section>
    </main>
  );
}
