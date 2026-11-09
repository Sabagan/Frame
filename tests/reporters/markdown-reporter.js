// Playwright reporter that writes a Markdown report listing every test in the
// run with its result, plus a per-file summary, failure details, retries,
// skipped reasons and the environment the run happened in.
//
// Written to playwright-report/test-report.md by default (the same folder the
// HTML report uses), so `npx playwright show-report` and CI artifacts cover it.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, relative, sep } from 'node:path'

const STATUS_LABELS = {
  passed: '✅ Passed',
  failed: '❌ Failed',
  timedOut: '⏱️ Timed out',
  skipped: '⏭️ Skipped',
  interrupted: '⚠️ Interrupted',
}

function stripAnsi(text = '') {
  return String(text).replace(/\u001b\[[0-9;]*m/g, '')
}

// Make a value safe inside a Markdown table cell.
function cell(value) {
  return stripAnsi(value ?? '')
    .replace(/\r?\n/g, '<br>')
    .replace(/\|/g, '\\|')
    .trim()
}

function formatDuration(ms) {
  if (ms == null || Number.isNaN(ms)) return '–'
  if (ms < 1_000) return `${Math.round(ms)} ms`
  if (ms < 60_000) return `${(ms / 1_000).toFixed(1)} s`

  const minutes = Math.floor(ms / 60_000)
  const seconds = Math.round((ms % 60_000) / 1_000)
  return `${minutes} m ${seconds} s`
}

// Describe titles from outermost to innermost, e.g. ["Theme preference"].
function describeChain(test) {
  const chain = []

  for (let node = test.parent; node; node = node.parent) {
    if (node.type === 'describe' && node.title) chain.unshift(node.title)
  }

  return chain
}

function readPlaywrightVersion() {
  try {
    return createRequire(import.meta.url)('@playwright/test/package.json').version
  } catch {
    return 'unknown'
  }
}

export default class MarkdownReporter {
  constructor(options = {}) {
    this.outputFile = options.outputFile ?? 'playwright-report/test-report.md'
    this.entries = new Map()
    this.startedAt = new Date()
  }

  relativeFile(file) {
    if (!file) return 'unknown'
    return relative(process.cwd(), file).split(sep).join('/')
  }

  onBegin(config, suite) {
    this.config = config
    this.workers = config.workers

    // Snapshot every test up front so skipped tests still appear in the report.
    for (const test of suite.allTests()) {
      this.entries.set(test.id, {
        test,
        file: this.relativeFile(test.location?.file),
        line: test.location?.line ?? null,
        describes: describeChain(test),
        project: test.parent?.project?.()?.name ?? '',
        attempts: [],
      })
    }
  }

  onTestEnd(test, result) {
    const entry = this.entries.get(test.id)
    if (!entry) return

    entry.attempts.push({
      status: result.status,
      duration: result.duration,
      retry: result.retry,
      errors: (result.errors ?? []).map((error) => ({
        message: stripAnsi(error.message ?? '').trim(),
        location: error.location
          ? `${this.relativeFile(error.location.file)}:${error.location.line}`
          : null,
      })),
      attachments: (result.attachments ?? []).filter(
        (attachment) => attachment.path || attachment.name,
      ),
    })
  }

  async onEnd(result) {
    // `--list` / `--dry-run` collect the suite without executing it. Writing then
    // would replace a real report with a table of "not-run" rows.
    if (process.argv.includes('--list') || process.argv.includes('--dry-run')) {
      return
    }

    const finishedAt = new Date()
    const entries = [...this.entries.values()]

    const rows = entries.map((entry, index) => {
      const final = entry.attempts.at(-1)
      const status = final?.status ?? 'not-run'
      const flaky =
        status === 'passed' && entry.attempts.length > 1
      const annotations = (entry.test.annotations ?? []).filter((a) => a.type !== 'slow')
      const firstFailure = entry.attempts.flatMap((attempt) => attempt.errors)[0]

      const notes = []
      if (flaky) notes.push(`passed after ${entry.attempts.length - 1} retry`)
      if (annotations.some((a) => a.type === 'skip')) notes.push('marked skip')
      if (annotations.some((a) => a.type === 'fixme')) notes.push('marked fixme')
      if (entry.test.tags?.length) notes.push(entry.test.tags.join(' '))
      if (status === 'skipped' && annotations.length === 0) notes.push('skipped at runtime')
      if (status !== 'passed' && status !== 'skipped' && firstFailure) {
        notes.push(cell(firstFailure.message.split('\n')[0]).slice(0, 90))
      }

      return {
        entry,
        index: index + 1,
        status,
        flaky,
        final,
        notes,
        duration: final?.duration ?? null,
        attempts: entry.attempts.length,
        label: STATUS_LABELS[status] ?? status,
      }
    })

    const total = rows.length
    const passed = rows.filter((row) => row.status === 'passed').length
    const failed = rows.filter(
      (row) =>
        row.status === 'failed' ||
        row.status === 'timedOut' ||
        row.status === 'interrupted',
    ).length
    const skipped = rows.filter((row) => row.status === 'skipped').length
    const notRun = rows.filter((row) => row.status === 'not-run').length
    const flaky = rows.filter((row) => row.flaky).length
    const executed = total - skipped - notRun
    const passRate = executed === 0 ? null : Math.round(((executed - failed) / executed) * 100)
    const totalDuration = rows.reduce((sum, row) => sum + (row.duration ?? 0), 0)

    // Per-spec-file breakdown.
    const byFile = new Map()
    for (const row of rows) {
      if (!byFile.has(row.entry.file)) {
        byFile.set(row.entry.file, { total: 0, passed: 0, failed: 0, skipped: 0, flaky: 0, duration: 0 })
      }
      const bucket = byFile.get(row.entry.file)
      bucket.total += 1
      bucket.duration += row.duration ?? 0
      if (row.status === 'passed') bucket.passed += 1
      else if (row.status === 'skipped') bucket.skipped += 1
      else if (row.status !== 'not-run') bucket.failed += 1
      if (row.flaky) bucket.flaky += 1
    }

    const lines = []
    const baseURL =
      this.config?.use?.baseURL ?? this.config?.projects?.[0]?.use?.baseURL ?? 'n/a'

    lines.push('# Playwright test report', '')
    lines.push(`- **Run status:** ${STATUS_LABELS[result.status] ?? result.status}`)
    lines.push(`- **Started:** ${this.startedAt.toISOString()} (${formatDuration(result.duration)} wall clock)`)
    lines.push(`- **Finished:** ${finishedAt.toISOString()}`)
    lines.push(`- **Command:** \`${cell(process.argv.join(' '))}\``)
    lines.push(`- **Environment:** Node ${process.version}, ${process.platform} ${process.arch}, Playwright ${readPlaywrightVersion()}${process.env.CI ? ', CI' : ''}`)
    lines.push(`- **Base URL:** ${cell(baseURL)} · **Workers:** ${this.workers ?? 'default'}`)
    lines.push('')
    lines.push('## Summary', '')
    lines.push('| Metric | Count |')
    lines.push('| --- | --- |')
    lines.push(`| Total tests | ${total} |`)
    lines.push(`| Passed | ${passed} |`)
    lines.push(`| Failed | ${failed} |`)
    lines.push(`| Skipped | ${skipped} |`)
    if (notRun > 0) lines.push(`| Not run | ${notRun} |`)
    if (flaky > 0) lines.push(`| Flaky (passed on retry) | ${flaky} |`)
    lines.push(`| Pass rate (executed) | ${passRate === null ? 'n/a' : `${passRate}%`} |`)
    lines.push(`| Total test time | ${formatDuration(totalDuration)} |`)
    lines.push('')

    lines.push('## Results by spec file', '')
    lines.push('| Spec | Tests | Passed | Failed | Skipped | Flaky | Duration |')
    lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: |')
    for (const [file, bucket] of byFile) {
      lines.push(
        `| ${cell(file)} | ${bucket.total} | ${bucket.passed} | ${bucket.failed} | ${bucket.skipped} | ${bucket.flaky} | ${formatDuration(bucket.duration)} |`,
      )
    }
    lines.push('')

    lines.push('## All tests', '')
    lines.push('| # | Spec | Test | Status | Duration | Attempts | Notes |')
    lines.push('| ---: | --- | --- | --- | ---: | ---: | --- |')
    for (const row of rows) {
      const name = [...row.entry.describes, row.entry.test.title].filter(Boolean).join(' › ')
      const location = row.entry.line ? `${row.entry.file}:${row.entry.line}` : row.entry.file
      lines.push(
        `| ${row.index} | ${cell(location)} | ${cell(name)} | ${row.label} | ${formatDuration(row.duration)} | ${row.attempts || 1} | ${cell(row.notes.join('; ')) || '—'} |`,
      )
    }
    lines.push('')

    const failedRows = rows.filter(
      (row) =>
        row.status === 'failed' ||
        row.status === 'timedOut' ||
        row.status === 'interrupted',
    )

    if (failedRows.length > 0) {
      lines.push('## Failure details', '')
      for (const row of failedRows) {
        const name = [...row.entry.describes, row.entry.test.title].filter(Boolean).join(' › ')
        const location = row.entry.line ? `${row.entry.file}:${row.entry.line}` : row.entry.file
        lines.push(`### ${row.label} — ${name}`, '')
        lines.push(`- **Location:** \`${location}\``)
        lines.push(`- **Attempts:** ${row.entry.attempts.length}`)
        const errors = row.entry.attempts.flatMap((attempt) => attempt.errors)
        const errorLocations = errors.map((error) => error.location).filter(Boolean)
        if (errorLocations.length > 0) {
          lines.push(`- **Error location:** \`${errorLocations[0]}\``)
        }
        const attachments = row.entry.attempts.flatMap((attempt) =>
          attempt.attachments.map((attachment) =>
            attachment.path ? `${attachment.name} (\`${this.relativeFile(attachment.path)}\`)` : attachment.name,
          ),
        )
        if (attachments.length > 0) {
          lines.push(`- **Artifacts:** ${attachments.map(cell).join(', ')}`)
        }
        lines.push('')
        // A retried test repeats the same error for each attempt; show it once.
        const uniqueErrors = [...new Map(errors.map((error) => [error.message, error])).values()]
        if (uniqueErrors.length === 0) {
          lines.push('_No error output was recorded for this test._', '')
        } else {
          for (const error of uniqueErrors) {
            lines.push('```text', error.message || '(empty error message)', '```', '')
          }
        }
      }
    }

    const retriedRows = rows.filter((row) => row.entry.attempts.length > 1 && row.status === 'passed')
    if (retriedRows.length > 0) {
      lines.push('## Passed only after a retry', '')
      for (const row of retriedRows) {
        const name = [...row.entry.describes, row.entry.test.title].filter(Boolean).join(' › ')
        const firstError = row.entry.attempts.flatMap((attempt) => attempt.errors)[0]
        lines.push(`- **${name}** — ${row.entry.attempts.length} attempts`)
        if (firstError) {
          lines.push('  ```text')
          for (const line of firstError.message.split('\n').slice(0, 6)) {
            lines.push(`  ${line}`)
          }
          lines.push('  ```')
        }
      }
      lines.push('')
    }

    const skippedRows = rows.filter((row) => row.status === 'skipped' || row.status === 'not-run')
    if (skippedRows.length > 0) {
      lines.push('## Skipped tests', '')
      lines.push('| Spec | Test | Reason |')
      lines.push('| --- | --- | --- |')
      for (const row of skippedRows) {
        const name = [...row.entry.describes, row.entry.test.title].filter(Boolean).join(' › ')
        const location = row.entry.line ? `${row.entry.file}:${row.entry.line}` : row.entry.file
        const reason =
          row.status === 'not-run'
            ? 'not run'
            : row.entry.test.annotations
                .filter((annotation) => annotation.type === 'skip' || annotation.type === 'fixme')
                .map((annotation) => annotation.description || annotation.type)
                .filter(Boolean)
                .join('; ') || 'skipped at runtime'
        lines.push(`| ${cell(location)} | ${cell(name)} | ${cell(reason)} |`)
      }
      lines.push('')
    }

    const slowest = [...rows]
      .filter((row) => row.duration != null)
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 5)

    if (slowest.length > 0) {
      lines.push('## Slowest tests', '')
      lines.push('| Test | Duration |')
      lines.push('| --- | ---: |')
      for (const row of slowest) {
        const name = [...row.entry.describes, row.entry.test.title].filter(Boolean).join(' › ')
        lines.push(`| ${cell(name)} | ${formatDuration(row.duration)} |`)
      }
      lines.push('')
    }

    lines.push('## Artifacts', '')
    lines.push('- HTML report: `playwright-report/index.html` (`npx playwright show-report`)')
    lines.push(`- This report: \`${this.outputFile}\``)
    if (failedRows.length > 0) {
      lines.push('- Traces/screenshots for failed tests are under `test-results/`')
    }
    lines.push('')

    mkdirSync(dirname(this.outputFile), { recursive: true })
    writeFileSync(this.outputFile, `${lines.join('\n')}\n`, 'utf8')

    console.log(`\nMarkdown test report: ${this.outputFile}`)
  }
}
