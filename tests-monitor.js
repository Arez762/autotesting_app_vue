const { spawn } = require('child_process')
const pidusage = require('pidusage')
const pidtree = require('pidtree')
const fs = require('fs')

// 🔧 Ganti framework sesuai kebutuhan ('cypress' | 'playwright' | 'selenium')
const framework = 'playwright' // ganti 'cypress' atau 'selenium' sesuai kebutuhan

// 🔹 Tentukan perintah dan argumen default untuk tiap framework
let cmd, args
if (framework === 'cypress') {
  cmd = 'npx'
  args = ['cypress', 'run', '--browser', 'edge'] // 👈 pakai Chrome secara default
} else if (framework === 'playwright') {
  cmd = 'npx'
  args = ['playwright', 'test']
} else if (framework === 'selenium') {
  cmd = 'python'
  args = ['run_all_tests.py']
} else {
  console.error('❌ Framework tidak dikenali!')
  process.exit(1)
}

console.log(`🚀 Menjalankan ${framework.toUpperCase()} tests...\n`)

// ⏱️ Catat waktu mulai pengujian
const startTime = Date.now()

const testProcess = spawn(cmd, args, { shell: true })
let logs = []
let usageData = []

// 🔁 Fungsi pemantauan resource CPU & RAM
async function logUsage() {
  try {
    let totalCPU = 0
    let totalMem = 0

    if (framework === 'selenium') {
      const { default: psList } = await import('ps-list')
      const processes = await psList()
      const targets = processes.filter(p =>
        ['python', 'chromedriver', 'chrome','edge',].some(name =>
          p.name.toLowerCase().includes(name),
        ),
      )
      for (const proc of targets) {
        try {
          const stat = await pidusage(proc.pid)
          totalCPU += stat.cpu
          totalMem += stat.memory
        } catch (_) {}
      }
    } else {
      const pids = await pidtree(testProcess.pid, { root: true })
      const statsArr = await Promise.all(
        pids.map(pid => pidusage(pid).catch(() => null)),
      )
      const validStats = statsArr.filter(Boolean)
      validStats.forEach(stat => {
        totalCPU += stat.cpu
        totalMem += stat.memory
      })
    }

    const cpu = totalCPU.toFixed(2)
    const ram = (totalMem / 1024 / 1024).toFixed(2)
    const log = `${new Date().toISOString()} | CPU: ${cpu}% | RAM: ${ram} MB`

    console.log(log)
    logs.push(log)
    usageData.push({ cpu: parseFloat(cpu), ram: parseFloat(ram) })
  } catch (err) {
    console.error('⚠️ Error monitoring usage:', err.message)
  }
}

// Jalankan monitor setiap 5 detik (lebih ringan)
const interval = setInterval(logUsage, 5000)

// 🔹 Tampilkan output dari proses utama
testProcess.stdout.on('data', (data) => process.stdout.write(data.toString()))
testProcess.stderr.on('data', (data) => process.stderr.write(data.toString()))

// 🔚 Saat proses selesai
testProcess.on('close', (code) => {
  clearInterval(interval)

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(2)

  if (usageData.length > 0) {
    const avgCPU = (usageData.reduce((a, b) => a + b.cpu, 0) / usageData.length).toFixed(2)
    const maxCPU = Math.max(...usageData.map(d => d.cpu)).toFixed(2)
    const avgRAM = (usageData.reduce((a, b) => a + b.ram, 0) / usageData.length).toFixed(2)
    const maxRAM = Math.max(...usageData.map(d => d.ram)).toFixed(2)

    const summary = `
===== ${framework.toUpperCase()} RESOURCE USAGE SUMMARY =====
Durasi Total   : ${durationSec} detik
Rata-rata CPU  : ${avgCPU}%
Max CPU        : ${maxCPU}%
Rata-rata RAM  : ${avgRAM} MB
Max RAM        : ${maxRAM} MB
=============================================================
`

    console.log(summary)

    const logFile = `${framework}-resource-usage.log`
    fs.writeFileSync(logFile, logs.join('\n') + '\n' + summary)
    console.log(`${framework} tests exited with code ${code}`)
    console.log(`📁 Log saved to ${logFile}`)
  } else {
    console.log('⚠️ Tidak ada data resource usage yang terekam.')
  }
})
