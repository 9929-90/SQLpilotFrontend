import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Bell, Shield, Save, Terminal, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Layout from '../../components/layout/Layout';
import toast from 'react-hot-toast';

/* ─── Animation variants (mirrors Dashboard) ─── */
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};
const itemVariant = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

/* ─── Reusable section card ─── */
const Section = ({ icon: Icon, title, description, children }) => (
  <div style={{
    background: '#fff', border: '1.5px solid #ebebeb', borderRadius: 14, padding: '22px 24px',
  }}>
    {/* Section header */}
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 22 }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, background: '#f2f2f2',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#444',
      }}>
        <Icon size={16} />
      </div>
      <div>
        <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0a0a0a', margin: '0 0 3px' }}>{title}</h3>
        <p style={{ fontSize: '0.75rem', color: '#aaa', margin: 0 }}>{description}</p>
      </div>
    </div>
    {children}
  </div>
);

/* ─── Labelled input ─── */
const Field = ({ label, type = 'text', placeholder, value, onChange, icon: Icon }) => (
  <div>
    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#555', marginBottom: 6 }}>
      {label}
    </label>
    <div style={{ position: 'relative' }}>
      {Icon && (
        <Icon size={13} style={{
          position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)',
          color: '#ccc', pointerEvents: 'none',
        }} />
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{
          width: '100%', background: '#fafafa', border: '1.5px solid #ebebeb',
          borderRadius: 10, padding: Icon ? '9px 12px 9px 32px' : '9px 12px',
          fontFamily: "'Open Sans', sans-serif", fontSize: '0.83rem', color: '#333',
          outline: 'none', transition: 'border-color 0.15s', boxSizing: 'border-box',
        }}
        onFocus={e => e.target.style.borderColor = '#aaa'}
        onBlur={e => e.target.style.borderColor = '#ebebeb'}
      />
    </div>
  </div>
);

/* ─── Primary button ─── */
const PrimaryBtn = ({ icon: Icon, onClick, children, variant = 'solid' }) => {
  const solid = variant === 'solid';
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 7,
        padding: '9px 18px',
        background: solid ? '#0a0a0a' : '#fff',
        color: solid ? '#fff' : '#333',
        border: solid ? 'none' : '1.5px solid #ddd',
        fontFamily: "'Open Sans', sans-serif", fontSize: '0.83rem', fontWeight: 600,
        borderRadius: 10, cursor: 'pointer',
        boxShadow: solid ? '0 2px 10px rgba(0,0,0,0.10)' : 'none',
        transition: 'background 0.15s, border-color 0.15s, transform 0.12s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = solid ? '#222' : '#fafafa';
        e.currentTarget.style.transform = 'translateY(-1px)';
        if (!solid) e.currentTarget.style.borderColor = '#bbb';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = solid ? '#0a0a0a' : '#fff';
        e.currentTarget.style.transform = 'none';
        if (!solid) e.currentTarget.style.borderColor = '#ddd';
      }}
    >
      {Icon && <Icon size={13} />}
      {children}
    </button>
  );
};

/* ─── Toggle switch ─── */
const Toggle = ({ on, onToggle }) => (
  <button
    onClick={onToggle}
    style={{
      position: 'relative', width: 40, height: 22, borderRadius: 99,
      background: on ? '#0a0a0a' : '#ebebeb',
      border: 'none', cursor: 'pointer', flexShrink: 0,
      transition: 'background 0.2s',
    }}
  >
    <motion.div
      animate={{ x: on ? 20 : 2 }}
      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
      style={{
        position: 'absolute', top: 3, left: 0,
        width: 16, height: 16, background: '#fff',
        borderRadius: '50%', boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
      }}
    />
  </button>
);

