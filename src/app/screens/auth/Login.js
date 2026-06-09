import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/dataService';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', senha: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showSenha, setShowSenha] = useState(false);
  const [apiError, setApiError] = useState('');

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Informe o e-mail';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'E-mail inválido';
    if (!form.senha) e.senha = 'Informe a senha';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    try {
      const user = await authService.login(form.email, form.senha);
      login(user);
      navigate(user.role === 'ADMIN' ? '/admin' : '/morador');
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setLoading(true);
    try {
      const creds = role === 'ADMIN'
        ? { email: 'admin@proptech.com', senha: '123456' }
        : { email: 'ana@email.com', senha: '123456' };
      const user = await authService.login(creds.email, creds.senha);
      login(user);
      navigate(user.role === 'ADMIN' ? '/admin' : '/morador');
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      background: 'linear-gradient(180deg, var(--purple-dark) 0%, var(--purple-main) 40%, var(--gray-bg) 100%)',
      fontFamily: 'var(--font-main)'
    }}>
      {/* Header */}
      <div style={{ padding: '28px 24px 0', textAlign: 'center' }}>
        <h1 style={{ fontSize: '28px', fontFamily: 'var(--font-display)', fontWeight: 700, color: '#fff' }}>
          Prop<span style={{ color: 'var(--cyan-accent)' }}>Tech</span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', marginTop: 4 }}>
          Gestor de Manutenção de Condomínios
        </p>
      </div>

      {/* Building background visual */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px 16px', position: 'relative', overflow: 'hidden'
      }}>
        {/* Decorative circles */}
        <div style={{
          position: 'absolute', top: -60, right: -60, width: 200, height: 200,
          borderRadius: '50%', background: 'rgba(255,255,255,0.04)'
        }} />
        <div style={{
          position: 'absolute', bottom: 40, left: -40, width: 140, height: 140,
          borderRadius: '50%', background: 'rgba(0,200,255,0.06)'
        }} />

        {/* Login card */}
        <div style={{
          width: '100%', maxWidth: 380,
          background: 'rgba(255,255,255,0.97)',
          borderRadius: 24, padding: '32px 28px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          backdropFilter: 'blur(10px)',
          animation: 'slideUp 0.4s ease'
        }}>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6, fontFamily: 'var(--font-display)' }}>
            Bem-vindo! 👋
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: 24 }}>
            Entre com sua conta para continuar
          </p>

          {apiError && (
            <div style={{
              background: '#fff0f0', border: '1px solid #ffcdd2', color: 'var(--danger)',
              padding: '10px 14px', borderRadius: 'var(--radius-md)', marginBottom: 16,
              fontSize: '13px', fontWeight: 600
            }}>
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Email */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                E-mail
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email" value={form.email} placeholder="seu@email.com"
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  style={{
                    width: '100%', padding: '12px 14px 12px 38px',
                    border: `2px solid ${errors.email ? 'var(--danger)' : 'var(--gray-border)'}`,
                    borderRadius: 'var(--radius-md)', fontSize: '14px',
                    background: errors.email ? '#fff5f5' : '#fff',
                    color: 'var(--text-primary)', outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--purple-main)'}
                  onBlur={e => e.target.style.borderColor = errors.email ? 'var(--danger)' : 'var(--gray-border)'}
                />
              </div>
              {errors.email && <p style={{ color: 'var(--danger)', fontSize: '12px', marginTop: 4 }}>{errors.email}</p>}
            </div>

            {/* Senha */}
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                Senha
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showSenha ? 'text' : 'password'} value={form.senha} placeholder="••••••••"
                  onChange={e => setForm(f => ({ ...f, senha: e.target.value }))}
                  style={{
                    width: '100%', padding: '12px 44px 12px 38px',
                    border: `2px solid ${errors.senha ? 'var(--danger)' : 'var(--gray-border)'}`,
                    borderRadius: 'var(--radius-md)', fontSize: '14px',
                    background: errors.senha ? '#fff5f5' : '#fff',
                    color: 'var(--text-primary)', outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--purple-main)'}
                  onBlur={e => e.target.style.borderColor = errors.senha ? 'var(--danger)' : 'var(--gray-border)'}
                />
                <button type="button" onClick={() => setShowSenha(s => !s)} style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)'
                }}>
                  {showSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.senha && <p style={{ color: 'var(--danger)', fontSize: '12px', marginTop: 4 }}>{errors.senha}</p>}
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '13px', borderRadius: 'var(--radius-lg)', border: 'none',
              background: 'linear-gradient(135deg, var(--purple-main), var(--purple-dark))',
              color: '#fff', fontSize: '15px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.8 : 1, transition: 'var(--transition)',
              boxShadow: '0 4px 14px rgba(91,45,158,0.35)', fontFamily: 'var(--font-main)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>
              {loading && <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />}
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Não tem conta?{' '}
              <Link to="/cadastro" style={{ color: 'var(--purple-main)', fontWeight: 700 }}>
                Crie uma Conta!
              </Link>
            </span>
          </div>

          {/* Demo shortcuts */}
          <div style={{ marginTop: 20, padding: '14px', background: 'var(--purple-pale)', borderRadius: 'var(--radius-lg)' }}>
            <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--purple-main)', marginBottom: 10, textAlign: 'center' }}>
              🚀 ACESSO RÁPIDO (DEMO)
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => handleDemoLogin('ADMIN')} disabled={loading} style={{
                flex: 1, padding: '8px', borderRadius: 'var(--radius-md)', border: 'none',
                background: 'var(--purple-main)', color: '#fff', fontSize: '12px', fontWeight: 700,
                cursor: 'pointer', fontFamily: 'var(--font-main)'
              }}>
                Síndico
              </button>
              <button onClick={() => handleDemoLogin('MORADOR')} disabled={loading} style={{
                flex: 1, padding: '8px', borderRadius: 'var(--radius-md)', border: 'none',
                background: '#fff', color: 'var(--purple-main)', fontSize: '12px', fontWeight: 700,
                cursor: 'pointer', border: '2px solid var(--purple-main)', fontFamily: 'var(--font-main)'
              }}>
                Morador
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
