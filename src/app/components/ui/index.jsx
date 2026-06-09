// src/app/components/ui/index.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
  ScrollView,
  Modal,
  Animated,
  StyleSheet,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../theme';
import { getStatusInfo, getPrioridadeInfo, getInitials } from '../../services/dataService';

// ─── Button ──────────────────────────────────────────────────
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  iconName,
  fullWidth = false,
  onPress,
  style,
}) {
  const sizes = {
    sm: { paddingHorizontal: 14, paddingVertical: 7, fontSize: 13, iconSize: 14 },
    md: { paddingHorizontal: 22, paddingVertical: 12, fontSize: 15, iconSize: 16 },
    lg: { paddingHorizontal: 28, paddingVertical: 15, fontSize: 16, iconSize: 18 },
  };
  const s = sizes[size];

  const isPrimary  = variant === 'primary';
  const isDanger   = variant === 'danger';
  const isSecondary= variant === 'secondary';
  const isGhost    = variant === 'ghost';
  const isWhite    = variant === 'white';
  const isOutline  = variant === 'outline';
  const isSuccess  = variant === 'success';

  const containerStyle = [
    styles.btn,
    { paddingHorizontal: s.paddingHorizontal, paddingVertical: s.paddingVertical },
    fullWidth && { width: '100%' },
    isSecondary && { backgroundColor: COLORS.purplePale },
    isDanger    && { backgroundColor: '#fff0f0' },
    isGhost     && { backgroundColor: 'transparent' },
    isWhite     && { backgroundColor: COLORS.white, ...SHADOW.sm },
    isOutline   && { backgroundColor: 'transparent', borderWidth: 2, borderColor: COLORS.purpleMain },
    isSuccess   && { backgroundColor: '#e8f5e9' },
    (disabled || loading) && { opacity: 0.6 },
    style,
  ];

  const textColor = isPrimary ? '#fff'
    : isDanger    ? COLORS.danger
    : isSecondary ? COLORS.purpleMain
    : isGhost     ? COLORS.textSecondary
    : isWhite     ? COLORS.purpleMain
    : isOutline   ? COLORS.purpleMain
    : isSuccess   ? '#1b5e20'
    : '#fff';

  const content = (
    <>
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : iconName ? (
        <Ionicons name={iconName} size={s.iconSize} color={textColor} />
      ) : null}
      {children ? (
        <Text style={[styles.btnText, { fontSize: s.fontSize, color: textColor }, loading && { marginLeft: 6 }]}>
          {children}
        </Text>
      ) : null}
    </>
  );

  if (isPrimary) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.8}
        style={[containerStyle, { overflow: 'hidden', ...SHADOW.md }]}
      >
        <LinearGradient
          colors={[COLORS.purpleMain, COLORS.purpleDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.btnInner, { paddingHorizontal: s.paddingHorizontal, paddingVertical: s.paddingVertical }]}
        >
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={containerStyle}
    >
      {content}
    </TouchableOpacity>
  );
}

// ─── Input ───────────────────────────────────────────────────
export function AppInput({ label, error, iconName, secureTextEntry, style, ...props }) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden]   = useState(secureTextEntry);

  return (
    <View style={{ marginBottom: 4 }}>
      {label && (
        <Text style={styles.inputLabel}>{label}</Text>
      )}
      <View style={[
        styles.inputContainer,
        focused && styles.inputFocused,
        error  && styles.inputError,
        style,
      ]}>
        {iconName && (
          <Ionicons
            name={iconName}
            size={16}
            color={focused ? COLORS.purpleMain : COLORS.textMuted}
            style={{ marginRight: 8 }}
          />
        )}
        <TextInput
          {...props}
          secureTextEntry={hidden}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
          onBlur={(e)  => { setFocused(false); props.onBlur?.(e); }}
          style={[styles.textInput, { flex: 1 }]}
          placeholderTextColor={COLORS.textMuted}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setHidden(h => !h)}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={16} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.inputErrorText}>{error}</Text>}
    </View>
  );
}

