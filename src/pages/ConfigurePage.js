import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Trash2, Play, RefreshCw, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { useTimetable } from '../context/TimetableContext';

const s = {
  page: { padding: '32px 48px' },
  header: { marginBottom: 32 },
  title: { fontSize: 28, fontWeight: 800, marginBottom: 6 },
  sub: { color: 'var(--text2)', fontSize: 14 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 },
  section: {
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius2)', overflow: 'hidden',
  },
  sHead: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '14px 20px', borderBottom: '1px solid var(--border)',
    cursor: 'pointer',
  },
  sTitle: { fontWeight: 700, fontSize: 15 },
  sBody: { padding: 20 },
  row: { display: 'flex', gap: 8, marginBottom: 10, alignItems: 'center' },
  addBtn: {
    display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px',
    background: 'var(--bg3)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', color: 'var(--text2)', fontSize: 13, fontWeight: 500,
  },
  delBtn: {
    padding: 8, background: 'transparent', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', color: 'var(--text3)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  label: { fontSize: 12, color: 'var(--text3)', marginBottom: 4, fontWeight: 500 },
  check: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text2)' },
  bottomBar: {
    display: 'flex', gap: 12, alignItems: 'center',
    padding: '20px 0', borderTop: '1px solid var(--border)', marginTop: 24,
  },
  generateBtn: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px',
    background: 'var(--accent2)', color: '#fff', border: 'none',
    borderRadius: 'var(--radius)', fontWeight: 700, fontSize: 15,
  },
  loadBtn: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px',
    background: 'var(--bg3)', color: 'var(--text2)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontWeight: 600, fontSize: 14,
  },
  error: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px',
    background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)',
    borderRadius: 'var(--radius)', color: '#f85149', fontSize: 13, marginTop: 16,
  },
};

