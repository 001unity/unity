// src/views/Landing.jsx - High-Fidelity Landing Page for Unity Trust Bank
import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch, faChevronDown, faChevronUp, faChevronRight,
  faBars, faTimes, faExclamationTriangle, faInfoCircle,
  faArrowRight, faPlay, faCheck, faBriefcase, faHandHoldingHeart,
  faGraduationCap, faHeartbeat, faHome, faBuilding, faCoins, faUsers
} from '@fortawesome/free-solid-svg-icons';
import MobileSidebar from '../components/MobileSidebar';
import heroImage from '../assets/care_home_hero.png';

export default function Landing({ user, onNavigate }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAlertInfo, setShowAlertInfo] = useState(true);
  const [activeStory, setActiveStory] = useState(0);
  const [calcAmount, setCalcAmount] = useState(10000);
  const [calcDuration, setCalcDuration] = useState(12);
  const [calcTab, setCalcTab] = useState('savings');
  const [activeNavModal, setActiveNavModal] = useState(null);

  // Dynamic feature states
  const [expandNotice, setExpandNotice] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('all');
  const [heroSlide, setHeroSlide] = useState(0);
  const [showCarePreview, setShowCarePreview] = useState(false);

  const heroSlides = [
    {
      h1: <>We sure make <br />a difference</>,
      p: "Together, we're driving positive change for UK communities, charities, and healthcare businesses.",
      btn1: "Read our latest Impact Report",
      btn2: "Explore Impact Hub",
      action1: () => setActiveNavModal('impact'),
      action2: () => { const el = document.getElementById('sectors'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }
    },
    {
      h1: <>Ethical banking <br />with purpose</>,
      p: "100% ethical deposit funding channelled directly into UK healthcare, housing, and social enterprise.",
      btn1: "Apply for Savings Account",
      btn2: "View Sectors We Support",
      action1: () => onNavigate('/register'),
      action2: () => { const el = document.getElementById('sectors'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }
    },
    {
      h1: <>Competitive returns & <br />proven security</>,
      p: "FSCS protected deposits up to £85,000 with 4.25% p.a. savings rate & 256-bit SSL encryption.",
      btn1: "Calculate Savings Returns",
      btn2: "Explore Fraud & Security",
      action1: () => { const el = document.getElementById('calculator'); if (el) el.scrollIntoView({ behavior: 'smooth' }); },
      action2: () => setActiveNavModal('security')
    }
  ];

  // Customer stories data
  const stories = [
    {
      title: "Templeton's Pharmacy",
      quote: "\"Unity stood out because of the personal relationship and support. We felt secure with Unity from the start. We knew they were really interested in our business from the questions they asked us in the early part of the application. They wanted to make sure that this was a suitable business proposition...\"",
      author: "David Steel, Co-owner",
      bgUrl: "https://images.unsplash.com/photo-1607619056574-7b8d304f3c6f?auto=format&fit=crop&q=80&w=600"
    },
    {
      title: "Dental Surgery Group",
      quote: "\"We're a family-run business and we like the way Unity looks after customers like us. We have an open-door policy, and so does Unity. Being able to pick up the phone and speak to our relationship manager whenever we need to is incredibly refreshing.\"",
      author: "Dipen Shah, Co-owner",
      bgUrl: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=600"
    },
    {
      title: "Resonance",
      quote: "\"Unity and our relationship manager, Jason James, understand Community Development Finance Institutions. That was really important to us. Without Unity's backing this fund might not have happened. We needed a big investor to come in. Unity was flexible and supportive.\"",
      author: "Leila Sharland, Head of Growing Enterprises",
      bgUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=600"
    }
  ];

  // Auto scroll stories & hero slides
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStory((prev) => (prev + 1) % stories.length);
      setHeroSlide((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Calculator logic
  const calculateYield = () => {
    const rate = calcTab === 'savings' ? 0.0425 : 0.0510; // 4.25% or 5.10%
    const interest = calcAmount * rate * (calcDuration / 12);
    return (parseFloat(calcAmount) + interest).toFixed(2);
  };

  const sectors = [
    { name: "Businesses and Organisations", icon: faBriefcase, img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=400", desc: "We support businesses committed to addressing positive social, economic or environmental needs throughout the UK." },
    { name: "Charities", icon: faHandHoldingHeart, img: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=400", desc: "Our services are specifically tailored to make it easier for you to create change for the better." },
    { name: "Education", icon: faGraduationCap, img: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=400", desc: "We support organisations that provide access to all levels of education and vocational training courses." },
    { name: "Healthcare", icon: faHeartbeat, img: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=400", desc: "We are proud to support healthcare organisations, such as pharmacies, dental practices, specialist care providers and care homes." },
    { name: "Housing Associations", icon: faHome, img: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=400", desc: "We support organisations that provide safe, affordable housing in local communities." },
    { name: "Local Councils", icon: faBuilding, img: "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&q=80&w=400", desc: "A number of town, parish and community councils choose us because they share our vision of creating a better society." },
    { name: "Responsible Finance", icon: faCoins, img: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=400", desc: "We're committed to helping businesses grow by enabling access to fair and affordable financing through responsible finance providers." },
    { name: "Trade Unions", icon: faUsers, img: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&q=80&w=400", desc: "We're proud of our 40-year relationship with Trade Unions. Our joint philosophy of creating lasting impact is still aligned today." }
  ];

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#282f3b', minHeight: '100vh', fontFamily: "'Outfit', 'Inter', sans-serif", overflowX: 'hidden' }}>

      {/* ── 1. IMPORTANT NOTICE BANNER ── */}
      {showAlertInfo && (
        <div style={{ backgroundColor: '#b00c52', color: '#ffffff', fontSize: '0.88rem', fontWeight: '600', padding: '0.75rem 1.5rem', position: 'relative', zIndex: 1001 }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.75rem', paddingRight: '2rem', cursor: 'pointer' }} onClick={() => setExpandNotice(!expandNotice)}>
            <FontAwesomeIcon icon={faExclamationTriangle} />
            <span>Important information, notices and announcements</span>
            <FontAwesomeIcon icon={expandNotice ? faChevronUp : faChevronDown} style={{ fontSize: '0.75rem' }} />
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); setShowAlertInfo(false); }}
            style={{ position: 'absolute', right: '1.5rem', top: '12px', background: 'none', border: 'none', color: '#ffffff', fontSize: '1rem', cursor: 'pointer' }}
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>

          {/* Expandable Notice Drawer */}
          {expandNotice && (
            <div style={{ maxWidth: '900px', margin: '0.85rem auto 0 auto', background: 'rgba(0,0,0,0.25)', padding: '1rem 1.25rem', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ backgroundColor: '#ffffff', color: '#b00c52', padding: '0.1rem 0.4rem', borderRadius: '3px', fontWeight: '800', fontSize: '0.68rem' }}>RATE NOTICE</span>
                <span>Base rate savings rate maintained at 4.25% p.a. for UK charities and business accounts.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ backgroundColor: '#ffffff', color: '#b00c52', padding: '0.1rem 0.4rem', borderRadius: '3px', fontWeight: '800', fontSize: '0.68rem' }}>SECURITY</span>
                <span>Unity will never ask for your full passcode or 2FA codes over the phone or email.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ backgroundColor: '#ffffff', color: '#b00c52', padding: '0.1rem 0.4rem', borderRadius: '3px', fontWeight: '800', fontSize: '0.68rem' }}>REPORT</span>
                <span>The 2026 Social Impact Report is now published and available for download.</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── 2. WHITE TOP HEADER (Hidden on mobile) ── */}
      <div style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2ede5' }} className="desktop-only">
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1.5rem', position: 'relative' }} className="top-header-container">
          {/* Live Search Bar */}
          <div style={{ position: 'relative' }} className="desktop-only">
            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f1f5f2', borderRadius: '4px', border: '1px solid #c2d6c9', padding: '0.4rem 0.8rem', width: '280px' }}>
              <input
                type="text"
                placeholder="Search services, sectors, help..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: 'none', outline: 'none', width: '100%', fontSize: '0.85rem', color: '#282f3b' }}
              />
              <FontAwesomeIcon icon={faSearch} style={{ color: '#008839', fontSize: '0.85rem', cursor: 'pointer' }} />
            </div>

            {/* Live Autocomplete Dropdown */}
            {searchQuery.trim().length > 0 && (
              <div style={{ position: 'absolute', top: '100%', left: 0, width: '320px', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.15)', zIndex: 2000, marginTop: '0.4rem', padding: '0.5rem 0' }}>
                {[
                  { title: 'Healthcare & Care Homes', type: 'Sector', action: () => { setSearchQuery(''); const el = document.getElementById('sectors'); if (el) el.scrollIntoView({ behavior: 'smooth' }); } },
                  { title: 'Savings Return Calculator', type: 'Tool', action: () => { setSearchQuery(''); const el = document.getElementById('calculator'); if (el) el.scrollIntoView({ behavior: 'smooth' }); } },
                  { title: 'Fraud & Security Centre', type: 'Modal', action: () => { setSearchQuery(''); setActiveNavModal('security'); } },
                  { title: 'Customer Support Hotline', type: 'Contact', action: () => { setSearchQuery(''); setActiveNavModal('contact'); } },
                  { title: 'Social Impact Toolkit', type: 'Modal', action: () => { setSearchQuery(''); setActiveNavModal('impact'); } }
                ].filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase())).map((res, i) => (
                  <div
                    key={i}
                    onClick={res.action}
                    style={{ padding: '0.6rem 1rem', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#1e293b' }}>{res.title}</span>
                    <span style={{ fontSize: '0.68rem', fontWeight: '700', padding: '0.15rem 0.4rem', borderRadius: '4px', background: '#dcfce7', color: '#166534' }}>{res.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sub menu links (Styled Card Pills for Desktop, hidden on mobile) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }} className="desktop-only">
            <button
              onClick={() => setActiveNavModal('about')}
              style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '0.35rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', color: '#282f3b', cursor: 'pointer', transition: 'all 0.2s' }}
              className="hover-green"
            >
              About Us
            </button>
            <button
              onClick={() => setActiveNavModal('news')}
              style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '0.35rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', color: '#282f3b', cursor: 'pointer', transition: 'all 0.2s' }}
              className="hover-green"
            >
              News
            </button>
            <button
              onClick={() => setActiveNavModal('security')}
              style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '0.35rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', color: '#282f3b', cursor: 'pointer', transition: 'all 0.2s' }}
              className="hover-green"
            >
              Fraud &amp; Security Centre
            </button>
            <button
              onClick={() => setActiveNavModal('contact')}
              style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '0.35rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', color: '#282f3b', cursor: 'pointer', transition: 'all 0.2s' }}
              className="hover-green"
            >
              Contact Us
            </button>
            <button
              onClick={() => setActiveNavModal('impact')}
              style={{ background: '#f8fafc', border: '1px solid #cbd5e1', padding: '0.35rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', color: '#282f3b', cursor: 'pointer', transition: 'all 0.2s' }}
              className="hover-green"
            >
              Impact Toolkit
            </button>

            {/* Login / Dashboard button */}
            <button
              onClick={() => onNavigate(user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login')}
              style={{ backgroundColor: '#008839', color: '#ffffff', border: 'none', padding: '0.45rem 1.25rem', borderRadius: '4px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'background-color 0.2s', marginLeft: '0.5rem' }}
              className="login-btn-header"
            >
              {user ? 'Dashboard' : 'Login'}
            </button>
          </div>
        </div>
      </div>

      {/* ── 3. MAIN EMERALD GREEN NAVIGATION BAR ── */}
      <header style={{ backgroundColor: '#008839', color: '#ffffff', position: 'sticky', top: 0, zIndex: 1000, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.1rem 1.5rem' }}>

          {/* Logo with double curve loop (custom SVG) and Unity text */}
          <div onClick={() => onNavigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer' }}>
            {/* SVG Logo */}
            <svg width="40" height="40" viewBox="0 0 100 100" fill="none" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.15))' }}>
              <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" fill="none" />
              <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
            </svg>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '0.95' }}>
              <span style={{ fontWeight: '800', fontSize: '1.5rem', letterSpacing: '-0.5px', color: '#ffffff' }}>unity trust</span>
              <span style={{ fontWeight: '500', fontSize: '1.1rem', letterSpacing: '0.5px', color: '#cbd5e1', alignSelf: 'flex-end', marginRight: '6px' }}>bank</span>
            </div>
          </div>

          {/* Primary menu links */}
          <nav className="desktop-only" style={{ display: 'flex', gap: '1.25rem', fontSize: '0.9rem', fontWeight: '700' }}>
            <span onClick={() => { const el = document.getElementById('sectors'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} style={{ cursor: 'pointer', color: '#ffffff' }} className="nav-item-link">Business Banking</span>
            <span onClick={() => { const el = document.getElementById('calculator'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} style={{ cursor: 'pointer', color: '#ffffff' }} className="nav-item-link">Business Loans</span>
            <span onClick={() => setActiveNavModal('impact')} style={{ cursor: 'pointer', color: '#ffffff' }} className="nav-item-link">Impact Hub</span>
            <span onClick={() => { const el = document.getElementById('sectors'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} style={{ cursor: 'pointer', color: '#ffffff' }} className="nav-item-link">Sectors</span>
            <span onClick={() => { const el = document.getElementById('stories'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} style={{ cursor: 'pointer', color: '#ffffff' }} className="nav-item-link">Customer Hub</span>
            <span onClick={() => setActiveNavModal('about')} style={{ cursor: 'pointer', color: '#ffffff' }} className="nav-item-link">Union Hub</span>
            <span onClick={() => setActiveNavModal('about')} style={{ cursor: 'pointer', color: '#ffffff' }} className="nav-item-link">Investor Relations</span>
          </nav>

          {/* Apply button */}
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <button
              onClick={() => onNavigate(user ? '/dashboard' : '/register')}
              style={{ backgroundColor: '#ffffff', color: '#008839', border: 'none', padding: '0.6rem 1.4rem', borderRadius: '4px', fontWeight: '700', fontSize: '0.88rem', cursor: 'pointer', transition: 'opacity 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}
              className="apply-btn"
            >
              {user ? 'My Account' : 'Apply Now'}
            </button>

            <button onClick={() => setIsSidebarOpen(true)} className="mobile-only" style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.4rem' }}>
              <FontAwesomeIcon icon={faBars} />
            </button>
          </div>
        </div>
      </header>

      {/* ── 4. GREEN HERO SECTION ── */}
      <section style={{ backgroundColor: '#008839', color: '#ffffff', padding: '4.5rem 1.5rem 6.5rem 1.5rem', position: 'relative' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '3.5rem', alignItems: 'center' }} className="hero-grid">

          {/* Left Text content (Dynamic Hero Slides) */}
          <div style={{ animation: 'fadeInUp 0.8s ease-out' }}>
            <h1 style={{ fontSize: '3.6rem', fontWeight: '800', lineHeight: '1.15', margin: '0 0 1.25rem 0', fontFamily: "'Outfit', sans-serif", minHeight: '130px' }}>
              {heroSlides[heroSlide].h1}
            </h1>
            <p style={{ fontSize: '1.4rem', color: '#dcf0e3', fontWeight: '500', marginBottom: '2rem', maxWidth: '580px', lineHeight: '1.35', minHeight: '75px' }}>
              {heroSlides[heroSlide].p}
            </p>

            {/* Slide indicator dots */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroSlide(i)}
                  style={{
                    width: i === heroSlide ? '28px' : '10px',
                    height: '10px',
                    borderRadius: '5px',
                    backgroundColor: i === heroSlide ? '#ffffff' : 'rgba(255,255,255,0.4)',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                  title={`Slide ${i + 1}`}
                />
              ))}
            </div>

            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
              <button
                onClick={heroSlides[heroSlide].action1}
                style={{ backgroundColor: '#ffffff', color: '#008839', border: 'none', padding: '0.9rem 2rem', borderRadius: '4px', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}
                className="hero-btn-primary"
              >
                {heroSlides[heroSlide].btn1}
              </button>

              <button
                onClick={heroSlides[heroSlide].action2}
                style={{ backgroundColor: 'transparent', color: '#ffffff', border: '1px solid #ffffff', padding: '0.9rem 2rem', borderRadius: '4px', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer', transition: 'all 0.2s' }}
                className="hero-btn-secondary"
              >
                {heroSlides[heroSlide].btn2}
              </button>
            </div>

            {/* Float Overlay Box "Planning for tomorrow's care needs" */}
            <div style={{ backgroundColor: '#282f3b', color: '#ffffff', padding: '1.5rem 1.75rem', borderRadius: '8px', borderLeft: '6px solid #b00c52', maxWidth: '500px', boxShadow: '0 10px 25px rgba(0,0,0,0.15)' }} className="planning-box">
              <h4 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '0.5rem' }}>Planning for tomorrow's care needs</h4>
              <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.5', margin: 0 }}>
                Discover why ongoing investment is vital to growing care home capacity and meeting the needs of an ageing population.{' '}
                <span
                  onClick={() => setShowCarePreview(!showCarePreview)}
                  style={{ color: '#ffffff', textDecoration: 'underline', fontWeight: '700', cursor: 'pointer' }}
                >
                  {showCarePreview ? 'Close report preview ▲' : 'Read care homes report ▼'}
                </span>
              </p>

              {/* Dynamic Care Preview Drawer */}
              {showCarePreview && (
                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.82rem', color: '#dcf0e3' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.06)', padding: '0.5rem 0.75rem', borderRadius: '4px' }}>
                    <span>Care Beds Funded (2026):</span>
                    <strong style={{ color: '#fff' }}>+14,200 Beds</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.06)', padding: '0.5rem 0.75rem', borderRadius: '4px' }}>
                    <span>Care &amp; Sector Lending:</span>
                    <strong style={{ color: '#fff' }}>£150.4M Committed</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.06)', padding: '0.5rem 0.75rem', borderRadius: '4px' }}>
                    <span>Customer Satisfaction:</span>
                    <strong style={{ color: '#34d399' }}>98.4% Rating</strong>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Caregiver Image Section with Floating Glass Badges */}
          <div style={{ display: 'flex', justifyContent: 'center', zIndex: 10, position: 'relative' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '420px', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', border: '6px solid rgba(255,255,255,0.15)' }}>
              <img
                src={heroImage}
                alt="Caregiver supporting elderly resident in care home"
                style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              />
            </div>

            {/* Floating Glass Badges on Hero Image */}
            <div
              style={{
                position: 'absolute',
                top: '20px',
                left: '-20px',
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                color: '#1e293b',
                padding: '0.6rem 1rem',
                borderRadius: '30px',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                fontWeight: '800',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                zIndex: 20
              }}
              className="desktop-only"
            >
              <span>✨</span>
              <span>£85,000 FSCS Protected</span>
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: '30px',
                right: '-15px',
                background: 'rgba(40, 47, 59, 0.95)',
                backdropFilter: 'blur(10px)',
                color: '#ffffff',
                padding: '0.65rem 1.1rem',
                borderRadius: '30px',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.25)',
                fontWeight: '800',
                fontSize: '0.82rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                border: '1px solid rgba(255,255,255,0.15)',
                zIndex: 20
              }}
              className="desktop-only"
            >
              <span>⭐</span>
              <span>4.25% p.a. Savings Rate</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. COMMITMENT SECTION ── */}
      <section style={{ backgroundColor: '#ffffff', padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.4rem', fontWeight: '800', color: '#008839', marginBottom: '1.5rem', fontFamily: "'Outfit', sans-serif" }}>
            Banking as committed as you are
          </h2>
          <p style={{ fontSize: '1.2rem', color: '#4b5563', lineHeight: '1.7', margin: 0, fontWeight: '500' }}>
            At Unity, our mission is simple. We want to help create a better society by supporting businesses and organisations that deliver social, economic and environmental impact in communities across the UK.
          </p>
        </div>
      </section>

      {/* ── 6. SECTORS WE SUPPORT (SOFT MINT BACKGROUND) ── */}
      <section style={{ backgroundColor: '#dcf0e3', padding: '6rem 1.5rem' }} id="sectors">
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#008839', marginBottom: '1rem', fontFamily: "'Outfit', sans-serif" }}>
              Sectors we support
            </h2>
            <p style={{ color: '#374151', fontSize: '1.1rem', maxWidth: '850px', lineHeight: '1.6', margin: '0 0 1.5rem 0' }}>
              We help organisations across the UK manage their everyday banking, grow their savings, and access the lending they need to support their ambitions.
            </p>

            {/* Dynamic Sector Filter Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: 'All Sectors' },
                { id: 'health', label: 'Healthcare & Care' },
                { id: 'charity', label: 'Charities & Education' },
                { id: 'council', label: 'Councils & Unions' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setSectorFilter(f.id)}
                  style={{
                    backgroundColor: sectorFilter === f.id ? '#008839' : '#ffffff',
                    color: sectorFilter === f.id ? '#ffffff' : '#374151',
                    border: `1.5px solid ${sectorFilter === f.id ? '#008839' : '#c2d6c9'}`,
                    padding: '0.45rem 1rem',
                    borderRadius: '30px',
                    fontWeight: '700',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    transition: 'all 0.22s'
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Layout of filtered sector cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.75rem' }}>
            {sectors
              .filter(s => {
                if (sectorFilter === 'health') return s.name.includes('Healthcare');
                if (sectorFilter === 'charity') return s.name.includes('Charities') || s.name.includes('Education');
                if (sectorFilter === 'council') return s.name.includes('Councils') || s.name.includes('Unions');
                return true;
              })
              .map((sector, index) => (
              <div
                key={index}
                style={{ backgroundColor: '#ffffff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s, box-shadow 0.2s' }}
                className="sector-card"
              >
                {/* Sector Image */}
                <div style={{ height: '180px', overflow: 'hidden', position: 'relative' }}>
                  <img
                    src={sector.img}
                    alt={sector.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: '#008839', color: '#ffffff', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FontAwesomeIcon icon={sector.icon} style={{ fontSize: '0.95rem' }} />
                  </div>
                </div>

                {/* Sector Card Info */}
                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#008839', marginBottom: '0.75rem' }}>{sector.name}</h3>
                  <p style={{ color: '#4b5563', fontSize: '0.88rem', lineHeight: '1.6', margin: '0 0 1.5rem 0', flexGrow: 1 }}>{sector.desc}</p>

                  <button
                    onClick={() => onNavigate('/register')}
                    style={{ alignSelf: 'flex-start', backgroundColor: '#008839', color: '#ffffff', border: 'none', padding: '0.55rem 1.25rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', transition: 'background-color 0.2s' }}
                    className="sector-card-btn"
                  >
                    Learn more
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ── 7. INTERACTIVE SAVINGS RETURN & LOAN CALCULATOR ── */}
      <section style={{ padding: '5.5rem 1.5rem', backgroundColor: '#ffffff', borderBottom: '1px solid #e2ede5' }} id="calculator">
        <div style={{ maxWidth: '960px', margin: '0 auto', backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', padding: '2.5rem', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.03)' }}>

          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span style={{ color: '#008839', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
              Unity Value Calculator
            </span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: '800', color: '#282f3b', margin: '0.5rem 0', fontFamily: "'Outfit', sans-serif" }}>
              Calculate your returns with Unity
            </h2>
            <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>Find out how much you can grow your deposits or plan for lending.</p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', backgroundColor: '#e2ede5', padding: '0.3rem', borderRadius: '4px', marginBottom: '2rem', maxWidth: '400px', margin: '0 auto 2rem auto' }}>
            <button
              onClick={() => { setCalcTab('savings'); setCalcDuration(12); }}
              style={{ flex: 1, border: 'none', background: calcTab === 'savings' ? '#008839' : 'none', color: calcTab === 'savings' ? '#ffffff' : '#4b5563', padding: '0.6rem', borderRadius: '4px', fontWeight: '700', cursor: 'pointer', fontSize: '0.88rem', transition: 'all 0.2s' }}
            >
              Savings (4.25%)
            </button>
            <button
              onClick={() => { setCalcTab('fixed'); setCalcDuration(12); }}
              style={{ flex: 1, border: 'none', background: calcTab === 'fixed' ? '#008839' : 'none', color: calcTab === 'fixed' ? '#ffffff' : '#4b5563', padding: '0.6rem', borderRadius: '4px', fontWeight: '700', cursor: 'pointer', fontSize: '0.88rem', transition: 'all 0.2s' }}
            >
              Fixed Bond (5.10%)
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center' }} className="calculator-grid">

            {/* Controls */}
            <div>
              {/* Amount slider */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#282f3b', marginBottom: '0.5rem', fontSize: '0.92rem', fontWeight: '600' }}>
                  <span>Deposit Amount:</span>
                  <span style={{ color: '#008839', fontWeight: '700' }}>£{parseFloat(calcAmount).toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="250000"
                  step="1000"
                  value={calcAmount}
                  onChange={(e) => setCalcAmount(e.target.value)}
                  style={{ width: '100%', accentColor: '#008839', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9ca3af', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  <span>£1,000</span>
                  <span>£250,000</span>
                </div>
              </div>

              {/* Duration slider */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#282f3b', marginBottom: '0.5rem', fontSize: '0.92rem', fontWeight: '600' }}>
                  <span>Duration:</span>
                  <span style={{ color: '#008839', fontWeight: '700' }}>{calcDuration} Months</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="36"
                  step="3"
                  value={calcDuration}
                  onChange={(e) => setCalcDuration(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: '#008839', cursor: 'pointer' }}
                  disabled={calcTab === 'fixed'}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9ca3af', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  <span>3 M</span>
                  <span>36 M</span>
                </div>
              </div>
            </div>

            {/* Results Display */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '2rem', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
              <span style={{ fontSize: '0.8rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '700' }}>Value after {calcDuration} months</span>
              <div style={{ fontSize: '2.8rem', fontWeight: '800', color: '#008839', margin: '0.5rem 0', fontFamily: "'Outfit', sans-serif" }}>
                £{parseFloat(calculateYield()).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.82rem', lineHeight: '1.4' }}>
                Estimated Interest: <strong style={{ color: '#282f3b' }}>£{(calculateYield() - calcAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong><br />
                Calculated at <strong style={{ color: '#008839' }}>{(calcTab === 'savings' ? 4.25 : 5.10)}% p.a.</strong>
              </div>

              <button
                onClick={() => onNavigate('/register')}
                style={{ width: '100%', marginTop: '1.5rem', backgroundColor: '#008839', color: '#ffffff', border: 'none', padding: '0.8rem', borderRadius: '4px', fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer', transition: 'background-color 0.2s' }}
                className="calculator-btn"
              >
                Apply for {calcTab === 'savings' ? 'Savings Vault' : 'Fixed Rate Bond'}
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* ── 8. BANKING WITH A DIFFERENCE YOU CAN SEE ── */}
      <section style={{ backgroundColor: '#ffffff', padding: '6.5rem 1.5rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.6rem', fontWeight: '800', color: '#008839', marginBottom: '1.5rem', fontFamily: "'Outfit', sans-serif" }}>
              Banking with a difference you can see
            </h2>
          </div>

          {/* Grid of 3 premium cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginBottom: '4.5rem' }}>

            {/* Card 1: Lavender card */}
            <div style={{ backgroundColor: 'var(--accent-purple)', borderRadius: '12px', padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '340px', boxShadow: '0 4px 15px rgba(88,28,135,0.03)' }}>
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--accent-purple-text)', marginBottom: '1.25rem', lineHeight: '1.25' }}>
                  Banking that delivers impact alongside returns
                </h3>
                <p style={{ color: '#4b5563', fontSize: '0.92rem', lineHeight: '1.6', margin: 0 }}>
                  Bank with a partner that prioritises measurable social and environmental impact, supporting organisations like yours with ethical finance designed to create lasting positive change.
                </p>
              </div>
              <button
                onClick={() => onNavigate('/')}
                style={{ alignSelf: 'flex-start', backgroundColor: 'var(--accent-purple-text)', color: '#ffffff', border: 'none', padding: '0.65rem 1.5rem', borderRadius: '25px', fontSize: '0.88rem', fontWeight: '700', cursor: 'pointer', transition: 'opacity 0.2s', marginTop: '2rem' }}
              >
                Learn more about us
              </button>
            </div>

            {/* Card 2: Magenta Card (Middle/Highlight) */}
            <div style={{ backgroundColor: 'var(--accent-magenta)', color: '#ffffff', borderRadius: '12px', padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '340px', boxShadow: '0 8px 25px rgba(157,23,77,0.15)', transform: 'scale(1.02)' }} className="highlight-card">
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#ffffff', marginBottom: '1.25rem', lineHeight: '1.25' }}>
                  Where your money does more
                </h3>
                <p style={{ color: '#fbcfe8', fontSize: '0.92rem', lineHeight: '1.6', margin: 0 }}>
                  Our Unity Impact Hub brings impact to life, showcasing the real change our lending delivers and giving you the tools to measure and grow your own impact.
                </p>
              </div>
              <button
                onClick={() => onNavigate('/')}
                style={{ alignSelf: 'flex-start', backgroundColor: '#ffffff', color: 'var(--accent-magenta)', border: 'none', padding: '0.65rem 1.5rem', borderRadius: '25px', fontSize: '0.88rem', fontWeight: '700', cursor: 'pointer', transition: 'opacity 0.2s', marginTop: '2rem' }}
              >
                Explore the Unity Impact Hub
              </button>
            </div>

            {/* Card 3: Lavender card */}
            <div style={{ backgroundColor: 'var(--accent-purple)', borderRadius: '12px', padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '340px', boxShadow: '0 4px 15px rgba(88,28,135,0.03)' }}>
              <div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--accent-purple-text)', marginBottom: '1.25rem', lineHeight: '1.25' }}>
                  Recognition rooted in values
                </h3>
                <p style={{ color: '#4b5563', fontSize: '0.92rem', lineHeight: '1.6', margin: 0 }}>
                  Our accreditations are more than just badges, they reflect the values we live by. They recognise our commitment to sustainability, responsible impact, and a people-first culture, supported by the proven financial strength of our investment-grade Fitch rating.
                </p>
              </div>
              <button
                onClick={() => onNavigate('/')}
                style={{ alignSelf: 'flex-start', backgroundColor: 'var(--accent-purple-text)', color: '#ffffff', border: 'none', padding: '0.65rem 1.5rem', borderRadius: '25px', fontSize: '0.88rem', fontWeight: '700', cursor: 'pointer', transition: 'opacity 0.2s', marginTop: '2rem' }}
              >
                Explore our accreditations
              </button>
            </div>

          </div>

          {/* Grid of accreditation logotypes */}
          <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '3.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', alignItems: 'center', justifyItems: 'center' }}>
              <div className="accreditation-badge">
                <div style={{ border: '1px solid #e2ede5', padding: '1rem', borderRadius: '6px', textAlign: 'center', width: '100%' }}>
                  <div style={{ color: '#b00c52', fontWeight: '800', fontSize: '0.8rem', textTransform: 'uppercase' }}>THE KING'S AWARDS FOR ENTERPRISE</div>
                  <div style={{ fontSize: '0.68rem', fontWeight: '600', color: '#4b5563', marginTop: '4px' }}>SUSTAINABLE DEVELOPMENT 2024</div>
                </div>
              </div>
              <div className="accreditation-badge">
                <div style={{ border: '1px solid #e2ede5', padding: '1rem', borderRadius: '6px', textAlign: 'center', width: '100%' }}>
                  <div style={{ color: '#008839', fontWeight: '900', fontSize: '1rem', letterSpacing: '-0.5px' }}>UNLOCK NET ZERO AWARDS</div>
                </div>
              </div>
              <div className="accreditation-badge">
                <div style={{ border: '1px solid #e2ede5', padding: '1rem', borderRadius: '6px', textAlign: 'center', width: '100%' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#282f3b' }}>Rated by <strong>Good With Money</strong></div>
                  <div style={{ color: '#008839', fontSize: '0.8rem', fontWeight: '800', marginTop: '3px' }}>🦋 a good egg</div>
                </div>
              </div>
              <div className="accreditation-badge">
                <div style={{ border: '1px solid #e2ede5', padding: '1rem', borderRadius: '6px', textAlign: 'center', width: '100%' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#4b5563' }}>Operating Principles for</div>
                  <div style={{ fontWeight: '800', color: '#282f3b', fontSize: '0.85rem' }}>Impact Management</div>
                </div>
              </div>
              <div className="accreditation-badge">
                <div style={{ border: '1px solid #e2ede5', padding: '1rem', borderRadius: '6px', textAlign: 'center', width: '100%' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#4b5563' }}>Top 200</div>
                  <div style={{ fontWeight: '800', color: '#282f3b', fontSize: '0.85rem' }}>Women-Powered U.K. Businesses 2025</div>
                </div>
              </div>
              <div className="accreditation-badge">
                <div style={{ border: '1px solid #e2ede5', padding: '1rem', borderRadius: '6px', textAlign: 'center', width: '100%' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: '800', color: '#581c87' }}>disability confident</div>
                  <div style={{ fontSize: '0.68rem', fontWeight: '700', color: '#4b5563' }}>EMPLOYER</div>
                </div>
              </div>
              <div className="accreditation-badge">
                <div style={{ border: '1px solid #e2ede5', padding: '1rem', borderRadius: '6px', textAlign: 'center', width: '100%' }}>
                  <div style={{ color: '#d97706', fontWeight: '900', fontSize: '1rem' }}>Gold</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#282f3b' }}>INVESTORS IN PEOPLE</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── 9. CUSTOMER STORIES SECTION ── */}
      <section style={{ backgroundColor: '#ffffff', padding: '5rem 1.5rem', borderTop: '1px solid #e2ede5' }} id="stories">
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#008839', margin: 0, fontFamily: "'Outfit', sans-serif" }}>
              Customer stories
            </h2>
          </div>

          {/* Active story displayed in full premium design */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '850px', margin: '0 auto', minHeight: '380px', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 15px 35px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '3.5rem' }} className="story-container">
            {/* Background image overlay */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: `url(${stories[activeStory].bgUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', zIndex: 1 }} />
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0.2) 100%)', zIndex: 2 }} />

            {/* Content card */}
            <div style={{ position: 'relative', zIndex: 3, color: '#ffffff' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1.5px', color: '#dcf0e3', display: 'block', marginBottom: '0.75rem' }}>
                Featured Story: {stories[activeStory].title}
              </span>
              <p style={{ fontSize: '1.15rem', fontStyle: 'italic', lineHeight: '1.7', color: '#cbd5e1', marginBottom: '1.5rem', fontWeight: '500' }}>
                {stories[activeStory].quote}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: '700', color: '#ffffff' }}>{stories[activeStory].author}</span>
                <button
                  onClick={() => onNavigate('/register')}
                  style={{ backgroundColor: '#008839', color: '#ffffff', border: 'none', padding: '0.6rem 1.4rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', transition: 'background-color 0.2s' }}
                  className="story-btn"
                >
                  Read more
                </button>
              </div>
            </div>
          </div>

          {/* Dots selector */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem', marginBottom: '3rem' }}>
            {stories.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveStory(idx)}
                style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: idx === activeStory ? '#008839' : '#cbd5e1', border: 'none', padding: 0, cursor: 'pointer', transition: 'background-color 0.2s' }}
              />
            ))}
          </div>

          {/* Centered overall button */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button
              onClick={() => onNavigate('/')}
              style={{ backgroundColor: '#008839', color: '#ffffff', border: 'none', padding: '0.8rem 2rem', borderRadius: '4px', fontSize: '0.95rem', fontWeight: '700', cursor: 'pointer', transition: 'background-color 0.2s' }}
              className="view-stories-btn"
            >
              Read more Customer Stories
            </button>
          </div>

        </div>
      </section>

      {/* ── 10. SECURE INFORMATION INFO BANNER ── */}
      <section style={{ backgroundColor: '#f9fafb', padding: '4rem 1.5rem', borderTop: '1px solid #e2ede5' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '3rem', alignItems: 'center' }} className="trust-grid">
          <div>
            <h3 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#008839', marginBottom: '1rem', fontFamily: "'Outfit', sans-serif" }}>
              Secure online portal protection
            </h3>
            <p style={{ color: '#4b5563', fontSize: '0.95rem', lineHeight: '1.65', margin: 0 }}>
              At Unity Trust, security is our primary focus. All online vault access and transactions require 2-step verification keys. Card thresholds, daily transfer parameters, and card freezing operations can be managed instantaneously from your online portal dashboard.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', padding: '1.5rem', borderRadius: '8px' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.85rem', color: '#4b5563' }}>
              <FontAwesomeIcon icon={faCheck} style={{ color: '#008839' }} />
              <span>FSCS protected savings (up to £85,000)</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.85rem', color: '#4b5563' }}>
              <FontAwesomeIcon icon={faCheck} style={{ color: '#008839' }} />
              <span>Instant card freeze &amp; security limits</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.85rem', color: '#4b5563' }}>
              <FontAwesomeIcon icon={faCheck} style={{ color: '#008839' }} />
              <span>256-bit SSL encrypted sessions</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 11. MODERN FOOTER ── */}
      <footer style={{ backgroundColor: '#282f3b', color: '#cbd5e1', padding: '5rem 1.5rem 3rem 1.5rem', fontSize: '0.85rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '3rem' }}>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr 1fr', gap: '3rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '3.5rem' }} className="footer-grid">

            {/* Logo and branding info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div onClick={() => onNavigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}>
                <svg width="30" height="30" viewBox="0 0 100 100" fill="none">
                  <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" fill="none" />
                  <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
                </svg>
                <span style={{ fontWeight: '800', fontSize: '1.2rem', color: '#ffffff', letterSpacing: '-0.3px' }}>unity trust bank</span>
              </div>
              <p style={{ lineHeight: '1.6', color: '#9ca3af' }}>
                We support organisations across the UK to help create a better society through social, economic and environmental impact.
              </p>
            </div>

            {/* Links 1 */}
            <div>
              <h4 style={{ color: '#ffffff', fontWeight: '700', marginBottom: '1.25rem', fontSize: '0.92rem' }}>Sectors</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <li style={{ cursor: 'pointer' }} onClick={() => onNavigate('/')} className="footer-link">Charities &amp; Associations</li>
                <li style={{ cursor: 'pointer' }} onClick={() => onNavigate('/')} className="footer-link">Local Councils</li>
                <li style={{ cursor: 'pointer' }} onClick={() => onNavigate('/')} className="footer-link">Education Providers</li>
                <li style={{ cursor: 'pointer' }} onClick={() => onNavigate('/')} className="footer-link">Healthcare &amp; Social Care</li>
              </ul>
            </div>

            {/* Links 2 */}
            <div>
              <h4 style={{ color: '#ffffff', fontWeight: '700', marginBottom: '1.25rem', fontSize: '0.92rem' }}>Online Help</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <li style={{ cursor: 'pointer' }} onClick={() => onNavigate('/online-help')} className="footer-link">Checklists &amp; Guides</li>
                <li style={{ cursor: 'pointer' }} onClick={() => onNavigate('/online-help')} className="footer-link">Forgotten Customer Details</li>
                <li style={{ cursor: 'pointer' }} onClick={() => onNavigate('/online-help')} className="footer-link">Fraud Security Alerts</li>
                <li style={{ cursor: 'pointer' }} onClick={() => onNavigate('/online-help')} className="footer-link">Support Help Desk</li>
              </ul>
            </div>

            {/* Contact info */}
            <div>
              <h4 style={{ color: '#ffffff', fontWeight: '700', marginBottom: '1.25rem', fontSize: '0.92rem' }}>Contact Information</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: '#9ca3af' }}>
                <span style={{ display: 'block' }}>📍 Head Office: Four Brindleyplace, Birmingham, B1 2JB</span>
                <span style={{ display: 'block' }}>📧 support@unitytrust.co.uk</span>
                <span style={{ display: 'block' }}>📞 0345 140 1000 (Customer Service)</span>
              </div>
            </div>

          </div>

          {/* Legal fineprint */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', color: '#9ca3af', lineHeight: '1.6' }}>
            <p style={{ margin: 0 }}>
              Unity Trust Bank plc is authorised by the Prudential Regulation Authority and regulated by the Financial Conduct Authority and the Prudential Regulation Authority. Unity Trust Bank is entered in the Financial Services Register under registration number 204570. Registered Office: Four Brindleyplace, Birmingham, B1 2JB. Registered in England and Wales no. 1713124.
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
              <span>&copy; 2026 Unity Trust Bank. All rights reserved. For high-fidelity testing purposes only.</span>
              <div style={{ display: 'flex', gap: '1.5rem' }}>
                {['Privacy Policy', 'Cookie policy', 'Terms of Use', 'Accessibility'].map((link, idx) => (
                  <span key={idx} style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => onNavigate('/')} className="footer-link">{link}</span>
                ))}
              </div>
            </div>
          </div>

        </div>
      </footer>

      {/* Styled css rules */}
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .desktop-only {
          display: none !important;
        }
        .mobile-only {
          display: none !important;
        }

        .hover-green:hover {
          color: #008839 !important;
        }
        .login-btn-header:hover {
          background-color: #005a2b !important;
        }
        .apply-btn:hover {
          background-color: #f1f5f2 !important;
          opacity: 0.95;
        }
        .hero-btn-primary:hover {
          background-color: #f1f5f2 !important;
        }
        .hero-btn-secondary:hover {
          background-color: rgba(255, 255, 255, 0.1) !important;
        }
        .sector-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 25px rgba(0,0,0,0.08) !important;
        }
        .sector-card-btn:hover {
          background-color: #005a2b !important;
        }
        .calculator-btn:hover {
          background-color: #005a2b !important;
        }
        .story-btn:hover {
          background-color: #005a2b !important;
        }
        .view-stories-btn:hover {
          background-color: #005a2b !important;
        }
        .footer-link:hover {
          color: #ffffff !important;
          text-decoration: underline;
        }
        .nav-item-link:hover {
          text-decoration: underline;
        }

        @media (min-width: 900px) {
          .desktop-only {
            display: flex !important;
          }
        }
        @media (max-width: 899px) {
          .mobile-only {
            display: inline-block !important;
          }
          .hero-grid {
            grid-template-columns: 1fr !important;
            text-align: center;
          }
          .planning-box {
            margin: 0 auto;
            text-align: left;
          }
          .calculator-grid {
            grid-template-columns: 1fr !important;
          }
          .trust-grid {
            grid-template-columns: 1fr !important;
          }
          .footer-grid {
            grid-template-columns: 1fr !important;
          }
          .top-header-container {
            justify-content: center !important;
          }
        }
      `}</style>

      {/* ── 12. NAVIGATION MODALS (ABOUT, NEWS, SECURITY, CONTACT, IMPACT) ── */}
      {activeNavModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 4000, padding: '1rem' }}>
          <div style={{ width: '100%', maxWidth: '560px', backgroundColor: '#ffffff', borderRadius: '16px', padding: '2rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)', maxHeight: '90vh', overflowY: 'auto' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.85rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#008839', margin: 0 }}>
                {activeNavModal === 'about' && '🏢 About Unity Trust Bank'}
                {activeNavModal === 'news' && '📰 Latest News & Insights'}
                {activeNavModal === 'security' && '🛡️ Fraud & Security Protection Centre'}
                {activeNavModal === 'contact' && '📞 Contact Us & Support Desk'}
                {activeNavModal === 'impact' && '🌱 Unity Social Impact Toolkit'}
              </h3>
              <button onClick={() => setActiveNavModal(null)} style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '1.5rem', cursor: 'pointer', lineHeight: 1 }}>&times;</button>
            </div>

            {/* ABOUT MODAL CONTENT */}
            {activeNavModal === 'about' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', color: '#374151', fontSize: '0.9rem', lineHeight: '1.6' }}>
                <p>
                  Unity Trust Bank is an ethical bank with a difference. For over 40 years, we have provided banking services to organisations that address social, economic, and environmental needs across the UK.
                </p>
                <div style={{ backgroundColor: '#f0fdf4', borderLeft: '4px solid #008839', padding: '1rem', borderRadius: '4px' }}>
                  <strong style={{ color: '#166534', display: 'block', marginBottom: '0.3rem' }}>King's Award for Enterprise 2024</strong>
                  <span style={{ fontSize: '0.85rem', color: '#15803d' }}>Recognised for Sustainable Development and outstanding commitment to responsible banking.</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.5rem' }}>
                  <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Regulated Status</span>
                    <div style={{ fontWeight: '700', color: '#1e293b', marginTop: '0.2rem' }}>PRA & FCA Authorised</div>
                  </div>
                  <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Head Office</span>
                    <div style={{ fontWeight: '700', color: '#1e293b', marginTop: '0.2rem' }}>Four Brindleyplace, B1 2JB</div>
                  </div>
                </div>
              </div>
            )}

            {/* NEWS MODAL CONTENT */}
            {activeNavModal === 'news' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.85rem' }}>
                  <span style={{ fontSize: '0.72rem', color: '#008839', fontWeight: '700', textTransform: 'uppercase' }}>Care Homes Report · August 2026</span>
                  <h4 style={{ fontSize: '0.98rem', fontWeight: '800', color: '#1e293b', margin: '0.2rem 0 0.4rem 0' }}>Planning for Tomorrow's Care Capacity Needs</h4>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0, lineHeight: '1.5' }}>Discover how Unity lending is enabling care operators to expand residential facilities to meet UK population demand.</p>
                </div>
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.85rem' }}>
                  <span style={{ fontSize: '0.72rem', color: '#008839', fontWeight: '700', textTransform: 'uppercase' }}>Financial Outlook</span>
                  <h4 style={{ fontSize: '0.98rem', fontWeight: '800', color: '#1e293b', margin: '0.2rem 0 0.4rem 0' }}>Unity Maintains 4.25% Savings Rate for UK Organisations</h4>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0, lineHeight: '1.5' }}>Providing consistent returns for charities, housing associations, and responsible businesses.</p>
                </div>
                <div>
                  <span style={{ fontSize: '0.72rem', color: '#008839', fontWeight: '700', textTransform: 'uppercase' }}>Accreditation</span>
                  <h4 style={{ fontSize: '0.98rem', fontWeight: '800', color: '#1e293b', margin: '0.2rem 0 0.4rem 0' }}>Gold Investors in People Status Re-affirmed</h4>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0, lineHeight: '1.5' }}>Unity is proud to be recognized among top UK employer organizations for workforce culture and equity.</p>
                </div>
              </div>
            )}

            {/* SECURITY MODAL CONTENT */}
            {activeNavModal === 'security' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '1rem' }}>
                  <strong style={{ color: '#991b1b', fontSize: '0.9rem', display: 'block', marginBottom: '0.3rem' }}>🚨 Fraud Protection Notice</strong>
                  <p style={{ fontSize: '0.82rem', color: '#7f1d1d', margin: 0, lineHeight: '1.4' }}>
                    Unity Trust Bank will NEVER ask for your full online security passcode, OTP codes, or PIN over the phone or via email link.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem', color: '#374151' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ color: '#008839', fontWeight: '800' }}>✓</span>
                    <span><strong>256-bit Multi-Sig SSL:</strong> All online portal sessions are encrypted.</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ color: '#008839', fontWeight: '800' }}>✓</span>
                    <span><strong>Instant Card Freeze:</strong> Toggle card locks immediately inside your online dashboard.</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ color: '#008839', fontWeight: '800' }}>✓</span>
                    <span><strong>FSCS Protection:</strong> Eligible deposits protected up to £85,000 per entity.</span>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.85rem', textAlign: 'center', marginTop: '0.5rem' }}>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Emergency Fraud Hotline:</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#b00c52', marginTop: '0.1rem' }}>📞 0345 140 1000</div>
                </div>
              </div>
            )}

            {/* CONTACT MODAL CONTENT */}
            {activeNavModal === 'contact' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.4rem' }}>📞</span>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>CUSTOMER SERVICE HOTLINE</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#008839' }}>0345 140 1000</div>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Mon – Fri, 8:30am – 5:00pm</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem' }}>
                    <span style={{ fontSize: '1.4rem' }}>📧</span>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>EMAIL SUPPORT</div>
                      <div style={{ fontSize: '0.92rem', fontWeight: '700', color: '#1e293b' }}>support@unitytrust.co.uk</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem' }}>
                    <span style={{ fontSize: '1.4rem' }}>📍</span>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>HEAD OFFICE ADDRESS</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#374151' }}>Four Brindleyplace, Birmingham, B1 2JB, United Kingdom</div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => { setActiveNavModal(null); onNavigate('/online-help'); }}
                  style={{ width: '100%', backgroundColor: '#008839', color: '#fff', border: 'none', padding: '0.8rem', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '0.88rem' }}
                >
                  Visit Online Support Help Desk →
                </button>
              </div>
            )}

            {/* IMPACT TOOLKIT MODAL CONTENT */}
            {activeNavModal === 'impact' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', color: '#374151', fontSize: '0.9rem' }}>
                <p>
                  The Unity Impact Hub provides tools for businesses, housing associations, and charities to measure their social and environmental footprint.
                </p>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.88rem', color: '#1e293b' }}>Social Value Calculator</strong>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Calculate job creation and community impact per deposit</span>
                    </div>
                    <span style={{ color: '#008839', fontWeight: '800', fontSize: '1.1rem' }}>➔</span>
                  </div>

                  <div style={{ background: '#f8fafc', padding: '0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.88rem', color: '#1e293b' }}>2025/2026 Impact Report (PDF)</strong>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Full 48-page audited sustainability report</span>
                    </div>
                    <span style={{ color: '#008839', fontWeight: '800', fontSize: '1.1rem' }}>📥</span>
                  </div>
                </div>

                <button
                  onClick={() => { setActiveNavModal(null); onNavigate('/register'); }}
                  style={{ width: '100%', backgroundColor: '#008839', color: '#fff', border: 'none', padding: '0.8rem', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '0.88rem', marginTop: '0.5rem' }}
                >
                  Join Unity & Start Creating Impact →
                </button>
              </div>
            )}

            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9', textAlign: 'right' }}>
              <button
                onClick={() => setActiveNavModal(null)}
                style={{ backgroundColor: '#f1f5f9', color: '#475569', border: 'none', padding: '0.5rem 1.25rem', borderRadius: '6px', fontWeight: '700', cursor: 'pointer', fontSize: '0.85rem' }}
              >
                Close Window
              </button>
            </div>

          </div>
        </div>
      )}

      <MobileSidebar
        user={user}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onNavigate={onNavigate}
        onOpenNavModal={(modal) => setActiveNavModal(modal)}
      />

    </div>
  );
}
