import { useEffect, useMemo, useState } from 'react'
import {
  GITHUB_CONTRIB_FALLBACK,
  type ContributionDay,
  type GitHubContribPayload,
} from '../data/githubSnapshot'

const CACHE_KEY = 'aneek-gh-live-v1'
const CACHE_TTL_MS = 10 * 60 * 1000
const USERNAME = 'aneek22112007-tech'

export interface GitHubLiveStats {
  username: string
  totalLastYear: number
  activeDays: number
  longestStreak: number
  currentStreak: number
  peakDay: { date: string; count: number }
  contributions: ContributionDay[]
  publicRepos: number | null
  isLive: boolean
  lastSyncedLabel: string
}

function computeStats(
  payload: GitHubContribPayload,
  publicRepos: number | null,
  isLive: boolean,
): GitHubLiveStats {
  const days = payload.contributions
  let activeDays = 0
  let longestStreak = 0
  let running = 0
  let peakDay = { date: '', count: 0 }

  for (const day of days) {
    if (day.count > 0) {
      activeDays += 1
      running += 1
      if (running > longestStreak) longestStreak = running
      if (day.count > peakDay.count) {
        peakDay = { date: day.date, count: day.count }
      }
    } else {
      running = 0
    }
  }

  let currentStreak = 0
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].count > 0) {
      currentStreak += 1
    } else if (currentStreak > 0) {
      break
    } else if (i < days.length - 2) {
      break
    }
  }

  return {
    username: payload.username,
    totalLastYear: payload.totalLastYear,
    activeDays,
    longestStreak,
    currentStreak,
    peakDay,
    contributions: days,
    publicRepos,
    isLive,
    lastSyncedLabel: isLive ? 'Live GitHub Feed' : 'Verified Snapshot',
  }
}

export function useGitHubLive(): GitHubLiveStats {
  const [payload, setPayload] = useState<GitHubContribPayload>(GITHUB_CONTRIB_FALLBACK)
  const [publicRepos, setPublicRepos] = useState<number | null>(30)
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    let cancelled = false

    try {
      const cachedRaw = sessionStorage.getItem(CACHE_KEY)
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw) as {
          ts: number
          payload: GitHubContribPayload
          publicRepos: number | null
        }
        if (Date.now() - cached.ts < CACHE_TTL_MS && cached.payload?.contributions?.length) {
          setPayload(cached.payload)
          setPublicRepos(cached.publicRepos)
          setIsLive(true)
          return
        }
      }
    } catch {
      /* ignore sessionStorage errors */
    }

    async function hydrate() {
      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`,
        )
        if (cancelled || !res.ok) return

        const json = (await res.json()) as {
          total?: { lastYear?: number }
          contributions?: ContributionDay[]
        }
        if (json.contributions && json.contributions.length > 0) {
          const sum = json.contributions.reduce((acc, d) => acc + d.count, 0)
          const nextPayload: GitHubContribPayload = {
            username: USERNAME,
            totalLastYear: json.total?.lastYear ?? sum,
            contributions: json.contributions,
          }
          setPayload(nextPayload)
          setIsLive(true)
          try {
            sessionStorage.setItem(
              CACHE_KEY,
              JSON.stringify({ ts: Date.now(), payload: nextPayload, publicRepos: 30 }),
            )
          } catch {
            /* ignore */
          }
        }
      } catch {
        /* fallback snapshot already active */
      }
    }

    hydrate()
    return () => {
      cancelled = true
    }
  }, [])

  return useMemo(
    () => computeStats(payload, publicRepos, isLive),
    [payload, publicRepos, isLive],
  )
}
