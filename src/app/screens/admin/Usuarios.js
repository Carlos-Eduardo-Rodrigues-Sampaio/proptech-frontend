import React, { useState, useEffect, useCallback } from 'react';
import { usuarioService } from '../../services/dataService';
import { Button, Input, Select, Modal, ConfirmDialog, Avatar, Spinner, EmptyState, Toast } from '../../components/ui';
import { Users, Plus, Search, Edit2, Trash2, Eye, Phone, MapPin, Calendar } from 'lucide-react';

const ROLE_OPTIONS = [
  { value: 'MORADOR', label: 'Morador' },
  { value: 'ADMIN', label: 'Síndico / Admin' },
];

function RoleBadge({ role }) {
  const isAdmin = role === 'ADMIN';
  return (
    <span style={{
      padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: 700,
      background: isAdmin ? 'var(--purple-pale)' : '#e3f2fd',
      color: isAdmin ? 'var(--purple-main)' : '#1565c0'
    }}>{isAdmin ? 'Síndico' : 'Morador'}</span>
  );
}

function UserForm({ initial, onSave, onClose, loading }) {
  const isEdit = !!initial?.id;
  const [form, setForm] = useState({
    nome: initial?.nome || '', email: initial?.email || '', cpf: initial?.cpf || '',
    telefone: initial?.telefone || '', endereco: initial?.endereco || '',
    dataNascimento: initial?.dataNascimento || '', role: initial?.role || 'MORADOR',
    senha: '',
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Obrigatório';
    if (!form.email) e.email = 'Obrigatório';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'E-mail inválido';
    if (!form.cpf) e.cpf = 'Obrigatório';
    if (!form.telefone) e.telefone = 'Obrigatório';
    if (!form.endereco) e.endereco = 'Obrigatório';
    if (!isEdit && !form.senha) e.senha = 'Obrigatório';
    if (form.senha && form.senha.length < 6) e.senha = 'Mínimo 6 caracteres';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const dados = { ...form };
    if (!dados.senha) delete dados.senha;
    onSave(dados);
  };

  const field = (k, label, type = 'text', icon) => (
    <Input key={k} label={label} type={type} value={form[k]} icon={icon}
      onChange={e => set(k, e.target.value)} error={errors[k]} />
  );

  return (
    <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {field('nome', 'Nome completo')}
        {field('email', 'E-mail', 'email')}
        {field('cpf', 'CPF')}
        {field('telefone', 'Telefone', 'tel', Phone)}
        <div style={{ gridColumn: '1 / -1' }}>{field('endereco', 'Endereço / Apartamento', 'text', MapPin)}</div>
        {field('dataNascimento', 'Data de Nascimento', 'date', Calendar)}
        <Select label="Perfil" options={ROLE_OPTIONS} value={form.role} onChange={e => set('role', e.target.value)} />
        <div style={{ gridColumn: '1 / -1' }}>{field('senha', isEdit ? 'Nova Senha (deixe em branco para manter)' : 'Senha', 'password')}</div>
      </div>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid var(--gray-light)' }}>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button variant="primary" onClick={handleSubmit} loading={loading}>
          {isEdit ? 'Salvar Alterações' : 'Criar Usuário'}
        </Button>
      </div>
    </div>
  );
}

function UserDetailModal({ user, onClose, onEdit, onDelete }) {
  if (!user) return null;
  const rows = [
    { icon: Phone, label: 'Telefone', value: user.telefone },
    { icon: MapPin, label: 'Endereço', value: user.endereco },
    { icon: Calendar, label: 'Nascimento', value: user.dataNascimento || '-' },
  ];
  return (
    <Modal open={!!user} onClose={onClose} title="Detalhes do Usuário">
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <Avatar nome={user.nome} size={60} />
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>{user.nome}</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: 2 }}>{user.email}</p>
            <div style={{ marginTop: 6 }}><RoleBadge role={user.role} /></div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, background: 'var(--gray-bg)', borderRadius: 'var(--radius-lg)', padding: '16px' }}>
          {rows.map(r => (
            <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <r.icon size={16} style={{ color: 'var(--purple-main)', flexShrink: 0 }} />
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', width: 80 }}>{r.label}</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{r.value || '-'}</span>
            </div>
          ))}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', width: 80, marginLeft: 28 }}>CPF</span>
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{user.cpf || '-'}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
          <Button variant="danger" size="sm" icon={Trash2} onClick={() => onDelete(user)}>Excluir</Button>
          <Button variant="primary" size="sm" icon={Edit2} onClick={() => onEdit(user)}>Editar</Button>
        </div>
      </div>
    </Modal>
  );
}

