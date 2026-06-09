import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { chamadoService, usuarioService, ordemServicoService, formatDate, getStatusInfo } from '../../services/dataService';
import { StatsCard, StatusBadge, PrioridadeBadge, Spinner, Avatar } from '../../components/ui';
import { AlertCircle, Users, ClipboardList, CheckCircle, Clock, TrendingUp, ArrowRight } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ chamados: [], usuarios: [], ordens: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [chamados, usuarios, ordens] = await Promise.all([
        chamadoService.listar(),
        usuarioService.listar(),
        ordemServicoService.listar()
      ]);
      setData({ chamados, usuarios, ordens });
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return <Spinner />;

  const abertos = data.chamados.filter(c => c.status === 'ABERTO').length;
  const andamento = data.chamados.filter(c => c.status === 'EM_ANDAMENTO').length;
  const concluidos = data.chamados.filter(c => c.status === 'CONCLUIDO').length;
  const moradores = data.usuarios.filter(u => u.role === 'MORADOR' && u.ativo).length;
  const recentes = data.chamados.slice(0, 5);

  const hora = new Date().getHours();
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Greeting */}
      <div style={{
        background: 'linear-gradient(135deg, var(--purple-dark) 0%, var(--purple-medium) 100%)',
        borderRadius: 'var(--radius-xl)', padding: '28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        boxShadow: 'var(--shadow-lg)', overflow: 'hidden', position: 'relative'
      }}>
        <div style={{
          position: 'absolute', top: -30, right: -30, width: 150, height: 150,
          borderRadius: '50%', background: 'rgba(255,255,255,0.06)'
        }} />
        <div style={{
          position: 'absolute', bottom: -40, right: 80, width: 100, height: 100,
          borderRadius: '50%', background: 'rgba(0,200,255,0.08)'
        }} />
        <div>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '14px', marginBottom: 4 }}>{saudacao},</p>
          <h2 style={{ color: '#fff', fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-display)', marginBottom: 8 }}>
            {user?.nome?.split(' ')[0]} 👋
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px' }}>
            Você tem <strong style={{ color: '#fff' }}>{abertos} chamado{abertos !== 1 ? 's' : ''}</strong> aguardando atenção hoje.
          </p>
        </div>
        <Avatar nome={user?.nome} size={64} style={{ border: '3px solid rgba(255,255,255,0.3)' }} />
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        <StatsCard label="Abertos" value={abertos} icon={AlertCircle} color="#e65100" bg="#fff3e0" />
        <StatsCard label="Em Andamento" value={andamento} icon={Clock} color="#1565c0" bg="#e3f2fd" />
        <StatsCard label="Concluídos" value={concluidos} icon={CheckCircle} color="#1b5e20" bg="#e8f5e9" />
        <StatsCard label="Moradores" value={moradores} icon={Users} color="var(--purple-main)" bg="var(--purple-pale)" />
      </div>

      {/* Recent chamados */}
      <div style={{ background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
        <div style={{
          padding: '18px 20px', borderBottom: '1px solid var(--gray-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 'var(--radius-md)', background: 'var(--purple-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={16} style={{ color: 'var(--purple-main)' }} />
            </div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              Chamados Recentes
            </h3>
          </div>
          <button onClick={() => navigate('/admin/chamados')} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: 'var(--purple-main)',
            fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4
          }}>
            Ver todos <ArrowRight size={14} />
          </button>
        </div>

        {recentes.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <AlertCircle size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
            <p>Nenhum chamado encontrado</p>
          </div>
        ) : (
          <div>
            {recentes.map((c, i) => (
              <div key={c.id} onClick={() => navigate(`/admin/chamados/${c.id}`)}
                style={{
                  padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14,
                  borderBottom: i < recentes.length - 1 ? '1px solid var(--gray-light)' : 'none',
                  cursor: 'pointer', transition: 'var(--transition)'
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--purple-pale)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{
                  width: 40, height: 40, borderRadius: 'var(--radius-md)', flexShrink: 0,
                  background: getStatusInfo(c.status).bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <AlertCircle size={18} style={{ color: getStatusInfo(c.status).color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.titulo}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 2 }}>
                    {formatDate(c.criadoEm)}
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <StatusBadge status={c.status} />
                  <PrioridadeBadge prioridade={c.prioridade} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        {[
          { label: 'Gerenciar Usuários', icon: Users, path: '/admin/usuarios', color: 'var(--purple-main)', bg: 'var(--purple-pale)' },
          { label: 'Ver Chamados', icon: AlertCircle, path: '/admin/chamados', color: '#1565c0', bg: '#e3f2fd' },
          { label: 'Ordens de Serviço', icon: ClipboardList, path: '/admin/ordens', color: '#1b5e20', bg: '#e8f5e9' },
        ].map(a => (
          <button key={a.path} onClick={() => navigate(a.path)} style={{
            background: '#fff', border: 'none', borderRadius: 'var(--radius-xl)',
            padding: '20px', cursor: 'pointer', textAlign: 'left',
            boxShadow: 'var(--shadow-md)', transition: 'var(--transition)',
            display: 'flex', alignItems: 'center', gap: 12
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
          >
            <div style={{ width: 42, height: 42, borderRadius: 'var(--radius-md)', background: a.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <a.icon size={20} style={{ color: a.color }} />
            </div>
            <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>{a.label}</span>
            <ArrowRight size={16} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
          </button>
        ))}
      </div>
    </div>
  );
}