/* ─── Main page ─── */
export default function Settings() {
  const { user } = useAuth();
  const [profile, setProfile]       = useState({ username: user?.username || '', email: user?.email || '' });
  const [passwords, setPasswords]   = useState({ current: '', next: '', confirm: '' });
  const [notifs, setNotifs]         = useState({ email: true, querySuccess: true, queryFail: true });

  const handleSaveProfile = () => toast.success('Profile updated!');

  const handleChangePassword = () => {
    if (!passwords.current || !passwords.next) return toast.error('Fill in all password fields');
    if (passwords.next !== passwords.confirm)  return toast.error('New passwords do not match');
    if (passwords.next.length < 8)             return toast.error('Password must be 8+ characters');
    toast.success('Password changed!');
    setPasswords({ current: '', next: '', confirm: '' });
  };

  const NOTIF_ITEMS = [
    { key: 'email',        label: 'Email notifications', desc: 'Receive updates via email' },
    { key: 'querySuccess', label: 'Query success alerts', desc: 'Notify when queries complete' },
    { key: 'queryFail',    label: 'Query failure alerts', desc: 'Notify when queries fail' },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;500;600;700&display=swap');
        .set-root, .set-root * { font-family: 'Open Sans', sans-serif; box-sizing: border-box; }

        .set-notif-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 16px; background: #fafafa;
          border: 1.5px solid #f0f0f0; border-radius: 10px;
          transition: border-color 0.15s;
        }
        .set-notif-row:hover { border-color: #ddd; }

        .set-api-row {
          display: flex; align-items: center; justify-content: space-between;
          padding: 6px 0; border-bottom: 1px solid #f5f5f5;
        }
        .set-api-row:last-child { border-bottom: none; padding-bottom: 0; }
        .set-api-row:first-child { padding-top: 0; }
      `}</style>

      <Layout title="Settings" subtitle="Manage your account preferences">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="set-root"
          style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 680 }}
        >

          {/* ── Banner ── */}
          <motion.div variants={itemVariant}>
            <div style={{
              background: '#f7f7f7', border: '1.5px solid #ebebeb', borderRadius: 16,
              padding: '24px 28px', display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', gap: 16, position: 'relative', overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', right: -40, top: -40, width: 180, height: 180,
                background: '#0a0a0a', borderRadius: '50%', opacity: 0.04, pointerEvents: 'none',
              }} />
              {/* Avatar + info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14, background: '#0a0a0a',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontSize: '1.25rem', fontWeight: 700, flexShrink: 0,
                }}>
                  {user?.username?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ fontSize: '0.8rem', color: '#aaa', fontWeight: 500, margin: '0 0 3px' }}>
                    Signed in as
                  </p>
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#0a0a0a', letterSpacing: '-0.02em', margin: '0 0 5px' }}>
                    {user?.username}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '0.75rem', color: '#888' }}>{user?.email}</span>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 3,
                      fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px',
                      borderRadius: 99, background: '#f2f2f2', color: '#555',
                    }}>
                      <Shield size={9} />{user?.role}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Profile ── */}
          <motion.div variants={itemVariant}>
            <Section icon={User} title="Profile" description="Update your display name and email address">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <Field label="Username" value={profile.username} icon={User}
                  onChange={e => setProfile({ ...profile, username: e.target.value })} />
                <Field label="Email" type="email" value={profile.email}
                  onChange={e => setProfile({ ...profile, email: e.target.value })} />
                <div>
                  <PrimaryBtn icon={Save} onClick={handleSaveProfile}>Save Profile</PrimaryBtn>
                </div>
              </div>
            </Section>
          </motion.div>

          {/* ── Password ── */}
          <motion.div variants={itemVariant}>
            <Section icon={Lock} title="Password" description="Change your account password">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <Field label="Current Password" type="password" placeholder="••••••••" icon={Lock}
                  value={passwords.current}
                  onChange={e => setPasswords({ ...passwords, current: e.target.value })} />
                <Field label="New Password" type="password" placeholder="Min. 8 characters" icon={Lock}
                  value={passwords.next}
                  onChange={e => setPasswords({ ...passwords, next: e.target.value })} />
                <Field label="Confirm New Password" type="password" placeholder="Re-enter new password" icon={Lock}
                  value={passwords.confirm}
                  onChange={e => setPasswords({ ...passwords, confirm: e.target.value })} />
                <div>
                  <PrimaryBtn icon={Lock} onClick={handleChangePassword} variant="outline">
                    Change Password
                  </PrimaryBtn>
                </div>
              </div>
            </Section>
          </motion.div>


        </motion.div>
      </Layout>
    </>
  );
}