// Saves today's numbers, shown only while the live ones load or if a site is unreachable.
import { writeFileSync } from 'node:fs'
import { collect } from '../api/_stats.ts'

const { data, failed } = await collect()
if (failed.length) throw new Error(`Could not read: ${failed.join(', ')}`)
writeFileSync('src/stats-snapshot.json', JSON.stringify({ updated: new Date().toISOString(), ...data }, null, 1) + '\n')
console.log('saved')
