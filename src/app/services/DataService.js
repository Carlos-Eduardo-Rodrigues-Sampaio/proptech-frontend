// src/app/services/DataService.js
import * as SecureStore from 'expo-secure-store';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8081/api';

// ── Token helpers ─────────────────────────────────────────────
async function getToken() {
  return SecureStore.getItemAsync('proptech_token');
}
async function setToken(token) {
  await SecureStore.setItemAsync('proptech_token', token);
}
async function clearToken() {
  await SecureStore.deleteItemAsync('proptech_token');
  await SecureStore.deleteItemAsync('proptech_user');
}

// ── Base fetch with JWT ───────────────────────────────────────
async function apiFetch(path, options = {}) {
  const token = await getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (response.status === 401) {
    await clearToken();
    throw new Error('SESSION_EXPIRED');
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.message ||
      (data?.errors ? Object.values(data.errors).join(', ') : null) ||
      `Erro ${response.status}`;
    throw new Error(message);
  }

  return data;
}

// ═══════════════════════════════════════════════════════════════
//  AUTH
// ═══════════════════════════════════════════════════════════════
export const authService = {
  async login(email, senha) {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    });
    await setToken(data.token);
    return data.usuario;
  },

  async register(dados) {
    const { confirmarSenha, ...payload } = dados;
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await setToken(data.token);
    return data.usuario;
  },
};

// ═══════════════════════════════════════════════════════════════
//  USUÁRIOS
// ═══════════════════════════════════════════════════════════════
export const usuarioService = {
  async listar()       { return apiFetch('/usuarios'); },
  async buscarPorId(id){ return apiFetch(`/usuarios/${id}`); },
  async me()           { return apiFetch('/usuarios/me'); },
  async criar(dados)   {
    return apiFetch('/usuarios', { method: 'POST', body: JSON.stringify(dados) });
  },
  async atualizar(id, dados) {
    const payload = Object.fromEntries(
      Object.entries(dados).filter(([, v]) => v !== '' && v !== undefined)
    );
    return apiFetch(`/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
  },
  async deletar(id) {
    await apiFetch(`/usuarios/${id}`, { method: 'DELETE' });
    return true;
  },
};

// ═══════════════════════════════════════════════════════════════
//  CHAMADOS
// ═══════════════════════════════════════════════════════════════
export const chamadoService = {
  async listar(filtros = {}) {
    const params = new URLSearchParams();
    if (filtros.moradorId)    params.append('moradorId',    filtros.moradorId);
    if (filtros.status)       params.append('status',       filtros.status);
    if (filtros.condominioId) params.append('condominioId', filtros.condominioId);
    const qs = params.toString() ? `?${params}` : '';
    return apiFetch(`/chamados${qs}`);
  },
  async buscarPorId(id) { return apiFetch(`/chamados/${id}`); },
  async criar(dados) {
    const { moradorId, ...payload } = dados;
    return apiFetch('/chamados', { method: 'POST', body: JSON.stringify(payload) });
  },
  async atualizarStatus(id, status, obs = '') {
    return apiFetch(`/chamados/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, obs }),
    });
  },
  async deletar(id) {
    await apiFetch(`/chamados/${id}`, { method: 'DELETE' });
    return true;
  },
};

// ═══════════════════════════════════════════════════════════════
//  ORDENS DE SERVIÇO
// ═══════════════════════════════════════════════════════════════
export const ordemServicoService = {
  async listar()        { return apiFetch('/ordens-servico'); },
  async buscarPorId(id) { return apiFetch(`/ordens-servico/${id}`); },
  async criar(dados) {
    return apiFetch('/ordens-servico', {
      method: 'POST',
      body: JSON.stringify({ ...dados, chamadoId: parseInt(dados.chamadoId) }),
    });
  },
  async atualizar(id, dados) {
    const payload = Object.fromEntries(
      Object.entries(dados).filter(([, v]) => v !== '' && v !== undefined)
    );
    return apiFetch(`/ordens-servico/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
  },
  async deletar(id) {
    await apiFetch(`/ordens-servico/${id}`, { method: 'DELETE' });
    return true;
  },
};

// ═══════════════════════════════════════════════════════════════
//  CONDOMÍNIOS
// ═══════════════════════════════════════════════════════════════
export const condominioService = {
  async listar()       { return apiFetch('/condominios'); },
  async criar(dados)   {
    return apiFetch('/condominios', { method: 'POST', body: JSON.stringify(dados) });
  },
  async atualizar(id, dados) {
    return apiFetch(`/condominios/${id}`, { method: 'PUT', body: JSON.stringify(dados) });
  },
  async deletar(id) {
    await apiFetch(`/condominios/${id}`, { method: 'DELETE' });
    return true;
  },
};

// ═══════════════════════════════════════════════════════════════
//  CONSTANTS & HELPERS
// ═══════════════════════════════════════════════════════════════
export const TIPOS_CHAMADO = [
  { value: 'HIDRAULICA',     label: 'Hidráulica'     },
  { value: 'ELETRICA',       label: 'Elétrica'       },
  { value: 'INFRAESTRUTURA', label: 'Infraestrutura' },
  { value: 'LIMPEZA',        label: 'Limpeza'        },
  { value: 'SEGURANCA',      label: 'Segurança'      },
  { value: 'OUTROS',         label: 'Outros'         },
];

export const PRIORIDADES = [
  { value: 'BAIXA', label: 'Baixa', color: '#34c759' },
  { value: 'MEDIA', label: 'Média', color: '#ff9500' },
  { value: 'ALTA',  label: 'Alta',  color: '#ff3b30' },
];

export const STATUS_CHAMADO = [
  { value: 'ABERTO',       label: 'Aberto',       color: '#e65100', bg: '#fff3e0' },
  { value: 'EM_ANDAMENTO', label: 'Em Andamento', color: '#1565c0', bg: '#e3f2fd' },
  { value: 'CONCLUIDO',    label: 'Concluído',    color: '#1b5e20', bg: '#e8f5e9' },
  { value: 'CANCELADO',    label: 'Cancelado',    color: '#880e4f', bg: '#fce4ec' },
];

export const OS_STATUS = [
  { value: 'PENDENTE',    label: 'Pendente'    },
  { value: 'EM_EXECUCAO', label: 'Em Execução' },
  { value: 'CONCLUIDA',   label: 'Concluída'   },
  { value: 'CANCELADA',   label: 'Cancelada'   },
];

export function formatDate(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function formatDateShort(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('pt-BR');
}

export function getStatusInfo(status) {
  return STATUS_CHAMADO.find(s => s.value === status) || STATUS_CHAMADO[0];
}

export function getPrioridadeInfo(p) {
  return PRIORIDADES.find(x => x.value === p) || PRIORIDADES[0];
}

export function getTipoLabel(tipo) {
  return TIPOS_CHAMADO.find(t => t.value === tipo)?.label || tipo;
}

export function getInitials(nome) {
  if (!nome) return '?';
  return nome.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
}

export function getOSStatusInfo(status) {
  const map = {
    PENDENTE:    { bg: '#fff3e0', color: '#e65100', label: 'Pendente'    },
    EM_EXECUCAO: { bg: '#e3f2fd', color: '#1565c0', label: 'Em Execução' },
    CONCLUIDA:   { bg: '#e8f5e9', color: '#1b5e20', label: 'Concluída'   },
    CANCELADA:   { bg: '#fce4ec', color: '#880e4f', label: 'Cancelada'   },
  };
  return map[status] || map.PENDENTE;
}