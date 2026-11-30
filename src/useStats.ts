import { useEffect, useState } from 'react'
import type { Sources, Stats } from '../api/_stats'
import snapshot from './stats-snapshot.json'

const saved = snapshot as unknown as Stats

export type Live = { stats: Stats; live: Partial<Record<keyof Sources, boolean>> }

// One request however many components ask.
let pending: Promise<Live> | undefined

async function load(): Promise<Live> {
  const res = await fetch('/api/stats')
  if (!res.ok) throw new Error(String(res.status))
  const fresh = (await res.json()) as Partial<Stats>
  const live: Live['live'] = {}
  for (const key of ['leetcode', 'tuf', 'gfg', 'code360', 'github'] as const) live[key] = Boolean(fresh[key])
  return { stats: { ...saved, ...fresh }, live }
}

export function useStats() {
  const [value, setValue] = useState<Live>({ stats: saved, live: {} })
  useEffect(() => {
    let mounted = true
    pending ??= load()
    pending.then(
      (result) => mounted && setValue(result),
      () => {
        pending = undefined
      },
    )
    return () => {
      mounted = false
    }
  }, [])
  return value
}

export const day = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
