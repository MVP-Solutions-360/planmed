// @ts-nocheck -- pruebas ejecutadas con Node (node:test); fuera del alcance del typecheck de Nuxt.
// Empaquetado Docker: ningún secreto en la imagen/Git y la API del Hub de producción nunca apunta a localhost.
import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from '../recommendations/harness.ts'

const read = rel => readFileSync(join(ROOT, rel), 'utf8').replace(/^﻿/, '')

describe('Docker · empaquetado seguro para PD', () => {
  test('.env.production.example apunta al Hub de producción, no a localhost', () => {
    const m = read('.env.production.example').match(/^NUXT_WELLEZY_API_BASE_URL=(.*)$/m)
    assert.ok(m, 'falta NUXT_WELLEZY_API_BASE_URL')
    assert.equal(m[1].trim(), 'https://wellezyhub.com/api')
    assert.doesNotMatch(m[1], /localhost|127\.0\.0\.1|host\.docker\.internal/)
  })

  test('compose.yml no fija API del Hub ni secretos; usa env_file .env', () => {
    const c = read('compose.yml')
    assert.match(c, /env_file:\s*\n\s*-\s*\.env/)
    assert.doesNotMatch(c, /NUXT_WELLEZY_API_BASE_URL|NUXT_SESSION_PASSWORD|NUXT_MAIL_PASSWORD|API_KEY|SECRET/)
    assert.doesNotMatch(c, /localhost:8000/)
    assert.match(c, /\/app\/\.data\/planmed-content/)
  })

  test('Dockerfile compila en la imagen, corre sin root y no copia .env', () => {
    const d = read('Dockerfile')
    assert.match(d, /npm ci/)
    assert.match(d, /npm run build/)
    assert.match(d, /^USER node$/m)
    assert.doesNotMatch(d, /^COPY[^\n]*\.env/m)
    assert.doesNotMatch(d, /^(ENV|ARG)\s+NUXT_(SESSION_PASSWORD|MAIL_PASSWORD|GOOGLE_MAPS_API_KEY|HUB_INTEGRATION_SECRET)/m)
  })

  test('Dockerfile.dockerignore excluye .env, docker.env, .git y .data', () => {
    const lines = read('Dockerfile.dockerignore').split('\n').map(l => l.trim())
    for (const e of ['.env', '.env.*', 'docker.env', '.git', '.data']) assert.ok(lines.includes(e), `falta ${e}`)
  })

  test('.gitignore impide versionar .env reales', () => {
    const g = read('.gitignore')
    assert.match(g, /^\.env$/m)
    assert.match(g, /^\.env\.\*$/m)
  })
})
