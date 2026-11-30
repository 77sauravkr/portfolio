// Reads the public coding profiles. Each source stands alone: one failing never hides the others.
export type Part = { name: string; count: number }
export type Repo = {
  name: string
  url: string
  description: string
  language: string
  pushed: string
  fork: boolean
  archived: boolean
}

export type Stats = {
  updated: string
  leetcode: { solved: number; levels: Part[]; topics: [string, number][]; language: string; badge: string }
  tuf: { solved: number; streak: string; levels: Part[] }
  gfg: { solved: number; score: number; rank: number; levels: Part[] }
  code360: { coding: number; quizzes: number; exp: number; topper: number; streak: number }
  github: {
    contributions: number
    repos: Repo[]
    heat: { from: string; to: string; offset: number; levels: string }
  }
}

export type Sources = Omit<Stats, 'updated'>

const USER = { leetcode: '0_saurav_', tuf: '_sourav', gfg: '77sauravihi', code360: 'souravkr', github: '77sauravkr' }

async function request(url: string, init: RequestInit = {}) {
  const res = await fetch(url, {
    ...init,
    headers: { 'User-Agent': 'portfolio-stats', ...init.headers },
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res
}

const post = (url: string, body: object) =>
  request(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

function number(value: unknown) {
  const n = Number(value)
  if (value === null || value === undefined || value === '' || !Number.isFinite(n)) throw new Error('Missing number')
  return n
}

async function leetcode(): Promise<Stats['leetcode']> {
  const query = `query($u:String!){matchedUser(username:$u){badges{displayName} submitStatsGlobal{acSubmissionNum{difficulty count}}
    tagProblemCounts{advanced{tagName problemsSolved} intermediate{tagName problemsSolved} fundamental{tagName problemsSolved}}
    languageProblemCount{languageName problemsSolved}}}`
  const user = (await (await post('https://leetcode.com/graphql', { query, variables: { u: USER.leetcode } })).json()).data.matchedUser
  const counts: { difficulty: string; count: number }[] = user.submitStatsGlobal.acSubmissionNum
  const of = (difficulty: string) => number(counts.find((c) => c.difficulty === difficulty)?.count)
  type Tag = { tagName: string; problemsSolved: number }
  const topics = (Object.values(user.tagProblemCounts).flat() as Tag[])
    .sort((a, b) => b.problemsSolved - a.problemsSolved)
    .slice(0, 8)
    .map((t): [string, number] => [t.tagName, t.problemsSolved])
  const languages: { languageName: string; problemsSolved: number }[] = user.languageProblemCount
  return {
    solved: of('All'),
    levels: ['Easy', 'Medium', 'Hard'].map((name) => ({ name, count: of(name) })),
    topics,
    language: [...languages].sort((a, b) => b.problemsSolved - a.problemsSolved)[0]?.languageName ?? '',
    badge: user.badges.at(-1)?.displayName ?? '',
  }
}

// Take U Forward has no public API; the numbers are in the profile page itself.
export function parseTuf(html: string): Stats['tuf'] {
  const page = html.replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>/g, '').replace(/<!-- -->/g, '')
  const glance = (label: string) =>
    page.match(new RegExp(`>${label}</span><span[^>]*>(?:<span[^>]*>)?([^<]+)<`))?.[1].trim()
  const levels = [...page.matchAll(/>([A-Za-z]+)<\/span><span[^>]*><span[^>]*>(\d+)<\/span>\s*\/\s*\d+</g)].map(
    ([, name, count]) => ({ name, count: Number(count) }),
  )
  const streak = glance('Best streak')
  if (!streak) throw new Error('Missing streak')
  return { solved: number(glance('Problems solved')), streak, levels }
}

const tuf = async () => parseTuf(await (await request(`https://takeuforward.org/profile/${USER.tuf}`)).text())

async function gfg(): Promise<Stats['gfg']> {
  const [info, subs] = await Promise.all([
    request(`https://authapi.geeksforgeeks.org/api-get/user-profile-info/?handle=${USER.gfg}`).then((r) => r.json()),
    post('https://practiceapi.geeksforgeeks.org/api/v1/user/problems/submissions/', {
      handle: USER.gfg,
      requestType: '',
      year: '',
      month: '',
    }).then((r) => r.json()),
  ])
  const order = ['School', 'Basic', 'Easy', 'Medium', 'Hard']
  return {
    solved: number(info.data.total_problems_solved),
    score: number(info.data.score),
    rank: number(info.data.institute_rank),
    levels: order.filter((name) => subs.result[name]).map((name) => ({ name, count: Object.keys(subs.result[name]).length })),
  }
}

async function code360(): Promise<Stats['code360']> {
  const base = 'https://www.naukri.com/code360/api/v3/public_section'
  const common = 'app_context=publicsection&naukri_request=true'
  const profile = (await (await request(`${base}/profile/user_details?uuid=${USER.code360}&${common}`)).json()).data
  const range = new URLSearchParams({
    uuid: profile.uuid,
    start_date: new Date(Date.now() - 365 * 864e5).toISOString(),
    end_date: new Date().toISOString(),
    is_stats_required: 'true',
    unified: 'true',
  })
  const year = (await (await request(`${base}/profile/contributions?${range}&${common}`)).json()).data
  return {
    coding: number(year.type_count_map['0'] ?? 0),
    quizzes: number(year.type_count_map['2'] ?? 0),
    exp: number(profile.user_exp),
    topper: number(profile.college_badges_data?.badge_count ?? 0),
    streak: number(year.longest_streak),
  }
}

export function parseContributions(html: string) {
  const days = [...html.matchAll(/data-date="(\d{4}-\d\d-\d\d)"[^>]*data-level="(\d)"/g)]
    .map((m) => [m[1], m[2]])
    .sort((a, b) => a[0].localeCompare(b[0]))
  const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1]
  if (!days.length || !total) throw new Error('Missing contributions')
  return {
    contributions: number(total.replace(/,/g, '')),
    heat: {
      from: days[0][0],
      to: days[days.length - 1][0],
      offset: new Date(`${days[0][0]}T00:00:00Z`).getUTCDay(),
      levels: days.map((d) => d[1]).join(''),
    },
  }
}

async function github(): Promise<Stats['github']> {
  // The token is optional; it only raises GitHub's rate limit. Public repositories only, either way.
  const token = process.env.GITHUB_TOKEN
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {}
  const [list, page] = await Promise.all([
    request(`https://api.github.com/users/${USER.github}/repos?per_page=100&sort=pushed&type=owner`, { headers }).then((r) => r.json()),
    request(`https://github.com/users/${USER.github}/contributions`).then((r) => r.text()),
  ])
  type Raw = { name: string; html_url: string; description: string | null; language: string | null; pushed_at: string; fork: boolean; archived: boolean; private: boolean }
  const repos = (list as Raw[])
    .filter((r) => !r.private)
    .map((r) => ({
      name: r.name,
      url: r.html_url,
      description: r.description ?? '',
      language: r.language ?? '',
      pushed: r.pushed_at.slice(0, 10),
      fork: r.fork,
      archived: r.archived,
    }))
  return { repos, ...parseContributions(page) }
}

const sources = { leetcode, tuf, gfg, code360, github }

export async function collect() {
  const names = Object.keys(sources) as (keyof Sources)[]
  const results = await Promise.allSettled(names.map((name) => sources[name]()))
  const data: Partial<Sources> = {}
  const failed: string[] = []
  results.forEach((result, i) => {
    if (result.status === 'fulfilled') Object.assign(data, { [names[i]]: result.value })
    else failed.push(names[i])
  })
  return { data, failed }
}
