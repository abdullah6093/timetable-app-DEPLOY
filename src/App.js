import React from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { Calendar, Settings, BarChart2, BookOpen, Home } from 'lucide-react';
import HomePage from './pages/HomePage';
import ConfigurePage from './pages/ConfigurePage';
import TimetablePage from './pages/TimetablePage';
import AlgorithmPage from './pages/AlgorithmPage';
import { TimetableProvider } from './context/TimetableContext';

const navItems = [
  { to: '/', icon: Home, label: 'Home', end: true },
  { to: '/configure', icon: Settings, label: 'Configure' },
  { to: '/timetable', icon: Calendar, label: 'Timetable' },
  { to: '/algorithm', icon: BarChart2, label: 'Algorithm' },
];

const styles = {
  layout: { display: 'flex', minHeight: '100vh' },
  sidebar: {
    width: 220,
    background: 'var(--bg2)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0, left: 0, bottom: 0,
    zIndex: 100,
  },
  logo: {
    padding: '24px 20px 20px',
    borderBottom: '1px solid var(--border)',
  },
  logoTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: 'var(--text)',
    letterSpacing: '-0.3px',
  },
  logoSub: {
    fontSize: 11,
    color: 'var(--text3)',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
  },
  nav: { padding: '12px 10px', flex: 1 },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '9px 12px',
    borderRadius: 'var(--radius)',
    textDecoration: 'none',
    color: 'var(--text2)',
    fontSize: 14,
    fontWeight: 500,
    marginBottom: 2,
    transition: 'all 0.15s',
  },
  footer: {
    padding: '16px 20px',
    borderTop: '1px solid var(--border)',
    fontSize: 11,
    color: 'var(--text3)',
  },
  main: {
    marginLeft: 220,
    flex: 1,
    minHeight: '100vh',
  },
};

export default function App() {
  return (
    <TimetableProvider>
      <BrowserRouter>
        <div style={styles.layout}>
          <aside style={styles.sidebar}>
            <div style={styles.logo}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 32, height: 32, background: 'var(--accent2)',
                  borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Calendar size={16} color="#fff" />
                </div>
                <div>
                  <div style={styles.logoTitle}>AutoSchedule</div>
                  <div style={styles.logoSub}>CS-251 DAA Project</div>
                </div>
              </div>
            </div>

            <nav style={styles.nav}>
              {navItems.map(({ to, icon: Icon, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  style={({ isActive }) => ({
                    ...styles.navLink,
                    background: isActive ? 'rgba(68,147,248,0.1)' : 'transparent',
                    color: isActive ? 'var(--accent)' : 'var(--text2)',
                  })}
                >
                  <Icon size={16} />
                  {label}
                </NavLink>
              ))}
            </nav>

            <div style={styles.footer}>
              <div style={{ fontWeight: 600, color: 'var(--text2)', marginBottom: 4 }}>Team Members</div>
              <div>Abdullah Ahmed · 503939</div>
              <div>Abdul Basit · 534531</div>
              <div>Farhan Sajid · 504286</div>
            </div>
          </aside>

          <main style={styles.main}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/configure" element={<ConfigurePage />} />
              <Route path="/timetable" element={<TimetablePage />} />
              <Route path="/algorithm" element={<AlgorithmPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </TimetableProvider>
  );
}
