// src/views/OnlineHelp.jsx - YBS Help Portal Clone
import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faChevronRight, faChevronDown, faChevronUp, faLock, faUser, faShieldHalved, 
  faInfoCircle, faArrowRight, faSearch, faQuestionCircle, faMobileScreenButton, 
  faCircleCheck, faTriangleExclamation, faEnvelope, faPhone, faTimes
} from '@fortawesome/free-solid-svg-icons';
import { faFacebook, faTwitter, faLinkedin, faInstagram } from '@fortawesome/free-brands-svg-icons';

export default function OnlineHelp({ onNavigate, user }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  
  // Accordion state
  const [openSection, setOpenSection] = useState(null);

  // Recovery views
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [showUsernameRecovery, setShowUsernameRecovery] = useState(false);
  
  // Input fields for recovery
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryAccount, setRecoveryAccount] = useState('');
  const [recoveryDob, setRecoveryDob] = useState('');
  const [recoverySuccess, setRecoverySuccess] = useState('');
  const [recoveryError, setRecoveryError] = useState('');
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  const toggleSection = (id) => {
    setOpenSection(openSection === id ? null : id);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    
    const queries = searchQuery.toLowerCase();
    const articles = [
      { t: 'How do I register?', d: 'Click the "Register now" button on the online help page. You will need your 10-digit account number, registered email/phone access, and must be 16 or over.' },
      { t: 'Reset password', d: 'Click "Reset your password" under the forgotten login details section. Enter your account number and registered email to receive a secure link.' },
      { t: 'Forgot customer number', d: 'Click "Get a reminder of your customer number or username" under the login details section. Enter your registered email and DOB to retrieve it.' },
      { t: 'Is it secure?', d: 'Yes. Unity Trust Bank uses bank-grade 256-bit SSL encryption and strict client-side end-to-end authorization keys.' },
      { t: 'Mobile app support', d: 'Our mobile app is available on iOS App Store and Google Play. It provides biometric login, transaction vaults, and card freeze controls.' }
    ];

    const filtered = articles.filter(a => a.t.toLowerCase().includes(queries) || a.d.toLowerCase().includes(queries));
    setSearchResults(filtered);
  };

  const handlePasswordResetSubmit = (e) => {
    e.preventDefault();
    setRecoveryError('');
    setRecoverySuccess('');
    if (!recoveryAccount || !recoveryEmail) {
      setRecoveryError('Please fill in all fields.');
      return;
    }
    setRecoveryLoading(true);
    setTimeout(() => {
      setRecoveryLoading(false);
      setRecoverySuccess('A secure password reset link has been dispatched to your email address.');
      setRecoveryEmail('');
      setRecoveryAccount('');
    }, 1500);
  };

  const handleUsernameRecoverySubmit = (e) => {
    e.preventDefault();
    setRecoveryError('');
    setRecoverySuccess('');
    if (!recoveryEmail || !recoveryDob) {
      setRecoveryError('Please fill in all fields.');
      return;
    }
    setRecoveryLoading(true);
    setTimeout(() => {
      setRecoveryLoading(false);
      setRecoverySuccess('Your Yorkshire Customer Number reminder has been successfully sent to your email.');
      setRecoveryEmail('');
      setRecoveryDob('');
    }, 1500);
  };

  return (
    <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', fontFamily: "'Outfit', 'Inter', sans-serif", color: '#2C3E50', webkitFontSmoothing: 'antialiased' }}>
      
      {/* ── YBS BRAND HEADER ── */}
      <header style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: '1140px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
          
          {/* Logo with 2x3 block grid (4 green, 2 grey) */}
          <div onClick={() => onNavigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 10px)', gap: '4px' }}>
              <div style={{ width: '10px', height: '10px', backgroundColor: '#008839' }}></div>
              <div style={{ width: '10px', height: '10px', backgroundColor: '#008839' }}></div>
              <div style={{ width: '10px', height: '10px', backgroundColor: '#008839' }}></div>
              <div style={{ width: '10px', height: '10px', backgroundColor: '#718096' }}></div>
              <div style={{ width: '10px', height: '10px', backgroundColor: '#008839' }}></div>
              <div style={{ width: '10px', height: '10px', backgroundColor: '#718096' }}></div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.1' }}>
              <span style={{ fontWeight: '800', fontSize: '0.9rem', color: '#008839', letterSpacing: '0.5px', fontFamily: "'Outfit', sans-serif" }}>YORKSHIRE</span>
              <span style={{ fontWeight: '400', fontSize: '0.85rem', color: '#332840', letterSpacing: '0.5px', fontFamily: "'Outfit', sans-serif" }}>DIGITAL MONIE</span>
            </div>
          </div>

          {/* Menus */}
          <nav style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#332840', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              Savings <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: '0.65rem', opacity: 0.7 }} />
            </span>
            <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#332840', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              Mortgages <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: '0.65rem', opacity: 0.7 }} />
            </span>
            <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#332840', cursor: 'pointer' }}>Insurance</span>
            <span style={{ fontWeight: '700', fontSize: '0.9rem', color: '#008839', cursor: 'pointer' }} onClick={() => onNavigate('/online-help')}>Help</span>
          </nav>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.9rem' }}>
            <span style={{ color: '#332840', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <FontAwesomeIcon icon={faSearch} style={{ fontSize: '0.85rem' }} /> Search
            </span>
            <span style={{ color: '#332840', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <FontAwesomeIcon icon={faUser} style={{ fontSize: '0.85rem' }} /> Branch
            </span>
            <span onClick={() => onNavigate('/register')} style={{ color: '#332840', cursor: 'pointer', fontWeight: '500' }}>Register</span>
            <button 
              onClick={() => onNavigate(user ? '/dashboard' : '/login')}
              style={{ backgroundColor: '#008839', color: '#ffffff', border: 'none', padding: '0.5rem 1.25rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}
            >
              {user ? 'Go to Account' : 'Log in'}
            </button>
          </div>

        </div>
      </header>

      {/* ── BREADCRUMB ── */}
      <div style={{ maxWidth: '1140px', margin: '0 auto', padding: '1rem 1rem 0 1rem', fontSize: '0.72rem', color: '#008839', fontWeight: '800', display: 'flex', gap: '0.4rem', alignItems: 'center', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        <span style={{ cursor: 'pointer' }} onClick={() => onNavigate('/')}>Help and support</span>
        <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: '0.6rem', color: '#718096' }} />
        <span style={{ color: '#718096' }}>My online account</span>
      </div>

      {/* ── HERO WAVE SECTION ── */}
      <div style={{ background: 'linear-gradient(180deg, #F4F7F9 0%, #EEF2F4 100%)', padding: '3.5rem 1rem 4rem 1rem', position: 'relative', overflow: 'hidden', borderRadius: '0 0 100% 100% / 0 0 3% 3%' }}>
        <div style={{ maxWidth: '1140px', margin: '0 auto', padding: '0 1rem' }}>
          <h1 style={{ fontSize: '3rem', fontWeight: '800', color: '#332840', margin: '0 0 1rem 0', fontFamily: "'Outfit', sans-serif", letterSpacing: '-0.5px', textTransform: 'uppercase' }}>
            Register for online services
          </h1>
          <p style={{ fontSize: '1.4rem', color: '#332840', margin: '0 0 0.5rem 0', fontWeight: '500' }}>
            Instant, secure access to your account.
          </p>
          <p style={{ fontSize: '1rem', color: '#332840', margin: '0 0 2rem 0', fontWeight: '700' }}>
            If you opened your account online, you're automatically registered for online services.
          </p>

          <div style={{ marginTop: '2.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#332840', marginBottom: '1rem' }}>You'll need:</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.95rem', color: '#332840' }}>
                <span style={{ display: 'inline-block', width: '9px', height: '9px', backgroundColor: '#008839', marginRight: '0.75rem' }}></span>
                any of your Unity Trust Bank account numbers
              </div>
              <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.95rem', color: '#332840' }}>
                <span style={{ display: 'inline-block', width: '9px', height: '9px', backgroundColor: '#008839', marginRight: '0.75rem' }}></span>
                access to the phone number or email address linked to your account
              </div>
              <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.95rem', color: '#332840' }}>
                <span style={{ display: 'inline-block', width: '9px', height: '9px', backgroundColor: '#008839', marginRight: '0.75rem' }}></span>
                to be aged 16 or over.
              </div>
            </div>

            <button 
              onClick={() => onNavigate('/register')}
              style={{ backgroundColor: '#008839', color: '#ffffff', border: 'none', padding: '0.75rem 1.75rem', borderRadius: '4px', fontSize: '0.95rem', fontWeight: '700', cursor: 'pointer' }}
            >
              Register now
            </button>
          </div>
        </div>
      </div>

      {/* ── CORE FAQS & LOG IN SEGMENTS ── */}
      <main style={{ maxWidth: '1140px', margin: '3.5rem auto 5rem auto', padding: '0 2rem', display: 'flex', flexDirection: 'column', gap: '3.5rem' }}>
        
        {/* Section 1: When can I register */}
        <section>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#332840', marginBottom: '1.5rem', fontFamily: "'Outfit', sans-serif" }}>
            When can I register for online services?
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '0.95rem', color: '#332840', lineHeight: '1.6' }}>
            <p style={{ margin: 0 }}>
              <strong>Opened a savings account in a branch?</strong> You can register for online services straight away.
            </p>
            <p style={{ margin: 0 }}>
              <strong>Have a mortgage?</strong> You can register as soon as your mortgage starts.
            </p>
          </div>
        </section>

        {/* Section 2: Already registered but forgotten details */}
        <section>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#332840', marginBottom: '1.25rem', fontFamily: "'Outfit', sans-serif" }}>
            Already registered but forgotten your login details?
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '1rem' }}>
            <span 
              onClick={() => { setShowPasswordReset(true); setShowUsernameRecovery(false); setRecoverySuccess(''); setRecoveryError(''); }}
              style={{ color: '#008839', textDecoration: 'underline', fontWeight: '700', cursor: 'pointer', display: 'inline-block' }}
            >
              Reset your password
            </span>
            <span 
              onClick={() => { setShowUsernameRecovery(true); setShowPasswordReset(false); setRecoverySuccess(''); setRecoveryError(''); }}
              style={{ color: '#008839', textDecoration: 'underline', fontWeight: '700', cursor: 'pointer', display: 'inline-block' }}
            >
              Get a reminder of your customer number or username
            </span>
          </div>
        </section>

        {/* Dynamic Recovery Box */}
        {(showPasswordReset || showUsernameRecovery) && (
          <section style={{ backgroundColor: '#ffffff', border: '1px solid #CBD5E0', borderRadius: '8px', padding: '2rem', position: 'relative', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', maxWidth: '540px' }}>
            <button 
              onClick={() => { setShowPasswordReset(false); setShowUsernameRecovery(false); setRecoverySuccess(''); setRecoveryError(''); }}
              style={{ position: 'absolute', right: '1rem', top: '1rem', border: 'none', background: 'none', cursor: 'pointer', color: '#718096', fontSize: '1.1rem' }}
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>

            {showPasswordReset && (
              <form onSubmit={handlePasswordResetSubmit}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#332840', marginBottom: '0.5rem' }}>Reset Password</h3>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '1.25rem' }}>Provide details below to reset your secure passcode.</p>
                
                {recoveryError && <div style={{ fontSize: '0.85rem', color: '#E53E3E', marginBottom: '1rem' }}><FontAwesomeIcon icon={faTriangleExclamation} /> {recoveryError}</div>}
                {recoverySuccess && <div style={{ fontSize: '0.85rem', color: '#38A169', marginBottom: '1rem' }}><FontAwesomeIcon icon={faCircleCheck} /> {recoverySuccess}</div>}

                {!recoverySuccess && (
                  <>
                    <div style={{ marginBottom: '1rem' }}>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#4A5568', marginBottom: '0.35rem' }}>10-Digit Account Number</label>
                      <input 
                        type="text" 
                        required 
                        value={recoveryAccount}
                        onChange={(e) => setRecoveryAccount(e.target.value)}
                        style={{ width: '100%', padding: '0.55rem 0.75rem', fontSize: '0.9rem', borderRadius: '4px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#4A5568', marginBottom: '0.35rem' }}>Registered Email</label>
                      <input 
                        type="email" 
                        required
                        value={recoveryEmail}
                        onChange={(e) => setRecoveryEmail(e.target.value)}
                        style={{ width: '100%', padding: '0.55rem 0.75rem', fontSize: '0.9rem', borderRadius: '4px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }}
                      />
                    </div>
                    <button 
                      type="submit" 
                      style={{ backgroundColor: '#008839', color: '#ffffff', border: 'none', padding: '0.65rem 1.5rem', borderRadius: '4px', fontSize: '0.88rem', fontWeight: '700', cursor: 'pointer' }}
                      disabled={recoveryLoading}
                    >
                      {recoveryLoading ? 'Processing...' : 'Send reset link'}
                    </button>
                  </>
                )}
              </form>
            )}

            {showUsernameRecovery && (
              <form onSubmit={handleUsernameRecoverySubmit}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#332840', marginBottom: '0.5rem' }}>Retrieve customer number</h3>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '1.25rem' }}>Provide details below to retrieve your Customer Number.</p>
                
                {recoveryError && <div style={{ fontSize: '0.85rem', color: '#E53E3E', marginBottom: '1rem' }}><FontAwesomeIcon icon={faTriangleExclamation} /> {recoveryError}</div>}
                {recoverySuccess && <div style={{ fontSize: '0.85rem', color: '#38A169', marginBottom: '1rem' }}><FontAwesomeIcon icon={faCircleCheck} /> {recoverySuccess}</div>}

                {!recoverySuccess && (
                  <>
                    <div style={{ marginBottom: '1rem' }}>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#4A5568', marginBottom: '0.35rem' }}>Registered Email</label>
                      <input 
                        type="email" 
                        required 
                        value={recoveryEmail}
                        onChange={(e) => setRecoveryEmail(e.target.value)}
                        style={{ width: '100%', padding: '0.55rem 0.75rem', fontSize: '0.9rem', borderRadius: '4px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }}
                      />
                    </div>
                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#4A5568', marginBottom: '0.35rem' }}>Date of Birth</label>
                      <input 
                        type="date" 
                        required
                        value={recoveryDob}
                        onChange={(e) => setRecoveryDob(e.target.value)}
                        style={{ width: '100%', padding: '0.55rem 0.75rem', fontSize: '0.9rem', borderRadius: '4px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }}
                      />
                    </div>
                    <button 
                      type="submit" 
                      style={{ backgroundColor: '#008839', color: '#ffffff', border: 'none', padding: '0.65rem 1.5rem', borderRadius: '4px', fontSize: '0.88rem', fontWeight: '700', cursor: 'pointer' }}
                      disabled={recoveryLoading}
                    >
                      {recoveryLoading ? 'Processing...' : 'Send customer number'}
                    </button>
                  </>
                )}
              </form>
            )}
          </section>
        )}

      </main>

      {/* ── YBS GREY DETAILED FOOTER ── */}
      <footer style={{ backgroundColor: '#DCDCDC', color: '#4A5568', padding: '4rem 1rem 3rem 1rem', borderTop: '6px solid #008839' }}>
        <div style={{ maxWidth: '1140px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          
          {/* Main columns */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '3rem', borderBottom: '1px solid #CBD5E0', paddingBottom: '3rem' }}>
            
            {/* Products Column */}
            <div>
              <h4 style={{ color: '#332840', fontWeight: '800', marginBottom: '1.5rem', fontSize: '1.05rem', fontFamily: "'Outfit', sans-serif" }}>Our products</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => onNavigate('/')}>
                  <span style={{ display: 'inline-block', width: '6px', height: '6px', backgroundColor: '#008839', marginRight: '0.6rem' }}></span>
                  Mortgages
                </li>
                <li style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => onNavigate('/')}>
                  <span style={{ display: 'inline-block', width: '6px', height: '6px', backgroundColor: '#008839', marginRight: '0.6rem' }}></span>
                  Savings
                </li>
                <li style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => onNavigate('/')}>
                  <span style={{ display: 'inline-block', width: '6px', height: '6px', backgroundColor: '#008839', marginRight: '0.6rem' }}></span>
                  Insurance
                </li>
                <li style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => onNavigate('/online-help')}>
                  <span style={{ display: 'inline-block', width: '6px', height: '6px', backgroundColor: '#008839', marginRight: '0.6rem' }}></span>
                  Help &amp; support
                </li>
                <li style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => onNavigate('/')}>
                  <span style={{ display: 'inline-block', width: '6px', height: '6px', backgroundColor: '#008839', marginRight: '0.6rem' }}></span>
                  Branch finder
                </li>
              </ul>
            </div>

            {/* Recommended Column */}
            <div>
              <h4 style={{ color: '#332840', fontWeight: '800', marginBottom: '1.5rem', fontSize: '1.05rem', fontFamily: "'Outfit', sans-serif" }}>Recommended</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => onNavigate('/')}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#008839" strokeWidth="3"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                  Why choose us?
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => onNavigate('/')}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#008839" strokeWidth="3"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                  Our history
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => onNavigate('/')}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#008839" strokeWidth="3"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                  Our community work
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => onNavigate('/')}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#008839" strokeWidth="3"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                  About society
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => onNavigate('/')}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#008839" strokeWidth="3"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
                  Have you tried our app?
                </li>
              </ul>
            </div>

            {/* Right Brand & Search Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'flex-start' }}>
              
              {/* Logo block */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', opacity: 0.85 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 10px)', gap: '4px' }}>
                  <div style={{ width: '10px', height: '10px', backgroundColor: '#4A5568' }}></div>
                  <div style={{ width: '10px', height: '10px', backgroundColor: '#4A5568' }}></div>
                  <div style={{ width: '10px', height: '10px', backgroundColor: '#4A5568' }}></div>
                  <div style={{ width: '10px', height: '10px', backgroundColor: '#718096' }}></div>
                  <div style={{ width: '10px', height: '10px', backgroundColor: '#4A5568' }}></div>
                  <div style={{ width: '10px', height: '10px', backgroundColor: '#718096' }}></div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.1' }}>
                  <span style={{ fontWeight: '800', fontSize: '0.85rem', color: '#4A5568', letterSpacing: '0.5px' }}>YORKSHIRE</span>
                  <span style={{ fontWeight: '400', fontSize: '0.8rem', color: '#4A5568', letterSpacing: '0.5px' }}>DIGITAL MONIE</span>
                </div>
              </div>

              {/* Social Icons */}
              <div style={{ display: 'flex', gap: '1rem', fontSize: '1.2rem', color: '#4A5568' }}>
                <FontAwesomeIcon icon={faFacebook} style={{ cursor: 'pointer' }} />
                <FontAwesomeIcon icon={faTwitter} style={{ cursor: 'pointer' }} />
                <FontAwesomeIcon icon={faLinkedin} style={{ cursor: 'pointer' }} />
                <FontAwesomeIcon icon={faInstagram} style={{ cursor: 'pointer' }} />
              </div>

              {/* Input box */}
              <form onSubmit={handleSearch} style={{ display: 'flex', width: '100%', maxWidth: '280px', height: '40px' }}>
                <input 
                  type="text" 
                  placeholder="Search, ask a question" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.85rem',
                    borderRadius: '4px 0 0 4px',
                    border: '1px solid #CBD5E0',
                    outline: 'none'
                  }}
                />
                <button 
                  type="submit" 
                  style={{
                    backgroundColor: '#008839',
                    color: '#ffffff',
                    border: 'none',
                    width: '44px',
                    borderRadius: '0 4px 4px 0',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <FontAwesomeIcon icon={faSearch} />
                </button>
              </form>

            </div>

          </div>

          {/* Bottom text */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', fontSize: '0.8rem', color: '#718096' }}>
            <div style={{ display: 'flex', gap: '0.75rem', fontWeight: '700', flexWrap: 'wrap', color: '#4A5568' }}>
              {['Careers', 'Media Centre', 'Investor relations', 'Guides', 'Privacy', 'Cookies', 'Security', 'Legal', 'Accessibility'].map((link, i) => (
                <span key={i} style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ cursor: 'pointer' }} onClick={() => onNavigate('/')}>{link}</span>
                  {i < 8 && <span style={{ marginLeft: '0.75rem', color: '#CBD5E0' }}>|</span>}
                </span>
              ))}
            </div>

            <p style={{ margin: 0, lineHeight: '1.6' }}>
              Yorkshire Building Society is a member of the Building Societies Association and is authorised by the Prudential Regulation Authority and regulated by the Financial Conduct Authority and the Prudential Regulation Authority. Yorkshire Building Society is entered in the Financial Services Register under registration number 106085. Head Office: Yorkshire House, Yorkshire Drive, Bradford BD5 8LJ. 'YBS Group' or 'Yorkshire Group' refer to Yorkshire Building Society, the trading names under which it operates (Chelsea Building Society, the Chelsea, Norwich &amp; Peterborough Building Society, Norwich &amp; Peterborough and N&amp;P) and its subsidiary companies. FareShare is a registered charity in England &amp; Wales (1100051) and Scotland (SC052672). Small Change Big Difference® is a registered trademark of Yorkshire Building Society.
            </p>
            <p style={{ margin: 0, lineHeight: '1.6' }}>
              This site is intended for UK Residents unless otherwise stated. All communications with us may be monitored/recorded to improve the quality of our service and for your protection and security. *Calls to 0800 numbers are free of charge from a landline or mobile. Calls to 03 numbers are charged at the same standard network rate as 01 or 02 landline numbers, even when calling from a mobile.
            </p>
            <p style={{ margin: 0 }}>
              Google Play and the Google Play logo are trademarks of Google LLC. Apple and the Apple Logo are trademarks of Apple Inc.
            </p>
            <p style={{ margin: 0, color: '#4A5568' }}>
              &copy; 2026 Yorkshire Building Society. All rights reserved. Unity Trust Bank simulation version.
            </p>
          </div>

        </div>
      </footer>

      {/* Floating Chat widget button */}
      <div 
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#008839',
          color: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
          zIndex: 9999,
          fontSize: '0.65rem',
          fontWeight: '800'
        }}
        onClick={() => alert('Simulated Webchat: Our digital support assistant is currently offline.')}
      >
        <span style={{ fontSize: '1.1rem', lineHeight: '1' }}>💬</span>
        <span style={{ marginTop: '2px' }}>Chat</span>
      </div>

    </div>
  );
}
