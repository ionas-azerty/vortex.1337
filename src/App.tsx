import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { invoke } from '@tauri-apps/api/tauri';
import { open } from '@tauri-apps/api/dialog';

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
  const [scanning, setScanning] = useState(false);
  const [score, setScore] = useState(92);
  const [threatCount, setThreatCount] = useState(0);
  const [cpu, setCpu] = useState(12);
  const [ram, setRam] = useState(21);
  const [scanSeconds, setScanSeconds] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const logsRef = useRef<HTMLDivElement | null>(null);
  const phaseIndex = useRef(0);

  useEffect(() => {
    if (!scanning) return;
    phaseIndex.current = 0;
    setProgress(0);
    setScanSeconds(0);
    setLogs(initialLogs);

    const interval = window.setInterval(() => {
      setScanSeconds((prev) => prev + 2);
      setProgress((previous) => {
        const entry = phaseSequence[Math.min(phaseIndex.current, phaseSequence.length - 1)];
        if (!entry) return Math.min(previous + 5, 100);

        setPhase(entry.phase);
        setStatus(entry.status as typeof status);
        setScore(entry.score);
        setCpu(entry.cpu);
        setRam(entry.ram);
        setThreatCount((current) => Math.min(999, current + entry.threatDelta));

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

        const nextProgress = Math.min(previous + entry.delta, 100);
        if (nextProgress >= 100) {
          window.clearInterval(interval);
          setScanning(false);
        }
        return nextProgress;
      });
    }, 900);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanning]);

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

  // History persistence (localStorage)
  const HISTORY_KEY = 'vortex_scan_history_v1';

  const saveScanToHistory = () => {
    try {
      const historyRaw = localStorage.getItem(HISTORY_KEY) || '[]';
      const history = JSON.parse(historyRaw) as any[];
      const record = {
        id: Date.now(),
        date: new Date().toISOString(),
        durationSeconds: scanSeconds,
        score,
        threatCount,
        logs
      };
      history.unshift(record);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
      return true;
    } catch (e) {
      // ignore
      return false;
    }
  };

  const clearHistory = () => {
    localStorage.removeItem(HISTORY_KEY);
  };

  const loadHistory = () => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch (e) {
      return [];
    }
  };

  const handleStartStop = () => {
    if (scanning) {
      setScanning(false);
    } else {
      setScanning(true);
    }
  };

  // History UI state
  const [historyRecords, setHistoryRecords] = useState<any[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);
  const [processList, setProcessList] = useState<any[]>([]);
  const [signatures, setSignatures] = useState<any[]>([]);
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);
  const [fileHashResult, setFileHashResult] = useState<string | null>(null);
  const [selectedProcess, setSelectedProcess] = useState<any | null>(null);

  useEffect(() => {
    if (activeTab === 'History') {
      setHistoryRecords(loadHistory());
      setSelectedRecord(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const deleteHistoryRecord = (id: number) => {
    try {
      const h = loadHistory().filter((r: any) => r.id !== id);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(h));
      setHistoryRecords(h);
      setSelectedRecord(null);
    } catch (e) {
      // ignore
    }
  };

  const viewHistoryRecord = (id: number) => {
    const rec = loadHistory().find((r: any) => r.id === id);
    if (rec) setSelectedRecord(rec);
  };

  const reopenHistoryRecord = (id: number) => {
    const rec = loadHistory().find((r: any) => r.id === id);
    if (!rec) return;
    setLogs(rec.logs || []);
    setScore(rec.score ?? 0);
    setThreatCount(rec.threatCount ?? 0);
    setScanSeconds(rec.durationSeconds ?? 0);
    setProgress(100);
    setActiveTab('Dashboard');
  };

  // Tauri commands
  const doListProcesses = async () => {
    try {
      const procs = await invoke('list_processes') as any[];
      setProcessList(procs.slice(0, 200));
      setActiveTab('Detection Center');
    } catch (e) {
      console.error(e);
    }
  };

  const doGetSystemInfo = async () => {
    try {
      const info = await invoke('get_system_info') as any;
      setSignatures((s) => s); // noop to keep TS happy
      // add a log entry
      setLogs((l) => [...l, { id: l.length + 1, text: `Collected system info: ${info.name}`, type: 'info', timestamp: 'now' }]);
      return info;
    } catch (e) {
      console.error(e);
      return null;
    }
  };

  const doExportReport = async () => {
    try {
      const report = {
        generated: new Date().toISOString(),
        system: await doGetSystemInfo(),
        processes: processList,
        signatures,
        logs
      };
      const txt = JSON.stringify(report, null, 2);
      // copy to clipboard
      const { writeText } = await import('@tauri-apps/api/clipboard');
      await writeText(txt);
      setLogs((l) => [...l, { id: l.length + 1, text: 'Report copied to clipboard', type: 'info', timestamp: 'now' }]);
    } catch (e) {
      console.error(e);
    }
  };

  const doPickFileAndHash = async () => {
    try {
      const path = await open({ multiple: false, directory: false }) as string | string[] | null;
      const picked = Array.isArray(path) ? path[0] : path;
      if (!picked) return;
      setSelectedFilePath(picked);
      const h = await invoke('hash_file', { path: picked }) as string;
      setFileHashResult(h);
    } catch (e) {
      console.error(e);
    }
  };

  const doSaveSignature = async (name?: string) => {
    if (!selectedFilePath) return;
    try {
      await invoke('save_signature', { name: name || 'user-sig', path: selectedFilePath });
      const list = await invoke('list_signatures') as any;
      setSignatures(list || []);
    } catch (e) {
      console.error(e);
    }
  };

  const doLoadSignatures = async () => {
    try {
      const list = await invoke('list_signatures') as any;
      setSignatures(list || []);
    } catch (e) {
      console.error(e);
    }
  };

  const doCheckAgainstDB = async () => {
    if (!selectedFilePath) return;
    try {
      const res = await invoke('check_file_against_db', { path: selectedFilePath }) as any;
      if (res) {
        setLogs((l) => [
          ...l,
          { id: l.length + 1, text: `File matches signature: ${res.name}`, type: 'detection', timestamp: 'now' }
        ]);
      } else {
        setLogs((l) => [
          ...l,
          { id: l.length + 1, text: `No signature match for ${selectedFilePath}`, type: 'verified', timestamp: 'now' }
        ]);
      }
    } catch (e) {
      console.error(e);
    }
  };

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

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleStartStop}
                className="rounded-full border border-cyan-400/20 bg-cyan-400/6 px-6 py-3 text-sm font-semibold text-cyan-200 hover:shadow-[0_0_40px_rgba(0,243,255,0.06)]"
              >
                {scanning ? 'Stop Scan' : 'Start Demo Scan'}
              </button>
              <button
                type="button"
                onClick={() => saveScanToHistory()}
                className="rounded-xl border border-white/10 bg-white/3 px-4 py-2 text-sm text-slate-200"
              >
                Save Last Scan
              </button>
              <button
                type="button"
                onClick={() => clearHistory()}
                className="rounded-xl border border-white/10 bg-white/3 px-4 py-2 text-sm text-slate-200"
              >
                Clear History
              </button>
            </div>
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
              <div className="mt-4 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <button onClick={doListProcesses} className="rounded-xl bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">List Processes</button>
                  <button onClick={doPickFileAndHash} className="rounded-xl bg-white/5 px-3 py-1 text-sm text-slate-200">Pick File & Hash</button>
                  <button onClick={() => doSaveSignature()} className="rounded-xl bg-emerald-500/10 px-3 py-1 text-sm text-emerald-200">Save Signature</button>
                  <button onClick={doLoadSignatures} className="rounded-xl bg-white/5 px-3 py-1 text-sm text-slate-200">Load Signatures</button>
                  <button onClick={doCheckAgainstDB} className="rounded-xl bg-rose-500/10 px-3 py-1 text-sm text-rose-300">Check Against DB</button>
                </div>
                <div className="text-xs text-slate-400">Selected file: {selectedFilePath ?? 'none'}</div>
                <div className="text-xs text-slate-400">Last hash: {fileHashResult ?? '—'}</div>
                {signatures.length > 0 && (
                  <div className="mt-3 max-h-40 overflow-y-auto text-xs text-slate-200">
                    <div className="text-sm text-slate-400">Signatures</div>
                    {signatures.map((s: any, i: number) => (
                      <div key={i} className="rounded-md bg-slate-900/40 p-2 mt-2">
                        <div className="text-xs text-slate-400">{s.name} • {s.path}</div>
                        <div className="text-xs break-all">{s.sha256}</div>
                      </div>
                    ))}
                  </div>
                )}
                {processList.length > 0 && (
                  <div className="mt-3 max-h-40 overflow-y-auto text-xs text-slate-200">
                    <div className="text-sm text-slate-400">Processes ({processList.length})</div>
                    {processList.slice(0, 200).map((p: any) => (
                      <div key={p.pid} className="rounded-md bg-slate-900/30 p-2 mt-2">
                        <div className="text-sm font-medium text-white">{p.name} ({p.pid})</div>
                        <div className="text-xs text-slate-400">{p.exe}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </main>

        {activeTab === 'History' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
            <div className="glass-panel w-full max-w-5xl rounded-2xl border border-white/10 p-6 shadow-glow">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Scan History</h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('Dashboard');
                    }}
                    className="rounded-full bg-white/5 px-3 py-1 text-sm text-slate-300"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-3">
                <div className="col-span-2 space-y-3">
                  {historyRecords.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-300">No saved scans.</div>
                  ) : (
                    historyRecords.map((rec: any) => (
                      <div key={rec.id} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                        <div>
                          <div className="text-sm text-slate-400">{new Date(rec.date).toLocaleString()}</div>
                          <div className="mt-1 text-sm font-medium text-white">Score: {rec.score}% • Threats: {rec.threatCount}</div>
                          <div className="text-xs text-slate-400">Duration: {formatTime(rec.durationSeconds || 0)}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => viewHistoryRecord(rec.id)}
                            className="rounded-lg bg-white/3 px-3 py-1 text-sm text-slate-200"
                          >
                            View
                          </button>
                          <button
                            onClick={() => reopenHistoryRecord(rec.id)}
                            className="rounded-lg bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200"
                          >
                            Reopen
                          </button>
                          <button
                            onClick={() => deleteHistoryRecord(rec.id)}
                            className="rounded-lg bg-rose-500/10 px-3 py-1 text-sm text-rose-300"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="col-span-1 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                  <div className="text-sm text-slate-400">Details</div>
                  {selectedRecord ? (
                    <div className="mt-3 space-y-3 text-sm text-slate-200">
                      <div>Date: {new Date(selectedRecord.date).toLocaleString()}</div>
                      <div>Score: {selectedRecord.score}%</div>
                      <div>Threats: {selectedRecord.threatCount}</div>
                      <div>Duration: {formatTime(selectedRecord.durationSeconds || 0)}</div>
                      <div className="mt-2 max-h-48 overflow-y-auto space-y-2 pr-2 text-xs">
                        {selectedRecord.logs?.map((l: any, i: number) => (
                          <div key={i} className="rounded-md bg-black/30 p-2">
                            <div className="text-xs text-slate-400">{l.timestamp} • {l.type}</div>
                            <div className="text-sm text-slate-100">{l.text}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 text-sm text-slate-400">Select a scan to view details.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'Detection Center' && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 bg-black/50 p-6">
            <div className="glass-panel w-full max-w-6xl rounded-2xl border border-white/10 p-6 shadow-glow">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Detection Center — Processes</h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setActiveTab('Dashboard'); }} className="rounded-full bg-white/5 px-3 py-1 text-sm text-slate-300">Close</button>
                  <button onClick={doListProcesses} className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm text-cyan-200">Refresh</button>
                  <button onClick={doExportReport} className="rounded-full bg-emerald-500/10 px-3 py-1 text-sm text-emerald-200">Export</button>
                </div>
              </div>

              <div className="mt-4 max-h-[70vh] overflow-y-auto">
                {processList.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-300">No processes loaded. Click Refresh.</div>
                ) : (
                  <div className="grid gap-2">
                    {processList.map((p: any) => (
                      <div key={p.pid} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-3">
                        <div>
                          <div className="text-sm font-medium text-white">{p.name} ({p.pid})</div>
                          <div className="text-xs text-slate-400">{p.exe}</div>
                          <div className="text-xs text-slate-400">CPU: {p.cpu?.toFixed?.(1) ?? p.cpu}% • Memory: {p.memory}</div>
                          <div className="text-xs text-slate-400">Cmd: {Array.isArray(p.cmd) ? p.cmd.join(' ') : ''}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setLogs((l) => [...l, { id: l.length + 1, text: `Inspected process ${p.name} (${p.pid})`, type: 'info', timestamp: 'now' }]);
                              setSelectedProcess(p);
                            }}
                            className="rounded-lg bg-white/3 px-3 py-1 text-sm text-slate-200"
                          >
                            Inspect
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        {selectedProcess && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-6">
            <div className="glass-panel w-full max-w-3xl rounded-2xl border border-white/10 p-6 shadow-glow">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Process Inspector — {selectedProcess.name} ({selectedProcess.pid})</h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => setSelectedProcess(null)} className="rounded-full bg-white/5 px-3 py-1 text-sm text-slate-300">Close</button>
                  <button
                    onClick={async () => {
                      const txt = JSON.stringify(selectedProcess, null, 2);
                      const { writeText } = await import('@tauri-apps/api/clipboard');
                      await writeText(txt);
                      setLogs((l) => [...l, { id: l.length + 1, text: `Exported process ${selectedProcess.name}`, type: 'info', timestamp: 'now' }]);
                    }}
                    className="rounded-full bg-emerald-500/10 px-3 py-1 text-sm text-emerald-200"
                  >
                    Export
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3 text-sm text-slate-200">
                <div>PID: {selectedProcess.pid}</div>
                <div>Parent: {selectedProcess.parent ?? '—'}</div>
                <div>Started: {selectedProcess.start_time ?? '—'}</div>
                <div className="break-all">Exe: {selectedProcess.exe}</div>
                <div className="break-all">Cmd: {Array.isArray(selectedProcess.cmd) ? selectedProcess.cmd.join(' ') : selectedProcess.cmd}</div>
                <div>CPU: {selectedProcess.cpu}% • Memory: {selectedProcess.memory}</div>

                <div className="mt-3">
                  <div className="text-sm text-slate-400">Modules</div>
                  {selectedProcess.modules && selectedProcess.modules.length > 0 ? (
                    <div className="mt-2 max-h-40 overflow-y-auto text-xs text-slate-200">
                      {selectedProcess.modules.map((m: any, i: number) => (
                        <div key={i} className="rounded-md bg-slate-900/40 p-2 mt-2 break-all">{m}</div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-2 text-xs text-slate-400">No module list available.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
