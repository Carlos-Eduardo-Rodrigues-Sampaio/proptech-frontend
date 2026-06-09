import React, { useState, useEffect, useCallback } from 'react';
import {
  ordemServicoService, chamadoService, formatDate, getStatusInfo, getTipoLabel
} from '../../services/dataService';
import { Button, Input, Select, Textarea, Modal, ConfirmDialog, StatusBadge, Spinner, EmptyState, Toast } from '../../components/ui';
import { ClipboardList, Plus, Eye, Edit2, Trash2, Search } from 'lucide-react';

const OS_STATUS = [
  { value: 'PENDENTE', label: 'Pendente' },
  { value: 'EM_EXECUCAO', label: 'Em Execução' },
  { value: 'CONCLUIDA', label: 'Concluída' },
  { value: 'CANCELADA', label: 'Cancelada' },
];

function OSStatusBadge({ status }) {
  const map = {
    PENDENTE: { bg: '#fff3e0', color: '#e65100' },
    EM_EXECUCAO: { bg: '#e3f2fd', color: '#1565c0' },
    CONCLUIDA: { bg: '#e8f5e9', color: '#1b5e20' },
    CANCELADA: { bg: '#fce4ec', color: '#880e4f' },
  };
  const s = map[status] || map.PENDENTE;
  const labels = { PENDENTE: 'Pendente', EM_EXECUCAO: 'Em Execução', CONCLUIDA: 'Concluída', CANCELADA: 'Cancelada' };
  return (
    <span style={{ padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: 700, background: s.bg, color: s.color }}>
      {labels[status]}
    </span>
  );
}

function OSForm({ initial, chamados, onSave, onClose, loading }) {
  const isEdit = !!initial?.id;
  const [form, setForm] = useState({
    chamadoId: initial?.chamadoId || '',
    descricao: initial?.descricao || '',
    responsavel: initial?.responsavel || '',
    status: initial?.status || 'PENDENTE',
    previsaoConclusao: initial?.previsaoConclusao || '',
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.chamadoId) e.chamadoId = 'Selecione o chamado';
    if (!form.descricao.trim()) e.descricao = 'Obrigatório';
    if (!form.responsavel.trim()) e.responsavel = 'Obrigatório';
    if (!form.previsaoConclusao) e.previsaoConclusao = 'Obrigatório';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave({ ...form, chamadoId: parseInt(form.chamadoId) });
  };

  const chamadosAbertos = chamados.filter(c => !isEdit ? (c.status === 'ABERTO' || c.status === 'EM_ANDAMENTO') : true);

  return (
    <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Select label="Chamado vinculado" options={chamadosAbertos.map(c => ({ value: c.id, label: `#${c.id} - ${c.titulo}` }))}
        value={form.chamadoId} onChange={e => set('chamadoId', e.target.value)} error={errors.chamadoId}
        disabled={isEdit}
      />
      <Textarea label="Descrição do serviço" value={form.descricao} onChange={e => set('descricao', e.target.value)} error={errors.descricao} rows={3} placeholder="Descreva o serviço a ser realizado..." />
      <Input label="Responsável" value={form.responsavel} onChange={e => set('responsavel', e.target.value)} error={errors.responsavel} placeholder="Nome do técnico ou empresa" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Input label="Previsão de Conclusão" type="date" value={form.previsaoConclusao} onChange={e => set('previsaoConclusao', e.target.value)} error={errors.previsaoConclusao} />
        {isEdit && <Select label="Status" options={OS_STATUS} value={form.status} onChange={e => set('status', e.target.value)} />}
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid var(--gray-light)' }}>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button variant="primary" onClick={handleSubmit} loading={loading}>
          {isEdit ? 'Salvar' : 'Criar OS'}
        </Button>
      </div>
    </div>
  );
}

