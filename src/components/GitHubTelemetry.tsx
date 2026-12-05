import { useMemo, useState } from 'react'
import { PERSON } from '../data/portfolioData'
import type { ContributionDay } from '../data/githubSnapshot'
import { useGitHubLive } from '../hooks/useGitHubLive'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function groupWeeks(days: ContributionDay[]): ContributionDay[][] {
  const weeks: ContributionDay[][] = []
  let current: ContributionDay[] = []
  for (const day of days) {
    current.push(day)
    if (current.length === 7) {
      weeks.push(current)
      current = []
    }
  }
  if (current.length > 0) weeks.push(current)
  return weeks
}

export function GitHubTelemetry() {
  const stats = useGitHubLive()
  const [inspected, setInspected] = useState<ContributionDay | null>(null)

  const weeks = useMemo(() => groupWeeks(stats.contributions), [stats.contributions])

  const monthLabels = useMemo(() => {
    const labels: Array<{ col: number; label: string }> = []
    let lastMonth = -1
    let lastCol = -4
    weeks.forEach((week, col) => {
      const first = week[0]
      if (!first) return
      const m = new Date(`${first.date}T00:00:00Z`).getUTCMonth()
      if (m !== lastMonth && col - lastCol >= 3) {
        labels.push({ col, label: MONTHS[m] })
        lastMonth = m
        lastCol = col
      }
    })
    return labels
  }, [weeks])

  return (
    <section id="github" className="panel-section github-section" data-act="github">
      <div className="bracket-card github-card">
        <div className="github-head">
          <div>
            <p className="eyebrow">
              <span className={`live-dot${stats.isLive ? ' live-dot--online' : ''}`} aria-hidden="true" />
              <span>{stats.lastSyncedLabel}</span>
              <span className="mono">@{stats.username}</span>
            </p>
            <h2 className="bracket-title">GitHub Contributions</h2>
          </div>
          <a
            className="gh-profile-link"
            href={PERSON.github}
            target="_blank"
            rel="noreferrer"
          >
            View GitHub Profile ↗
          </a>
        </div>

        <div className="gh-metrics-grid">
          <div className="gh-metric">
            <span className="gh-metric__val">{stats.totalLastYear.toLocaleString()}</span>
            <span className="gh-metric__lbl">Contributions (Last 12 Mo)</span>
          </div>
          <div className="gh-metric">
            <span className="gh-metric__val">{stats.activeDays}</span>
            <span className="gh-metric__lbl">Active Coding Days</span>
          </div>
          <div className="gh-metric">
            <span className="gh-metric__val">{stats.longestStreak}d</span>
            <span className="gh-metric__lbl">Longest Streak</span>
          </div>
          <div className="gh-metric">
            <span className="gh-metric__val">{stats.peakDay.count}</span>
            <span className="gh-metric__lbl">
              Peak Day ({stats.peakDay.date || 'Verified'})
            </span>
          </div>
          <div className="gh-metric">
            <span className="gh-metric__val">{stats.publicRepos ?? '30'}</span>
            <span className="gh-metric__lbl">Public Repositories</span>
          </div>
        </div>

        <div className="gh-heatmap-wrap">
          <div className="gh-months" aria-hidden="true">
            {monthLabels.map((m) => (
              <span
                key={`${m.col}-${m.label}`}
                style={{ gridColumnStart: m.col + 1 }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div
            className="gh-heatmap"
            role="img"
            aria-label={`GitHub contribution heatmap showing ${stats.totalLastYear} contributions across the last year`}
          >
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="gh-week">
                {week.map((day) => (
                  <span
                    key={day.date}
                    className={`gh-cell gh-lvl-${day.level}`}
                    onMouseEnter={() => setInspected(day)}
                  />
                ))}
              </div>
            ))}
          </div>

          <div className="gh-legend-row">
            <p className="gh-inspect-readout" aria-live="polite">
              {inspected
                ? `${inspected.date} · ${inspected.count} contribution${inspected.count === 1 ? '' : 's'}`
                : `Hover or focus any day cell · ${stats.totalLastYear.toLocaleString()} total contributions`}
            </p>
            <div className="gh-legend" aria-hidden="true">
              <span>Less</span>
              <span className="gh-cell gh-lvl-0" />
              <span className="gh-cell gh-lvl-1" />
              <span className="gh-cell gh-lvl-2" />
              <span className="gh-cell gh-lvl-3" />
              <span className="gh-cell gh-lvl-4" />
              <span>More</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
