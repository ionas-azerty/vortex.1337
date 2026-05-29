import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';

type LogEntry = {
  id: number;
  text: string;
  type: 'info' | 'warning' | 'detection' | 'verified';
  timestamp: string;
};

const navItems = [
  'Dashboard',
  'Live Scan',
  'Detection Center',
  'Memory Analysis',
  'Runtime Monitoring',
  'Drivers',
  'Threat Logs',
  'Reports',
  'History',
  'System Info',
  'Settings',
  'About'
];

const statusStyles = {
  SECURE: 'bg-emerald-400/10 text-emerald-300 border-emerald-500/20',
  ANALYZING: 'bg-cyan-400/10 text-cyan-300 border-cyan-500/20',
  WARNING: 'bg-amber-400/10 text-amber-300 border-amber-500/20',
  'DETECTION ACTIVE': 'bg-rose-500/10 text-rose-300 border-rose-500/20',
  IDLE: 'bg-slate-500/10 text-slate-300 border-slate-500/20'
};

const phaseSequence = [
  {
    phase: 'Initialization',
    status: 'ANALYZING',
    delta: 12,
    score: 92,
    cpu: 9,
    ram: 18,
    threatDelta: 0,
    logs: [
      { text: 'Loading integrity modules...', type: 'info' },
      { text: 'Preparing runtime telemetry...', type: 'info' },
      { text: 'Detection systems online...', type: 'verified' }
    ]
  },
  {
    phase: 'Process Analysis',
    status: 'ANALYZING',
    delta: 16,
    score: 86,
    cpu: 18,
    ram: 26,
    threatDelta: 1,
    logs: [
      { text: 'Enumerating active processes...', type: 'info' },
      { text: 'Monitoring runtime behavior...', type: 'info' },
      { text: 'Unauthorized process modification detected', type: 'warning' }
    ]
  },
  {
    phase: 'Memory Analysis',
    status: 'ANALYZING',
    delta: 16,
    score: 78,
    cpu: 28,
    ram: 34,
    threatDelta: 1,
    logs: [
      { text: 'Analyzing memory regions...', type: 'info' },
      { text: 'Detecting injection signatures...', type: 'warning' },
      { text: 'DLL injection behavior detected', type: 'detection' }
    ]
  },
  {
    phase: 'Driver Inspection',
    status: 'ANALYZING',
    delta: 16,
    score: 72,
    cpu: 32,
    ram: 40,
    threatDelta: 0,
    logs: [
      { text: 'Inspecting loaded drivers...', type: 'info' },
      { text: 'Validating digital signatures...', type: 'info' },
      { text: 'Unauthorized driver interaction found', type: 'warning' }
    ]
  },
  {
    phase: 'Threat Classification',
    status: 'DETECTION ACTIVE',
    delta: 20,
    score: 66,
    cpu: 30,
    ram: 38,
    threatDelta: 0,
    logs: [
      { text: 'Compiling integrity report...', type: 'info' },
      { text: 'Calculating security confidence...', type: 'info' },
      { text: 'Threat analysis finalized...', type: 'verified' }
    ]
  },
  {
    phase: 'Finalizing',
    status: 'SECURE',
    delta: 20,
    score: 70,
    cpu: 22,
    ram: 29,
    threatDelta: 0,
    logs: [
      { text: 'Scan completed successfully.', type: 'verified' },
      { text: 'Integrity score stabilized.', type: 'verified' }
    ]
  }
];

