import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Home, BarChart2, BookOpen } from 'lucide-react';

const Layout = () => {
    return (
        <div className="layout" style={{ minHeight: '100vh', paddingBottom: '80px' }}>
            <header style={{
                padding: '1rem',
                textAlign: 'center',
                background: 'white',
                position: 'sticky',
                top: 0,
                zIndex: 10,
                boxShadow: 'var(--shadow-sm)'
            }}>
                <h1 style={{ fontSize: '1.25rem', color: 'var(--color-primary)' }}>Daily Declutter</h1>
            </header>

            <main className="container slide-up">
                <Outlet />
            </main>

            <nav style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'rgba(255,255,255,0.9)',
                backdropFilter: 'blur(10px)',
                borderTop: '1px solid rgba(0,0,0,0.05)',
                display: 'flex',
                justifyContent: 'space-around',
                padding: '1rem',
                zIndex: 100
            }}>
                <NavLink to="/" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'} style={navStyles}>
                    <Home size={24} />
                    <span style={{ fontSize: '0.75rem', marginTop: '4px' }}>Home</span>
                </NavLink>
                <NavLink to="/stats" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'} style={navStyles}>
                    <BarChart2 size={24} />
                    <span style={{ fontSize: '0.75rem', marginTop: '4px' }}>Stats</span>
                </NavLink>
                <NavLink to="/history" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'} style={navStyles}>
                    <BookOpen size={24} />
                    <span style={{ fontSize: '0.75rem', marginTop: '4px' }}>History</span>
                </NavLink>
            </nav>

            <style>{`
        .nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          color: var(--color-text-light);
          text-decoration: none;
          transition: var(--trans-default);
        }
        .nav-item.active {
          color: var(--color-primary);
          transform: translateY(-2px);
        }
      `}</style>
        </div>
    );
};

const navStyles = {
    // Inline styles handled by class above for simplicity in overrides
};

export default Layout;
