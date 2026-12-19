import type { DiagnosticResultDto } from "@mentemapa/shared";

export function ResultSkillsList({
  skills,
}: {
  skills: DiagnosticResultDto["skills"];
}) {
  return (
    <div className="skill-list">
      {skills.map((skill) => (
        <article className="skill-card" key={skill.group}>
          <div className="skill-head">
            <b>{skill.title}</b>
            <span>
              {skill.correct} de {skill.total} questões
            </span>
          </div>
          <div
            className="progress"
            role="progressbar"
            aria-label={skill.title}
            aria-valuemin={0}
            aria-valuemax={skill.total}
            aria-valuenow={skill.correct}
          >
            <span style={{ width: skill.percentage + "%" }} />
          </div>
          <small>
            {skill.level === "strong"
              ? "Ponto forte observado"
              : skill.level === "developing"
                ? "Em desenvolvimento"
                : "Pode se beneficiar de mais prática"}
          </small>
        </article>
      ))}
    </div>
  );
}
