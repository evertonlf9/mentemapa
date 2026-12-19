import { Link } from "react-router-dom";
import { AppShell } from "../../components/layout/AppShell";

export function NotFoundPage() {
  return (
    <AppShell>
      <main className="page">
        <h1 tabIndex={-1}>Página não encontrada</h1>
        <p className="lead">O endereço pode ter mudado ou estar incorreto.</p>

        <Link className="button primary" to="/">
          Voltar ao início
        </Link>
        
      </main>
    </AppShell>
  );
}
