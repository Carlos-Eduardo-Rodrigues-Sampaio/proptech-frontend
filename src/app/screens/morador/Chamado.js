import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  chamadoService, TIPOS_CHAMADO, PRIORIDADES, STATUS_CHAMADO,
  formatDate, getStatusInfo, getTipoLabel
} from '../../services/dataService';
import { Button, Select, Textarea, Modal, StatusBadge, PrioridadeBadge, Input, Spinner, EmptyState, Toast, ConfirmDialog } from '../../components/ui';
import { AlertCircle, Plus, Filter, Eye, Trash2, Clock, RefreshCw } from 'lucide-react';

function NovoChamadoForm({ onSave, onClose, loading }) {
  const [form, setForm] = useState({ titulo: '', descricao: '', tipo: '', prioridade: 'MEDIA' });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.titulo.trim()) e.titulo = 'Informe o título';
    if (!form.descricao.trim()) e.descricao = 'Descreva o problema';
    if (!form.tipo) e.tipo = 'Selecione o tipo';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Input label="Título do chamado" value={form.titulo} onChange={e => set('titulo', e.target.value)}
        error={errors.titulo} placeholder="Ex: Vazamento na cozinha..." />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Select label="Tipo do problema" options={TIPOS_CHAMADO} value={form.tipo}
          onChange={e => set('tipo', e.target.value)} error={errors.tipo} />
        <Select label="Prioridade" options={PRIORIDADES} value={form.prioridade}
          onChange={e => set('prioridade', e.target.value)} />
      </div>
      <Textarea label="Descrição detalhada" value={form.descricao} onChange={e => set('descricao', e.target.value)}
        error={errors.descricao} rows={4} placeholder="Descreva o problema com o máximo de detalhes possível..." />
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid var(--gray-light)' }}>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button variant="primary" onClick={() => validate() && onSave(form)} loading={loading} icon={Plus}>
          Abrir Chamado
        </Button>
      </div>
    </div>
  );
}

