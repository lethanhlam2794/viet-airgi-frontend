import nextEnv from '@next/env'
import { pathToFileURL } from 'node:url'

const { loadEnvConfig } = nextEnv
const supportedCommands = new Set(['dev', 'start'])

export function loadNextEnv(command, directory = process.cwd(), forceReload = false) {
  if (!supportedCommands.has(command)) {
    throw new Error(`Unsupported Next.js command: ${command ?? '<missing>'}`)
  }

  loadEnvConfig(directory, command === 'dev', console, forceReload)
}

async function runNext() {
  const command = process.argv[2]

  loadNextEnv(command)
  await import('next/dist/bin/next')
}

const entrypoint = process.argv[1] ? pathToFileURL(process.argv[1]).href : undefined

if (import.meta.url === entrypoint) {
  await runNext()
}
