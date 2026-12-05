import { PERSON, SKILLS } from '../data/portfolioData'

export function SkillsSection() {
  return (
    <section id="skills" className="panel-section skills-section" data-act="skills">
      <div className="skills-header">
        <h2 className="bracket-heading">Skills</h2>
      </div>

      <ul className="skills-grid" aria-label="Technical skills">
        {SKILLS.map((skill) => (
          <li key={skill.name} className="skill-card">
            <span className="skill-card__badge" aria-hidden="true">
              {skill.badge}
            </span>
            <span className="skill-card__name">{skill.name}</span>
            <span className="skill-card__cat">{skill.category}</span>
          </li>
        ))}
      </ul>

      <div className="credentials-grid">
        <article className="bracket-card credential-card">
          <p className="eyebrow">
            <span>Education</span>
            <span className="mono">{PERSON.education.years}</span>
          </p>
          <h3>{PERSON.education.degree}</h3>
          <p className="credential-sub">{PERSON.education.school}</p>
        </article>

        <article className="bracket-card credential-card">
          <p className="eyebrow">
            <span>Achievements &amp; Target</span>
          </p>
          <ul className="achievements-list">
            {PERSON.achievements.map((item) => (
              <li key={item.title}>
                <strong>{item.title}</strong>
                <span>{item.detail}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  )
}