function ChamadoCard({ chamado, onView, onDelete }) {
  const info = getStatusInfo(chamado.status);
  return (
    <div style={{
      background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)',
      overflow: 'hidden', transition: 'var(--transition-slow)'
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
    >
      <div style={{ height: 4, background: info.color }} />
      <div style={{ padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
          <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.3 }}>{chamado.titulo}</h3>
          <StatusBadge status={chamado.status} />
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 12, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {chamado.descricao}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <PrioridadeBadge prioridade={chamado.prioridade} />
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', background: 'var(--gray-bg)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
            {getTipoLabel(chamado.tipo)}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={12} /> {formatDate(chamado.criadoEm)}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <Button size="sm" variant="secondary" icon={Eye} onClick={() => onView(chamado)}>Detalhes</Button>
            {chamado.status === 'ABERTO' && (
              <Button size="sm" variant="danger" icon={Trash2} onClick={() => onDelete(chamado)} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChamadoDetailModal({ chamado, open, onClose }) {
  if (!chamado) return null;
  return (
    <Modal open={open} onClose={onClose} title={`Chamado #${chamado.id}`} size="md">
      <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>{chamado.titulo}</h3>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{chamado.descricao}</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            { label: 'Status', value: <StatusBadge status={chamado.status} /> },
            { label: 'Prioridade', value: <PrioridadeBadge prioridade={chamado.prioridade} /> },
            { label: 'Tipo', value: getTipoLabel(chamado.tipo) },
            { label: 'Aberto em', value: formatDate(chamado.criadoEm) },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: 'var(--gray-bg)', borderRadius: 'var(--radius-md)', padding: '10px 12px' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>{label}</p>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Historico */}
        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10 }}>
            <RefreshCw size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />Histórico de Status
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...chamado.historico].reverse().map((h, i) => {
              const info = getStatusInfo(h.status);
              return (
                <div key={i} style={{ display: 'flex', gap: 10, padding: '10px', background: info.bg + '55', borderRadius: 'var(--radius-md)', borderLeft: `3px solid ${info.color}` }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <StatusBadge status={h.status} />
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{formatDate(h.data)}</span>
                    </div>
                    {h.obs && <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{h.obs}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function MoradorChamados() {
  const { user } = useAuth();
  const location = useLocation();
  const [chamados, setChamados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalNovo, setModalNovo] = useState(false);
  const [viewChamado, setViewChamado] = useState(null);
  const [deleteChamado, setDeleteChamado] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message: msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  // Check route for new chamado
  useEffect(() => {
    if (location.pathname.endsWith('/novo')) setModalNovo(true);
  }, [location.pathname]);

  const load = async () => {
    const list = await chamadoService.listar({ moradorId: user?.id });
    setChamados(list);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user]);

  const filtered = chamados.filter(c => !filterStatus || c.status === filterStatus);

  const handleCreate = async (dados) => {
    setSaving(true);
    try {
      await chamadoService.criar({ ...dados, moradorId: user.id, condominioId: user.condominioId || 1 });
      await load();
      setModalNovo(false);
      toast('Chamado aberto com sucesso!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await chamadoService.deletar(deleteChamado.id);
      await load();
      setDeleteChamado(null);
      toast('Chamado cancelado.');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Toast toasts={toasts} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>Meus Chamados</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: 2 }}>{filtered.length} chamado{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <Button icon={Plus} onClick={() => setModalNovo(true)}>Novo Chamado</Button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
        <button onClick={() => setFilterStatus('')} style={{
          padding: '7px 16px', borderRadius: 'var(--radius-full)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-main)',
          background: !filterStatus ? 'var(--purple-main)' : '#fff',
          color: !filterStatus ? '#fff' : 'var(--text-secondary)',
          fontWeight: 700, fontSize: '13px', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-sm)'
        }}>
          Todos ({chamados.length})
        </button>
        {STATUS_CHAMADO.map(s => {
          const count = chamados.filter(c => c.status === s.value).length;
          const active = filterStatus === s.value;
          return (
            <button key={s.value} onClick={() => setFilterStatus(s.value === filterStatus ? '' : s.value)} style={{
              padding: '7px 16px', borderRadius: 'var(--radius-full)', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-main)',
              background: active ? s.color : '#fff', color: active ? '#fff' : 'var(--text-secondary)',
              fontWeight: 700, fontSize: '13px', whiteSpace: 'nowrap', boxShadow: 'var(--shadow-sm)',
              transition: 'var(--transition)'
            }}>
              {s.label} ({count})
            </button>
          );
        })}
      </div>

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <EmptyState icon={AlertCircle} title={filterStatus ? 'Nenhum chamado com esse status' : 'Você não tem chamados'}
          description={!filterStatus ? 'Abra um chamado para reportar problemas no seu condomínio.' : undefined}
          action={!filterStatus && <Button icon={Plus} onClick={() => setModalNovo(true)}>Abrir Chamado</Button>}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {filtered.map(c => (
            <ChamadoCard key={c.id} chamado={c} onView={setViewChamado} onDelete={setDeleteChamado} />
          ))}
        </div>
      )}

      <Modal open={modalNovo} onClose={() => setModalNovo(false)} title="Abrir Novo Chamado">
        <NovoChamadoForm onSave={handleCreate} onClose={() => setModalNovo(false)} loading={saving} />
      </Modal>

      <ChamadoDetailModal chamado={viewChamado} open={!!viewChamado} onClose={() => setViewChamado(null)} />

      <ConfirmDialog open={!!deleteChamado} onClose={() => setDeleteChamado(null)} onConfirm={handleDelete}
        loading={saving} title="Cancelar Chamado" message={`Deseja cancelar o chamado "${deleteChamado?.titulo}"?`} />
    </div>
  );
}
