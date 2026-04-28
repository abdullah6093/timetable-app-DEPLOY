import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GitBranch, Zap, Shield, Clock, ArrowRight, BookOpen } from 'lucide-react';

const s = {
  page: { padding: '48px 48px', maxWidth: 1000 },
  hero: { marginBottom: 56 },
  badge: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    background: 'rgba(68,147,248,0.1)', border: '1px solid rgba(68,147,248,0.2)',
    color: 'var(--accent)', borderRadius: 99, padding: '4px 12px', fontSize: 12,
    fontWeight: 600, marginBottom: 20, letterSpacing: '0.3px',
  },
  title: {
    fontSize: 48, fontWeight: 800, lineHeight: 1.1,
    background: 'linear-gradient(135deg, var(--text) 40%, var(--accent))',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    marginBottom: 16,
  },
  subtitle: { fontSize: 18, color: 'var(--text2)', maxWidth: 560, lineHeight: 1.7 },
  btnRow: { display: 'flex', gap: 12, marginTop: 32 },
  btnPrimary: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: 'var(--accent2)', color: '#fff', border: 'none',
    borderRadius: 'var(--radius)', padding: '12px 20px', fontWeight: 600, fontSize: 15,
  },
  btnSecondary: {
    display: 'flex', alignItems: 'center', gap: 8,
    background: 'var(--bg3)', color: 'var(--text2)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius)',
    padding: '12px 20px', fontWeight: 600, fontSize: 15,
  },
  cards: {
    display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20, marginBottom: 48,
  },
  card: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius2)', padding: 24,
  },
  cardIcon: {
    width: 40, height: 40, borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
  },
  cardTitle: { fontSize: 16, fontWeight: 700, marginBottom: 6 },
  cardDesc: { fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 },
  section: { marginBottom: 48 },
  sectionTitle: { fontSize: 20, fontWeight: 700, marginBottom: 20 },
  algo: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius2)', padding: 24,
  },
  algoRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '10px 0', borderBottom: '1px solid var(--border)',
  },
  algoKey: { fontSize: 14, color: 'var(--text2)' },
  algoVal: { fontSize: 14, fontFamily: 'JetBrains Mono, monospace', color: 'var(--green)' },
};

const features = [
  {
    icon: <GitBranch size={20} color="#4493f8" />,
    bg: 'rgba(68,147,248,0.1)',
    title: 'Graph Coloring Model',
    desc: 'Sessions modeled as nodes, conflicts as edges. Time slots assigned as graph colors — guaranteeing zero clashes.',
  },
  {
    icon: <Zap size={20} color="#d29922" />,
    bg: 'rgba(210,153,34,0.1)',
    title: 'DSatur Heuristic',
    desc: 'Degree-of-Saturation ordering reduces chromatic number — smarter than basic greedy for real college-scale data.',
  },
  {
    icon: <Shield size={20} color="#3fb950" />,
    bg: 'rgba(63,185,80,0.1)',
    title: 'Hard Constraint Handling',
    desc: 'Lab sessions and double periods are scheduled first as pre-assigned nodes before greedy coloring runs.',
  },
  {
    icon: <Clock size={20} color="#a371f7" />,
    bg: 'rgba(163,113,247,0.1)',
    title: 'O(n²) Overall Complexity',
    desc: 'Conflict edge generation dominates. For 50–100 sessions, the algorithm finishes in milliseconds.',
  },
];

const algoRows = [
  ['Algorithm', 'DSatur Greedy Graph Coloring'],
  ['Graph Construction', 'O(n²)'],
  ['Node Ordering (DSatur)', 'O(V log V)'],
  ['Greedy Coloring', 'O(V + E)'],
  ['Overall', 'O(n²)'],
  ['Reference', 'Welsh & Powell (1967), Cormen et al.'],
];

export default function HomePage() {
  const nav = useNavigate();
  return (
    <div style={s.page}>
      <div style={s.hero}>
        <div style={s.badge}>
          <BookOpen size={12} /> CS-251 Design & Analysis of Algorithms
        </div>
        <h1 style={s.title}>Automated College<br />Timetable Generator</h1>
        <p style={s.subtitle}>
          A conflict-free scheduling system using Graph Coloring and the DSatur heuristic —
          eliminating teacher, room, and student group clashes automatically.
        </p>
        <div style={s.btnRow}>
          <button style={s.btnPrimary} onClick={() => nav('/configure')}>
            Generate Timetable <ArrowRight size={16} />
          </button>
          <button style={s.btnSecondary} onClick={() => nav('/algorithm')}>
            View Algorithm <GitBranch size={16} />
          </button>
        </div>
      </div>

      <div style={s.cards}>
        {features.map((f, i) => (
          <div key={i} style={s.card}>
            <div style={{ ...s.cardIcon, background: f.bg }}>{f.icon}</div>
            <div style={s.cardTitle}>{f.title}</div>
            <div style={s.cardDesc}>{f.desc}</div>
          </div>
        ))}
      </div>

      <div style={s.section}>
        <div style={s.sectionTitle}>Algorithm Complexity Summary</div>
        <div style={s.algo}>
          {algoRows.map(([k, v], i) => (
            <div key={i} style={{ ...s.algoRow, borderBottom: i < algoRows.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <span style={s.algoKey}>{k}</span>
              <span style={s.algoVal}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
