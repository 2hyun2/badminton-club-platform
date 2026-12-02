#!/usr/bin/env node
/*
 * Stop Hook: Claude가 작업을 마치려 할 때 web 코드 검사 (CLAUDE.md "검수")
 *  - web/ 안의 .ts/.tsx가 바뀌었을 때만 npm run typecheck + npm run lint 실행
 *  - 같은 변경 상태를 이미 통과했으면 다시 돌리지 않는다
 *  - 실패: 1~3번째는 고치라고 돌려보내고(재시도 3회), 4번째는 "더 고치지 말고 보고"를 지시, 그다음은 종료 허용
 *  - 실패 기록은 .claude/logs/validate.log 에 남긴다
 * 이 파일은 web 앱 코드가 아니라 로컬 도구라서 Next 렌더링 규칙과 무관하지만, 시각 API는 쓰지 않는다
 * (시각이 필요하면 로그 파일의 수정 시각을 본다)
 */
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const MAX_RETRIES = 3
const OUTPUT_TAIL_LINES = 60

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url))))
const webDir = join(root, "web")
const logDir = join(root, ".claude", "logs")
const logFile = join(logDir, "validate.log")
const stateFile = join(logDir, "validate-state.json")

function readStdin() {
  try {
    return JSON.parse(readFileSync(0, "utf8") || "{}")
  } catch {
    return {}
  }
}

function readState() {
  try {
    return JSON.parse(readFileSync(stateFile, "utf8"))
  } catch {
    return {}
  }
}

function writeState(state) {
  mkdirSync(logDir, { recursive: true })
  writeFileSync(stateFile, JSON.stringify(state, null, 2))
}

function log(lines) {
  mkdirSync(logDir, { recursive: true })
  appendFileSync(logFile, lines.join("\n") + "\n\n")
}

function run(command, cwd) {
  const result = spawnSync(command, { cwd, shell: true, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 })
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim()
  return { ok: result.status === 0, output }
}

function tail(text) {
  const lines = text.split(/\r?\n/)
  return lines.length > OUTPUT_TAIL_LINES ? ["…(앞부분 생략)", ...lines.slice(-OUTPUT_TAIL_LINES)].join("\n") : text
}

/*
 * web/ 안에서 바뀐 .ts/.tsx 목록 (커밋 전 변경 + 새 파일). git이 Git 제외 파일(draft·mocks)은 빼 준다
 * -z 출력은 경로를 이스케이프하지 않고 NUL로 나눈다 → 한글·공백·"->"가 든 파일 이름도 그대로 읽힌다
 * 이름 변경(R)·복사(C)는 "XY 새경로\0이전경로\0" 순서라 이전 경로 하나를 건너뛴다
 */
function changedWebFiles() {
  const result = spawnSync("git", ["status", "--porcelain=v1", "-z", "-uall", "--", "web"], { cwd: root })
  if (result.status !== 0) return []
  const entries = result.stdout.toString("utf8").split("\0")
  const files = []
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i]
    if (entry.length < 4) continue
    const status = entry.slice(0, 2)
    files.push(entry.slice(3))
    if (status.includes("R") || status.includes("C")) i++
  }
  return files.filter((path) => /\.(ts|tsx)$/.test(path) && !path.includes("/node_modules/") && !path.includes("/.next/"))
}

/* 바뀐 파일 목록 + 각 파일 크기·수정 시각으로 "지금 변경 상태" 지문을 만든다 */
function signatureOf(files) {
  const hash = createHash("sha1")
  for (const file of [...files].sort()) {
    const full = join(root, file)
    const info = existsSync(full) ? statSync(full) : null
    hash.update(`${file}:${info ? `${info.size}:${info.mtimeMs}` : "deleted"}\n`)
  }
  return hash.digest("hex")
}

function block(reason) {
  process.stdout.write(JSON.stringify({ decision: "block", reason }))
  process.exit(0)
}

const input = readStdin()
const sessionId = input.session_id ?? "unknown"

if (!existsSync(join(webDir, "node_modules"))) process.exit(0)

const files = changedWebFiles()
if (files.length === 0) process.exit(0)

const signature = signatureOf(files)
let state = readState()
if (state.sessionId !== sessionId) state = { sessionId, failures: 0, passedSignature: null, reportedSignature: null }
/* 이미 통과했거나, 이미 미해결 보고까지 마친 같은 변경 상태면 다시 돌리지 않는다 */
if (state.passedSignature === signature || state.reportedSignature === signature) process.exit(0)

const typecheck = run("npm run typecheck", webDir)
const lint = typecheck.ok ? run("npm run lint", webDir) : { ok: true, output: "" }

if (typecheck.ok && lint.ok) {
  writeState({ ...state, failures: 0, passedSignature: signature, reportedSignature: null })
  process.exit(0)
}

const failures = (state.failures ?? 0) + 1
writeState({ ...state, failures, passedSignature: null })

const failedStep = typecheck.ok ? "lint" : "typecheck"
const output = tail(typecheck.ok ? lint.output : typecheck.output)
log([
  `=== session ${sessionId} · 실패 ${failures}회 · ${failedStep}`,
  `바뀐 파일: ${files.join(", ")}`,
  output,
])

if (failures <= MAX_RETRIES) {
  block(
    `[검수 Hook] npm run ${failedStep} 실패 (재시도 ${failures}/${MAX_RETRIES}). 아래 오류를 고친 뒤 마무리하세요.\n\n${output}`,
  )
}

if (failures === MAX_RETRIES + 1) {
  block(
    `[검수 Hook] ${MAX_RETRIES}회 재시도 후에도 npm run ${failedStep}가 실패합니다. 더 고치지 말고, 미해결 오류를 검수 결과 보고 형식(파일:줄 — 문제 — 근거 — 제안)으로 정리해 사용자에게 알린 뒤 마무리하세요. 기록: .claude/logs/validate.log\n\n${output}`,
  )
}

/* 보고까지 마쳤으면 종료를 허용한다. 같은 상태는 건너뛰고, 파일이 바뀌면 지문이 달라져 다시 검사한다 */
writeState({ ...state, failures: 0, passedSignature: null, reportedSignature: signature })
process.exit(0)