function CollapsibleSection({ title, badge, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={s.section}>
      <div style={s.sHead} onClick={() => setOpen(o => !o)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={s.sTitle}>{title}</span>
          <span style={{
            background: 'var(--bg3)', border: '1px solid var(--border)',
            borderRadius: 99, padding: '1px 8px', fontSize: 11, color: 'var(--text3)', fontWeight: 600,
          }}>{badge}</span>
        </div>
        {open ? <ChevronUp size={16} color="var(--text3)" /> : <ChevronDown size={16} color="var(--text3)" />}
      </div>
      {open && <div style={s.sBody}>{children}</div>}
    </div>
  );
}

const mkCourse = () => ({ name: '', teacher: '', student_group: '', lectures_per_week: 2, has_lab: false });
const mkTeacher = () => ({ name: '' });
const mkRoom = () => ({ name: '', capacity: 40, type: 'Lecture' });

export default function ConfigurePage() {
  const nav = useNavigate();
  const { setConfig, setResult, setLoading, setError, loading } = useTimetable();

  const [courses, setCourses] = useState([mkCourse()]);
  const [teachers, setTeachers] = useState([mkTeacher()]);
  const [rooms, setRooms] = useState([mkRoom()]);
  const [groups, setGroups] = useState(['SE-15A']);
  const [newGroup, setNewGroup] = useState('');
  const [localError, setLocalError] = useState('');

  // Vercel API path — works both locally (via proxy) and on Vercel
  const API = process.env.REACT_APP_API_URL || '';

  const loadDefaults = async () => {
    setLocalError('');
    try {
      const res = await axios.get(`${API}/api/defaults`);
      setCourses(res.data.courses);
      setTeachers(res.data.teachers);
      setRooms(res.data.rooms);
      setGroups(res.data.student_groups);
    } catch {
      setLocalError('Failed to load sample data. Make sure the API is running.');
    }
  };

  const update = (setter, i, field, val) =>
    setter(prev => prev.map((item, idx) => idx === i ? { ...item, [field]: val } : item));

  const remove = (setter, i) => setter(prev => prev.filter((_, idx) => idx !== i));

  const handleGenerate = async () => {
    setLocalError('');
    if (!courses.some(c => c.name && c.teacher)) {
      setLocalError('Please add at least one course with a name and teacher.');
      return;
    }
    if (!rooms.some(r => r.name)) {
      setLocalError('Please add at least one room.');
      return;
    }

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00'];
    const time_slots = [];
    days.forEach(d => hours.forEach(h => time_slots.push(`${d}-${h}`)));

    const cfg = {
      courses: courses.filter(c => c.name && c.teacher),
      teachers,
      rooms: rooms.filter(r => r.name),
      time_slots,
      student_groups: groups,
    };

    setConfig(cfg);
    setLoading(true);
    setError(null);

    try {
      const res = await axios.post(`${API}/api/generate`, cfg);
      setResult(res.data);
      nav('/timetable');
    } catch (e) {
      const msg = e.response?.data?.error || 'API call failed. Check your connection.';
      setLocalError(msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h1 style={s.title}>Configure Schedule</h1>
        <p style={s.sub}>Enter courses, teachers, and rooms — then generate a conflict-free timetable.</p>
      </div>

      {/* Courses */}
      <CollapsibleSection title="Courses" badge={courses.length}>
        {courses.map((c, i) => (
          <div key={i} style={{ background: 'var(--bg3)', borderRadius: 'var(--radius)', padding: '14px', marginBottom: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto auto', gap: 8, alignItems: 'end' }}>
              <div>
                <div style={s.label}>Course Name</div>
                <input value={c.name} onChange={e => update(setCourses, i, 'name', e.target.value)} placeholder="e.g. Data Structures" />
              </div>
              <div>
                <div style={s.label}>Teacher</div>
                <input value={c.teacher} onChange={e => update(setCourses, i, 'teacher', e.target.value)} placeholder="e.g. Dr. Ahmed" />
              </div>
              <div>
                <div style={s.label}>Student Group</div>
                <select value={c.student_group} onChange={e => update(setCourses, i, 'student_group', e.target.value)}>
                  <option value="">Select group</option>
                  {groups.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <div style={s.label}>Lectures/wk</div>
                <input type="number" min={1} max={5} value={c.lectures_per_week}
                  onChange={e => update(setCourses, i, 'lectures_per_week', Number(e.target.value))}
                  style={{ width: 70 }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 20 }}>
                <label style={s.check}>
                  <input type="checkbox" checked={c.has_lab}
                    onChange={e => update(setCourses, i, 'has_lab', e.target.checked)}
                    style={{ width: 'auto' }} /> Lab
                </label>
                <button style={s.delBtn} onClick={() => remove(setCourses, i)}><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        ))}
        <button style={s.addBtn} onClick={() => setCourses(p => [...p, mkCourse()])}>
          <Plus size={14} /> Add Course
        </button>
      </CollapsibleSection>

      <div style={{ height: 20 }} />

      <div style={s.grid}>
        {/* Teachers */}
        <CollapsibleSection title="Teachers" badge={teachers.length}>
          {teachers.map((t, i) => (
            <div key={i} style={s.row}>
              <input value={t.name} onChange={e => update(setTeachers, i, 'name', e.target.value)} placeholder="e.g. Dr. Ahmed" />
              <button style={s.delBtn} onClick={() => remove(setTeachers, i)}><Trash2 size={14} /></button>
            </div>
          ))}
          <button style={s.addBtn} onClick={() => setTeachers(p => [...p, mkTeacher()])}>
            <Plus size={14} /> Add Teacher
          </button>
        </CollapsibleSection>

        {/* Rooms */}
        <CollapsibleSection title="Rooms" badge={rooms.length}>
          {rooms.map((r, i) => (
            <div key={i} style={{ ...s.row, alignItems: 'end' }}>
              <div style={{ flex: 2 }}>
                <div style={s.label}>Room Name</div>
                <input value={r.name} onChange={e => update(setRooms, i, 'name', e.target.value)} placeholder="e.g. Room-101" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={s.label}>Cap</div>
                <input type="number" value={r.capacity} onChange={e => update(setRooms, i, 'capacity', Number(e.target.value))} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={s.label}>Type</div>
                <select value={r.type} onChange={e => update(setRooms, i, 'type', e.target.value)}>
                  <option>Lecture</option>
                  <option>Lab</option>
                </select>
              </div>
              <button style={{ ...s.delBtn, marginBottom: 0 }} onClick={() => remove(setRooms, i)}><Trash2 size={14} /></button>
            </div>
          ))}
          <button style={s.addBtn} onClick={() => setRooms(p => [...p, mkRoom()])}>
            <Plus size={14} /> Add Room
          </button>
        </CollapsibleSection>
      </div>

      {/* Student Groups */}
      <CollapsibleSection title="Student Groups" badge={groups.length}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          {groups.map((g, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg3)',
              border: '1px solid var(--border)', borderRadius: 99, padding: '4px 12px', fontSize: 13,
            }}>
              {g}
              <button style={{ background: 'none', border: 'none', color: 'var(--text3)', padding: 0, display: 'flex' }}
                onClick={() => setGroups(p => p.filter((_, idx) => idx !== i))}>
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
        <div style={s.row}>
          <input value={newGroup} onChange={e => setNewGroup(e.target.value)} placeholder="e.g. SE-15C"
            onKeyDown={e => {
              if (e.key === 'Enter' && newGroup.trim()) {
                setGroups(p => [...p, newGroup.trim()]);
                setNewGroup('');
              }
            }} />
          <button style={s.addBtn} onClick={() => {
            if (newGroup.trim()) { setGroups(p => [...p, newGroup.trim()]); setNewGroup(''); }
          }}>
            <Plus size={14} /> Add
          </button>
        </div>
      </CollapsibleSection>

      {localError && (
        <div style={s.error}><AlertCircle size={16} /> {localError}</div>
      )}

      <div style={s.bottomBar}>
        <button style={s.generateBtn} onClick={handleGenerate} disabled={loading}>
          {loading
            ? <><RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> Generating...</>
            : <><Play size={16} /> Generate Timetable</>}
        </button>
        <button style={s.loadBtn} onClick={loadDefaults}>
          <RefreshCw size={14} /> Load Sample Data
        </button>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