const initialLogs: LogEntry[] = [
  { id: 1, text: 'Initializing Vortex engine...', type: 'info', timestamp: '00:00:00' },
  { id: 2, text: 'Loading integrity modules...', type: 'info', timestamp: '00:00:03' },
  { id: 3, text: 'Preparing runtime telemetry...', type: 'info', timestamp: '00:00:06' }
];

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [status, setStatus] = useState<'SECURE' | 'ANALYZING' | 'WARNING' | 'DETECTION ACTIVE' | 'IDLE'>('ANALYZING');
  const [phase, setPhase] = useState('Initialization');
  const [progress, setProgress] = useState(14);
  const [score, setScore] = useState(92);
  const [threatCount, setThreatCount] = useState(0);
  const [cpu, setCpu] = useState(12);
  const [ram, setRam] = useState(21);
  const [scanSeconds, setScanSeconds] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const logsRef = useRef<HTMLDivElement | null>(null);
  const phaseIndex = useRef(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setScanSeconds((prev) => prev + 2);
      setProgress((previous) => {
        if (previous >= 100) {
          window.clearInterval(interval);
          return 100;
        }

        const entry = phaseSequence[Math.min(phaseIndex.current, phaseSequence.length - 1)];
        if (entry) {
          setPhase(entry.phase);
          setStatus(entry.status as typeof status);
          setScore(entry.score);
          setCpu(entry.cpu);
          setRam(entry.ram);
          setThreatCount((current) => Math.min(8, current + entry.threatDelta));

          const timestamp = `00:${String(scanSeconds + 2).padStart(2, '0')}`;
          setLogs((existing) => [
            ...existing,
            ...entry.logs.map((item, index) => ({
              id: existing.length + index + 1,
              text: item.text,
              type: item.type as LogEntry['type'],
              timestamp
            }))
          ]);
          phaseIndex.current = Math.min(phaseSequence.length - 1, phaseIndex.current + 1);
        }

        return Math.min(previous + entry.delta, 100);
      });
    }, 1700);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight;
    }
  }, [logs]);

  const ringOffset = useMemo(() => {
    const normalized = Math.min(100, Math.max(0, score));
    const circumference = 2 * Math.PI * 70;
    return circumference - (normalized / 100) * circumference;
  }, [score]);

  return (
    <div className="min-h-screen bg-[#050609] text-slate-100">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(0,_243,_255,_0.16),_transparent_24%),_radial-gradient(circle_at_bottom_right,_rgba(165,_92,_255,_0.14),_transparent_22%)] pointer-events-none" />
      <div className="relative mx-auto flex min-h-screen max-w-[1700px] gap-6 px-5 py-5 lg:px-8">
        <aside className="glass-panel z-10 flex w-full max-w-[280px] flex-col gap-4 rounded-3xl border border-white/10 p-5 shadow-glow">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-cyan-300">
                <div className="h-3 w-3 rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(0,243,255,0.45)]" />
                <span className="text-sm uppercase tracking-[0.3em]">Vortex</span>
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight">Threat HUD</p>
            </div>
          </div>

          <nav className="grid gap-2 text-sm text-slate-400">
            {navItems.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setActiveTab(item)}
                className={`group flex items-center justify-between rounded-2xl px-4 py-3 text-left transition ${
                  activeTab === item
                    ? 'bg-cyan-400/10 text-cyan-100 shadow-[0_0_30px_rgba(0,243,255,0.12)]'
                    : 'hover:bg-white/5'
                }`}
              >
                <span>{item}</span>
                {activeTab === item ? <span className="text-cyan-300">•</span> : null}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-3xl border border-white/10 bg-slate-950/50 p-4 text-sm text-slate-300">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">System Snapshot</p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span>Uptime</span>
                <span className="text-cyan-300">03h 14m</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Drivers</span>
                <span className="text-cyan-300">124</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Processes</span>
                <span className="text-cyan-300">198</span>
              </div>
            </div>
          </div>
        </aside>

        <main className="grid flex-1 gap-6 lg:grid-cols-[1.4fr_0.95fr]">
          <section className="glass-panel rounded-[2rem] border border-white/10 p-6 shadow-glow">
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.35em] text-cyan-300/90">
                  <span>Vortex</span>
                  <span className="inline-flex h-1 w-1 rounded-full bg-cyan-300" />
                  <span>build 0.9.4</span>
                </div>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">Advanced Integrity & Threat Detection</h1>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className={`status-pill inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium ${statusStyles[status]}`}>
                  {status}
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-sm text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Live integrity monitor
                </div>
              </div>
            </div>

            <div ="scan-wavclassNamee rounded-full" />
            <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
                <div className="glass-panel flex min-h-[320px] flex-col justify-between rounded-[2rem] border border-white/10 p-6 shadow-glow">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Integrity Score</p>
                        <p className="mt-2 text-3xl font-semibold text-white">{score}%</p>
                      </div>
                      <div className="relative flex h-[168px] w-[168px] items-center justify-center rounded-full bg-slate-950/70 shadow-[inset_0_0_70px_rgba(0,0,0,0.2)]">
                        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 180 180">
                          <circle cx="90" cy="90" r="70" className="stroke-slate-800" strokeWidth="12" fill="none" />
                          <circle
                            cx="90"
                            cy="90"
                            r="70"
                            stroke="#00f3ff"
                            strokeWidth="12"
                            strokeLinecap="round"
                            fill="none"
                            strokeDasharray={`${2 * Math.PI * 70}`}
                            strokeDashoffset={ringOffset}
                            style={{ transition: 'stroke-dashoffset 0.9s ease' }}
                          />
                        </svg>
                        <div className="relative z-10 text-center">
                          <p className="text-sm uppercase tracking-[0.25em] text-slate-500">confidence</p>
                          <p className="text-3xl font-semibold text-cyan-300">{score}%</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Threats</p>
                        <p className="mt-2 text-2xl font-semibold text-rose-300">{threatCount}</p>
                      </div>
                      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Last scan</p>
                        <p className="mt-2 text-2xl font-semibold text-cyan-300">{formatTime(scanSeconds)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 xl:row-span-2">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="glass-panel rounded-[2rem] border border-white/10 p-6 shadow-glow"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Telemetry</p>
                        <h2 className="mt-2 text-xl font-semibold text-white">Runtime telemetry</h2>
                      </div>
                      <span className="rounded-full bg-white/5 px-3 py-2 text-xs text-slate-300">Live</span>
                    </div>
                    <div className="mt-6 grid gap-4 sm:grid-cols-3">
                      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                        <p className="text-xs uppercase tracking-[0.25em] text-slate-500">CPU</p>
                        <p className="mt-2 text-2xl font-semibold text-cyan-300">{cpu}%</p>
                      </div>
                      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                        <p className="text-xs uppercase tracking-[0.25em] text-slate-500">RAM</p>
                        <p className="mt-2 text-2xl font-semibold text-violet-300">{ram}%</p>
                      </div>
                      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                        <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Phase</p>
                        <p className="mt-2 text-2xl font-semibold text-white">{phase}</p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: 'easeOut', delay: 0.08 }}
                    className="glass-panel rounded-[2rem] border border-white/10 p-6 shadow-glow"
                  >
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Scan workflow</p>
                    <div className="mt-4 space-y-4 text-sm text-slate-300">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-slate-400">
                          <span>Progress</span>
                          <span>{progress}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-white/5">
                          <div className="h-full rounded-full bg-cyan-400 transition-all duration-700" style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                        <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Current activity</p>
                        <p className="mt-2 text-sm leading-6 text-slate-200">{phaseSequence[Math.min(phaseIndex.current, phaseSequence.length - 1)]?.logs.slice(-1)[0]?.text ?? 'Stabilizing scan engine...'}</p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </div>

              <div className="glass-panel rounded-[2rem] border border-white/10 p-6 shadow-glow">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Activity feed</p>
                    <h2 className="mt-2 text-xl font-semibold text-white">Live threat log</h2>
                  </div>
                  <span className="rounded-full bg-white/5 px-3 py-2 text-xs text-slate-300">Auto scroll</span>
                </div>
                <div ref={logsRef} className="mt-6 max-h-[430px] space-y-3 overflow-y-auto pr-2 text-sm text-slate-300 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-cyan-400/30">
                  {logs.map((entry) => (
                    <div key={entry.id} className="rounded-3xl border border-white/10 bg-slate-950/70 p-4">
                      <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.28em] text-slate-500">
                        <span>{entry.timestamp}</span>
                        <span className={
                          entry.type === 'info'
                            ? 'text-cyan-300'
                            : entry.type === 'warning'
                            ? 'text-amber-300'
                            : entry.type === 'detection'
                            ? 'text-rose-300'
                            : 'text-emerald-300'
                        }>
                          {entry.type}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-100">{entry.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="glass-panel rounded-[2rem] border border-white/10 p-6 shadow-glow">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">System intelligence</p>
                  <h2 className="mt-2 text-xl font-semibold text-white">Threat classification</h2>
                </div>
                <div className="rounded-full bg-white/5 px-4 py-2 text-xs text-slate-300">Confidence {score}%</div>
              </div>

              <div className="mt-6 grid gap-4">
                <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">
                  <p className="text-sm text-slate-400">Cheat signatures</p>
                  <p className="mt-3 text-2xl font-semibold text-white">2 flagged</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-5">
                  <p className="text-sm text-slate-400">Kernel integrity</p>
                  <p className="mt-3 text-2xl font-semibold text-cyan-300">Stable</p>
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-[2rem] border border-white/10 p-6 shadow-glow">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-500">System info</p>
                  <h2 className="mt-2 text-xl font-semibold text-white">Hardware overview</h2>
                </div>
                <span className="rounded-full bg-white/5 px-3 py-2 text-xs text-slate-300">Offline</span>
              </div>

              <div className="mt-6 space-y-4 text-sm text-slate-300">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Windows</p>
                    <p className="mt-2 text-lg font-semibold text-white">Windows 11 Pro</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">GPU</p>
                    <p className="mt-2 text-lg font-semibold text-white">NVIDIA RTX 4080</p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">CPU</p>
                    <p className="mt-2 text-lg font-semibold text-white">Intel Core i9</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Memory</p>
                    <p className="mt-2 text-lg font-semibold text-white">32 GB DDR5</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
