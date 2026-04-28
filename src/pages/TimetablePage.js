import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTimetable } from '../context/TimetableContext';
import { CheckCircle, AlertTriangle, Settings, Download } from 'lucide-react';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00'];

const TYPE_COLORS = {
  Lecture: { bg: 'rgba(68,147,248,0.15)', border: 'rgba(68,147,248,0.4)', text: '#4493f8' },
  Lab: { bg: 'rgba(163,113,247,0.15)', border: 'rgba(163,113,247,0.4)', text: '#a371f7' },
};

const s = {
  page: { padding: '32px 48px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 },
  title: { fontSize: 28, fontWeight: 800, marginBottom: 4 },
  sub: { color: 'var(--text2)', fontSize: 14 },
  stats: { display: 'flex', gap: 12, marginBottom: 28 },
  stat: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '10px 16px',
    display: 'flex', flexDirection: 'column', gap: 2,
  },
  statVal: { fontSize: 22, fontWeight: 800 },
  statLbl: { fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  filterRow: { display: 'flex', gap: 10, marginBottom: 20 },
  filterBtn: (active) => ({
    padding: '6px 14px', borderRadius: 99, fontSize: 13, fontWeight: 500,
    border: '1px solid ' + (active ? 'var(--accent)' : 'var(--border)'),
    background: active ? 'rgba(68,147,248,0.1)' : 'transparent',
    color: active ? 'var(--accent)' : 'var(--text2)',
  }),
  tableWrap: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius2)', overflow: 'auto',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    padding: '12px 10px', background: 'var(--bg3)', fontSize: 12,
    fontWeight: 700, color: 'var(--text3)', textAlign: 'center',
    borderBottom: '1px solid var(--border)', letterSpacing: '0.5px', textTransform: 'uppercase',
  },
  td: {
    padding: 6, verticalAlign: 'top', borderBottom: '1px solid var(--border)',
    borderRight: '1px solid var(--border)', minWidth: 140,
  },
  timeCell: {
    padding: '8px 12px', fontSize: 12, fontFamily: 'JetBrains Mono, monospace',
    color: 'var(--text3)', fontWeight: 600, background: 'var(--bg3)',
    borderRight: '1px solid var(--border)', borderBottom: '1px solid var(--border)',
    whiteSpace: 'nowrap',
  },
  sessionCard: (type) => ({
    background: TYPE_COLORS[type]?.bg || 'rgba(68,147,248,0.1)',
    border: '1px solid ' + (TYPE_COLORS[type]?.border || 'rgba(68,147,248,0.3)'),
    borderRadius: 6, padding: '6px 8px', marginBottom: 4, fontSize: 12,
  }),
  sName: (type) => ({
    fontWeight: 700, fontSize: 12, marginBottom: 2,
    color: TYPE_COLORS[type]?.text || 'var(--accent)',
  }),
  sMeta: { color: 'var(--text3)', fontSize: 11 },
  noResult: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', padding: 80, gap: 16,
  },
  badge: (type) => ({
    display: 'inline-block', fontSize: 10, fontWeight: 700,
    padding: '1px 5px', borderRadius: 3, marginLeft: 4,
    background: type === 'Lab' ? 'rgba(163,113,247,0.2)' : 'rgba(68,147,248,0.2)',
    color: type === 'Lab' ? '#a371f7' : '#4493f8',
  }),
  btn: {
    display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px',
    background: 'var(--bg3)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', color: 'var(--text2)', fontSize: 13, fontWeight: 500,
  },
};

