import { Link } from "react-router-dom";

export function HomeIntroCard() {
  return (
    <aside className="intro-card">
      <div className="illustration" aria-hidden="true">
        ½<span>＋</span>¼<span>＝</span>¾
      </div>
      <p className="eyebrow">SEU PRIMEIRO MAPA</p>
      <h2>Matemática: Frações</h2>
      <p>
        Uma atividade curta para observar como você compreende e usa frações.
      </p>
      <div className="objective">
        <span aria-hidden="true">◉</span>
        <span>
          <b>Seu objetivo</b>
          <br />
          Quero descobrir onde tenho dificuldade
        </span>
      </div>
      <Link className="history-shortcut" to="/diagnosticos">
        Ver meus diagnósticos
      </Link>
    </aside>
  );
}
