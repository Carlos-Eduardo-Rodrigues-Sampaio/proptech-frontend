import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/dataService';
import { User, Mail, Lock, Phone, Eye, EyeOff, ArrowLeft } from 'lucide-react';

const FIELDS = [
  { key: 'nome', label: 'Nome completo', type: 'text', icon: User, placeholder: 'Seu nome' },
  { key: 'email', label: 'E-mail', type: 'email', icon: Mail, placeholder: 'seu@email.com' },
  { key: 'cpf', label: 'CPF', type: 'text', icon: null, placeholder: '000.000.000-00' },
  { key: 'telefone', label: 'Telefone', type: 'text', icon: Phone, placeholder: '(00) 90000-0000' },
  { key: 'endereco', label: 'Endereço / Apartamento', type: 'text', icon: null, placeholder: 'Rua X, Apto Y' },
  { key: 'dataNascimento', label: 'Data de Nascimento', type: 'date', icon: null, placeholder: '' },
  { key: 'senha', label: 'Senha', type: 'password', icon: Lock, placeholder: 'Mínimo 6 caracteres' },
  { key: 'confirmarSenha', label: 'Confirmar Senha', type: 'password', icon: Lock, placeholder: 'Repita a senha' },
];

export default function Cadastro() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    nome: '', email: '', cpf: '', telefone: '', endereco: '',
    dataNascimento: '', senha: '', confirmarSenha: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [showSenha, setShowSenha] = useState({});

  const validate = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Informe o nome';
    if (!form.email) e.email = 'Informe o e-mail';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'E-mail inválido';
    if (!form.cpf) e.cpf = 'Informe o CPF';
    if (!form.telefone) e.telefone = 'Informe o telefone';
    if (!form.endereco) e.endereco = 'Informe o endereço/apartamento';
    if (!form.dataNascimento) e.dataNascimento = 'Informe a data de nascimento';
    if (!form.senha) e.senha = 'Informe a senha';
    else if (form.senha.length < 6) e.senha = 'Mínimo 6 caracteres';
    if (form.senha !== form.confirmarSenha) e.confirmarSenha = 'Senhas não conferem';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    try {
      const { confirmarSenha, ...dados } = form;
      const user = await authService.register(dados);
      login(user);
      navigate('/morador');
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: 'linear-gradient(180deg, var(--purple-dark) 0%, var(--purple-main) 35%, var(--gray-bg) 100%)',
      display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-main)'
    }}>
      {/* Header */}
      <div style={{ padding: '24px 24px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => navigate('/login')} style={{
          background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff',
          width: 36, height: 36, borderRadius: '50%', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 style={{ fontSize: '22px', fontFamily: 'var(--font-display)', fontWeight: 700, color: '#fff' }}>
            Prop<span style={{ color: 'var(--cyan-accent)' }}>Tech</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px' }}>Criar nova conta</p>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 16px 32px' }}>
        <div style={{
          width: '100%', maxWidth: 440,
          background: 'rgba(255,255,255,0.97)',
          borderRadius: 24, padding: '28px 24px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          animation: 'slideUp 0.4s ease'
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4, fontFamily: 'var(--font-display)' }}>
            Criar Conta
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: 22 }}>
            Preencha os dados para se cadastrar
          </p>

          {apiError && (
            <div style={{
              background: '#fff0f0', border: '1px solid #ffcdd2', color: 'var(--danger)',
              padding: '10px 14px', borderRadius: 'var(--radius-md)', marginBottom: 14,
              fontSize: '13px', fontWeight: 600
            }}>{apiError}</div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {FIELDS.map(field => {
              const isPassword = field.type === 'password';
              const showing = showSenha[field.key];
              const Icon = field.icon;
              return (
                <div key={field.key}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 5 }}>
                    {field.label}
                  </label>
                  <div style={{ position: 'relative' }}>
                    {Icon && <Icon size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />}
                    <input
                      type={isPassword ? (showing ? 'text' : 'password') : field.type}
                      value={form[field.key]}
                      placeholder={field.placeholder}
                      onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: `10px ${isPassword ? '40px' : '12px'} 10px ${Icon ? '34px' : '12px'}`,
                        border: `2px solid ${errors[field.key] ? 'var(--danger)' : 'var(--gray-border)'}`,
                        borderRadius: 'var(--radius-md)', fontSize: '13px',
                        background: errors[field.key] ? '#fff5f5' : '#fff',
                        color: 'var(--text-primary)', outline: 'none', transition: 'border-color 0.2s'
                      }}
                      onFocus={e => e.target.style.borderColor = 'var(--purple-main)'}
                      onBlur={e => e.target.style.borderColor = errors[field.key] ? 'var(--danger)' : 'var(--gray-border)'}
                    />
                    {isPassword && (
                      <button type="button" onClick={() => setShowSenha(s => ({ ...s, [field.key]: !s[field.key] }))} style={{
                        position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)'
                      }}>
                        {showing ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    )}
                  </div>
                  {errors[field.key] && <p style={{ color: 'var(--danger)', fontSize: '11px', marginTop: 3 }}>{errors[field.key]}</p>}
                </div>
              );
            })}

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '13px', borderRadius: 'var(--radius-lg)', border: 'none',
              background: 'linear-gradient(135deg, var(--purple-main), var(--purple-dark))',
              color: '#fff', fontSize: '15px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.8 : 1, boxShadow: '0 4px 14px rgba(91,45,158,0.35)',
              fontFamily: 'var(--font-main)', marginTop: 4,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>
              {loading && <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />}
              {loading ? 'Criando conta...' : 'Criar Conta'}
            </button>

            <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)' }}>
              Já tem conta?{' '}
              <Link to="/login" style={{ color: 'var(--purple-main)', fontWeight: 700 }}>Entrar</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
