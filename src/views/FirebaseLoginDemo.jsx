// src/views/FirebaseLoginDemo.jsx
// ⚠️ EDUCATIONAL PURPOSES ONLY — Shows two login approaches side by side:
//    1. Firebase Authentication (secure, production-ready)
//    2. Firestore plain-text password check (insecure, for learning only)

import React, { useState, useEffect } from 'react';
import { db, auth } from '../services/firebase';
import {
  collection, doc, setDoc, getDocs, query, where, deleteDoc
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

// ─── Colour tokens ────────────────────────────────────────────────────────────
const C = {
  bg:        '#0d0f14',
  surface:   '#131720',
  card:      '#1a1f2e',
  border:    '#252d40',
  accent:    '#6366f1',        // indigo – Firebase Auth (secure)
  accentDim: 'rgba(99,102,241,0.12)',
  danger:    '#ef4444',        // red – plain-text (insecure)
  dangerDim: 'rgba(239,68,68,0.10)',
  warn:      '#f59e0b',
  success:   '#22c55e',
  text:      '#e2e8f0',
  muted:     '#64748b',
  codeBlue:  '#7dd3fc',
  codeGreen: '#86efac',
  codePurp:  '#c084fc',
  codeYellow:'#fde68a',
};

// ─── tiny helpers ─────────────────────────────────────────────────────────────
const pill = (label, color) => (
  <span style={{
    display:'inline-flex', alignItems:'center', gap:'0.3rem',
    background:`${color}22`, border:`1px solid ${color}44`,
    color, borderRadius:'20px', padding:'0.2rem 0.6rem',
    fontSize:'0.65rem', fontWeight:700, letterSpacing:'0.5px',
    textTransform:'uppercase'
  }}>{label}</span>
);

const sectionTitle = (icon, label, color) => (
  <div style={{ display:'flex', alignItems:'center', gap:'0.6rem', marginBottom:'1.2rem' }}>
    <span style={{ fontSize:'1.4rem' }}>{icon}</span>
    <h2 style={{ margin:0, fontSize:'1.1rem', fontWeight:800, color }}>{label}</h2>
  </div>
);

// ─── Code block component ─────────────────────────────────────────────────────
function CodeBlock({ lines }) {
  const [copied, setCopied] = useState(false);
  const raw = lines.join('\n');
  const handleCopy = () => {
    navigator.clipboard.writeText(raw).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };
  return (
    <div style={{ position:'relative', borderRadius:'8px', overflow:'hidden', marginBottom:'1rem' }}>
      <button
        onClick={handleCopy}
        style={{
          position:'absolute', top:'0.5rem', right:'0.5rem', zIndex:2,
          background: copied ? C.success+'33' : '#ffffff11',
          border:`1px solid ${copied ? C.success+'55' : '#ffffff22'}`,
          color: copied ? C.success : C.muted,
          borderRadius:'4px', padding:'0.2rem 0.5rem', fontSize:'0.65rem',
          cursor:'pointer', fontFamily:'monospace', transition:'all 0.2s'
        }}
      >{copied ? '✓ copied' : 'copy'}</button>
      <pre style={{
        margin:0, padding:'1rem 3rem 1rem 1rem',
        background:'#0a0c12', fontSize:'0.72rem', lineHeight:1.7,
        overflowX:'auto', fontFamily:'"Fira Code", "Courier New", monospace',
        color:'#cbd5e1'
      }}>
        {lines.map((line, i) => (
          <div key={i}>{renderCodeLine(line)}</div>
        ))}
      </pre>
    </div>
  );
}

function renderCodeLine(line) {
  // Very lightweight syntax highlighting
  if (line.trim().startsWith('//') || line.trim().startsWith('#')) {
    return <span style={{ color:'#475569', fontStyle:'italic' }}>{line}</span>;
  }
  return line
    .split(/(".*?"|'.*?'|\b(?:async|await|const|let|import|from|return|if|else|throw|try|catch|function|export|new|true|false)\b|=>)/)
    .map((part, idx) => {
      if (part.startsWith('"') || part.startsWith("'")) return <span key={idx} style={{ color:C.codeGreen }}>{part}</span>;
      if (['async','await','const','let','import','from','return','if','else','throw','try','catch','function','export','new','true','false'].includes(part))
        return <span key={idx} style={{ color:C.codePurp }}>{part}</span>;
      if (part === '=>') return <span key={idx} style={{ color:C.codeYellow }}>{part}</span>;
      return <span key={idx}>{part}</span>;
    });
}

// ─── Status banner ────────────────────────────────────────────────────────────
function Banner({ type, msg }) {
  if (!msg) return null;
  const map = {
    success: { bg:C.success+'18', border:C.success+'44', color:C.success, icon:'✅' },
    error:   { bg:C.danger +'18', border:C.danger +'44', color:C.danger,  icon:'❌' },
    info:    { bg:C.accent +'18', border:C.accent +'44', color:C.accent,  icon:'ℹ️' },
    warn:    { bg:C.warn   +'18', border:C.warn   +'44', color:C.warn,    icon:'⚠️' },
  };
  const s = map[type] || map.info;
  return (
    <div style={{
      background:s.bg, border:`1px solid ${s.border}`, color:s.color,
      borderRadius:'8px', padding:'0.7rem 1rem', fontSize:'0.8rem',
      fontWeight:600, display:'flex', gap:'0.5rem', alignItems:'flex-start',
      marginBottom:'1rem', lineHeight:1.5
    }}>
      <span>{s.icon}</span>
      <span>{msg}</span>
    </div>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
function Field({ label, type='text', value, onChange, placeholder, disabled, accent }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom:'0.8rem' }}>
      <label style={{ display:'block', fontSize:'0.72rem', fontWeight:700,
        color: focused ? accent : C.muted, marginBottom:'0.3rem',
        textTransform:'uppercase', letterSpacing:'0.5px', transition:'color 0.2s' }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        disabled={disabled}
        style={{
          width:'100%', padding:'0.65rem 0.85rem', borderRadius:'8px',
          border:`1.5px solid ${focused ? accent : C.border}`,
          background: focused ? accent+'0a' : C.surface,
          color:C.text, fontSize:'0.85rem', outline:'none',
          transition:'all 0.2s', boxSizing:'border-box',
          opacity: disabled ? 0.5 : 1
        }}
      />
    </div>
  );
}

// ─── Btn ──────────────────────────────────────────────────────────────────────
function Btn({ label, onClick, color, outline, disabled, loading: busy, fullWidth }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || busy}
      style={{
        width: fullWidth ? '100%' : 'auto',
        padding:'0.65rem 1.2rem', borderRadius:'8px', cursor:'pointer',
        background: outline ? 'transparent' : color,
        border:`1.5px solid ${color}`,
        color: outline ? color : '#fff',
        fontSize:'0.82rem', fontWeight:700, transition:'all 0.2s',
        opacity: (disabled || busy) ? 0.5 : 1,
        display:'flex', alignItems:'center', justifyContent:'center', gap:'0.4rem'
      }}
    >
      {busy && <Spinner size={14} color="#fff" />}
      {label}
    </button>
  );
}