export default function AdminOrdens() {
  const [ordens, setOrdens] = useState([]);
  const [chamados, setChamados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message: msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const load = useCallback(async () => {
    const [o, c] = await Promise.all([ordemServicoService.listar(), chamadoService.listar()]);
    setOrdens(o);
    setChamados(c);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = ordens.filter(o => {
    const chamado = chamados.find(c => c.id === o.chamadoId);
    return !search || o.responsavel.toLowerCase().includes(search.toLowerCase()) || chamado?.titulo.toLowerCase().includes(search.toLowerCase());
  });

  const handleCreate = async (dados) => {
    setSaving(true);
    try {
      await ordemServicoService.criar(dados);
      await load();
      setModal(null);
      toast('Ordem de serviço criada!');
    } catch (err) { toast(err.message, 'error'); } finally { setSaving(false); }
  };

  const handleEdit = async (dados) => {
    setSaving(true);
    try {
      await ordemServicoService.atualizar(editTarget.id, dados);
      await load();
      setModal(null);
      setEditTarget(null);
      toast('OS atualizada!');
    } catch (err) { toast(err.message, 'error'); } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await ordemServicoService.deletar(deleteTarget.id);
      await load();
      setDeleteTarget(null);
      toast('OS removida.');
    } catch (err) { toast(err.message, 'error'); } finally { setSaving(false); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Toast toasts={toasts} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>Ordens de Serviço</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: 2 }}>{filtered.length} OS encontrada{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <Button icon={Plus} onClick={() => { setEditTarget(null); setModal('criar'); }}>Nova OS</Button>
      </div>

      <div style={{ position: 'relative', maxWidth: 400 }}>
        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por responsável ou chamado..."
          style={{ width: '100%', padding: '10px 14px 10px 38px', border: '2px solid var(--gray-border)', borderRadius: 'var(--radius-md)', fontSize: '14px', background: '#fff', outline: 'none' }}
          onFocus={e => e.target.style.borderColor = 'var(--purple-main)'}
          onBlur={e => e.target.style.borderColor = 'var(--gray-border)'}
        />
      </div>

      {loading ? <Spinner /> : (
        <div style={{ background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
          {filtered.length === 0 ? (
            <EmptyState icon={ClipboardList} title="Nenhuma OS encontrada" action={<Button icon={Plus} onClick={() => setModal('criar')}>Criar primeira OS</Button>} />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--gray-bg)' }}>
                    {['OS', 'Chamado', 'Responsável', 'Previsão', 'Status', 'Ações'].map(col => (
                      <th key={col} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(o => {
                    const chamado = chamados.find(c => c.id === o.chamadoId);
                    return (
                      <tr key={o.id} onMouseEnter={e => e.currentTarget.style.background = '#fafafa'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)', fontWeight: 700, color: 'var(--purple-main)', fontSize: '14px' }}>#{o.id}</td>
                        <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)', fontSize: '13px', color: 'var(--text-primary)', maxWidth: 200 }}>
                          {chamado ? <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{chamado.titulo}</span> : '-'}
                        </td>
                        <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)', fontSize: '13px', color: 'var(--text-secondary)' }}>{o.responsavel}</td>
                        <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)', fontSize: '13px', color: 'var(--text-muted)' }}>
                          {o.previsaoConclusao ? new Date(o.previsaoConclusao + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}
                        </td>
                        <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)' }}><OSStatusBadge status={o.status} /></td>
                        <td style={{ padding: '13px 16px', borderTop: '1px solid var(--gray-light)' }}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <Button size="sm" variant="ghost" icon={Edit2} onClick={() => { setEditTarget(o); setModal('editar'); }}>Editar</Button>
                            <Button size="sm" variant="danger" icon={Trash2} onClick={() => setDeleteTarget(o)} />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Modal open={modal !== null} onClose={() => { setModal(null); setEditTarget(null); }}
        title={modal === 'editar' ? 'Editar OS' : 'Nova Ordem de Serviço'} size="md">
        <OSForm initial={editTarget} chamados={chamados}
          onSave={modal === 'editar' ? handleEdit : handleCreate}
          onClose={() => { setModal(null); setEditTarget(null); }} loading={saving} />
      </Modal>

      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        loading={saving} title="Excluir Ordem de Serviço" message={`Deseja excluir a OS #${deleteTarget?.id}?`} />
    </div>
  );
}
