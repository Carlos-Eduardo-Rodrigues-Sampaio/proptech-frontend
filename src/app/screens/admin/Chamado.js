
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  chamadoService, usuarioService, STATUS_CHAMADO, TIPOS_CHAMADO, PRIORIDADES,
  formatDate, getStatusInfo, getTipoLabel
} from '../../services/dataService';
import { Button, Select, Modal, ConfirmDialog, StatusBadge, PrioridadeBadge, Spinner, EmptyState, Toast, Textarea } from '../../components/ui';
import { AlertCircle, Search, Filter, Eye, Trash2, ClipboardList, RefreshCw, Clock, CheckCircle } from 'lucide-react';

function ChamadoRow({ chamado, usuario, onClick, onDelete }) {
  return (
    <tr onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
      <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)' }}>
        <p style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', marginBottom: 2 }}>{chamado.titulo}</p>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{getTipoLabel(chamado.tipo)}</p>
      </td>
      <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)', fontSize: '13px', color: 'var(--text-secondary)' }}>
        {usuario?.nome || `#${chamado.moradorId}`}
      </td>
      <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)' }}>
        <StatusBadge status={chamado.status} />
      </td>
      <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)' }}>
        <PrioridadeBadge prioridade={chamado.prioridade} />
      </td>
      <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)', fontSize: '12px', color: 'var(--text-muted)' }}>
        {formatDate(chamado.criadoEm)}
      </td>
      <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <Button size="sm" variant="secondary" icon={Eye} onClick={() => onClick(chamado)}>Ver</Button>
          <Button size="sm" variant="danger" icon={Trash2} onClick={() => onDelete(chamado)} />
        </div>
      </td>
    </tr>
  );
}

