import type { ReactNode } from 'react'
import { hpxMerged, person, projects, pulls, skills, type Project } from '../content'

const resumeHref = `${import.meta.env.BASE_URL}aneek-das-resume.pdf`

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

function ProjectChapter({ project }: { project: Project }) {
  return (
    <section
      className="chapter"
      id={project.id}
      data-scene={project.scene}
      data-chapter={project.id}
    >
      <p className="rail" aria-hidden="true">
        {project.kicker}
      </p>
      <div className="copy">
        <p className="kicker">
          <span>{project.index}</span>
          <span>{project.kicker}</span>
        </p>
        <h2>{project.title}</h2>
        <p className="subtitle">{project.subtitle}</p>
        <p className="meta">{project.meta}</p>
        {project.figure && (
          <p className="figure" aria-hidden="true">
            <b>
              {project.figure.value}
              {project.figure.over && <span>/{project.figure.over}</span>}
            </b>
            <span className="figure-note">{project.figure.note}</span>
          </p>
        )}
        <p className="impact">{project.impact}</p>
        {project.stack && <p className="stack">{project.stack.join(' · ')}</p>}
        <p className="audit">{project.audit}</p>
        <p className="links">
          {project.repo && <Out href={project.repo}>Repository</Out>}
          {project.live && <Out href={project.live}>Live</Out>}
        </p>
      </div>
    </section>
  )
}

export function Chapters() {
  const security = projects.filter((project) => project.scene === 'iris')
  const climate = projects.filter((project) => project.scene === 'cut')
  const joined = projects.filter((project) => project.scene === 'join')

  return (
    <main>
      <section className="chapter hero" id="top" data-scene="iris" data-chapter="hero">
        <div className="copy">
          <p className="kicker">
            <span>Fail closed</span>
            <span>The gate is shut until a scope allows it</span>
          </p>
          <h1>{person.name}</h1>
          <p className="role">{person.role}</p>
          <ul className="disciplines">
            {person.disciplines.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="where">{person.location}</p>
          <nav className="scene-links" aria-label="Scenes">
            <a href="#mcp-guard">Fail closed</a>
            <a href="#the-cut">The cut</a>
            <a href="#the-join">The join</a>
          </nav>
        </div>
      </section>

      {security.map((project) => (
        <ProjectChapter key={project.id} project={project} />
      ))}

      <section className="chapter" id="the-cut" data-scene="cut" data-chapter="the-cut">
        <p className="rail" aria-hidden="true">
          The cut
        </p>
        <div className="copy">
          <p className="kicker">
            <span>The cut</span>
            <span>One signal, split through the ground</span>
          </p>
          <h2>A cascade you can read in section.</h2>
          <p className="lede">
            Climate work sits in the cut: a graph of tools, then water demand for farms and lakes.
          </p>
        </div>
      </section>

      {climate.map((project) => (
        <ProjectChapter key={project.id} project={project} />
      ))}

      <section className="chapter" id="the-join" data-scene="join" data-chapter="the-join">
        <p className="rail" aria-hidden="true">
          The join
        </p>
        <div className="copy">
          <p className="kicker">
            <span>The join</span>
            <span>Fork, run, join</span>
          </p>
          <h2>Parallel work, brought back to one result.</h2>
          <p className="lede">
            Open source on HPX and WasmEdge, then reinforcement-learning environments trained with GRPO.
          </p>
        </div>
      </section>

      <section className="chapter" id="open-source" data-scene="join" data-chapter="open-source">
        <p className="rail" aria-hidden="true">
          The join
        </p>
        <div className="copy">
          <p className="kicker">
            <span>Open source</span>
            <span>HPX · WasmEdge</span>
          </p>
          <h2>C++20, in the runtime.</h2>
          <p className="impact">
            Merged work on HPX, a C++20 parallel computing runtime, and a merged WasmEdge pull request.
            Targeting CNCF LFX Mentorship 2027.
          </p>
          <ul className="pulls">
            {pulls.map((pull) => (
              <li key={pull.id}>
                <span>{pull.repo}</span>
                <Out href={pull.href}>#{pull.id}</Out>
                <span>{pull.title}</span>
              </li>
            ))}
          </ul>
          <p className="links">
            <Out href={hpxMerged}>All merged HPX pull requests</Out>
          </p>
        </div>
      </section>

      {joined.map((project) => (
        <ProjectChapter key={project.id} project={project} />
      ))}

      <section className="chapter sheet" id="skills" data-scene="idle" data-chapter="skills">
        <div className="copy">
          <p className="kicker">
            <span>Skills</span>
          </p>
          <h2>Tools in use.</h2>
          <ul className="skills">
            {skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="chapter sheet" id="education" data-scene="idle" data-chapter="education">
        <div className="copy">
          <p className="kicker">
            <span>Education</span>
          </p>
          <h2>School.</h2>
          <p className="degree">Integrated B.Tech CSE (AI & ML)</p>
          <p className="subtitle">Polaris School of Technology, Bengaluru</p>
          <p className="meta">2025–2029</p>
          <div className="recognition">
            <p className="kicker">
              <span>Recognition</span>
            </p>
            <ul>
              <li>OCI 2025 AI Foundations Associate</li>
              <li>NSO Gold Medal — International Rank 64</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="chapter sheet" id="contact" data-scene="idle" data-chapter="contact">
        <div className="copy">
          <p className="kicker">
            <span>Contact</span>
          </p>
          <h2>Write.</h2>
          <address>
            <span>{person.location}</span>
            <a href={`mailto:${person.email}`}>{person.email}</a>
          </address>
          <p className="contact-links">
            <Out href={person.github}>GitHub</Out>
            <Out href={person.linkedin}>LinkedIn</Out>
            <a href={resumeHref} download>
              Download resume
            </a>
          </p>
        </div>
      </section>

      <footer className="chapter sheet">
        <p className="footnote">© 2026 Aneek Das · Bengaluru</p>
      </footer>
    </main>
  )
}