// ─── Select (Picker-like using modal) ────────────────────────
export function AppSelect({ label, options = [], value, onChange, error, disabled }) {
  const [open, setOpen] = useState(false);
  const selected = options.find(o => String(o.value) === String(value));

  return (
    <View style={{ marginBottom: 4 }}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TouchableOpacity
        onPress={() => !disabled && setOpen(true)}
        style={[
          styles.inputContainer,
          error && styles.inputError,
          disabled && { opacity: 0.5 },
        ]}
        activeOpacity={0.7}
      >
        <Text style={[styles.textInput, { flex: 1, color: selected ? COLORS.textPrimary : COLORS.textMuted }]}>
          {selected ? selected.label : 'Selecione...'}
        </Text>
        <Ionicons name="chevron-down" size={16} color={COLORS.textMuted} />
      </TouchableOpacity>
      {error && <Text style={styles.inputErrorText}>{error}</Text>}

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.selectOverlay} onPress={() => setOpen(false)}>
          <View style={styles.selectSheet}>
            <Text style={styles.selectTitle}>{label || 'Selecione'}</Text>
            <ScrollView>
              {options.map(opt => (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => { onChange(opt.value); setOpen(false); }}
                  style={[
                    styles.selectOption,
                    String(opt.value) === String(value) && styles.selectOptionActive,
                  ]}
                >
                  <Text style={[
                    styles.selectOptionText,
                    String(opt.value) === String(value) && { color: COLORS.purpleMain, fontWeight: '700' },
                  ]}>
                    {opt.label}
                  </Text>
                  {String(opt.value) === String(value) && (
                    <Ionicons name="checkmark" size={18} color={COLORS.purpleMain} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

// ─── Textarea ─────────────────────────────────────────────────
export function AppTextarea({ label, error, rows = 4, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: 4 }}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        {...props}
        multiline
        numberOfLines={rows}
        onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
        onBlur={(e)  => { setFocused(false); props.onBlur?.(e); }}
        placeholderTextColor={COLORS.textMuted}
        style={[
          styles.textarea,
          focused && styles.inputFocused,
          error  && styles.inputError,
        ]}
        textAlignVertical="top"
      />
      {error && <Text style={styles.inputErrorText}>{error}</Text>}
    </View>
  );
}

// ─── Card ─────────────────────────────────────────────────────
export function Card({ children, style, onPress }) {
  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.card, style]}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

// ─── StatusBadge ─────────────────────────────────────────────
export function StatusBadge({ status }) {
  const info = getStatusInfo(status);
  return (
    <View style={[styles.badge, { backgroundColor: info.bg }]}>
      <View style={[styles.badgeDot, { backgroundColor: info.color }]} />
      <Text style={[styles.badgeText, { color: info.color }]}>{info.label}</Text>
    </View>
  );
}

// ─── PrioridadeBadge ─────────────────────────────────────────
export function PrioridadeBadge({ prioridade }) {
  const info = getPrioridadeInfo(prioridade);
  return (
    <View style={[styles.badge, { backgroundColor: info.color + '22' }]}>
      <Text style={[styles.badgeText, { color: info.color }]}>{info.label}</Text>
    </View>
  );
}

// ─── Avatar ──────────────────────────────────────────────────
export function Avatar({ nome, size = 36, style }) {
  return (
    <LinearGradient
      colors={[COLORS.purpleMedium, COLORS.purpleDark]}
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }, style]}
    >
      <Text style={[styles.avatarText, { fontSize: size * 0.35 }]}>
        {getInitials(nome)}
      </Text>
    </LinearGradient>
  );
}

// ─── EmptyState ───────────────────────────────────────────────
export function EmptyState({ iconName, title, description, action }) {
  return (
    <View style={styles.emptyState}>
      {iconName && (
        <Ionicons name={iconName} size={52} color={COLORS.textMuted} style={{ opacity: 0.4, marginBottom: 16 }} />
      )}
      <Text style={styles.emptyTitle}>{title}</Text>
      {description && <Text style={styles.emptyDesc}>{description}</Text>}
      {action && <View style={{ marginTop: 20 }}>{action}</View>}
    </View>
  );
}

// ─── Spinner ─────────────────────────────────────────────────
export function Spinner({ size = 'large' }) {
  return (
    <View style={styles.spinnerContainer}>
      <ActivityIndicator size={size} color={COLORS.purpleMain} />
    </View>
  );
}