function ChamadoDetailModal({ chamado, usuarios, open, onClose, onStatusUpdate }) {
  const [novoStatus, setNovoStatus] = useState('');
  const [obs, setObs] = useState('');
  const [saving, setSaving] = useState(false);
  const usuario = usuarios.find(u => u.id === chamado?.moradorId);

  const handleUpdateStatus = async () => {
    if (!novoStatus) return;
    setSaving(true);
    await onStatusUpdate(chamado.id, novoStatus, obs);
    setNovoStatus('');
    setObs('');
    setSaving(false);
  };

  if (!chamado) return null;

  const statusOpts = STATUS_CHAMADO.filter(s => s.value !== chamado.status);

  return (
    <Modal open={open} onClose={onClose} title={`Chamado #${chamado.id}`} size="lg">
      <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Info */}
        <div>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 }}>{chamado.titulo}</h3>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{chamado.descricao}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            { label: 'Status', value: <StatusBadge status={chamado.status} /> },
            { label: 'Prioridade', value: <PrioridadeBadge prioridade={chamado.prioridade} /> },
            { label: 'Tipo', value: getTipoLabel(chamado.tipo) },
            { label: 'Morador', value: usuario?.nome || '-' },
            { label: 'Aberto em', value: formatDate(chamado.criadoEm) },
            { label: 'Atualizado em', value: formatDate(chamado.atualizadoEm) },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: 'var(--gray-bg)', borderRadius: 'var(--radius-md)', padding: '12px' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 4 }}>{label}</p>
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Histórico */}
        <div>
          <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>Histórico</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[...chamado.historico].reverse().map((h, i) => {
              const info = getStatusInfo(h.status);
              return (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: info.color, marginTop: 5, flexShrink: 0 }} />
                  <div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <StatusBadge status={h.status} />
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{formatDate(h.data)}</span>
                    </div>
                    {h.obs && <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: 4 }}>{h.obs}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Atualizar Status */}
        {chamado.status !== 'CONCLUIDO' && chamado.status !== 'CANCELADO' && (
          <div style={{ background: 'var(--purple-pale)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--purple-main)', marginBottom: 12 }}>Atualizar Status</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Select label="Novo status" options={statusOpts} value={novoStatus} onChange={e => setNovoStatus(e.target.value)} />
              <Textarea label="Observação" value={obs} onChange={e => setObs(e.target.value)} rows={2} placeholder="Descreva o que foi feito..." />
              <Button variant="primary" onClick={handleUpdateStatus} loading={saving} disabled={!novoStatus} icon={RefreshCw}>
                Atualizar Status
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default function AdminChamados() {
  const [chamados, setChamados] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterTipo, setFilterTipo] = useState('');
  const [viewChamado, setViewChamado] = useState(null);
  const [deleteChamado, setDeleteChamado] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message: msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const load = useCallback(async () => {
    const [c, u] = await Promise.all([chamadoService.listar(), usuarioService.listar()]);
    setChamados(c);
    setUsuarios(u);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = chamados.filter(c => {
    const u = usuarios.find(x => x.id === c.moradorId);
    const matchSearch = !search || c.titulo.toLowerCase().includes(search.toLowerCase()) || u?.nome.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || c.status === filterStatus;
    const matchTipo = !filterTipo || c.tipo === filterTipo;
    return matchSearch && matchStatus && matchTipo;
  });

  const handleStatusUpdate = async (id, status, obs) => {
    try {
      const updated = await chamadoService.atualizarStatus(id, status, obs);
      setChamados(prev => prev.map(c => c.id === id ? updated : c));
      setViewChamado(updated);
      toast('Status atualizado!');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await chamadoService.deletar(deleteChamado.id);
      await load();
      setDeleteChamado(null);
      setViewChamado(null);
      toast('Chamado removido.');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const statusCounts = STATUS_CHAMADO.map(s => ({
    ...s, count: chamados.filter(c => c.status === s.value).length
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Toast toasts={toasts} />

      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
          Chamados
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: 2 }}>
          {filtered.length} chamado{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Status summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
        {statusCounts.map(s => (
          <button key={s.value} onClick={() => setFilterStatus(filterStatus === s.value ? '' : s.value)}
            style={{
              background: filterStatus === s.value ? s.bg : '#fff',
              border: `2px solid ${filterStatus === s.value ? s.color : 'var(--gray-border)'}`,
              borderRadius: 'var(--radius-lg)', padding: '12px',
              cursor: 'pointer', textAlign: 'center', transition: 'var(--transition)'
            }}>
            <p style={{ fontSize: '22px', fontWeight: 800, color: s.color, fontFamily: 'var(--font-display)' }}>{s.count}</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>{s.label}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por título ou morador..."
            style={{ width: '100%', padding: '10px 14px 10px 38px', border: '2px solid var(--gray-border)', borderRadius: 'var(--radius-md)', fontSize: '14px', background: '#fff', outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'var(--purple-main)'}
            onBlur={e => e.target.style.borderColor = 'var(--gray-border)'}
          />
        </div>
        <select value={filterTipo} onChange={e => setFilterTipo(e.target.value)} style={{
          padding: '10px 14px', border: '2px solid var(--gray-border)', borderRadius: 'var(--radius-md)',
          fontSize: '14px', background: '#fff', cursor: 'pointer', outline: 'none'
        }}>
          <option value="">Todos os tipos</option>
          {TIPOS_CHAMADO.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? <Spinner /> : (
        <div style={{ background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
          {filtered.length === 0 ? (
            <EmptyState icon={AlertCircle} title="Nenhum chamado encontrado" description="Tente ajustar os filtros." />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--gray-bg)' }}>
                    {['Chamado', 'Morador', 'Status', 'Prioridade', 'Data', 'Ações'].map(col => (
                      <th key={col} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(c => (
                    <ChamadoRow key={c.id} chamado={c}
                      usuario={usuarios.find(u => u.id === c.moradorId)}
                      onClick={setViewChamado}
                      onDelete={setDeleteChamado}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <ChamadoDetailModal
        chamado={viewChamado} usuarios={usuarios}
        open={!!viewChamado} onClose={() => setViewChamado(null)}
        onStatusUpdate={handleStatusUpdate}
      />

      <ConfirmDialog open={!!deleteChamado} onClose={() => setDeleteChamado(null)} onConfirm={handleDelete}
        loading={saving} title="Excluir Chamado"
        message={`Deseja excluir o chamado "${deleteChamado?.titulo}"?`} />
    </div>
  );
}