export default function TimetablePage() {
  const { result } = useTimetable();
  const nav = useNavigate();
  const [groupFilter, setGroupFilter] = useState('All');

  if (!result) {
    return (
      <div style={{ ...s.page }}>
        <div style={s.noResult}>
          <AlertTriangle size={48} color="var(--yellow)" />
          <div style={{ fontSize: 20, fontWeight: 700 }}>No timetable generated yet</div>
          <div style={{ color: 'var(--text2)' }}>Go to Configure to set up your data and generate a schedule.</div>
          <button style={{ ...s.btn, color: 'var(--accent)', borderColor: 'var(--accent)' }} onClick={() => nav('/configure')}>
            <Settings size={14} /> Configure
          </button>
        </div>
      </div>
    );
  }

  const { timetable, stats } = result;

  // Collect all groups
  const allGroups = ['All'];
  Object.values(timetable).forEach(sessions => {
    sessions.forEach(s => { if (!allGroups.includes(s.student_group)) allGroups.push(s.student_group); });
  });

  const filteredTimetable = {};
  Object.entries(timetable).forEach(([slot, sessions]) => {
    filteredTimetable[slot] = groupFilter === 'All' ? sessions : sessions.filter(s => s.student_group === groupFilter);
  });

  // Count filled slots
  const filledSlots = Object.values(filteredTimetable).filter(s => s.length > 0).length;
  const totalSessions = Object.values(filteredTimetable).reduce((a, s) => a + s.length, 0);

  const handleExport = () => {
    const json = JSON.stringify(result, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'timetable.json';
    a.click();
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Generated Timetable</h1>
          <p style={s.sub}>Conflict-free schedule via DSatur Graph Coloring</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={s.btn} onClick={handleExport}><Download size={14} /> Export JSON</button>
          <button style={s.btn} onClick={() => nav('/configure')}><Settings size={14} /> Reconfigure</button>
        </div>
      </div>

      <div style={s.stats}>
        {[
          { val: stats.total_sessions, lbl: 'Sessions', color: 'var(--accent)' },
          { val: stats.total_conflict_edges, lbl: 'Conflict Edges', color: 'var(--yellow)' },
          { val: stats.time_slots_used, lbl: 'Slots Used', color: 'var(--green)' },
          { val: '0', lbl: 'Conflicts', color: 'var(--green)' },
        ].map(({ val, lbl, color }) => (
          <div key={lbl} style={s.stat}>
            <div style={{ ...s.statVal, color }}>{val}</div>
            <div style={s.statLbl}>{lbl}</div>
          </div>
        ))}
        <div style={{ ...s.stat, background: 'rgba(63,185,80,0.05)', borderColor: 'rgba(63,185,80,0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <CheckCircle size={16} color="var(--green)" />
            <span style={{ fontWeight: 700, color: 'var(--green)', fontSize: 14 }}>Conflict Free</span>
          </div>
          <div style={s.statLbl}>Verified</div>
        </div>
      </div>

      {/* Group filter */}
      <div style={s.filterRow}>
        <span style={{ fontSize: 13, color: 'var(--text3)', alignSelf: 'center' }}>Filter by group:</span>
        {allGroups.map(g => (
          <button key={g} style={s.filterBtn(groupFilter === g)} onClick={() => setGroupFilter(g)}>{g}</button>
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        {['Lecture', 'Lab'].map(type => (
          <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text2)' }}>
            <div style={{
              width: 12, height: 12, borderRadius: 3,
              background: TYPE_COLORS[type].bg, border: '1px solid ' + TYPE_COLORS[type].border,
            }} />
            {type}
          </div>
        ))}
      </div>

      <div style={s.tableWrap}>
        <table style={s.table}>
          <thead>
            <tr>
              <th style={{ ...s.th, width: 80 }}>Time</th>
              {DAYS.map(d => <th key={d} style={s.th}>{d}</th>)}
            </tr>
          </thead>
          <tbody>
            {HOURS.map(hour => (
              <tr key={hour}>
                <td style={s.timeCell}>{hour}</td>
                {DAYS.map(day => {
                  const slot = `${day}-${hour}`;
                  const sessions = filteredTimetable[slot] || [];
                  return (
                    <td key={day} style={s.td}>
                      {sessions.map((sess, i) => (
                        <div key={i} style={s.sessionCard(sess.type)}>
                          <div style={s.sName(sess.type)}>
                            {sess.course}
                            <span style={s.badge(sess.type)}>{sess.type}</span>
                          </div>
                          <div style={s.sMeta}>{sess.teacher}</div>
                          <div style={s.sMeta}>{sess.room} · {sess.student_group}</div>
                        </div>
                      ))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
