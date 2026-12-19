// src/components/MobileSidebar.jsx - Yorkshire Digital Monie Modern Dark Mobile Sidebar
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowRight, faUniversity, faWallet, faChartLine, faExchangeAlt, 
  faShieldAlt, faInfoCircle, faSignOutAlt, faTimes, faChevronRight, faHeadphones
} from '@fortawesome/free-solid-svg-icons';

export default function MobileSidebar({ user, isOpen, onClose, onNavigate, onOpenNavModal }) {
  if (!isOpen) return null;

  const menuItems = [
    {
      title: 'About Us',
      action: () => onOpenNavModal ? onOpenNavModal('about') : onNavigate('/'),
      icon: <FontAwesomeIcon icon={faInfoCircle} style={{ color: '#008839' }} />
    },
    {
      title: 'Latest News & Insights',
      action: () => onOpenNavModal ? onOpenNavModal('news') : onNavigate('/'),
      icon: <FontAwesomeIcon icon={faChartLine} style={{ color: '#008839' }} />
    },
    {
      title: 'Fraud & Security Centre',
      action: () => onOpenNavModal ? onOpenNavModal('security') : onNavigate('/'),
      icon: <FontAwesomeIcon icon={faShieldAlt} style={{ color: '#008839' }} />
    },
    {
      title: 'Contact Support',
      action: () => onOpenNavModal ? onOpenNavModal('contact') : onNavigate('/'),
      icon: <FontAwesomeIcon icon={faHeadphones} style={{ color: '#008839' }} />
    },
    {
      title: 'Impact Toolkit',
      action: () => onOpenNavModal ? onOpenNavModal('impact') : onNavigate('/'),
      icon: <FontAwesomeIcon icon={faWallet} style={{ color: '#008839' }} />
    },
    {
      title: 'Online Help & Guides',
      action: () => onNavigate('/online-help'),
      icon: <FontAwesomeIcon icon={faUniversity} style={{ color: '#008839' }} />
    }
  ];

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 5000,
        display: 'flex',
        fontFamily: "'Outfit', 'Inter', sans-serif"
      }}
    >
      {/* Backdrop */}
      <div 
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(4px)'
        }}
      />

      {/* Sidebar Panel */}
      <div 
        style={{
          position: 'relative',
          width: '82%',
          maxWidth: '320px',
          height: '100%',
          backgroundColor: '#09070f', // Match Unity Trust dark theme
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '10px 0 30px rgba(0,0,0,0.6)',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto'
        }}
      >
        {/* Sidebar Header */}
        <div 
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <svg width="24" height="24" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="45" fill="#008839" />
              <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" fill="none" />
              <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
              <span style={{ fontWeight: '800', fontSize: '0.9rem', color: '#ffffff', letterSpacing: '0.5px' }}>Unity Trust</span>
              <span style={{ fontSize: '0.6rem', color: '#008839', letterSpacing: '1px', textTransform: 'uppercase', marginTop: '0.1rem' }}>Positive Change</span>
            </div>
          </div>

          {/* Close Button */}
          <button 
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#a0a0ab',
              cursor: 'pointer',
              fontSize: '1.2rem',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {/* Navigation Menu */}
        <div style={{ flex: 1, padding: '1rem 0' }}>
          {menuItems.map((item, idx) => (
            <div 
              key={idx}
              onClick={() => {
                onClose();
                if (item.action) item.action();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.1rem 1.5rem',
                borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#f3f0f7' }}>
                <span style={{ display: 'flex', alignItems: 'center', width: '20px' }}>{item.icon}</span>
                <span style={{ fontWeight: '600', fontSize: '0.95rem' }}>{item.title}</span>
              </div>
              <FontAwesomeIcon icon={faChevronRight} style={{ fontSize: '0.75rem', color: '#52525b' }} />
            </div>
          ))}
        </div>

        {/* Footer Area with Dynamic Actions */}
        <div style={{ backgroundColor: '#06050a', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
          {user ? (
            <div 
              onClick={() => { onClose(); onNavigate(user.role === 'admin' ? '/admin' : '/dashboard'); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.2rem 1.5rem',
                borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                cursor: 'pointer',
                fontWeight: '700',
                color: '#ffffff',
                fontSize: '0.95rem'
              }}
            >
              <span>Go to Account Dashboard</span>
              <FontAwesomeIcon icon={faChevronRight} style={{ color: '#008839' }} />
            </div>
          ) : (
            <>
              <div 
                onClick={() => { onClose(); onNavigate('/login'); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1.2rem 1.5rem',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                  cursor: 'pointer',
                  fontWeight: '700',
                  color: '#ffffff',
                  fontSize: '0.95rem'
                }}
              >
                <span>Sign In to Vault</span>
                <FontAwesomeIcon icon={faChevronRight} style={{ color: '#008839' }} />
              </div>
              <div 
                onClick={() => { onClose(); onNavigate('/register'); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1.2rem 1.5rem',
                  cursor: 'pointer',
                  fontWeight: '700',
                  color: '#008839',
                  fontSize: '0.95rem'
                }}
              >
                <span>Create Free Profile</span>
                <FontAwesomeIcon icon={faChevronRight} style={{ color: '#008839' }} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