// ─── AppModal ─────────────────────────────────────────────────
export function AppModal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null;
  return (
    <Modal
      transparent
      visible={open}
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalContainer} onPress={e => e.stopPropagation()}>
          <LinearGradient
            colors={[COLORS.purpleMain, COLORS.purpleDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.modalHeader}
          >
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={onClose} style={styles.modalCloseBtn}>
              <Ionicons name="close" size={20} color="#fff" />
            </TouchableOpacity>
          </LinearGradient>
          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ─── ConfirmDialog ────────────────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, title, message, loading: isLoading }) {
  return (
    <AppModal open={open} onClose={onClose} title={title} size="sm">
      <View style={{ padding: SPACING.xxl }}>
        <Text style={{ fontSize: 15, color: COLORS.textSecondary, marginBottom: SPACING.xxl, lineHeight: 22 }}>
          {message}
        </Text>
        <View style={styles.confirmButtons}>
          <Button variant="ghost" onPress={onClose} style={{ flex: 1, marginRight: 8 }}>Cancelar</Button>
          <Button variant="danger" onPress={onConfirm} loading={isLoading} style={{ flex: 1 }}>Confirmar</Button>
        </View>
      </View>
    </AppModal>
  );
}

// ─── Toast ────────────────────────────────────────────────────
export function Toast({ toasts }) {
  if (!toasts.length) return null;
  return (
    <View style={styles.toastContainer} pointerEvents="none">
      {toasts.map(t => (
        <View
          key={t.id}
          style={[
            styles.toast,
            t.type === 'error'   && styles.toastError,
            t.type === 'success' && styles.toastSuccess,
          ]}
        >
          <Ionicons
            name={t.type === 'error' ? 'alert-circle' : 'checkmark-circle'}
            size={18}
            color={t.type === 'error' ? COLORS.danger : '#1b5e20'}
          />
          <Text style={[styles.toastText, t.type === 'error' && { color: COLORS.danger }]}>
            {t.message}
          </Text>
        </View>
      ))}
    </View>
  );
}

// ─── StatsCard ────────────────────────────────────────────────
export function StatsCard({ label, value, iconName, color, bg }) {
  return (
    <View style={[styles.statsCard]}>
      <View style={[styles.statsIcon, { backgroundColor: bg || color + '22' }]}>
        <Ionicons name={iconName} size={22} color={color || COLORS.purpleMain} />
      </View>
      <View>
        <Text style={[styles.statsValue, { color: COLORS.textPrimary }]}>{value}</Text>
        <Text style={styles.statsLabel}>{label}</Text>
      </View>
    </View>
  );
}

// ─── InfoRow ─────────────────────────────────────────────────
export function InfoRow({ iconName, label, value }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={iconName} size={15} color={COLORS.purpleMain} />
      </View>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '-'}</Text>
    </View>
  );
}

// ─── SectionHeader ────────────────────────────────────────────
export function SectionHeader({ title, action }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Button
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADIUS.lg,
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADIUS.lg,
  },
  btnText: {
    fontWeight: '700',
  },

  // Input
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.grayBorder,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
  },
  inputFocused: {
    borderColor: COLORS.purpleMain,
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  inputErrorText: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 4,
  },
  textInput: {
    fontSize: 14,
    color: COLORS.textPrimary,
    padding: 0,
  },
  textarea: {
    borderWidth: 2,
    borderColor: COLORS.grayBorder,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingTop: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
    minHeight: 90,
  },

  // Select
  selectOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  selectSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    padding: SPACING.xxl,
    paddingBottom: SPACING.xxxl,
    maxHeight: '60%',
  },
  selectTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  selectOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  selectOptionActive: {
    backgroundColor: COLORS.purplePale + '55',
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
  },
  selectOptionText: {
    fontSize: 15,
    color: COLORS.textPrimary,
  },

  // Card
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    ...SHADOW.md,
  },

  // Badge
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },

  // Avatar
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontWeight: '800',
  },

  // EmptyState
  emptyState: {
    alignItems: 'center',
    padding: 48,
    paddingHorizontal: SPACING.xxl,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Spinner
  spinnerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    maxHeight: '90%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.xxl,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
  },
  modalCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    flexGrow: 0,
  },

  // ConfirmDialog
  confirmButtons: {
    flexDirection: 'row',
    gap: 12,
  },

  // Toast
  toastContainer: {
    position: 'absolute',
    bottom: 32,
    left: 16,
    right: 16,
    zIndex: 9999,
    gap: 8,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.success,
    ...SHADOW.lg,
  },
  toastError: {
    backgroundColor: '#fff0f0',
    borderLeftColor: COLORS.danger,
  },
  toastSuccess: {
    backgroundColor: '#e8f5e9',
    borderLeftColor: COLORS.success,
  },
  toastText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1b5e20',
    flex: 1,
  },

  // StatsCard
  statsCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    ...SHADOW.md,
  },
  statsIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsValue: {
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 30,
  },
  statsLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // InfoRow
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grayLight,
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.purplePale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    width: 80,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
  },

  // SectionHeader
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
});