import { useMemo, useState } from 'react'
import {
  ARCHIVE_REPOS,
  EXHIBITS,
  HPX_ALL_MERGED_URL,
  PULL_REQUESTS,
  type ExhibitCategory,
} from '../data/portfolioData'

interface ArchiveSectionProps {
  onInspectExhibit: (id: string) => void
}

type Filter = 'all' | ExhibitCategory

export function ArchiveSection({ onInspectExhibit }: ArchiveSectionProps) {
  const [filter, setFilter] = useState<Filter>('all')

  const filteredExhibits = useMemo(
    () => (filter === 'all' ? EXHIBITS : EXHIBITS.filter((e) => e.category === filter)),
    [filter],
  )

  const filteredRepos = useMemo(
    () => (filter === 'all' ? ARCHIVE_REPOS : ARCHIVE_REPOS.filter((r) => r.category === filter)),
    [filter],
  )

  return (
    <section id="archive" className="panel-section archive-section" data-act="archive">
      <div className="archive-header">
        <div>
          <p className="eyebrow">
            <span>Selected Systems &amp; Open Source</span>
            <span className="mono">All Verified Builds</span>
          </p>
          <h2 className="bracket-heading">Projects &amp; Pull Requests</h2>
        </div>

        <div className="filter-bar" role="group" aria-label="Filter projects by domain">
          {(
            [
              ['all', 'All'],
              ['agentic', 'Agentic & Safety'],
              ['climate', 'Climate & RL'],
              ['systems', 'Systems & OSS'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={`filter-btn${filter === val ? ' filter-btn--active' : ''}`}
              aria-pressed={filter === val}
              onClick={() => setFilter(val)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Flagship Exhibits */}
      <div className="exhibits-grid">
        {filteredExhibits.map((exhibit) => (
          <article key={exhibit.id} className="bracket-card exhibit-card">
            <div className="exhibit-card__top">
              <span className="mono" style={{ color: exhibit.accent }}>
                {exhibit.index} · {exhibit.categoryLabel}
              </span>
              <span className="exhibit-card__meta">{exhibit.meta}</span>
            </div>

            <h3>{exhibit.title}</h3>
            <p className="exhibit-card__sub">{exhibit.subtitle}</p>
            <p className="exhibit-card__impact">{exhibit.impact}</p>

            <div className="exhibit-card__tags">
              {exhibit.stack.map((tag) => (
                <span key={tag} className="stack-pill">
                  {tag}
                </span>
              ))}
            </div>

            <div className="exhibit-card__actions">
              <button
                type="button"
                className="inline-action"
                onClick={() => onInspectExhibit(exhibit.id)}
              >
                Inspect ↗
              </button>
              {exhibit.live && (
                <a href={exhibit.live} target="_blank" rel="noreferrer">
                  Live ↗
                </a>
              )}
              {exhibit.repo && (
                <a href={exhibit.repo} target="_blank" rel="noreferrer">
                  Repo ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Open Source: HPX & WasmEdge */}
      <div id="open-source" className="bracket-card oss-card">
        <div className="oss-card__head">
          <div>
            <p className="eyebrow">
              <span>Open Source Contributions</span>
              <span className="mono">HPX · WasmEdge · CNCF LFX 2027 Target</span>
            </p>
            <h3>C++20 Parallel Computing &amp; WebAssembly Runtimes</h3>
          </div>
          <a href={HPX_ALL_MERGED_URL} target="_blank" rel="noreferrer" className="gh-profile-link">
            All Merged HPX PRs ↗
          </a>
        </div>

        <ul className="pr-list">
          {PULL_REQUESTS.map((pr) => (
            <li key={`${pr.repo}-${pr.id}`} className="pr-row">
              <span className="pr-repo">{pr.repo}</span>
              <a href={pr.href} target="_blank" rel="noreferrer" className="pr-id mono">
                #{pr.id} ↗
              </a>
              <div className="pr-detail">
                <strong>{pr.title}</strong>
                <span>{pr.summary}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Extended GitHub Repository Index */}
      <div className="repo-index-block">
        <h3 className="repo-index-title">Public GitHub Repositories</h3>
        <div className="repo-index-grid">
          {filteredRepos.map((repo) => (
            <article key={repo.name} className="repo-mini-card">
              <div className="repo-mini-card__head">
                <a href={repo.href} target="_blank" rel="noreferrer">
                  {repo.title}
                </a>
                <span className="mono">{repo.language}</span>
              </div>
              <p>{repo.description}</p>
              <div className="repo-mini-card__foot">
                <a href={repo.href} target="_blank" rel="noreferrer">
                  github.com/.../{repo.name} ↗
                </a>
                {repo.live && (
                  <a href={repo.live} target="_blank" rel="noreferrer">
                    Live ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
