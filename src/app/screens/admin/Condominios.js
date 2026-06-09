import React, { useState, useEffect } from 'react';
import { Button, Input, Modal, ConfirmDialog, Spinner, EmptyState, Toast } from '../../components/ui';
import { Building2, Plus, Edit2, Trash2 } from 'lucide-react';

const STORAGE_KEY = 'proptech_data';
function getCondominios() {
  try {
    const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return d.condominios || [];
  } catch { return []; }
}
function saveCondominio(cond) {
  const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  d.condominios = d.condominios || [];
  const idx = d.condominios.findIndex(c => c.id === cond.id);
  if (idx >= 0) d.condominios[idx] = cond;
  else d.condominios.push(cond);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
}
function deleteCondominio(id) {
  const d = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  d.condominios = (d.condominios || []).filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
}

function CondForm({ initial, onSave, onClose, loading }) {
  const [form, setForm] = useState({ nome: initial?.nome || '', cnpj: initial?.cnpj || '', endereco: initial?.endereco || '', status: initial?.status || 'ATIVO' });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const validate = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Obrigatório';
    if (!form.cnpj.trim()) e.cnpj = 'Obrigatório';
    if (!form.endereco.trim()) e.endereco = 'Obrigatório';
    setErrors(e); return Object.keys(e).length === 0;
  };
  return (
    <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Input label="Nome do Condomínio" value={form.nome} onChange={e => set('nome', e.target.value)} error={errors.nome} placeholder="Ex: Residencial Jardim das Flores" />
      <Input label="CNPJ" value={form.cnpj} onChange={e => set('cnpj', e.target.value)} error={errors.cnpj} placeholder="00.000.000/0001-00" />
      <Input label="Endereço" value={form.endereco} onChange={e => set('endereco', e.target.value)} error={errors.endereco} placeholder="Rua, número, bairro, cidade - UF" />
      <div>
        <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Status</label>
        <select value={form.status} onChange={e => set('status', e.target.value)} style={{ width: '100%', padding: '11px 14px', border: '2px solid var(--gray-border)', borderRadius: 'var(--radius-md)', fontSize: '14px', background: '#fff' }}>
          <option value="ATIVO">Ativo</option>
          <option value="INATIVO">Inativo</option>
        </select>
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid var(--gray-light)' }}>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button variant="primary" onClick={() => validate() && onSave(form)} loading={loading}>
          {initial?.id ? 'Salvar' : 'Criar'}
        </Button>
      </div>
    </div>
  );
}

export default function AdminCondominios() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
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

  const load = () => {
    setList(getCondominios());
    setLoading(false);
  };

  useEffect(() => { setTimeout(load, 200); }, []);

  const handleSave = (dados) => {
    setSaving(true);
    setTimeout(() => {
      const cond = editTarget
        ? { ...editTarget, ...dados }
        : { ...dados, id: Date.now(), criadoEm: new Date().toISOString() };
      saveCondominio(cond);
      load();
      setModal(null);
      setEditTarget(null);
      toast(editTarget ? 'Condomínio atualizado!' : 'Condomínio criado!');
      setSaving(false);
    }, 400);
  };

  const handleDelete = () => {
    setSaving(true);
    setTimeout(() => {
      deleteCondominio(deleteTarget.id);
      load();
      setDeleteTarget(null);
      toast('Condomínio removido.');
      setSaving(false);
    }, 300);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Toast toasts={toasts} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>Condomínios</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: 2 }}>{list.length} condomínio{list.length !== 1 ? 's' : ''}</p>
        </div>
        <Button icon={Plus} onClick={() => { setEditTarget(null); setModal('criar'); }}>Novo Condomínio</Button>
      </div>

      {loading ? <Spinner /> : list.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)' }}>
          <EmptyState icon={Building2} title="Nenhum condomínio cadastrado" action={<Button icon={Plus} onClick={() => setModal('criar')}>Cadastrar</Button>} />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {list.map(c => (
            <div key={c.id} style={{ background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', padding: '20px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-lg)', background: 'var(--purple-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Building2 size={22} style={{ color: 'var(--purple-main)' }} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>{c.nome}</p>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: 2 }}>CNPJ: {c.cnpj} · {c.endereco}</p>
              </div>
              <span style={{
                padding: '3px 12px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: 700,
                background: c.status === 'ATIVO' ? '#e8f5e9' : '#fce4ec',
                color: c.status === 'ATIVO' ? '#1b5e20' : '#880e4f'
              }}>{c.status}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <Button size="sm" variant="ghost" icon={Edit2} onClick={() => { setEditTarget(c); setModal('editar'); }} />
                <Button size="sm" variant="danger" icon={Trash2} onClick={() => setDeleteTarget(c)} />
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal !== null} onClose={() => { setModal(null); setEditTarget(null); }}
        title={modal === 'editar' ? 'Editar Condomínio' : 'Novo Condomínio'}>
        <CondForm initial={editTarget} onSave={handleSave} onClose={() => { setModal(null); setEditTarget(null); }} loading={saving} />
      </Modal>

      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        loading={saving} title="Remover Condomínio" message={`Deseja remover "${deleteTarget?.nome}"?`} />
    </div>
  );
}
