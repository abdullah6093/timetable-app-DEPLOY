import React, { useState } from 'react';
import { useTimetable } from '../context/TimetableContext';
import { GitBranch, Cpu, ChevronDown, ChevronUp, Info } from 'lucide-react';

const s = {
  page: { padding: '32px 48px' },
  title: { fontSize: 28, fontWeight: 800, marginBottom: 6 },
  sub: { color: 'var(--text2)', fontSize: 14, marginBottom: 32 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 28 },
  card: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius2)', padding: 24,
  },
  cardTitle: { fontSize: 16, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 },
  row: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '9px 0', borderBottom: '1px solid var(--border)', fontSize: 14,
  },
  key: { color: 'var(--text2)' },
  val: { fontFamily: 'JetBrains Mono, monospace', color: 'var(--green)', fontWeight: 500 },
  pseudo: {
    background: 'var(--bg)', borderRadius: 'var(--radius)', padding: 16,
    fontFamily: 'JetBrains Mono, monospace', fontSize: 12, lineHeight: 1.8,
    color: 'var(--text2)', overflowX: 'auto', whiteSpace: 'pre',
    border: '1px solid var(--border)',
  },
  kw: { color: '#ff7b72' },
  cmt: { color: 'var(--text3)' },
  stepSection: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius2)', overflow: 'hidden', marginBottom: 24,
  },
  stepHead: {
    padding: '14px 20px', borderBottom: '1px solid var(--border)',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    cursor: 'pointer',
  },
  stepList: { maxHeight: 400, overflowY: 'auto' },
  step: (i) => ({
    display: 'grid', gridTemplateColumns: '40px 1fr 120px 80px',
    gap: 12, padding: '10px 20px', borderBottom: '1px solid var(--border)',
    fontSize: 13, alignItems: 'center',
    background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
  }),
  stepNum: { color: 'var(--text3)', fontFamily: 'monospace', fontWeight: 600, fontSize: 11 },
  slot: {
    background: 'rgba(68,147,248,0.1)', color: 'var(--accent)',
    border: '1px solid rgba(68,147,248,0.2)', borderRadius: 4,
    padding: '2px 8px', fontFamily: 'monospace', fontSize: 12, display: 'inline-block',
  },
  satBadge: {
    background: 'rgba(210,153,34,0.1)', color: 'var(--yellow)',
    border: '1px solid rgba(210,153,34,0.2)', borderRadius: 4,
    padding: '2px 8px', fontSize: 12, display: 'inline-block',
  },
};

const PSEUDOCODE = `INPUT: courses, teachers, rooms, time_slots, constraints

STEP 1: Build Graph G
  for each course c:
    for each lecture l in c:
      create node(session_id, course, teacher, group)
    if c.has_lab:
      create node(lab_session, type=Lab, priority=HIGH)

STEP 2: Add Conflict Edges  // O(n²)
  for each pair (s1, s2):
    if s1.teacher == s2.teacher:  add_edge(s1, s2)
    if s1.student_group == s2.student_group:  add_edge(s1, s2)

STEP 3: Priority Pre-sort
  labs_and_double_periods scheduled first (hard constraints)

STEP 4: DSatur Greedy Coloring  // O(V log V + V·E)
  uncolored ← all nodes
  while uncolored not empty:
    n ← argmax { saturation(v) for v in uncolored }
           (tie-break: total degree, then id)
    used ← { color(adj) for adj in neighbors(n) }
    n.color ← min time_slot NOT in used
    n.room  ← first available room at n.color

STEP 5: Output
  for each session s:
    timetable[s.color] ← s.course, s.teacher, s.room
  return conflict-free timetable`;

const complexityData = [
  ['Graph Node Creation', 'O(n)', 'One node per session'],
  ['Conflict Edge Generation', 'O(n²)', 'All pairs checked'],
  ['Node Ordering (DSatur)', 'O(V log V)', 'Priority queue based'],
  ['Greedy Graph Coloring', 'O(V + E)', 'Linear in graph size'],
  ['Output Formatting', 'O(V)', 'One entry per session'],
  ['Overall (worst case)', 'O(n²)', 'Dominated by edge generation'],
];

export default function AlgorithmPage() {
  const { result } = useTimetable();
  const [showSteps, setShowSteps] = useState(true);

  const steps = result?.algorithm_steps || [];

  return (
    <div style={s.page}>
      <h1 style={s.title}>Algorithm Internals</h1>
      <p style={s.sub}>DSatur Greedy Graph Coloring — step-by-step execution trace and complexity analysis.</p>

      <div style={s.grid}>
        {/* Pseudocode */}
        <div style={s.card}>
          <div style={s.cardTitle}><GitBranch size={16} color="var(--accent)" /> Pseudocode</div>
          <div style={s.pseudo}>{PSEUDOCODE}</div>
        </div>

        {/* Complexity */}
        <div>
          <div style={s.card}>
            <div style={s.cardTitle}><Cpu size={16} color="var(--yellow)" /> Complexity Analysis</div>
            {complexityData.map(([phase, complexity, note], i) => (
              <div key={i} style={{ ...s.row, borderBottom: i < complexityData.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <div>
                  <div style={s.key}>{phase}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{note}</div>
                </div>
                <div style={s.val}>{complexity}</div>
              </div>
            ))}
          </div>

          {result && (
            <div style={{ ...s.card, marginTop: 20 }}>
              <div style={s.cardTitle}><Info size={16} color="var(--green)" /> This Run</div>
              {[
                ['Total Sessions (V)', result.stats.total_sessions],
                ['Conflict Edges (E)', result.stats.total_conflict_edges],
                ['Time Slots Used', result.stats.time_slots_used],
                ['Algorithm', result.stats.algorithm],
              ].map(([k, v], i, arr) => (
                <div key={k} style={{ ...s.row, borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <span style={s.key}>{k}</span>
                  <span style={s.val}>{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Step-by-step trace */}
      {steps.length > 0 && (
        <div style={s.stepSection}>
          <div style={s.stepHead} onClick={() => setShowSteps(o => !o)}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              DSatur Execution Trace
              <span style={{ marginLeft: 8, color: 'var(--text3)', fontSize: 12, fontWeight: 400 }}>
                {steps.length} iterations
              </span>
            </div>
            {showSteps ? <ChevronUp size={16} color="var(--text3)" /> : <ChevronDown size={16} color="var(--text3)" />}
          </div>

          {showSteps && (
            <div style={s.stepList}>
              <div style={{
                display: 'grid', gridTemplateColumns: '40px 1fr 120px 80px',
                gap: 12, padding: '8px 20px', background: 'var(--bg3)',
                fontSize: 11, color: 'var(--text3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px',
              }}>
                <div>#</div>
                <div>Session / Course</div>
                <div>Assigned Slot</div>
                <div>Saturation</div>
              </div>
              {steps.map((step, i) => (
                <div key={i} style={s.step(i)}>
                  <div style={s.stepNum}>{step.iteration}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{step.course}</div>
                    <div style={{ color: 'var(--text3)', fontSize: 11 }}>{step.session_id}</div>
                  </div>
                  <div><span style={s.slot}>{step.assigned_slot}</span></div>
                  <div><span style={s.satBadge}>sat={step.saturation_degree}</span></div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!result && (
        <div style={{
          background: 'var(--bg2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius2)', padding: 40, textAlign: 'center',
          color: 'var(--text3)', fontSize: 14,
        }}>
          Generate a timetable first to see the execution trace here.
        </div>
      )}
    </div>
  );
}
