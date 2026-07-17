import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { afterEach, describe, expect, it } from 'vitest'

const temporaryDirectories: string[] = []

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { force: true, recursive: true })
  }
})

function createProjectEnv(filename: string, port: number) {
  const directory = mkdtempSync(join(tmpdir(), 'vietagri-next-env-'))
  temporaryDirectories.push(directory)
  writeFileSync(join(directory, filename), `PORT=${port}\n`)
  return directory
}

describe('Next.js server port configuration', () => {
  it.each([
    ['dev', '.env.development', 4321],
    ['start', '.env.production', 4322],
  ])('loads PORT before running next %s', (command, filename, port) => {
    const directory = createProjectEnv(filename, port)
    const launcherUrl = pathToFileURL(join(process.cwd(), 'scripts/run-next.mjs')).href
    const script = `
      import { loadNextEnv } from ${JSON.stringify(launcherUrl)};
      loadNextEnv(process.argv[1], process.argv[2], true);
      process.stdout.write(process.env.PORT ?? '');
    `
    const environmentWithoutPort = { ...process.env }
    delete environmentWithoutPort.PORT

    const loadedPort = execFileSync(
      process.execPath,
      ['--input-type=module', '--eval', script, command, directory],
      {
        encoding: 'utf8',
        env: {
          ...environmentWithoutPort,
          NODE_ENV: command === 'dev' ? 'development' : 'production',
        },
      },
    )

    expect(loadedPort).toBe(String(port))
  })

  it('routes the dev and start package scripts through the env launcher', () => {
    const packageJson = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'))

    expect(packageJson.scripts.dev).toBe('node scripts/run-next.mjs dev')
    expect(packageJson.scripts.start).toBe('node scripts/run-next.mjs start')
  })
})
