import { cpSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs'

// Only retire hashed assets emitted by an earlier build. Preserve any
// hand-written docs in the Pages folder.
mkdirSync('docs/assets', { recursive: true })
for (const name of readdirSync('docs/assets')) {
  if (/^(?:index|great-vibes-latin-400-normal)-[\w-]{8}\.(js|css|woff2?)$/.test(name)) {
    unlinkSync('docs/assets/' + name)
  }
}
cpSync('dist', 'docs', { recursive: true })
