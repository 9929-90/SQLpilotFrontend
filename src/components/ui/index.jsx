import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

// ── Button ──────────────────────────────────────────────────────────────────
export const Button = ({
  children, onClick, type = 'button', variant = 'primary',
  size = 'md', disabled = false, loading = false, className = '', icon: Icon,
}) => {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-abyss select-none';
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
    xl: 'px-8 py-4 text-lg',
  };
  const variants = {
    primary: 'bg-pilot-500 hover:bg-pilot-400 text-white focus:ring-pilot-500 shadow-glow-sm hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed',
    secondary: 'bg-muted hover:bg-border text-slate-200 focus:ring-pilot-500 border border-border hover:border-pilot-500/40',
    ghost: 'bg-transparent hover:bg-muted text-slate-400 hover:text-white focus:ring-pilot-500',
    danger: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:border-rose-500/60 focus:ring-rose-500',
    outline: 'bg-transparent border border-pilot-500/40 hover:border-pilot-500 text-pilot-400 hover:text-pilot-300 hover:bg-pilot-500/10 focus:ring-pilot-500',
  };
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : Icon ? <Icon size={16} /> : null}
      {children}
    </motion.button>
  );
};

// ── Input ────────────────────────────────────────────────────────────────────
export const Input = ({
  label, error, icon: Icon, type = 'text', className = '', ...props
}) => (
  <div className={`space-y-1.5 ${className}`}>
    {label && <label className="block text-sm font-medium text-slate-300">{label}</label>}
    <div className="relative">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
          <Icon size={16} />
        </div>
      )}
      <input
        type={type}
        className={`w-full bg-surface border rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600
          transition-all duration-200 focus:ring-1
          ${Icon ? 'pl-9' : ''}
          ${error
            ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/30'
            : 'border-border focus:border-pilot-500/60 focus:ring-pilot-500/20'
          }`}
        {...props}
      />
    </div>
    {error && <p className="text-xs text-rose-400 flex items-center gap-1">{error}</p>}
  </div>
);

// ── Textarea ─────────────────────────────────────────────────────────────────
export const Textarea = ({ label, error, className = '', rows = 4, ...props }) => (
  <div className={`space-y-1.5 ${className}`}>
    {label && <label className="block text-sm font-medium text-slate-300">{label}</label>}
    <textarea
      rows={rows}
      className={`w-full bg-surface border rounded-lg px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600
        transition-all duration-200 focus:ring-1 resize-none font-mono
        ${error
          ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/30'
          : 'border-border focus:border-pilot-500/60 focus:ring-pilot-500/20'
        }`}
      {...props}
    />
    {error && <p className="text-xs text-rose-400">{error}</p>}
  </div>
);

// ── Card ─────────────────────────────────────────────────────────────────────
export const Card = ({ children, className = '', hover = false, glow = false }) => (
  <motion.div
    whileHover={hover ? { y: -2, scale: 1.005 } : {}}
    className={`bg-card border border-border rounded-xl p-6 shadow-card transition-all duration-300
      ${hover ? 'hover:border-pilot-500/30 hover:shadow-card-hover cursor-pointer' : ''}
      ${glow ? 'glow-border' : ''}
      ${className}`}
  >
    {children}
  </motion.div>
);

// ── Badge ─────────────────────────────────────────────────────────────────────
export const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-muted text-slate-300 border-border',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    error:   'bg-rose-500/10 text-rose-400 border-rose-500/20',
    info:    'bg-pilot-500/10 text-pilot-400 border-pilot-500/20',
    purple:  'bg-pulse-500/10 text-pulse-400 border-pulse-500/20',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-md border ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

// ── Spinner ───────────────────────────────────────────────────────────────────
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8', xl: 'w-12 h-12' };
  return (
    <div className={`${sizes[size]} ${className} relative`}>
      <div className={`${sizes[size]} rounded-full border-2 border-border animate-spin border-t-pilot-500`} />
    </div>
  );
};

// ── Stat Card ─────────────────────────────────────────────────────────────────
export const StatCard = ({ title, value, change, icon: Icon, color = 'cyan', index = 0 }) => {
  const colors = {
    cyan:   { bg: 'bg-pilot-500/10', icon: 'text-pilot-400', border: 'border-pilot-500/20' },
    indigo: { bg: 'bg-pulse-500/10',  icon: 'text-pulse-400',  border: 'border-pulse-500/20' },
    green:  { bg: 'bg-emerald-500/10', icon: 'text-emerald-400', border: 'border-emerald-500/20' },
    amber:  { bg: 'bg-amber-500/10',  icon: 'text-amber-400',  border: 'border-amber-500/20' },
  };
  const c = colors[color];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      whileHover={{ y: -3, scale: 1.02 }}
      className={`bg-card border ${c.border} rounded-xl p-5 shadow-card hover:shadow-card-hover transition-all duration-300`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {change !== undefined && (
            <p className={`text-xs mt-1 font-medium ${change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% this week
            </p>
          )}
        </div>
        <div className={`${c.bg} p-2.5 rounded-lg`}>
          <Icon size={20} className={c.icon} />
        </div>
      </div>
    </motion.div>
  );
};

// ── Empty State ───────────────────────────────────────────────────────────────
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex flex-col items-center justify-center py-16 px-6 text-center"
  >
    <div className="bg-muted/50 p-5 rounded-2xl mb-4 border border-border">
      <Icon size={32} className="text-slate-600" />
    </div>
    <h3 className="text-lg font-semibold text-slate-300 mb-2">{title}</h3>
    <p className="text-sm text-slate-600 max-w-xs mb-6">{description}</p>
    {action}
  </motion.div>
);

// ── Section Header ────────────────────────────────────────────────────────────
export const SectionHeader = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between mb-6">
    <div>
      <h2 className="text-xl font-bold text-white">{title}</h2>
      {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
    {action}
  </div>
);

// ── Divider ───────────────────────────────────────────────────────────────────
export const Divider = ({ label, className = '' }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <div className="flex-1 h-px bg-border" />
    {label && <span className="text-xs text-slate-600 font-medium">{label}</span>}
    <div className="flex-1 h-px bg-border" />
  </div>
);

// ── Modal ─────────────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children, size = 'md' }) => {
  const sizes = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl', '2xl': 'max-w-4xl' };
  if (!open) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-void/80 backdrop-blur-sm" />
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className={`relative bg-card border border-border rounded-2xl shadow-2xl w-full ${sizes[size]} max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-muted">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6">{children}</div>
      </motion.div>
    </motion.div>
  );
};