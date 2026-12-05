import { PERSON } from '../data/portfolioData'

export function Footer() {
  const resumeHref = `${import.meta.env.BASE_URL}aneek-das-resume.pdf`

  return (
    <footer id="contact" className="site-footer" data-act="contact">
      <div className="footer-beams" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <div
            key={i}
            className="footer-beam"
            style={{ left: `${(i + 0.5) * 6.25}%`, animationDelay: `${i * 0.25}s` }}
          />
        ))}
      </div>

      <div className="footer-inner">
        <div className="footer-headline">
          <p className="footer-title-sub">LET&apos;S BUILD</p>
          <h2 className="footer-title-main">
            FAIL-CLOSED
            <br />
            SYSTEMS
          </h2>
        </div>

        <div className="footer-info-grid">
          <div className="footer-info-item">
            <span className="footer-label">Email</span>
            <a href={`mailto:${PERSON.email}`}>{PERSON.email}</a>
          </div>
          <div className="footer-info-item">
            <span className="footer-label">Location</span>
            <span>{PERSON.location}</span>
          </div>
          <div className="footer-info-item">
            <span className="footer-label">Education</span>
            <span>
              {PERSON.education.degree} · {PERSON.education.school} ({PERSON.education.years})
            </span>
          </div>
        </div>

        <div className="footer-socials">
          <a href={resumeHref} download className="footer-pill footer-pill--accent">
            Download Resume PDF ↓
          </a>
          <a href={PERSON.github} target="_blank" rel="noreferrer" className="footer-pill">
            GitHub ↗
          </a>
          <a href={PERSON.linkedin} target="_blank" rel="noreferrer" className="footer-pill">
            LinkedIn ↗
          </a>
          <a href={`mailto:${PERSON.email}`} className="footer-pill">
            Email ↗
          </a>
        </div>

        <p className="footer-copy">
          © 2026 {PERSON.name} · {PERSON.location} · Built with React Three Fiber, custom GLSL &amp; Meshopt GLB
        </p>
      </div>
    </footer>
  )
}
