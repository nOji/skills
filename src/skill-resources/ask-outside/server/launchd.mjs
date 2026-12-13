import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { basename, join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { home, load } from './files.mjs'

// A detached fork still ends with the Claude turn in T3 on macOS.
export function needsLaunchd(platform = process.platform, env = process.env) {
  return platform === 'darwin' && env.CLAUDE_CODE_ENTRYPOINT === 't3-code' && !!env.T3CODE_THREAD_ID
}

export function jobFor(id, domain, file, exe, env = process.env) {
  const Label = 'ask-outside.' + id
  const { HOME, PATH, T3CODE_CLI_PATH, T3CODE_HOME, T3CODE_DESKTOP_HOST_SCOPE } = env
  return {
    Label, RunAtLoad:true, WorkingDirectory:home,
    EnvironmentVariables:{ HOME, PATH, T3CODE_CLI_PATH, T3CODE_HOME, T3CODE_DESKTOP_HOST_SCOPE },
    // Keep paths out of shell syntax. Even if Node crashes, unregister this job.
    ProgramArguments:['/bin/sh','-c','"$@"; exec /bin/launchctl bootout "$0"',
      domain + '/' + Label, process.execPath, file, id, '--launchd', exe || '']
  }
}

const ctl = (...args) => execFileSync('/bin/launchctl',args,{timeout:8000,stdio:'ignore'})

export async function launchJob(dir, file, exe, inspect) {
  const domain = 'gui/' + process.getuid()
  const job = jobFor(basename(dir),domain,file,exe)
  const target = domain + '/' + job.Label
  const plist = join(dir,'job.plist')
  const xml = execFileSync('/usr/bin/plutil',['-convert','xml1','-o','-','-'],{input:JSON.stringify(job)})
  fs.writeFileSync(plist,xml,{mode:0o600,flag:'wx'})
  try {
    ctl('bootstrap',domain,plist)
  } catch {
    throw Error('Cannot start the temporary macOS job. Check the logged-in desktop session and launchctl permissions.')
  } finally {
    fs.rmSync(plist,{force:true})
  }
  try {
    const deadline = Date.now() + 55000
    let checkAt = Date.now() + 1000
    while (Date.now() < deadline) {
      if (fs.existsSync(join(dir,'failure.json'))) throw Error(load(dir,'failure').error)
      if (fs.existsSync(join(dir,'access.json'))) {
        const status = await inspect(dir)
        if (status.running && status.url) return status
        throw Error('The macOS job started but the questionnaire is unreachable.')
      }
      if (Date.now() >= checkAt) {
        try { ctl('print',target) }
        catch { throw Error('The macOS job exited before the questionnaire was ready. Check access to Node and the skill files.') }
        checkAt = Date.now() + 2000
      }
      await delay(100)
    }
    throw Error('Server startup timed out')
  } catch (error) {
    try { ctl('bootout',target) } catch { /* The job may already have exited. */ }
    throw error
  }
}
