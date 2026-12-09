import 'dotenv/config'
import { execFileSync } from 'node:child_process'
import path from 'node:path'

export default async function globalSetup() {
  const raizRepo = path.resolve(__dirname, '..')
  const vuelosDbUrl =
    process.env.VUELOS_DATABASE_URL ?? 'postgresql://vuelos:vuelos@localhost:5433/vuelos'
  const ctvDbUrl =
    process.env.CTV_DB_URL ?? 'postgresql://ctv:ctv@localhost:5432/ctv'

  execFileSync(
    'psql',
    [vuelosDbUrl, '-v', '-q', '-f', 'seeds/vuelos/e2e-setup.sql'],
    { cwd: raizRepo, stdio: 'inherit' },
  )
  execFileSync(
    'psql',
    [ctvDbUrl, '-v', '-q', '-f', 'seeds/ctv/e2e-setup.sql'],
    { cwd: raizRepo, stdio: 'inherit' },
  )
}