function Spinner({ size=16, color=C.accent }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      style={{ animation:'spin 0.8s linear infinite' }}>
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="3" strokeOpacity="0.25" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke={color} strokeWidth="3"
        strokeLinecap="round" />
    </svg>
  );
}

// ─── Tab bar ──────────────────────────────────────────────────────────────────
function Tabs({ tabs, active, onChange, accent }) {
  return (
    <div style={{ display:'flex', gap:'0.3rem', background:C.surface,
      borderRadius:'8px', padding:'0.25rem', marginBottom:'1.2rem' }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} style={{
          flex:1, padding:'0.5rem', border:'none', borderRadius:'6px',
          background: active === t.id ? accent : 'transparent',
          color: active === t.id ? '#fff' : C.muted,
          fontWeight: active === t.id ? 700 : 500,
          fontSize:'0.8rem', cursor:'pointer', transition:'all 0.2s'
        }}>{t.label}</button>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PANEL A — Firebase Authentication (secure)
// ═══════════════════════════════════════════════════════════════════════════════
function SecureAuthPanel() {
  const [tab, setTab] = useState('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState(null);
  const [authUser, setAuthUser] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => setAuthUser(u));
    return unsub;
  }, []);

  const setBan = (type, msg) => setBanner({ type, msg });
  const clear = () => setBanner(null);

  const handleRegister = async () => {
    if (!email || !password) return setBan('warn', 'Please fill in both fields.');
    setLoading(true); clear();
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setBan('success', `Account created! Firebase Auth hashes your password automatically. You are now signed in as ${email}`);
      setEmail(''); setPassword('');
    } catch (err) {
      setBan('error', err.message);
    }
    setLoading(false);
  };

  const handleLogin = async () => {
    if (!email || !password) return setBan('warn', 'Please fill in both fields.');
    setLoading(true); clear();
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      setBan('success', `✅ Signed in as ${cred.user.email} — Firebase verified your hashed password internally. Your actual password is never stored!`);
      setEmail(''); setPassword('');
    } catch (err) {
      setBan('error', err.message);
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await signOut(auth);
    setBan('info', 'Signed out.');
  };

  const registerCode = [
    "// ✅ SECURE — Firebase Auth handles hashing",
    "import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';",
    "",
    "const auth = getAuth();",
    "",
    "async function registerUser(email, password) {",
    "  try {",
    "    const userCredential = await createUserWithEmailAndPassword(",
    "      auth, email, password",
    "    );",
    "    // Password is NEVER stored in plain text.",
    "    // Firebase hashes it securely (bcrypt + salt).",
    "    console.log('Registered:', userCredential.user.uid);",
    "  } catch (error) {",
    "    console.error(error.message);",
    "  }",
    "}",
  ];

  const loginCode = [
    "// ✅ SECURE — Firebase Auth verifies hash on the server",
    "import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';",
    "",
    "const auth = getAuth();",
    "",
    "async function loginUser(email, password) {",
    "  try {",
    "    const cred = await signInWithEmailAndPassword(auth, email, password);",
    "    // Firebase compares your input against a stored hash.",
    "    // The actual password is NEVER accessible — not even to you.",
    "    return cred.user;",
    "  } catch (error) {",
    "    console.error(error.message);",
    "    return null;",
    "  }",
    "}",
  ];

  return (
    <div style={{
      background:C.card, border:`1.5px solid ${C.accent}44`,
      borderRadius:'16px', padding:'1.8rem', display:'flex',
      flexDirection:'column', gap:'0', flex:1, minWidth:0
    }}>
      {/* Header */}
      {sectionTitle('🔐', 'Firebase Authentication — SECURE', C.accent)}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.2rem', flexWrap:'wrap' }}>
        {pill('Production Ready', C.success)}
        {pill('Hashed Passwords', C.success)}
        {pill('Recommended', C.accent)}
      </div>
      <p style={{ fontSize:'0.78rem', color:C.muted, lineHeight:1.7, marginBottom:'1.2rem' }}>
        Firebase Authentication stores your password as a secure <strong style={{color:C.text}}>bcrypt hash</strong>.
        Even Firebase employees can't read it. This is the correct approach for real apps.
      </p>

      {/* Auth State indicator */}
      {authUser && (
        <div style={{
          background:C.success+'15', border:`1px solid ${C.success}33`,
          borderRadius:'8px', padding:'0.6rem 0.9rem',
          color:C.success, fontSize:'0.78rem', fontWeight:600,
          marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center'
        }}>
          <span>🟢 Logged in: {authUser.email}</span>
          <button onClick={handleLogout} style={{
            background:'transparent', border:`1px solid ${C.success}55`,
            color:C.success, borderRadius:'6px', padding:'0.2rem 0.6rem',
            cursor:'pointer', fontSize:'0.7rem', fontWeight:700
          }}>Sign out</button>
        </div>
      )}

      {/* Live Demo */}
      <div style={{ background:C.surface, borderRadius:'10px', padding:'1.2rem', marginBottom:'1.2rem' }}>
        <div style={{ fontSize:'0.7rem', fontWeight:700, color:C.accent,
          textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'0.8rem' }}>
          🔴 Live Demo
        </div>
        <Tabs
          tabs={[{ id:'register', label:'Register' }, { id:'login', label:'Sign In' }]}
          active={tab} onChange={setTab} accent={C.accent}
        />
        <Banner type={banner?.type} msg={banner?.msg} />
        <Field label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com" disabled={loading} accent={C.accent} />
        <Field label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)}
          placeholder="min 6 chars" disabled={loading} accent={C.accent} />
        <Btn
          label={tab === 'register' ? 'Create Account' : 'Sign In'}
          onClick={tab === 'register' ? handleRegister : handleLogin}
          color={C.accent} loading={loading} fullWidth
        />
      </div>

      {/* Code */}
      <div style={{ fontSize:'0.7rem', fontWeight:700, color:C.muted,
        textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'0.6rem' }}>
        📄 {tab === 'register' ? 'Register Code' : 'Login Code'}
      </div>
      <CodeBlock lines={tab === 'register' ? registerCode : loginCode} />

      {/* Key insight */}
      <div style={{
        background:C.accent+'10', border:`1px solid ${C.accent}33`,
        borderRadius:'8px', padding:'0.8rem 1rem', fontSize:'0.75rem',
        color:C.text, lineHeight:1.7
      }}>
        <strong style={{color:C.accent}}>🔑 Key Insight:</strong> Firebase Auth uses server-side
        bcrypt hashing. Your plain password travels over HTTPS, gets hashed, and the hash is stored.
        On sign-in, the hash is compared — the original password is <em>never retrievable</em>.
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PANEL B — Plain-text Firestore (educational, insecure)
// ═══════════════════════════════════════════════════════════════════════════════
function PlainTextPanel() {
  const [tab, setTab] = useState('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState(null);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [dbUsers, setDbUsers] = useState([]);
  const [showDb, setShowDb] = useState(false);

  const setBan = (type, msg) => setBanner({ type, msg });
  const clear = () => setBanner(null);

  const fetchUsers = async () => {
    try {
      const snap = await getDocs(collection(db, 'demo_users'));
      setDbUsers(snap.docs.map(d => d.data()));
    } catch { setDbUsers([]); }
  };

  // Register — stores plain text password
  const handleRegister = async () => {
    if (!username || !password || !email) return setBan('warn', 'Fill in all three fields.');
    setLoading(true); clear();
    try {
      const userRef = doc(collection(db, 'demo_users'), username);
      await setDoc(userRef, {
        username,
        password,          // ← stored as plain text (educational demo!)
        email,
        createdAt: new Date().toISOString()
      });
      setBan('success', `User "${username}" registered with plain-text password. Tap "👁 View Firestore" to see exactly what was stored.`);
      setUsername(''); setPassword(''); setEmail('');
      fetchUsers();
    } catch (err) {
      setBan('error', err.message);
    }
    setLoading(false);
  };

  // Login — fetches and compares plain text
  const handleLogin = async () => {
    if (!username || !password) return setBan('warn', 'Fill in username and password.');
    setLoading(true); clear();
    try {
      const q = query(collection(db, 'demo_users'), where('username', '==', username));
      const snap = await getDocs(q);
      if (snap.empty) { setBan('error', 'User not found.'); setLoading(false); return; }
      const userData = snap.docs[0].data();
      // ⚠️ Plain-text comparison (never do this in production)
      if (userData.password === password) {
        setLoggedInUser(userData);
        setBan('success', `Login successful! (Plain-text match: "${password}" === "${userData.password}")`);
      } else {
        setBan('error', `Wrong password. Stored: "${userData.password}" | You entered: "${password}"`);
      }
    } catch (err) {
      setBan('error', err.message);
    }
    setLoading(false);
  };

  const handleLogout = () => { setLoggedInUser(null); setBan('info','Logged out.'); };

  const handleDeleteUser = async (uname) => {
    try {
      await deleteDoc(doc(db, 'demo_users', uname));
      fetchUsers();
    } catch {}
  };

  useEffect(() => { fetchUsers(); }, []);

  const registerCode = [
    "// ⚠️ INSECURE — for education only. Never do this in production!",
    "import { db } from './firebase-config';",
    "import { collection, doc, setDoc } from 'firebase/firestore';",
    "",
    "async function registerUser(username, password, email) {",
    "  const userRef = doc(collection(db, 'users'), username);",
    "  await setDoc(userRef, {",
    "    username: username,",
    "    password: password,   // ← ⚠️ stored as PLAIN TEXT",
    "    email: email,",
    "    createdAt: new Date()",
    "  });",
    "  // Anyone with DB access can now read your password!",
    "}",
  ];

  const loginCode = [
    "// ⚠️ INSECURE — plain-text string comparison",
    "import { collection, query, where, getDocs } from 'firebase/firestore';",
    "",
    "async function loginUser(username, enteredPassword) {",
    "  const q = query(",
    "    collection(db, 'users'),",
    "    where('username', '==', username)",
    "  );",
    "  const snap = await getDocs(q);",
    "  if (snap.empty) return null;",
    "",
    "  const userData = snap.docs[0].data();",
    "",
    "  // ⚠️ Direct string comparison — insecure!",
    "  if (userData.password === enteredPassword) {",
    "    return userData; // Login 'success'",
    "  }",
    "  return null;",
    "}",
  ];

  return (
    <div style={{
      background:C.card, border:`1.5px solid ${C.danger}44`,
      borderRadius:'16px', padding:'1.8rem', display:'flex',
      flexDirection:'column', gap:'0', flex:1, minWidth:0
    }}>
      {/* Header */}
      {sectionTitle('⚠️', 'Firestore Plain-Text Password — INSECURE', C.danger)}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1.2rem', flexWrap:'wrap' }}>
        {pill('Educational Only', C.warn)}
        {pill('Never In Production', C.danger)}
        {pill('Passwords Exposed', C.danger)}
      </div>
      <p style={{ fontSize:'0.78rem', color:C.muted, lineHeight:1.7, marginBottom:'1.2rem' }}>
        This stores the password in Firestore <strong style={{color:C.danger}}>exactly as typed</strong>.
        Anyone with database access — or a data breach — can read every password instantly.
      </p>

      {/* Logged-in indicator */}
      {loggedInUser && (
        <div style={{
          background:C.warn+'15', border:`1px solid ${C.warn}33`,
          borderRadius:'8px', padding:'0.6rem 0.9rem',
          color:C.warn, fontSize:'0.78rem', fontWeight:600,
          marginBottom:'1rem', display:'flex', justifyContent:'space-between', alignItems:'center'
        }}>
          <span>⚠️ "Logged in" as: {loggedInUser.username} (no real session!)</span>
          <button onClick={handleLogout} style={{
            background:'transparent', border:`1px solid ${C.warn}55`,
            color:C.warn, borderRadius:'6px', padding:'0.2rem 0.6rem',
            cursor:'pointer', fontSize:'0.7rem', fontWeight:700
          }}>Log out</button>
        </div>
      )}

      {/* Live demo */}
      <div style={{ background:C.surface, borderRadius:'10px', padding:'1.2rem', marginBottom:'1.2rem' }}>
        <div style={{ fontSize:'0.7rem', fontWeight:700, color:C.danger,
          textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'0.8rem' }}>
          🔴 Live Demo
        </div>
        <Tabs
          tabs={[{ id:'register', label:'Register' }, { id:'login', label:'Sign In' }]}
          active={tab} onChange={setTab} accent={C.danger}
        />
        <Banner type={banner?.type} msg={banner?.msg} />
        <Field label="Username" value={username} onChange={e => setUsername(e.target.value)}
          placeholder="e.g. student123" disabled={loading} accent={C.danger} />
        {tab === 'register' && (
          <Field label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com" disabled={loading} accent={C.danger} />
        )}
        <Field label="Password (will be stored as plain text!)" type="text"
          value={password} onChange={e => setPassword(e.target.value)}
          placeholder="type anything..." disabled={loading} accent={C.danger} />
        <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.2rem' }}>
          <Btn
            label={tab === 'register' ? 'Register (Insecure)' : 'Login (Insecure)'}
            onClick={tab === 'register' ? handleRegister : handleLogin}
            color={C.danger} loading={loading} fullWidth
          />
          <Btn
            label={showDb ? 'Hide DB' : '👁 View DB'}
            onClick={() => { fetchUsers(); setShowDb(v => !v); }}
            color={C.muted} outline
          />
        </div>

        {/* Live DB view — shows passwords in plain text! */}
        {showDb && (
          <div style={{ marginTop:'1rem', borderRadius:'8px', overflow:'hidden', border:`1px solid ${C.border}` }}>
            <div style={{
              background:C.danger+'15', padding:'0.5rem 0.8rem',
              fontSize:'0.68rem', fontWeight:700, color:C.danger,
              display:'flex', justifyContent:'space-between'
            }}>
              <span>🗄️ Firestore: demo_users collection</span>
              <span>⚠️ Passwords are fully readable!</span>
            </div>
            {dbUsers.length === 0
              ? <div style={{ padding:'0.8rem', color:C.muted, fontSize:'0.75rem' }}>No users yet. Register one above.</div>
              : dbUsers.map((u, i) => (
                <div key={i} style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'0.5rem 0.8rem', borderTop:`1px solid ${C.border}`,
                  fontSize:'0.72rem', gap:'0.5rem'
                }}>
                  <div style={{ color:C.text }}>
                    <span style={{ color:C.codeBlue, fontWeight:700 }}>{u.username}</span>
                    <span style={{ color:C.muted }}> / </span>
                    <span style={{ color:C.danger, fontWeight:700 }}>{u.password}</span>
                    <span style={{ color:C.muted }}> ({u.email})</span>
                  </div>
                  <button onClick={() => handleDeleteUser(u.username)} style={{
                    background:'transparent', border:`1px solid ${C.danger}44`,
                    color:C.danger, borderRadius:'4px', padding:'0.15rem 0.4rem',
                    cursor:'pointer', fontSize:'0.65rem'
                  }}>del</button>
                </div>
              ))
            }
          </div>
        )}
      </div>

      {/* Code */}
      <div style={{ fontSize:'0.7rem', fontWeight:700, color:C.muted,
        textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'0.6rem' }}>
        📄 {tab === 'register' ? 'Register Code' : 'Login Code'}
      </div>
      <CodeBlock lines={tab === 'register' ? registerCode : loginCode} />

      {/* Key insight */}
      <div style={{
        background:C.danger+'10', border:`1px solid ${C.danger}33`,
        borderRadius:'8px', padding:'0.8rem 1rem', fontSize:'0.75rem',
        color:C.text, lineHeight:1.7
      }}>
        <strong style={{color:C.danger}}>⚠️ Why This is Dangerous:</strong> A single Firestore rule
        misconfiguration, an insider threat, or a data export would expose <em>every user's password
        in readable form</em>. Attackers can also then try the same password on Gmail, banks, etc.
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// COMPARISON TABLE
// ═══════════════════════════════════════════════════════════════════════════════
function ComparisonTable() {
  const rows = [
    ['Password stored as',    'bcrypt hash (unreadable)',         'Plain text (fully readable)',  true],
    ['DB breach impact',       'Hashes useless to attacker',      'All passwords exposed',        true],
    ['Firebase Console access','Cannot see passwords',            'Can read all passwords',       true],
    ['Code complexity',        'Simple (2 Firebase Auth calls)',   'More code needed',             true],
    ['Use in production',      '✅ Yes',                          '❌ Never',                     true],
    ['Good for learning',      '✅ Best practice patterns',       '✅ Understanding mechanics',   false],
  ];
  return (
    <div style={{ background:C.card, border:`1px solid ${C.border}`,
      borderRadius:'16px', padding:'1.8rem', marginBottom:'2rem' }}>
      <h2 style={{ margin:'0 0 1.2rem', fontSize:'1rem', fontWeight:800, color:C.text }}>
        📊 Side-by-Side Comparison
      </h2>
      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.8rem' }}>
          <thead>
            <tr>
              {['Feature', '🔐 Firebase Auth', '⚠️ Plain-Text Firestore'].map((h,i) => (
                <th key={i} style={{
                  padding:'0.6rem 1rem', textAlign: i===0?'left':'center',
                  color: i===0?C.muted : i===1?C.accent:C.danger,
                  borderBottom:`2px solid ${C.border}`, fontWeight:800, fontSize:'0.75rem',
                  textTransform:'uppercase', letterSpacing:'0.5px'
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([feat, secure, insecure, isSecurity], i) => (
              <tr key={i} style={{ background: i%2===0?'transparent':'#ffffff05' }}>
                <td style={{ padding:'0.6rem 1rem', color:C.muted, fontWeight:600 }}>{feat}</td>
                <td style={{ padding:'0.6rem 1rem', color: isSecurity?C.success:C.text,
                  textAlign:'center' }}>{secure}</td>
                <td style={{ padding:'0.6rem 1rem', color: isSecurity?C.danger:C.text,
                  textAlign:'center' }}>{insecure}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function FirebaseLoginDemo({ onNavigate }) {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Fira+Code:wght@400;500&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(20px); }
          to   { opacity:1; transform:translateY(0); }
        }
        * { box-sizing: border-box; margin:0; padding:0; }
        body { background: ${C.bg}; font-family: 'Inter', sans-serif; }
        input::placeholder { color: ${C.muted}; opacity:0.6; }
        ::-webkit-scrollbar { width:6px; height:6px; }
        ::-webkit-scrollbar-track { background:${C.bg}; }
        ::-webkit-scrollbar-thumb { background:${C.border}; border-radius:3px; }
      `}</style>

      <div style={{ minHeight:'100vh', background:C.bg, color:C.text,
        fontFamily:"'Inter', sans-serif", padding:'2rem 1.5rem', animation:'fadeUp 0.4s ease-out' }}>
        
        {/* ── Back nav ── */}
        {onNavigate && (
          <button onClick={() => onNavigate('/')} style={{
            background:'transparent', border:`1px solid ${C.border}`,
            color:C.muted, borderRadius:'8px', padding:'0.4rem 0.9rem',
            fontSize:'0.78rem', cursor:'pointer', marginBottom:'2rem', display:'flex',
            alignItems:'center', gap:'0.4rem'
          }}>← Back to App</button>
        )}

        {/* ── Hero ── */}
        <div style={{ maxWidth:'900px', margin:'0 auto 2.5rem', textAlign:'center' }}>
          <div style={{
            display:'inline-flex', alignItems:'center', gap:'0.4rem',
            background:`${C.warn}18`, border:`1px solid ${C.warn}44`,
            borderRadius:'20px', padding:'0.3rem 0.9rem', marginBottom:'1.2rem',
            fontSize:'0.72rem', fontWeight:700, color:C.warn
          }}>
            ⚠️ EDUCATIONAL DEMO ONLY — Do not use plain-text storage in production
          </div>
          <h1 style={{ fontSize:'clamp(1.6rem,4vw,2.5rem)', fontWeight:800, lineHeight:1.2,
            background:`linear-gradient(135deg, ${C.accent}, #a78bfa, ${C.danger})`,
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
            backgroundClip:'text', marginBottom:'1rem' }}>
            Firebase Login: Two Approaches Explained
          </h1>
          <p style={{ fontSize:'0.9rem', color:C.muted, lineHeight:1.8, maxWidth:'600px', margin:'0 auto' }}>
            Understand the difference between <strong style={{color:C.accent}}>Firebase Authentication</strong> (secure, production-ready)
            and <strong style={{color:C.danger}}>plain-text Firestore storage</strong> (insecure, for learning mechanics only).
            Both demos are fully live and connected to Firebase.
          </p>
        </div>

        <div style={{ maxWidth:'1200px', margin:'0 auto' }}>
          {/* ── Comparison table ── */}
          <ComparisonTable />

          {/* ── Two panels ── */}
          <div style={{
            display:'flex', gap:'1.5rem', alignItems:'flex-start',
            flexWrap:'wrap'
          }}>
            <SecureAuthPanel />
            <PlainTextPanel />
          </div>

          {/* ── Learning notes ── */}
          <div style={{
            marginTop:'2rem', background:C.card, border:`1px solid ${C.border}`,
            borderRadius:'16px', padding:'1.8rem'
          }}>
            <h2 style={{ fontSize:'1rem', fontWeight:800, marginBottom:'1rem', color:C.text }}>
              📚 What to Learn Next
            </h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:'1rem' }}>
              {[
                ['🔑 Hashing & Salting', 'Learn why bcrypt adds a random salt before hashing to prevent rainbow table attacks.'],
                ['🛡️ Firebase Security Rules', 'Lock down your Firestore so only authenticated users can read their own data.'],
                ['🪙 Custom Tokens', 'Use Cloud Functions to issue Firebase custom tokens for non-email auth systems.'],
                ['🔐 OAuth & SSO', 'Explore Google/GitHub sign-in via Firebase Auth providers for production apps.'],
              ].map(([title, desc]) => (
                <div key={title} style={{
                  background:C.surface, borderRadius:'10px', padding:'1rem',
                  border:`1px solid ${C.border}`
                }}>
                  <div style={{ fontWeight:700, color:C.text, marginBottom:'0.4rem', fontSize:'0.85rem' }}>{title}</div>
                  <div style={{ color:C.muted, fontSize:'0.75rem', lineHeight:1.6 }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
