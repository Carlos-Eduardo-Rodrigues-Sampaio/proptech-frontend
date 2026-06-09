import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui';
import {
  Home, Users, AlertCircle, ClipboardList, LogOut,
  Menu, X, Building2, User, ChevronRight, Bell
} from 'lucide-react';

function NavItem({ icon: Icon, label, to, active, onClick, badge }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, width: '100%',
        padding: '11px 16px', borderRadius: 'var(--radius-lg)', border: 'none',
        background: active ? 'rgba(255,255,255,0.18)' : 'transparent',
        color: active ? '#fff' : 'rgba(255,255,255,0.65)',
        cursor: 'pointer', transition: 'var(--transition)',
        fontFamily: 'var(--font-main)', fontSize: '14px', fontWeight: active ? 700 : 500,
        textAlign: 'left',
      }}
      onMouseEnter={e => !active && (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
      onMouseLeave={e => !active && (e.currentTarget.style.background = 'transparent')}
    >
      <Icon size={18} />
      <span style={{ flex: 1 }}>{label}</span>
      {badge > 0 && (
        <span style={{
          background: '#ff3b30', color: '#fff', borderRadius: 'var(--radius-full)',
          fontSize: '11px', fontWeight: 700, padding: '1px 7px', minWidth: 20, textAlign: 'center'
        }}>{badge}</span>
      )}
      {active && <ChevronRight size={14} />}
    </button>
  );
}

export default function Layout({ children }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const adminNav = [
    { icon: Home, label: 'Dashboard', path: '/admin' },
    { icon: Users, label: 'Usuários', path: '/admin/usuarios' },
    { icon: AlertCircle, label: 'Chamados', path: '/admin/chamados' },
    { icon: ClipboardList, label: 'Ordens de Serviço', path: '/admin/ordens' },
    { icon: Building2, label: 'Condomínios', path: '/admin/condominios' },
    { icon: User, label: 'Meu Perfil', path: '/admin/perfil' },
  ];

  const moradorNav = [
    { icon: Home, label: 'Início', path: '/morador' },
    { icon: AlertCircle, label: 'Meus Chamados', path: '/morador/chamados' },
    { icon: User, label: 'Meu Perfil', path: '/morador/perfil' },
  ];

  const navItems = isAdmin ? adminNav : moradorNav;
  const isActive = (path) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path + '/'));

  const handleLogout = () => { logout(); navigate('/login'); };

  const sidebarContent = (
    <div style={{
      width: 240, height: '100%', background: 'linear-gradient(180deg, var(--purple-dark) 0%, var(--purple-main) 100%)',
      display: 'flex', flexDirection: 'column', padding: '0 12px'
    }}>
      {/* Logo */}
      <div style={{ padding: '24px 8px 20px', borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase' }}>Gestor de</p>
            <h1 style={{ fontSize: '22px', fontFamily: 'var(--font-display)', fontWeight: 700, color: '#fff', lineHeight: 1.1 }}>
              Prop<span style={{ color: 'var(--cyan-accent)' }}>Tech</span>
            </h1>
          </div>
          <button onClick={() => setSidebarOpen(false)} style={{ display: 'none', background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }} className="mobile-close">
            <X size={20} />
          </button>
        </div>
      </div>

      {/* User info */}
      <div style={{ padding: '16px 8px', borderBottom: '1px solid rgba(255,255,255,0.12)', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar nome={user?.nome} size={38} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.nome}</p>
            <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.85)', padding: '1px 7px', borderRadius: 'var(--radius-full)', fontWeight: 600 }}>
              {isAdmin ? 'Síndico' : 'Morador'}
            </span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, paddingTop: 4 }}>
        {navItems.map(item => (
          <NavItem key={item.path} icon={item.icon} label={item.label}
            active={isActive(item.path)} onClick={() => { navigate(item.path); setSidebarOpen(false); }} />
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: '12px 0 20px' }}>
        <NavItem icon={LogOut} label="Sair" onClick={handleLogout} />
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Desktop sidebar */}
      <div style={{ flexShrink: 0, display: 'flex' }} className="desktop-sidebar">
        {sidebarContent}
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex' }}>
          <div style={{ background: 'rgba(0,0,0,0.5)', flex: 1 }} onClick={() => setSidebarOpen(false)} />
          <div style={{ position: 'fixed', left: 0, top: 0, bottom: 0 }}>{sidebarContent}</div>
        </div>
      )}

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* Top bar (mobile) */}
        <header style={{
          background: '#fff', borderBottom: '1px solid var(--gray-light)',
          padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12,
          boxShadow: 'var(--shadow-sm)'
        }}>
          <button onClick={() => setSidebarOpen(true)} style={{
            background: 'transparent', border: 'none', cursor: 'pointer',
            color: 'var(--purple-main)', padding: 4, borderRadius: 'var(--radius-sm)'
          }}>
            <Menu size={22} />
          </button>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              Prop<span style={{ color: 'var(--purple-main)' }}>Tech</span>
            </h2>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Manutenção de Condomínios</p>
          </div>
          <button style={{ background: 'var(--purple-pale)', border: 'none', cursor: 'pointer', padding: 8, borderRadius: 'var(--radius-md)', color: 'var(--purple-main)' }}>
            <Bell size={18} />
          </button>
          <Avatar nome={user?.nome} size={34} />
        </header>

        {/* Page */}
        <main style={{ flex: 1, overflowY: 'auto', background: 'var(--gray-bg)', padding: '24px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', animation: 'fadeIn 0.3s ease' }}>
            {children}
          </div>
        </main>
      </div>

      <style>{`
        @media (min-width: 769px) {
          .desktop-sidebar { display: flex !important; }
        }
        @media (max-width: 768px) {
          .desktop-sidebar { display: none !important; }
        }
      `}</style>
    </div>
  );
}
