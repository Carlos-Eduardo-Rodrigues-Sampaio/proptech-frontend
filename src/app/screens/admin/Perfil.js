import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usuarioService } from '../../services/dataService';
import { Button, Input, Toast, Avatar } from '../../components/ui';
import { User, Mail, Phone, MapPin, Calendar, Lock, Edit2, Save, X, Eye, EyeOff } from 'lucide-react';

export default function Perfil() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [showPwd, setShowPwd] = useState({});

  const [form, setForm] = useState({
    nome: user?.nome || '', telefone: user?.telefone || '',
    endereco: user?.endereco || '', dataNascimento: user?.dataNascimento || '',
  });
  const [pwd, setPwd] = useState({ atual: '', nova: '', confirmar: '' });
  const [errors, setErrors] = useState({});

  const toast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, { id, message: msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000);
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const setPw = (k, v) => setPwd(f => ({ ...f, [k]: v }));

  const validateEdit = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Obrigatório';
    if (!form.telefone.trim()) e.telefone = 'Obrigatório';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSaveProfile = async () => {
    if (!validateEdit()) return;
    setSaving(true);
    try {
      const updated = await usuarioService.atualizar(user.id, form);
      updateUser(updated);
      setEditing(false);
      toast('Perfil atualizado com sucesso!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePwd = async () => {
    const e = {};
    if (!pwd.nova) e.nova = 'Obrigatório';
    else if (pwd.nova.length < 6) e.nova = 'Mínimo 6 caracteres';
    if (pwd.nova !== pwd.confirmar) e.confirmar = 'Senhas não conferem';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      await usuarioService.atualizar(user.id, { senha: pwd.nova });
      setChangingPwd(false);
      setPwd({ atual: '', nova: '', confirmar: '' });
      toast('Senha alterada com sucesso!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const infoFields = [
    { icon: User, label: 'Nome', value: user?.nome },
    { icon: Mail, label: 'E-mail', value: user?.email },
    { icon: Phone, label: 'Telefone', value: user?.telefone || '-' },
    { icon: MapPin, label: 'Endereço', value: user?.endereco || '-' },
    { icon: Calendar, label: 'Nascimento', value: user?.dataNascimento || '-' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 640, margin: '0 auto' }}>
      <Toast toasts={toasts} />

      {/* Header */}
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>Meu Perfil</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: 2 }}>Gerencie suas informações pessoais</p>
      </div>

      {/* Profile Card */}
      <div style={{ background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
        {/* Banner */}
        <div style={{ height: 80, background: 'linear-gradient(135deg, var(--purple-dark), var(--purple-medium))' }} />

        <div style={{ padding: '0 24px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: -32, marginBottom: 20 }}>
            <Avatar nome={user?.nome} size={70} style={{ border: '4px solid #fff', boxShadow: 'var(--shadow-md)' }} />
            <div style={{ display: 'flex', gap: 8 }}>
              {editing ? (
                <>
                  <Button size="sm" variant="ghost" icon={X} onClick={() => { setEditing(false); setErrors({}); }}>Cancelar</Button>
                  <Button size="sm" variant="primary" icon={Save} loading={saving} onClick={handleSaveProfile}>Salvar</Button>
                </>
              ) : (
                <Button size="sm" variant="secondary" icon={Edit2} onClick={() => setEditing(true)}>Editar</Button>
              )}
            </div>
          </div>

          {/* Role badge */}
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>{user?.nome}</h3>
            <span style={{
              display: 'inline-block', marginTop: 6, padding: '3px 12px', borderRadius: 'var(--radius-full)',
              background: user?.role === 'ADMIN' ? 'var(--purple-pale)' : '#e3f2fd',
              color: user?.role === 'ADMIN' ? 'var(--purple-main)' : '#1565c0',
              fontSize: '12px', fontWeight: 700
            }}>
              {user?.role === 'ADMIN' ? '👑 Síndico' : '🏠 Morador'}
            </span>
          </div>

          {/* Fields */}
          {editing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label="Nome completo" value={form.nome} onChange={e => set('nome', e.target.value)} error={errors.nome} icon={User} />
              <Input label="Telefone" value={form.telefone} onChange={e => set('telefone', e.target.value)} error={errors.telefone} icon={Phone} />
              <Input label="Endereço / Apartamento" value={form.endereco} onChange={e => set('endereco', e.target.value)} icon={MapPin} />
              <Input label="Data de Nascimento" type="date" value={form.dataNascimento} onChange={e => set('dataNascimento', e.target.value)} icon={Calendar} />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {infoFields.map(({ icon: Icon, label, value }) => (
                <div key={label} style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0',
                  borderBottom: '1px solid var(--gray-light)'
                }}>
                  <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-md)', background: 'var(--purple-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={15} style={{ color: 'var(--purple-main)' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</p>
                    <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginTop: 1 }}>{value}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Change Password */}
      <div style={{ background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
        <div style={{
          padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: changingPwd ? '1px solid var(--gray-light)' : 'none'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-md)', background: '#e8f5e9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Lock size={15} style={{ color: '#1b5e20' }} />
            </div>
            <div>
              <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>Senha</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Altere sua senha de acesso</p>
            </div>
          </div>
          <Button size="sm" variant={changingPwd ? 'ghost' : 'secondary'} icon={changingPwd ? X : Edit2}
            onClick={() => { setChangingPwd(s => !s); setErrors({}); setPwd({ atual: '', nova: '', confirmar: '' }); }}>
            {changingPwd ? 'Cancelar' : 'Alterar'}
          </Button>
        </div>

        {changingPwd && (
          <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { key: 'nova', label: 'Nova senha' },
              { key: 'confirmar', label: 'Confirmar nova senha' }
            ].map(({ key, label }) => (
              <div key={key} style={{ position: 'relative' }}>
                <Input label={label} type={showPwd[key] ? 'text' : 'password'}
                  value={pwd[key]} onChange={e => setPw(key, e.target.value)} error={errors[key]}
                  icon={Lock} placeholder="••••••••" />
                <button onClick={() => setShowPwd(s => ({ ...s, [key]: !s[key] }))}
                  style={{ position: 'absolute', right: 12, top: 34, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  {showPwd[key] ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            ))}
            <Button variant="primary" icon={Save} onClick={handleChangePwd} loading={saving}>
              Salvar Nova Senha
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
