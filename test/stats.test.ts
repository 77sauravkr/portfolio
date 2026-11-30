import { afterEach, describe, expect, it, vi } from 'vitest'
import { collect, parseContributions, parseTuf } from '../api/_stats'

const tuf = `<div><span class="a">Problems solved</span><span class="b">237</span></div>
<div><span class="a">Best streak</span><span class="b"><span class="c">72 days</span></span></div>
<div class="legend"><div><span style="x"></span><div><span>Basic</span><span><span>60</span> / 294</span></div></div></div>
<script>"Problems solved</span><span>999<"</script>`

describe('parsers', () => {
  it('reads Take U Forward numbers from the page', () => {
    expect(parseTuf(tuf)).toEqual({ solved: 237, streak: '72 days', levels: [{ name: 'Basic', count: 60 }] })
  })

  it('fails loudly if the page changes, so saved numbers are shown instead of zeros', () => {
    expect(() => parseTuf('<html></html>')).toThrow()
    expect(() => parseContributions('<html></html>')).toThrow()
  })

  it('orders contribution days by date', () => {
    const html = '<td data-date="2026-01-02" data-level="3"></td><td data-date="2026-01-01" data-level="0"></td> 1,204 contributions in the last year'
    expect(parseContributions(html)).toEqual({
      contributions: 1204,
      heat: { from: '2026-01-01', to: '2026-01-02', offset: 4, levels: '03' },
    })
  })
})

describe('collect', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('keeps the sources that work when others fail', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) =>
      url.includes('takeuforward') ? { ok: true, text: async () => tuf } : { ok: false, status: 503 },
    ))
    const { data, failed } = await collect()
    expect(data.tuf?.solved).toBe(237)
    expect(failed.sort()).toEqual(['code360', 'gfg', 'github', 'leetcode'])
  })
})