export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [modal, setModal] = useState(null); // null | 'criar' | 'editar'
  const [editTarget, setEditTarget] = useState(null);
  const [viewTarget, setViewTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const load = useCallback(async () => {
    const list = await usuarioService.listar();
    setUsuarios(list);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = usuarios.filter(u => {
    const matchSearch = !search || u.nome.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = !filterRole || u.role === filterRole;
    return matchSearch && matchRole && u.ativo;
  });

  const handleCreate = async (dados) => {
    setSaving(true);
    try {
      await usuarioService.criar(dados);
      await load();
      setModal(null);
      toast('Usuário criado com sucesso!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (dados) => {
    setSaving(true);
    try {
      await usuarioService.atualizar(editTarget.id, dados);
      await load();
      setModal(null);
      setEditTarget(null);
      toast('Usuário atualizado!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await usuarioService.deletar(deleteTarget.id);
      await load();
      setDeleteTarget(null);
      setViewTarget(null);
      toast('Usuário removido.');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Toast toasts={toasts} />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>Usuários</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: 2 }}>
            {filtered.length} usuário{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button icon={Plus} onClick={() => { setEditTarget(null); setModal('criar'); }}>Novo Usuário</Button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome ou e-mail..."
            style={{ width: '100%', padding: '10px 14px 10px 38px', border: '2px solid var(--gray-border)', borderRadius: 'var(--radius-md)', fontSize: '14px', background: '#fff', outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'var(--purple-main)'}
            onBlur={e => e.target.style.borderColor = 'var(--gray-border)'}
          />
        </div>
        <select value={filterRole} onChange={e => setFilterRole(e.target.value)} style={{
          padding: '10px 14px', border: '2px solid var(--gray-border)', borderRadius: 'var(--radius-md)',
          fontSize: '14px', background: '#fff', cursor: 'pointer', outline: 'none'
        }}>
          <option value="">Todos os perfis</option>
          <option value="MORADOR">Morador</option>
          <option value="ADMIN">Síndico</option>
        </select>
      </div>

      {/* Table */}
      {loading ? <Spinner /> : (
        <div style={{ background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
          {filtered.length === 0 ? (
            <EmptyState icon={Users} title="Nenhum usuário encontrado" description="Tente ajustar os filtros ou crie um novo usuário." />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--gray-bg)' }}>
                    {['Usuário', 'E-mail', 'Telefone', 'Perfil', 'Ações'].map(col => (
                      <th key={col} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u, i) => (
                    <tr key={u.id} style={{ borderTop: '1px solid var(--gray-light)' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <Avatar nome={u.nome} size={36} />
                          <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>{u.nome}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--text-secondary)' }}>{u.email}</td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: 'var(--text-secondary)' }}>{u.telefone || '-'}</td>
                      <td style={{ padding: '12px 16px' }}><RoleBadge role={u.role} /></td>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Button size="sm" variant="secondary" icon={Eye} onClick={() => setViewTarget(u)}>Ver</Button>
                          <Button size="sm" variant="ghost" icon={Edit2} onClick={() => { setEditTarget(u); setModal('editar'); }}>Editar</Button>
                          <Button size="sm" variant="danger" icon={Trash2} onClick={() => setDeleteTarget(u)} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal open={modal !== null} onClose={() => { setModal(null); setEditTarget(null); }}
        title={modal === 'editar' ? 'Editar Usuário' : 'Novo Usuário'} size="lg">
        <UserForm initial={editTarget} onSave={modal === 'editar' ? handleEdit : handleCreate}
          onClose={() => { setModal(null); setEditTarget(null); }} loading={saving} />
      </Modal>

      {/* View Modal */}
      <UserDetailModal user={viewTarget} onClose={() => setViewTarget(null)}
        onEdit={(u) => { setViewTarget(null); setEditTarget(u); setModal('editar'); }}
        onDelete={(u) => setDeleteTarget(u)} />

      {/* Delete Confirm */}
      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        loading={saving} title="Remover Usuário"
        message={`Deseja remover o usuário "${deleteTarget?.nome}"? Esta ação não pode ser desfeita.`} />
    </div>
  );
}
