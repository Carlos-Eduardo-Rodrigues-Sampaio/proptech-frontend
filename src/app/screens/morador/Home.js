import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { chamadoService, formatDate, getStatusInfo } from '../../services/dataService';
import { StatusBadge, PrioridadeBadge, Spinner, Avatar } from '../../components/ui';
import { AlertCircle, Plus, User, ArrowRight, CheckCircle, Clock, FileText } from 'lucide-react';

export default function MoradorHome() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [chamados, setChamados] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chamadoService.listar({ moradorId: user?.id }).then(list => {
      setChamados(list);
      setLoading(false);
    });
  }, [user]);

  const abertos = chamados.filter(c => c.status === 'ABERTO').length;
  const andamento = chamados.filter(c => c.status === 'EM_ANDAMENTO').length;
  const concluidos = chamados.filter(c => c.status === 'CONCLUIDO').length;
  const recentes = chamados.slice(0, 3);

  const hora = new Date().getHours();
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';

  const menuItems = [
    { icon: User, label: 'Perfil', path: '/morador/perfil', color: 'var(--purple-main)', bg: 'var(--purple-pale)' },
    { icon: AlertCircle, label: 'Chamado', path: '/morador/chamados', color: '#1565c0', bg: '#e3f2fd' },
    { icon: Plus, label: 'Novo Chamado', path: '/morador/chamados/novo', color: '#1b5e20', bg: '#e8f5e9' },
    { icon: CheckCircle, label: 'Concluídos', path: '/morador/chamados?status=CONCLUIDO', color: '#1b5e20', bg: '#e8f5e9' },
    { icon: Clock, label: 'Em Andamento', path: '/morador/chamados?status=EM_ANDAMENTO', color: '#e65100', bg: '#fff3e0' },
    { icon: FileText, label: 'Histórico', path: '/morador/chamados', color: 'var(--text-secondary)', bg: 'var(--gray-bg)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header card */}
      <div style={{
        background: 'linear-gradient(135deg, var(--purple-dark) 0%, var(--purple-medium) 100%)',
        borderRadius: 'var(--radius-xl)', padding: '22px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: 'var(--shadow-lg)', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px' }}>{saudacao},</p>
          <h2 style={{ color: '#fff', fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-display)', marginTop: 2 }}>
            {user?.nome?.split(' ')[0]}!
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px', marginTop: 4 }}>
            Gestor de Manutenção de Condomínios
          </p>
        </div>
        <Avatar nome={user?.nome} size={56} style={{ border: '3px solid rgba(255,255,255,0.3)' }} />
      </div>

      {/* Quick stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {[
          { label: 'Abertos', value: abertos, color: '#e65100', bg: '#fff3e0' },
          { label: 'Andamento', value: andamento, color: '#1565c0', bg: '#e3f2fd' },
          { label: 'Concluídos', value: concluidos, color: '#1b5e20', bg: '#e8f5e9' },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 'var(--radius-xl)', padding: '16px', boxShadow: 'var(--shadow-sm)', textAlign: 'center' }}>
            <p style={{ fontSize: '26px', fontWeight: 800, color: s.color, fontFamily: 'var(--font-display)' }}>{s.value}</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, marginTop: 2 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Menu grid — fiel ao design do Figma */}
      <div>
        <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginBottom: 14 }}>Menu</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {menuItems.map(item => (
            <button key={item.path} onClick={() => navigate(item.path)} style={{
              background: 'var(--purple-card)', border: 'none', borderRadius: 18,
              aspectRatio: '1', cursor: 'pointer', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 8,
              transition: 'var(--transition)', boxShadow: 'var(--shadow-card)',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'var(--shadow-card)'; }}
            >
              <item.icon size={26} color="#fff" />
              <span style={{ color: '#fff', fontSize: '12px', fontWeight: 700, textAlign: 'center', lineHeight: 1.2 }}>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent */}
      <div style={{ background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
        <div style={{
          padding: '16px 20px', borderBottom: '1px solid var(--gray-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>Meus Chamados Recentes</h3>
          <button onClick={() => navigate('/morador/chamados')} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: 'var(--purple-main)',
            fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4
          }}>
            Ver todos <ArrowRight size={13} />
          </button>
        </div>

        {loading ? (
          <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>Carregando...</div>
        ) : recentes.length === 0 ? (
          <div style={{ padding: '32px 24px', textAlign: 'center' }}>
            <AlertCircle size={36} style={{ color: 'var(--purple-light)', opacity: 0.4, marginBottom: 12 }} />
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: 16 }}>Você não tem chamados ainda.</p>
            <button onClick={() => navigate('/morador/chamados/novo')} style={{
              background: 'var(--purple-main)', color: '#fff', border: 'none', borderRadius: 'var(--radius-lg)',
              padding: '10px 20px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-main)'
            }}>
              Abrir Chamado
            </button>
          </div>
        ) : recentes.map((c, i) => (
          <div key={c.id} onClick={() => navigate('/morador/chamados')}
            style={{
              padding: '13px 20px', display: 'flex', alignItems: 'center', gap: 12,
              borderBottom: i < recentes.length - 1 ? '1px solid var(--gray-light)' : 'none',
              cursor: 'pointer', transition: 'var(--transition)'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--purple-pale)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={{
              width: 36, height: 36, borderRadius: 'var(--radius-md)', background: getStatusInfo(c.status).bg,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <AlertCircle size={16} style={{ color: getStatusInfo(c.status).color }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {c.titulo}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 1 }}>{formatDate(c.criadoEm)}</p>
            </div>
            <StatusBadge status={c.status} />
          </div>
        ))}
      </div>
    </div>
  );
}
