// src/views/Dashboard.jsx - Unity Trust Bank Light-Themed User Dashboard
import React, { useState, useEffect } from 'react';
import { store } from '../services/store';
import html2pdf from 'html2pdf.js';

const CURRENCY_RATES = {
  GBP: 1.0,
  USD: 1.2845,
  EUR: 1.1724,
  AUD: 1.9338,
  CAD: 1.7482,
  AED: 4.7150,
  CHF: 1.1240,
  JPY: 191.45,
  SGD: 1.7240,
  ZAR: 23.450,
  MYR: 5.7820,
  THB: 44.850
};

const COUNTRY_CURRENCY_MAP = {
  "UNITED STATES": "USD",
  "UNITED KINGDOM": "GBP",
  "AUSTRALIA": "AUD",
  "CANADA": "CAD",
  "UNITED ARAB EMIRATES": "AED",
  "SWITZERLAND": "CHF",
  "JAPAN": "JPY",
  "SINGAPORE": "SGD",
  "SOUTH AFRICA": "ZAR",
  "MALAYSIA": "MYR",
  "THAILAND": "THB",
  "GERMANY": "EUR",
  "FRANCE": "EUR",
  "ITALY": "EUR",
  "SPAIN": "EUR",
  "NETHERLANDS": "EUR",
  "BELGIUM": "EUR",
  "AUSTRIA": "EUR",
  "FINLAND": "EUR",
  "GREECE": "EUR",
  "PORTUGAL": "EUR",
  "IRELAND": "EUR"
};

const BANK_NAMES = {
  USD: 'Chase Bank N.A.',
  EUR: 'Deutsche Bank AG',
  AUD: 'ANZ Bank Australia',
  CAD: 'Royal Bank of Canada',
  AED: 'First Abu Dhabi Bank',
  CHF: 'UBS Switzerland AG',
  JPY: 'MUFG Bank Ltd.',
  SGD: 'DBS Bank Ltd.',
  ZAR: 'Standard Bank South Africa',
  MYR: 'Maybank (Malayan Banking Berhad)',
  THB: 'Bangkok Bank Public Co. Ltd.',
  GBP: 'Standard Chartered Bank'
};

const getReceiptDetails = (tx, profileOrUsers) => {
  if (!tx) return null;

  let targetUser = profileOrUsers;
  if (Array.isArray(profileOrUsers)) {
    targetUser = profileOrUsers.find(u => u.id === tx.userId) || {};
  }

  const userCurr = (targetUser.preferredCurrency || 'GBP').toUpperCase();
  const recipientCountry = (tx.recipientCountry || tx.country || '').toUpperCase();
  const mappedCountryCurr = COUNTRY_CURRENCY_MAP[recipientCountry];
  const transferredCurrency = (tx.currency || mappedCountryCurr || userCurr).toUpperCase();

  let sourceCurrency = userCurr;
  let targetCurrency = transferredCurrency;

  if (tx.amount > 0 || tx.type === 'deposit') {
    sourceCurrency = transferredCurrency !== userCurr ? transferredCurrency : (userCurr === 'USD' ? 'GBP' : 'USD');
    targetCurrency = userCurr;
  } else {
    sourceCurrency = userCurr;
    targetCurrency = transferredCurrency;
  }

  const sourceRateGbp = CURRENCY_RATES[sourceCurrency] || 1.0;
  const targetRateGbp = CURRENCY_RATES[targetCurrency] || 1.0;
  const rate = targetRateGbp / sourceRateGbp;

  // The exact amount in the selected transfer currency
  const amountInTransferCurrency = Math.abs(tx.transferAmount || tx.amount || 0);

  const amountReceived = amountInTransferCurrency;
  const amountSent = sourceCurrency === targetCurrency ? amountReceived : (amountReceived / (rate || 1));

  const fee = 15.00;
  const totalDebited = amountSent + (tx.amount < 0 ? fee : 0);

  const getCurrencySymbol = (code) => {
    const symbols = {
      AUD: 'A$', USD: '$', EUR: '€', GBP: '£', CAD: 'C$',
      MYR: 'RM', THB: '฿', JPY: '¥', SGD: 'S$', ZAR: 'R', AED: 'AED'
    };
    return symbols[code] || code;
  };

  const targetSymbol = getCurrencySymbol(targetCurrency);
  const formattedAmountDisplay = `${targetSymbol}${amountReceived.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const amountSentStr = `${sourceCurrency} ${amountSent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const amountReceivedStr = `${targetCurrency} ${amountReceived.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const exchangeRateStr = `1 ${sourceCurrency} = ${rate.toFixed(6)} ${targetCurrency}`;
  const feeStr = `${sourceCurrency} ${fee.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const totalDebitedStr = `${sourceCurrency} ${totalDebited.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  let recipientName = tx.recipientName || 'John Doe';
  if (!tx.recipientName && tx.description && tx.description.includes('to ')) {
    recipientName = tx.description.split('to ').slice(-1)[0] || 'John Doe';
  }

  let recipientAccount = tx.recipientVault || tx.senderVault || tx.accountNumber || '06442042228';

  let recipientBank = (
    tx.recipientBank ||
    tx.bankName ||
    tx.vaultName ||
    tx.bank ||
    tx.bank_name ||
    tx.beneficiaryBank ||
    ''
  );

  if (!recipientBank && tx.description) {
    if (tx.description.toLowerCase().includes('to ')) {
      const parts = tx.description.split(/to /i);
      const extracted = parts[parts.length - 1].replace(/Vault|Acc:.*/i, '').trim();
      if (extracted) recipientBank = extracted.toUpperCase();
    }
  }

  if (!recipientBank) {
    if (tx.description && (tx.description.toLowerCase().includes('unity trust bank') || tx.description.toLowerCase().includes('internal sync'))) {
      recipientBank = 'UNITY TRUST BANK';
    } else {
      recipientBank = BANK_NAMES[targetCurrency] || 'ANZ BANK AUSTRALIA';
    }
  }

  recipientBank = recipientBank.toUpperCase();

  let recipientIban = tx.recipientIban || tx.iban || recipientAccount;

  // Use the actual transfer timestamp for the date/time on the receipt
  const txDate = new Date(tx.timestamp || Date.now());
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthStr = monthNames[txDate.getMonth()];
  const dayStr = String(txDate.getDate()).padStart(2, '0');
  const yearStr = txDate.getFullYear();
  let hours = txDate.getHours();
  const minutesStr = String(txDate.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const hoursStr = String(hours).padStart(2, '0');
  const formattedDateShort = `${monthStr} ${dayStr}, ${yearStr} ${hoursStr}:${minutesStr} ${ampm}`;

  const swiftCode = tx.swift || tx.swiftCode || (targetCurrency === 'MYR' ? 'HLBBMYKLX' : targetCurrency === 'USD' ? 'CHASUS33' : targetCurrency === 'EUR' ? 'DBKDEFDF' : 'SCBLGB2L');
  let countryName = tx.recipientCountry || tx.country || '';
  if (!countryName) {
    if (targetCurrency === 'MYR') countryName = 'Malaysia';
    else if (targetCurrency === 'AUD') countryName = 'Australia';
    else if (targetCurrency === 'USD') countryName = 'United States';
    else if (targetCurrency === 'THB') countryName = 'Thailand';
    else if (targetCurrency === 'EUR') countryName = 'Germany';
    else countryName = 'United Kingdom';
  } else {
    countryName = countryName.charAt(0).toUpperCase() + countryName.slice(1).toLowerCase();
  }

  const formattedDate = txDate.toLocaleString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }) + ' AEST';

  return {
    sourceCurrency,
    targetCurrency,
    targetSymbol,
    formattedAmountDisplay,
    transferMethod: 'Wire Transfer',
    amountSentStr,
    amountReceivedStr,
    exchangeRateStr,
    feeStr,
    totalDebitedStr,
    recipientName,
    recipientAccount,
    recipientBank,
    recipientIban,
    country: countryName,
    swiftCode,
    formattedDate,
    formattedDateShort,
    hasExchangeRate: true,
    userFullName: targetUser?.fullName || 'Customer',
    userVaultNumber: targetUser?.vaultNumber || '12345678'
  };
};

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartPie, faPaperPlane, faChartLine, faHandHoldingDollar,
  faFileAlt, faCreditCard, faLock, faUser, faSignOutAlt,
  faBars, faTimes, faBuilding, faGlobe, faShieldAlt, faBolt,
  faExchangeAlt, faUmbrella, faCoins, faHome, faCube, faWallet
} from '@fortawesome/free-solid-svg-icons';

export default function Dashboard({ user, onLogout, onNavigate }) {
  const [activeTab, setActiveTab] = useState('tab-dashboard');
  const [profile, setProfile] = useState(user);
  const [transactions, setTransactions] = useState([]);
  const [cards, setCards] = useState([]);
  const [loans, setLoans] = useState([]);
  const [alertInfo, setAlertInfo] = useState(null);
  const [sharesList, setSharesList] = useState([]);
  const [myTransfers, setMyTransfers] = useState([]);
  const [showBalance, setShowBalance] = useState(true);
  const [txFilter, setTxFilter] = useState('all');

  // Light / Dark Theme mode state
  const [theme, setTheme] = useState(localStorage.getItem('unity_dashboard_theme') || 'light');
  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('unity_dashboard_theme', nextTheme);
  };

  // Savings Pots states
  const [pots, setPots] = useState([]);
  const [newPotName, setNewPotName] = useState('');
  const [newPotTarget, setNewPotTarget] = useState('');
  const [selectedPot, setSelectedPot] = useState(null);
  const [transferAmount, setTransferAmount] = useState('');
  const [transferToPotMode, setTransferToPotMode] = useState(true);
  const [potsMsg, setPotsMsg] = useState('');
  const [potsErr, setPotsErr] = useState('');

  // Rewards redemption states
  const [redeemingRewards, setRedeemingRewards] = useState(false);
  const [rewardsRedeemSuccess, setRewardsRedeemSuccess] = useState('');

  // Loan Repayments Calculator states
  const [calcAmount, setCalcAmount] = useState(15000);
  const [calcTerm, setCalcTerm] = useState(24);

  // Aliases for statement / receipt rendering
  const activityLogs = transactions;

  // Sync Form State
  const [syncType, setSyncType] = useState('external'); // external or internal
  const [syncForm, setSyncForm] = useState({
    vaultName: '',
    vaultNumber: '',
    recipientName: '',
    amount: '',
    currency: 'GBP',
    swift: '',
    iban: '',
    email: '',
    country: 'UNITED STATES',
    description: ''
  });
  const [syncAgreement, setSyncAgreement] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [syncError, setSyncError] = useState('');
  const [showSyncErrorModal, setShowSyncErrorModal] = useState(false);
  const [errorModalTitle, setErrorModalTitle] = useState('Transaction Blocked');
  const [errorModalBtnText, setErrorModalBtnText] = useState('Close');
  const [otpResendMsg, setOtpResendMsg] = useState('');
  const [pendingTx, setPendingTx] = useState(null);

  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptTx, setReceiptTx] = useState(null);

  // Transfer Success Notification State
  const [showTransferSuccess, setShowTransferSuccess] = useState(false);
  const [transferSuccessData, setTransferSuccessData] = useState(null);
  const [successProgress, setSuccessProgress] = useState(100);

  // Shortcut Modals State
  const [showEscrowModal, setShowEscrowModal] = useState(false);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [swapForm, setSwapForm] = useState({ fromCurrency: 'GBP', toCurrency: 'USD', amount: '500' });
  const [swapMsg, setSwapMsg] = useState('');

  const navigateToTab = (tabId) => {
    setActiveTab(tabId);
  };

  const EXCHANGE_RATES = {
    GBP_USD: 1.28,
    GBP_EUR: 1.17,
    GBP_AUD: 1.94,
    USD_GBP: 0.78,
    EUR_GBP: 0.85,
    USD_EUR: 0.92
  };

  const handleExecuteSwap = (e) => {
    e.preventDefault();
    setSwapMsg('');
    const rateKey = `${swapForm.fromCurrency}_${swapForm.toCurrency}`;
    const rate = EXCHANGE_RATES[rateKey] || 1.2;
    const converted = (parseFloat(swapForm.amount || 0) * rate).toFixed(2);
    setSwapMsg(`✅ Converted ${swapForm.fromCurrency} ${swapForm.amount} → ${swapForm.toCurrency} ${converted} (Rate: 1 ${swapForm.fromCurrency} = ${rate} ${swapForm.toCurrency})`);
  };

  // Storage Extension Form State
  const [loanForm, setLoanForm] = useState({
    type: 'Personal Storage Extension',
    amount: '',
    income: '',
    employment: 'Full-Time Employee',
    duration: '12 Months (Fixed 4.5%)',
    purpose: ''
  });
  const [loanMsg, setLoanMsg] = useState('');

  // Statement Filters State
  const [txSearch, setTxSearch] = useState('');
  const [txFilterType, setTxFilterType] = useState('all'); // all, credit, debit

  // ID Upload state
  const [uploadingId, setUploadingId] = useState(false);

  // Profile Photo state
  const [profilePhoto, setProfilePhoto] = useState(() => {
    const stored = localStorage.getItem(`profilePhoto_${user?.id}`);
    return stored || null;
  });

  const handleProfilePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('Please select an image file.'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      setProfilePhoto(dataUrl);
      localStorage.setItem(`profilePhoto_${profile.id}`, dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const removeProfilePhoto = () => {
    setProfilePhoto(null);
    localStorage.removeItem(`profilePhoto_${profile.id}`);
  };

  // Profile Edit Modal State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({
    dob: '',
    phoneNumber: '',
    vaultSignatureKey: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    occupation: '',
    nextOfKin: '',
    preferredCurrency: ''
  });
  const [profileMsg, setProfileMsg] = useState('');

  // Security Credentials State
  const [securityForm, setSecurityForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [securityMsg, setSecurityMsg] = useState('');
  const [securityErr, setSecurityErr] = useState('');

  // Mobile Sidebar Toggle
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Funding Modal States
  const [showFundingModal, setShowFundingModal] = useState(false);
  const [fundingType, setFundingType] = useState('select'); // select, request, crypto
  const [selectedCrypto, setSelectedCrypto] = useState('BTC');
  const [cryptoConfig, setCryptoConfig] = useState([]);

  // Account Security Limits Modal states
  const [showLimitsModal, setShowLimitsModal] = useState(false);
  const [dailyLimit, setDailyLimit] = useState(25000);
  const [cardLimit, setCardLimit] = useState(1000);
  const [atmLimit, setAtmLimit] = useState(500);
  const [limitsSavedMsg, setLimitsSavedMsg] = useState('');

  // Analytics timeframe period state
  const [analyticsPeriod, setAnalyticsPeriod] = useState('6m');

  // Platform Settings currency state
  const [platformCurrency, setPlatformCurrency] = useState(() => store.getPlatformCurrency());

  // Load crypto config and settings dynamically on mount and storage updates
  useEffect(() => {
    setCryptoConfig(store.getCryptoConfig() || []);
    setPlatformCurrency(store.getPlatformCurrency());

    const handleCryptoUpdate = () => setCryptoConfig(store.getCryptoConfig() || []);
    const handleSettingsUpdate = () => setPlatformCurrency(store.getPlatformCurrency());

    window.addEventListener('Unity Trust_crypto_updated', handleCryptoUpdate);
    window.addEventListener('ut_settings_updated', handleSettingsUpdate);
    return () => {
      window.removeEventListener('Unity Trust_crypto_updated', handleCryptoUpdate);
      window.removeEventListener('ut_settings_updated', handleSettingsUpdate);
    };
  }, []);

  // Load user data on mount & periodic polling
  const loadData = () => {
    const updatedUser = store.getCurrentUser();
    if (updatedUser) {
      setProfile(updatedUser);
      setTransactions(store.getUserTransactions(updatedUser.id));
      setCards(store.getUserCards(updatedUser.id));
      setLoans(store.getUserLoans(updatedUser.id));
      setAlertInfo(store.getUserAlert(updatedUser.id));
      setSharesList(store.getShares());
      setMyTransfers(store.getUserSharePurchases(updatedUser.id));
      setPots(store.getUserPots(updatedUser.id));
    }
  };

  const handleRedeemRewards = () => {
    if (!profile.rewardsBalance || parseFloat(profile.rewardsBalance) <= 0) {
      alert("No rewards balance available to redeem!");
      return;
    }
    setRedeemingRewards(true);
    setTimeout(() => {
      const res = store.redeemRewards(profile.id);
      setRedeemingRewards(false);
      if (res.error) {
        alert(res.error);
      } else {
        setRewardsRedeemSuccess('Rewards redeemed successfully!');
        loadData();
        setTimeout(() => setRewardsRedeemSuccess(''), 3000);
      }
    }, 1200);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      if (store.refreshFromCloud) store.refreshFromCloud();
      loadData();
    }, 3000);
    const onUsersUpdated = () => {
      loadData();
    };
    window.addEventListener('ut_users_updated', onUsersUpdated);
    return () => {
      clearInterval(interval);
      window.removeEventListener('ut_users_updated', onUsersUpdated);
    };
  }, []);

  useEffect(() => {
    if (profile?.status === 'suspended') {
      alert('Your vault has been suspended. Please contact security support.');
      onLogout();
    }
  }, [profile, onLogout]);

  const handleProfileEditSubmit = (e) => {
    e.preventDefault();
    setProfileMsg('');

    // Auto-verify KYC when all key profile fields are filled
    const submitData = { ...profileForm };
    const willBeVerified =
      submitData.dob &&
      submitData.phoneNumber &&
      submitData.address &&
      submitData.city;
    if (willBeVerified) submitData.isVerified = true;

    const res = store.updateUserProfile(profile.id, submitData);
    if (res.error) {
      setProfileMsg(res.error);
    } else {
      setProfileMsg(willBeVerified ? 'Profile updated. KYC automatically approved ✓' : 'Profile updated successfully!');
      setTimeout(() => {
        setShowProfileModal(false);
        loadData();
      }, 1000);
    }
  };

  const handleIdUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingId(true);
    setTimeout(() => {
      const updatedUser = { ...profile, isVerified: true };
      store.updateUserProfile(profile.id, { isVerified: true });
      setProfile(updatedUser);
      setUploadingId(false);
      alert('Identity document uploaded successfully. KYC verification approved!');
      loadData();
    }, 1500);
  };

  const handleOpenProfileModal = () => {
    setProfileForm({
      dob: profile.dob || '',
      phoneNumber: profile.phoneNumber || '',
      vaultSignatureKey: profile.vaultSignatureKey || '',
      address: profile.address || '',
      city: profile.city || '',
      state: profile.state || '',
      zip: profile.zip || '',
      occupation: profile.occupation || '',
      nextOfKin: profile.nextOfKin || '',
      preferredCurrency: profile.preferredCurrency || platformCurrency || 'GBP'
    });
    setProfileMsg('');
    setShowProfileModal(true);
  };

  // Sync Authorizations
  const handleSyncSubmit = (e) => {
    e.preventDefault();
    setSyncError('');
    setShowSyncErrorModal(false);

    // Check if transfers are disabled first before agreement requirement
    const freshUser = store.getCurrentUser() || profile;
    if (freshUser?.transfersDisabled) {
      const msg = freshUser.transfersDisabledMsg
        ? freshUser.transfersDisabledMsg
        : 'To protect your account, certain account services, including the processing of incoming and outgoing transactions, may remain unavailable until verification has been completed, Thank you.';
      setSyncError(msg);
      setErrorModalTitle('');
      setErrorModalBtnText('Got it');
      setShowSyncErrorModal(true);
      return;
    }

    if (!syncAgreement) return;

    // Create pending tx object
    const amt = parseFloat(syncForm.amount);
    if (amt > profile.balance) {
      setSyncError('Insufficient balance to authorize transfer.');
      setErrorModalTitle('Transfer Blocked');
      setShowSyncErrorModal(true);
      return;
    }

    const desc = syncType === 'external'
      ? `External Sync to ${syncForm.vaultName}`
      : `Internal Sync to Unity Trust Bank Acc: ${syncForm.vaultNumber}`;

    const newPending = {
      userId: profile.id,
      amount: -amt,
      transferAmount: amt,
      description: desc,
      recipientVault: syncForm.vaultNumber,
      type: 'sync',
      vaultName: syncType === 'external' ? syncForm.vaultName : 'Unity Trust Bank',
      recipientBank: syncType === 'external' ? syncForm.vaultName : 'Unity Trust Bank',
      bankName: syncType === 'external' ? syncForm.vaultName : 'Unity Trust Bank',
      currency: syncForm.currency,
      recipientName: syncForm.recipientName,
      recipientCountry: syncForm.country,
      recipientIban: syncForm.iban,
      swiftCode: syncForm.swift
    };
    setPendingTx(newPending);

    // Enforce OTP on transfer: generate 6-digit code
    const freshOtp = Math.floor(100000 + Math.random() * 900000).toString();
    store.updateUserProfile(profile.id, { activityLogOTP: freshOtp });

    setOtpInput('');
    setOtpError('');
    setOtpResendMsg('');

    const sendEmail = async () => {
      try {
        const { sendTransferOTPEmail } = await import('../services/emailjs');
        const emailRes = await sendTransferOTPEmail(profile.email || 'daniel@example.com', profile.fullName, freshOtp);
        if (!emailRes.success) {
          setOtpError(`Notice: Email dispatch returned an error (${emailRes.error || 'Check configurations'}). Verification active.`);
          setShowOtpModal(true);
        } else {
          setShowOtpModal(true);
        }
      } catch (err) {
        setOtpError('Notice: Internal dynamic import error. Verification active.');
        setShowOtpModal(true);
      }
    };
    sendEmail();
  };

  const verifyOtp = (e) => {
    e.preventDefault();
    setOtpError('');
    const freshUser = store.getCurrentUser();
    if (freshUser?.transfersDisabled) {
      const msg = freshUser.transfersDisabledMsg
        ? freshUser.transfersDisabledMsg
        : 'To protect your account, certain account services, including the processing of incoming and outgoing transactions, may remain unavailable until verification has been completed, Thank you.';
      setShowOtpModal(false);
      setSyncError(msg);
      setErrorModalTitle('');
      setErrorModalBtnText('Got it');
      setShowSyncErrorModal(true);
      return;
    }

    if (otpInput === freshUser?.activityLogOTP) {
      if (!pendingTx) {
        setOtpError('No pending transaction detected. Please try again.');
        return;
      }

      const res = store.createTransaction(
        pendingTx.userId,
        pendingTx.description,
        pendingTx.amount,
        pendingTx.recipientVault,
        pendingTx.type,
        '',
        pendingTx.currency || 'USD',
        {
          recipientName: pendingTx.recipientName,
          recipientCountry: pendingTx.recipientCountry,
          recipientBank: pendingTx.recipientBank || pendingTx.vaultName,
          bankName: pendingTx.recipientBank || pendingTx.vaultName,
          vaultName: pendingTx.vaultName,
          transferAmount: Math.abs(pendingTx.amount),
          recipientIban: pendingTx.recipientIban,
          swiftCode: pendingTx.swiftCode
        }
      );

      if (res.error) {
        setOtpError(res.error);
      } else {
        // Clear forms
        setSyncForm({
          vaultName: '',
          vaultNumber: '',
          recipientName: '',
          amount: '',
          currency: 'GBP',
          swift: '',
          iban: '',
          email: '',
          country: 'UNITED STATES',
          description: ''
        });
        setSyncAgreement(false);
        setShowOtpModal(false);
        setPendingTx(null);

        // Show animated success notification first, then receipt
        const successInfo = {
          amount: Math.abs(pendingTx.amount),
          currency: pendingTx.currency,
          recipient: pendingTx.recipientName || pendingTx.vaultName || pendingTx.recipientVault,
          tx: res.activityLog
        };
        setTransferSuccessData(successInfo);
        setShowTransferSuccess(true);
        setSuccessProgress(100);

        // Countdown timer then open receipt
        let prog = 100;
        const interval = setInterval(() => {
          prog -= 2.5;
          setSuccessProgress(Math.max(0, prog));
        }, 65);
        setTimeout(() => {
          clearInterval(interval);
          setShowTransferSuccess(false);
          setReceiptTx(res.activityLog);
          setShowReceipt(true);
        }, 2600);

        loadData();
      }
    } else {
      setOtpError('Incorrect security verification code. Please check your email.');
    }
  };

  // Apply for storage extension
  const handleLoanSubmit = (e) => {
    e.preventDefault();
    setLoanMsg('');
    const res = store.applyForLoan(
      profile.id,
      loanForm.type,
      loanForm.amount,
      loanForm.income,
      loanForm.employment,
      loanForm.duration,
      loanForm.purpose
    );
    setLoanMsg('Loan application submitted. Pending admin review.');
    setLoanForm({
      type: 'Personal Storage Extension',
      amount: '',
      income: '',
      employment: 'Full-Time Employee',
      duration: '12 Months (Fixed 4.5%)',
      purpose: ''
    });
    loadData();
  };

  // Apply for Gold card
  const applyGoldCard = () => {
    store.applyForCard(profile.id, 'Gold Pro Access Key');
    alert('Application for Gold Pro Access Key submitted! Check status with Admin.');
    loadData();
  };

  // Password Update
  const handleSecuritySubmit = (e) => {
    e.preventDefault();
    setSecurityErr('');
    setSecurityMsg('');
    if (securityForm.newPassword !== securityForm.confirmPassword) {
      setSecurityErr('Passwords do not match');
      return;
    }
    const res = store.updateUserProfile(profile.id, { password: securityForm.newPassword });
    if (res.error) {
      setSecurityErr(res.error);
    } else {
      setSecurityMsg('Password updated successfully!');
      setSecurityForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }
  };

  // View specific transaction receipt
  const viewReceipt = (tx) => {
    setReceiptTx(tx);
    setShowReceipt(true);
  };

  // PDF download helper — uses html2pdf.js for receipt, falls back to window.print for statement
  const triggerPrint = () => {
    const receiptEl = document.getElementById('receiptTemplate');
    if (receiptEl) {
      const filename = receiptTx
        ? `receipt-${receiptTx.id.toUpperCase()}.pdf`
        : 'transaction-receipt.pdf';

      // Save original styles
      const originalWidth = receiptEl.style.width;
      const originalMaxWidth = receiptEl.style.maxWidth;
      const originalMargin = receiptEl.style.margin;
      const originalPadding = receiptEl.style.padding;
      const originalBoxShadow = receiptEl.style.boxShadow;
      const originalBorderRadius = receiptEl.style.borderRadius;
      const originalMaxHeight = receiptEl.style.maxHeight;
      const originalOverflowY = receiptEl.style.overflowY;

      // Force PDF clean layout styles on the active element
      receiptEl.style.width = '500px';
      receiptEl.style.maxWidth = '500px';
      receiptEl.style.margin = '0';
      receiptEl.style.padding = '0';
      receiptEl.style.boxShadow = 'none';
      receiptEl.style.borderRadius = '0';
      receiptEl.style.maxHeight = 'none';
      receiptEl.style.overflowY = 'visible';

      // Hide the buttons
      const footer = receiptEl.querySelector('.no-print');
      if (footer) footer.style.display = 'none';

      // Calculate A5 dynamic page height based on actual element height
      const cloneHeight = receiptEl.offsetHeight;
      const pdfHeightMm = (cloneHeight / 500) * 148;

      // Detect iOS / iPhone / iPad
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || 
                    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

      const opt = {
        margin: 0,
        filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          width: 500,
          windowWidth: 500,
          scrollX: 0,
          scrollY: 0
        },
        jsPDF: { unit: 'mm', format: [148, pdfHeightMm], orientation: 'portrait' }
      };

      if (isIOS) {
        // iOS Safari download fallback: open native blob URL view
        html2pdf()
          .set(opt)
          .from(receiptEl)
          .toPdf()
          .output('bloburl')
          .then((blobUrl) => {
            // Restore original styles
            receiptEl.style.width = originalWidth;
            receiptEl.style.maxWidth = originalMaxWidth;
            receiptEl.style.margin = originalMargin;
            receiptEl.style.padding = originalPadding;
            receiptEl.style.boxShadow = originalBoxShadow;
            receiptEl.style.borderRadius = originalBorderRadius;
            receiptEl.style.maxHeight = originalMaxHeight;
            receiptEl.style.overflowY = originalOverflowY;
            if (footer) footer.style.display = '';

            // Redirect current tab to the generated PDF blob URL
            window.location.href = blobUrl;
          })
          .catch((err) => {
            console.error('PDF export error on iOS:', err);
            receiptEl.style.width = originalWidth;
            receiptEl.style.maxWidth = originalMaxWidth;
            receiptEl.style.margin = originalMargin;
            receiptEl.style.padding = originalPadding;
            receiptEl.style.boxShadow = originalBoxShadow;
            receiptEl.style.borderRadius = originalBorderRadius;
            receiptEl.style.maxHeight = originalMaxHeight;
            receiptEl.style.overflowY = originalOverflowY;
            if (footer) footer.style.display = '';
          });
      } else {
        // Standard PC / Android save file dialogue
        html2pdf()
          .set(opt)
          .from(receiptEl)
          .save()
          .then(() => {
            receiptEl.style.width = originalWidth;
            receiptEl.style.maxWidth = originalMaxWidth;
            receiptEl.style.margin = originalMargin;
            receiptEl.style.padding = originalPadding;
            receiptEl.style.boxShadow = originalBoxShadow;
            receiptEl.style.borderRadius = originalBorderRadius;
            receiptEl.style.maxHeight = originalMaxHeight;
            receiptEl.style.overflowY = originalOverflowY;
            if (footer) footer.style.display = '';
          })
          .catch((err) => {
            console.error('PDF export error:', err);
            receiptEl.style.width = originalWidth;
            receiptEl.style.maxWidth = originalMaxWidth;
            receiptEl.style.margin = originalMargin;
            receiptEl.style.padding = originalPadding;
            receiptEl.style.boxShadow = originalBoxShadow;
            receiptEl.style.borderRadius = originalBorderRadius;
            receiptEl.style.maxHeight = originalMaxHeight;
            receiptEl.style.overflowY = originalOverflowY;
            if (footer) footer.style.display = '';
          });
      }
    } else {
      window.print();
    }
  };

  // Investment form state
  const [selectedShare, setSelectedShare] = useState(null);
  const [buyQty, setBuyQty] = useState(1);
  const [buyMsg, setBuyMsg] = useState('');
  const [buyErr, setBuyErr] = useState('');

  const handleBuyShares = () => {
    setBuyErr('');
    setBuyMsg('');
    if (!selectedShare) return;
    if (profile.status === 'restricted') {
      setBuyErr('Transfers are currently disabled for your account. Please contact Admin.');
      return;
    }
    const res = store.buyShares(profile.id, selectedShare.id, buyQty);
    if (res.error) {
      setBuyErr(res.error);
    } else {
      setBuyMsg(`✅ Order placed for ${buyQty}x ${selectedShare.symbol}. Pending admin approval.`);
      setBuyQty(1);
      setSelectedShare(null);
      loadData();
    }
  };

  const countriesList = [
    "AFGHANISTAN", "ALBANIA", "ALGERIA", "ANDORRA", "ANGOLA", "ANTIGUA AND BARBUDA", "ARGENTINA", "ARMENIA", "AUSTRALIA", "AUSTRIA", "AZERBAIJAN",
    "BAHAMAS", "BAHRAIN", "BANGLADESH", "BARBADOS", "BELARUS", "BELGIUM", "BELIZE", "BENIN", "BHUTAN", "BOLIVIA", "BOSNIA AND HERZEGOVINA", "BOTSWANA", "BRAZIL", "BRUNEI", "BULGARIA", "BURKINA FASO", "BURUNDI",
    "CABO VERDE", "CAMBODIA", "CAMEROON", "CANADA", "CENTRAL AFRICAN REPUBLIC", "CHAD", "CHILE", "CHINA", "COLOMBIA", "COMOROS", "CONGO (CONGO-BRAZZAVILLE)", "COSTA RICA", "COTE D'IVOIRE", "CROATIA", "CUBA", "CYPRUS", "CZECHIA (CZECH REPUBLIC)",
    "DENMARK", "DJIBOUTI", "DOMINICA", "DOMINICAN REPUBLIC",
    "ECUADOR", "EGYPT", "EL SALVADOR", "EQUATORIAL GUINEA", "ERITREA", "ESTONIA", "ESWATINI", "ETHIOPIA",
    "FIJI", "FINLAND", "FRANCE",
    "GABON", "GAMBIA", "GEORGIA", "GERMANY", "GHANA", "GREECE", "GRENADA", "GUATEMALA", "GUINEA", "GUINEA-BISSAU", "GUYANA",
    "HAITI", "HONDURAS", "HUNGARY",
    "ICELAND", "INDIA", "INDONESIA", "IRAN", "IRAQ", "IRELAND", "ISRAEL", "ITALY",
    "JAMAICA", "JAPAN", "JORDAN",
    "KAZAKHSTAN", "KENYA", "KIRIBATI", "KUWAIT", "KYRGYZSTAN",
    "LAOS", "LATVIA", "LEBANON", "LESOTHO", "LIBERIA", "LIBYA", "LIECHTENSTEIN", "LITHUANIA", "LUXEMBOURG",
    "MADAGASCAR", "MALAWI", "MALAYSIA", "MALDIVES", "MALI", "MALTA", "MARSHALL ISLANDS", "MAURITANIA", "MAURITIUS", "MEXICO", "MICRONESIA", "MOLDOVA", "MONACO", "MONGOLIA", "MONTENEGRO", "MOROCCO", "MOZAMBIQUE", "MYANMAR (BURMA)",
    "NAMIBIA", "NAURU", "NEPAL", "NETHERLANDS", "NEW ZEALAND", "NICARAGUA", "NIGER", "NIGERIA", "NORTH KOREA", "NORTH MACEDONIA", "NORWAY",
    "OMAN",
    "PAKISTAN", "PALAU", "PALESTINE STATE", "PANAMA", "PAPUA NEW GUINEA", "PARAGUAY", "PERU", "PHILIPPINES", "POLAND", "PORTUGAL",
    "QATAR",
    "ROMANIA", "RUSSIA", "RWANDA",
    "SAINT KITTS AND NEVIS", "SAINT LUCIA", "SAINT VINCENT AND THE GRENADINES", "SAMOA", "SAN MARINO", "SAO TOME AND PRINCIPE", "SAUDI ARABIA", "SENEGAL", "SERBIA", "SEYCHELLES", "SIERRA LEONE", "SINGAPORE", "SLOVAKIA", "SLOVENIA", "SOLOMON ISLANDS", "SOMALIA", "SOUTH AFRICA", "SOUTH KOREA", "SOUTH SUDAN", "SPAIN", "SRI LANKA", "SUDAN", "SURINAME", "SWEDEN", "SWITZERLAND", "SYRIA",
    "TAIWAN", "TAJIKISTAN", "TANZANIA", "THAILAND", "TIMOR-LESTE", "TOGO", "TONGA", "TRINIDAD AND TOBAGO", "TUNISIA", "TURKEY", "TURKMENISTAN", "TUVALU",
    "UGANDA", "UKRAINE", "UNITED ARAB EMIRATES", "UNITED KINGDOM", "UNITED STATES", "URUGUAY", "UZBEKISTAN",
    "VANUATU", "VENEZUELA", "VIETNAM",
    "YEMEN",
    "ZAMBIA", "ZIMBABWE"
  ];

  const effectiveCurrency = profile?.preferredCurrency || platformCurrency || 'GBP';

  const getCurrencyDetails = (code) => {
    const c = (code || effectiveCurrency || 'GBP').toUpperCase();
    const map = {
      USD: { symbol: '$', name: 'United States Dollar' },
      GBP: { symbol: '£', name: 'Great British Pound' },
      EUR: { symbol: '€', name: 'Euro' },
      AUD: { symbol: 'A$', name: 'Australian Dollar' },
      CAD: { symbol: 'C$', name: 'Canadian Dollar' },
      JPY: { symbol: '¥', name: 'Japanese Yen' },
      CHF: { symbol: 'CHF', name: 'Swiss Franc' },
      AED: { symbol: 'AED', name: 'UAE Dirham' },
      CNY: { symbol: '¥', name: 'Chinese Yuan' },
      SGD: { symbol: 'S$', name: 'Singapore Dollar' },
      ZAR: { symbol: 'R', name: 'South African Rand' },
      MYR: { symbol: 'RM', name: 'Malaysian Ringgit' },
      THB: { symbol: '฿', name: 'Thai Baht' }
    };
    return map[c] || { symbol: c, name: `${c} Currency` };
  };

  const primarySymbol = getCurrencyDetails(effectiveCurrency).symbol;

  const ALL_CURRENCIES = [
    { code: 'GBP', symbol: '£', label: 'GBP (£)' },
    { code: 'USD', symbol: '$', label: 'USD ($)' },
    { code: 'EUR', symbol: '€', label: 'EUR (€)' },
    { code: 'AUD', symbol: 'A$', label: 'AUD (A$)' },
    { code: 'CAD', symbol: 'C$', label: 'CAD (C$)' },
    { code: 'AED', symbol: 'AED', label: 'AED (AED)' },
    { code: 'CHF', symbol: 'CHF', label: 'CHF (CHF)' },
    { code: 'JPY', symbol: '¥', label: 'JPY (¥)' },
    { code: 'SGD', symbol: 'S$', label: 'SGD (S$)' },
    { code: 'ZAR', symbol: 'R', label: 'ZAR (R)' },
    { code: 'MYR', symbol: 'RM', label: 'MYR (RM)' },
    { code: 'THB', symbol: '฿', label: 'THB (฿)' }
  ];

  const getOrderedCurrencies = () => {
    const primary = (effectiveCurrency || 'GBP').toUpperCase();
    const primaryObj = ALL_CURRENCIES.find(c => c.code === primary) || {
      code: primary,
      label: `${primary} (${getCurrencyDetails(primary).symbol})`
    };
    const rest = ALL_CURRENCIES.filter(c => c.code !== primary);
    return [primaryObj, ...rest];
  };

  const txCurrency = receiptTx?.currency || 'GBP';
  const currInfo = getCurrencyDetails(txCurrency);

  return (
    <div className={`dashboard-root ${theme === 'dark' ? 'dark-theme' : ''}`} style={{ display: 'flex', minHeight: '100vh', color: '#1e293b' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        * { box-sizing: border-box; }

        body, html {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        /* ─── BACKGROUND ─────────────────────────────────────────── */
        .dashboard-root {
          background: linear-gradient(160deg, #eef9f3 0%, #f0f4ff 40%, #f8f5ff 80%, #fff8f0 100%) !important;
          min-height: 100vh;
        }

        /* ─── HEADER / TOPBAR ────────────────────────────────────── */
        .dashboard-topbar {
          background: rgba(255,255,255,0.85) !important;
          backdrop-filter: blur(20px) !important;
          -webkit-backdrop-filter: blur(20px) !important;
          border-bottom: 1px solid rgba(0,136,57,0.08) !important;
          box-shadow: 0 1px 0 rgba(0,0,0,0.04), 0 4px 20px rgba(0,136,57,0.04) !important;
        }

        /* ─── GLASS PANELS / CARDS ───────────────────────────────── */
        .glass-panel {
          background: rgba(255,255,255,0.92) !important;
          backdrop-filter: blur(12px) !important;
          -webkit-backdrop-filter: blur(12px) !important;
          border: 1px solid rgba(203,213,225,0.7) !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04), 0 8px 24px rgba(0,136,57,0.04) !important;
          color: #1e293b !important;
          border-radius: 16px !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }
        .glass-panel:hover {
          border-color: rgba(0,136,57,0.2) !important;
          box-shadow: 0 8px 32px rgba(0,136,57,0.1), 0 2px 8px rgba(0,0,0,0.04) !important;
          transform: translateY(-2px);
        }
        .glass-panel h3, .glass-panel h4 {
          color: #1e293b !important;
          font-weight: 700 !important;
        }
        .glass-panel p {
          color: #475569 !important;
        }

        /* ─── FORMS ──────────────────────────────────────────────── */
        input, select, textarea {
          background: #ffffff !important;
          border: 1.5px solid #e2e8f0 !important;
          color: #1e293b !important;
          border-radius: 10px !important;
          font-family: 'Inter', sans-serif !important;
          transition: all 0.2s !important;
        }
        input:focus, select:focus, textarea:focus {
          border-color: #008839 !important;
          box-shadow: 0 0 0 3px rgba(0,136,57,0.12) !important;
          outline: none !important;
        }
        input::placeholder, textarea::placeholder {
          color: #94a3b8 !important;
        }

        /* ─── TABLES ─────────────────────────────────────────────── */
        .corporate-table {
          border-collapse: separate !important;
          border-spacing: 0 !important;
        }
        .corporate-table thead {
          position: sticky;
          top: 0;
          z-index: 1;
        }
        .corporate-table th {
          background: #f8fafc !important;
          color: #64748b !important;
          border-bottom: 1px solid #e2e8f0 !important;
          font-size: 0.75rem !important;
          font-weight: 600 !important;
          letter-spacing: 0.05em !important;
          text-transform: uppercase !important;
          padding: 0.9rem 1.2rem !important;
        }
        .corporate-table td {
          border-bottom: 1px solid #f1f5f9 !important;
          padding: 1rem 1.2rem !important;
          font-size: 0.875rem !important;
        }
        .corporate-table tr:hover td {
          background: rgba(0,136,57,0.02) !important;
        }
        .corporate-table tr:last-child td {
          border-bottom: none !important;
        }

        /* ─── TX ITEMS ───────────────────────────────────────────── */
        .tx-item-hover {
          border-radius: 12px !important;
          transition: background 0.2s !important;
        }
        .tx-item-hover:hover {
          background: rgba(0,136,57,0.03) !important;
        }

        /* ─── LABELS ─────────────────────────────────────────────── */
        .form-label {
          color: #374151 !important;
          font-weight: 600 !important;
          font-size: 0.8rem !important;
        }
        .form-control {
          background: #ffffff !important;
          border: 1.5px solid #e2e8f0 !important;
          color: #1e293b !important;
          border-radius: 10px !important;
        }
        .form-control:focus {
          border-color: #008839 !important;
          box-shadow: 0 0 0 3px rgba(0,136,57,0.12) !important;
        }

        /* ─── BUTTONS ────────────────────────────────────────────── */
        .btn, button {
          transition: all 0.22s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }
        .btn:hover, button:hover {
          transform: translateY(-1px) !important;
        }
        .btn:active, button:active {
          transform: translateY(0) scale(0.99) !important;
        }

        /* ─── DESKTOP NAV ────────────────────────────────────────── */
        .desktop-sidebar { display: none !important; }
        .dashboard-burger-btn { display: none !important; }

        @media (min-width: 769px) {
          .mobile-bottom-nav { display: none !important; }
          .mobile-burger-btn { display: none !important; }
        }

        /* ─── MOBILE ─────────────────────────────────────────────── */
        .dashboard-root {
          width: 100% !important;
          max-width: 100vw !important;
          overflow-x: hidden !important;
          position: relative !important;
        }

        @media (max-width: 900px) {
          .dashboard-layout-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 768px) {
          .dashboard-topbar {
            padding: 0 0.85rem !important;
            height: 60px !important;
            width: 100% !important;
            max-width: 100vw !important;
            box-sizing: border-box !important;
          }
          .desktop-top-nav { display: none !important; }
          .desktop-accnum { display: none !important; }
          .desktop-greeting { display: none !important; }
          .theme-btn-text { display: none !important; }
          main {
            padding-left: 0.85rem !important;
            padding-right: 0.85rem !important;
            padding-bottom: 110px !important;
            width: 100% !important;
            max-width: 100vw !important;
            overflow-x: hidden !important;
            box-sizing: border-box !important;
          }
          .mobile-bottom-nav {
            position: fixed !important;
            bottom: 12px !important;
            left: 50% !important;
            right: auto !important;
            transform: translateX(-50%) !important;
            width: 92% !important;
            max-width: 440px !important;
            border-radius: 40px !important;
            z-index: 2500 !important;
            background: rgba(255, 255, 255, 0.96) !important;
            backdrop-filter: blur(16px) !important;
            -webkit-backdrop-filter: blur(16px) !important;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 136, 57, 0.1) !important;
          }
          .dark-theme .mobile-bottom-nav {
            background: rgba(15, 23, 42, 0.94) !important;
            border-color: rgba(255, 255, 255, 0.1) !important;
          }
        }
        @media (max-width: 550px) {
          .greeting-card-header {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 0.65rem !important;
          }
          .balance-header-row {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 0.5rem !important;
          }
          .balance-amount-heading {
            font-size: 1.9rem !important;
          }
          .quick-action-btns-grid {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 0.5rem !important;
          }
          .quick-action-btns-grid > *:last-child {
            grid-column: 1 / -1 !important;
          }
          .analytics-metrics-grid {
            grid-template-columns: 1fr !important;
          }
          .glass-panel {
            padding: 1.1rem !important;
          }
        }
        @media (max-width: 380px) {
          .balance-amount-heading {
            font-size: 1.6rem !important;
          }
        }

        /* ─── ANIMATIONS ─────────────────────────────────────────── */
        @keyframes slideInLeft {
          from { transform: translateX(-100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-in-up {
          animation: fadeInUp 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }

        /* ─── SCROLLBAR ──────────────────────────────────────────── */
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(0,136,57,0.2); border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(0,136,57,0.4); }

        /* ─── TRANSACTION RECEIPT ISOLATION ──────────────────────── */
        #receiptTemplate,
        #receiptTemplate * {
          box-sizing: border-box !important;
        }
        #receiptTemplate {
          background-color: #ffffff !important;
          background: #ffffff !important;
          color: #111827 !important;
        }
        #receiptTemplate div:not(.receipt-banner-box-info-icon):not(.receipt-banner-box),
        #receiptTemplate span:not(.receipt-banner-box *):not(.receipt-green),
        #receiptTemplate strong {
          color: #111827 !important;
        }
        #receiptTemplate h2,
        #receiptTemplate .receipt-green {
          color: #008839 !important;
        }
        #receiptTemplate p,
        #receiptTemplate .receipt-gray {
          color: #4b5563 !important;
        }
        #receiptTemplate .receipt-key-label,
        #receiptTemplate .receipt-subtext {
          color: #6b7280 !important;
        }
        #receiptTemplate .receipt-banner-box {
          background-color: #f0fdf4 !important;
          border-color: #dcfce7 !important;
        }
        #receiptTemplate .receipt-banner-box span {
          color: #15803d !important;
        }
        #receiptTemplate .receipt-banner-box-info-icon {
          background-color: #008839 !important;
          color: #ffffff !important;
        }
        #receiptTemplate .receipt-success-badge-circle {
          background-color: #ffffff !important;
          border-color: #008839 !important;
        }

        /* ─── DARK THEME OVERRIDES ───────────────────────────────── */
        .dashboard-root.dark-theme {
          background: #090d16 !important;
          color: #f8fafc !important;
        }

        .dark-theme .dashboard-topbar {
          background: rgba(15, 23, 42, 0.96) !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
          color: #f8fafc !important;
        }

        .dark-theme .dashboard-topbar span,
        .dark-theme .dashboard-topbar div,
        .dark-theme .dashboard-topbar button:not(.login-btn-header) {
          color: #f8fafc !important;
        }

        .dark-theme .glass-panel {
          background: rgba(15, 23, 42, 0.88) !important;
          border-color: rgba(255, 255, 255, 0.08) !important;
          box-shadow: 0 4px 20px rgba(0,0,0,0.4) !important;
          color: #f8fafc !important;
        }

        /* ALL inner white cards / boxes inside dark mode */
        .dark-theme div[style*="background: '#f8fafc'"],
        .dark-theme div[style*="background: #f8fafc"],
        .dark-theme div[style*="backgroundColor: '#f8fafc'"],
        .dark-theme div[style*="backgroundColor: #f8fafc"],
        .dark-theme div[style*="background: '#ffffff'"],
        .dark-theme div[style*="background: #ffffff"],
        .dark-theme div[style*="backgroundColor: '#ffffff'"],
        .dark-theme div[style*="backgroundColor: #ffffff"],
        .dark-theme div[style*="linear-gradient(180deg, #f8fafc"] {
          background: #0f172a !important;
          border-color: #334155 !important;
          color: #f8fafc !important;
        }

        .dark-theme .glass-panel h1,
        .dark-theme .glass-panel h2,
        .dark-theme .glass-panel h3, 
        .dark-theme .glass-panel h4,
        .dark-theme .glass-panel strong,
        .dark-theme .glass-panel span:not(.tx-credit-green):not(.tx-debit-red) {
          color: #f8fafc !important;
        }
        .dark-theme .glass-panel p {
          color: #94a3b8 !important;
        }

        /* STRICT DEBIT AND CREDIT COLOR RULES */
        .tx-credit-green {
          color: #16a34a !important;
          font-weight: 800 !important;
        }
        .tx-debit-red {
          color: #dc2626 !important;
          font-weight: 800 !important;
        }
        .dark-theme .tx-credit-green {
          color: #22c55e !important;
          font-weight: 800 !important;
        }
        .dark-theme .tx-debit-red {
          color: #ef4444 !important;
          font-weight: 800 !important;
        }

        .dark-theme input, 
        .dark-theme select, 
        .dark-theme textarea,
        .dark-theme .form-control {
          background: #0f172a !important;
          border-color: #334155 !important;
          color: #f8fafc !important;
        }
        .dark-theme input::placeholder, 
        .dark-theme textarea::placeholder {
          color: #64748b !important;
        }

        .dark-theme .corporate-table th {
          background: #0f172a !important;
          color: #94a3b8 !important;
          border-bottom-color: #334155 !important;
        }
        .dark-theme .corporate-table td {
          border-bottom-color: #1e293b !important;
          color: #e2e8f0 !important;
        }
        .dark-theme .corporate-table tr:hover td {
          background: rgba(255, 255, 255, 0.04) !important;
        }

        /* ─── DARK THEME NAV STYLING ─────────────────────────────── */
        .dark-theme .desktop-top-nav button:not(.active) {
          background-color: #1e293b !important;
          border-color: #334155 !important;
          color: #cbd5e1 !important;
        }
        .dark-theme .desktop-top-nav button:not(.active):hover {
          background-color: #334155 !important;
          color: #ffffff !important;
          border-color: #475569 !important;
        }
        .dark-theme .desktop-top-nav button.active {
          background-color: #008839 !important;
          border-color: #008839 !important;
          color: #ffffff !important;
          box-shadow: 0 4px 14px rgba(0, 136, 57, 0.4) !important;
        }

        .dark-theme .mobile-bottom-nav {
          background-color: rgba(15, 23, 42, 0.95) !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          backdrop-filter: blur(12px) !important;
          box-shadow: 0 8px 32px rgba(0,0,0,0.6) !important;
        }
        .dark-theme .mobile-bottom-nav button:not(.active) {
          color: #94a3b8 !important;
        }

        .dark-theme .mobile-burger-btn {
          color: #f8fafc !important;
        }

        .dark-theme .desktop-sidebar {
          background-color: #0f172a !important;
          border-right-color: #334155 !important;
        }
        .dark-theme .desktop-sidebar span {
          color: #f8fafc !important;
        }
      `}</style>

      {/* SIDEBAR (Desktop) */}
      <aside
        style={{
          width: '280px',
          backgroundColor: '#ffffff',
          borderRight: '1px solid #cbd5e1',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0
        }}
        className="desktop-sidebar"
      >
        <div
          onClick={() => onNavigate('/')}
          style={{
            padding: '1.5rem 2rem',
            borderBottom: '1px solid #cbd5e1',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            cursor: 'pointer'
          }}
          title="Return to Index / Home Page"
        >
          <svg width="32" height="32" viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="45" fill="#008839" />
            <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" fill="none" />
            <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: '800', fontSize: '1.1rem', color: '#282f3b', lineHeight: 1 }}>Unity Trust Bank</span>
            <span style={{ fontSize: '0.6rem', color: '#008839', letterSpacing: '1px', textTransform: 'uppercase', marginTop: '0.1rem', fontWeight: '700' }}>UK Digital</span>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '1.5rem 1rem' }}>
          <ul style={{ listStyle: 'none' }}>
            {[
              { id: 'tab-dashboard', label: 'Dashboard', fa: faChartPie },
              { id: 'tab-pots', label: 'Savings Goals', fa: faWallet },
              { id: 'tab-sync', label: 'Transfer Funds', fa: faPaperPlane },
              { id: 'tab-transactions', label: 'Wealth sync (Shares)', fa: faChartLine },
              { id: 'tab-loans', label: 'Loan Request', fa: faHandHoldingDollar },
              { id: 'tab-statement', label: 'History & Statement', fa: faFileAlt },
              { id: 'tab-password', label: 'Security & Password', fa: faLock },
              { id: 'tab-profile', label: 'My Profile', fa: faUser }
            ].map(tab => (
              <li key={tab.id} style={{ marginBottom: '0.5rem' }}>
                <button
                  onClick={() => {
                    navigateToTab(tab.id);
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.75rem 1rem',
                    border: `1.5px solid ${activeTab === tab.id ? '#008839' : '#e2e8f0'}`,
                    backgroundColor: activeTab === tab.id ? '#008839' : '#ffffff',
                    color: activeTab === tab.id ? '#ffffff' : '#374151',
                    fontWeight: '700',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.8rem',
                    transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: activeTab === tab.id ? '0 4px 14px rgba(0, 136, 57, 0.25)' : '0 2px 4px rgba(0, 0, 0, 0.02)'
                  }}
                >
                  <FontAwesomeIcon icon={tab.fa} style={{ width: '16px', flexShrink: 0, color: activeTab === tab.id ? '#ffffff' : '#008839' }} />
                  <span style={{ fontSize: '0.85rem' }}>{tab.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div style={{ padding: '1.5rem', borderTop: '1px solid #cbd5e1' }}>
          <button
            onClick={onLogout}
            style={{
              width: '100%',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              color: '#dc2626',
              border: 'none',
              padding: '0.8rem',
              borderRadius: '6px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
          >
            <FontAwesomeIcon icon={faSignOutAlt} /> Logout
          </button>
        </div>
      </aside>

      {/* MOBILE SIDEBAR PANEL */}
      {mobileSidebarOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 3000, display: 'flex' }}>
          <div
            onClick={() => setMobileSidebarOpen(false)}
            style={{ position: 'absolute', width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
          />
          <div
            style={{
              position: 'relative',
              width: '280px',
              height: '100%',
              backgroundColor: '#ffffff',
              borderRight: '1px solid #cbd5e1',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '4px 0 25px rgba(0,0,0,0.1)',
              animation: 'slideInLeft 0.3s cubic-bezier(0.1, 0.9, 0.2, 1)'
            }}
          >
            <div style={{ padding: '1.5rem', borderBottom: '1px solid #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg width="24" height="24" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="#008839" /><path d="M30 35 L50 70 L70 35" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                <span style={{ fontWeight: '800', fontSize: '1rem', color: '#282f3b' }}>Other Options</span>
              </div>
              <button
                onClick={() => setMobileSidebarOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#282f3b' }}
              >
                &times;
              </button>
            </div>

            <nav style={{ flex: 1, padding: '1.5rem 1rem' }}>
              <ul style={{ listStyle: 'none' }}>
                {[
                  { id: 'tab-profile', label: 'My Profile', fa: faUser },
                  { id: 'tab-password', label: 'Security & Password', fa: faLock }
                ].map(tab => (
                  <li key={tab.id} style={{ marginBottom: '0.5rem' }}>
                    <button
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileSidebarOpen(false);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '0.8rem 1rem',
                        border: 'none',
                        backgroundColor: activeTab === tab.id ? 'rgba(0, 136, 57, 0.08)' : 'transparent',
                        color: activeTab === tab.id ? '#008839' : '#4b5563',
                        fontWeight: activeTab === tab.id ? '700' : '500',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.8rem',
                        transition: 'all 0.2s'
                      }}
                    >
                      <FontAwesomeIcon icon={tab.fa} style={{ width: '16px', flexShrink: 0 }} />
                      <span style={{ fontSize: '0.9rem' }}>{tab.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            <div style={{ padding: '1rem', borderTop: '1px solid #cbd5e1' }}>
              <button
                onClick={onLogout}
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  border: '1px solid #dc2626',
                  color: '#dc2626',
                  padding: '0.8rem',
                  borderRadius: '6px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <FontAwesomeIcon icon={faSignOutAlt} /> Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {localStorage.getItem('admin_impersonator_id') && (
          <div style={{
            backgroundColor: '#008839',
            color: '#fff',
            textAlign: 'center',
            padding: '0.6rem 1rem',
            fontSize: '0.85rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            zIndex: '10000',
            position: 'relative'
          }}>
            <span>⚠️ Administrative Mode: Impersonating {profile.fullName}</span>
            <button
              onClick={() => {
                const adminId = localStorage.getItem('admin_impersonator_id');
                if (adminId) {
                  localStorage.removeItem('admin_impersonator_id');
                  const users = store.getUsers();
                  const adminUser = users.find(u => u.id === adminId);
                  if (adminUser) {
                    store.setCurrentUser(adminUser);
                    onNavigate('/admin');
                  } else {
                    store.logoutUser();
                    onNavigate('/');
                  }
                }
              }}
              style={{
                backgroundColor: '#fff',
                color: '#008839',
                border: 'none',
                borderRadius: '4px',
                padding: '0.25rem 0.75rem',
                fontSize: '0.78rem',
                fontWeight: '800',
                cursor: 'pointer'
              }}
            >
              Exit Admin
            </button>
          </div>
        )}

        {/* TOPBAR */}
        <header
          className="dashboard-topbar"
          style={{
            height: '72px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 2.5rem',
            position: 'sticky',
            top: 0,
            zIndex: 1000
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {/* Hamburger for Other Options */}
            <button
              className="mobile-burger-btn"
              onClick={() => setMobileSidebarOpen(true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#282f3b',
                cursor: 'pointer',
                fontSize: '1.25rem',
                marginRight: '0.8rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.3rem'
              }}
              title="Other Options"
            >
              ☰
            </button>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', flexShrink: 0 }} onClick={() => onNavigate('/')} title="Return to Index / Home Page">
              <svg width="24" height="24" viewBox="0 0 100 100" fill="none" style={{ flexShrink: 0 }}>
                <circle cx="50" cy="50" r="45" fill="#008839" />
                <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" fill="none" />
                <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
              </svg>
              <span style={{ fontWeight: '800', fontSize: '0.95rem', color: '#282f3b', whiteSpace: 'nowrap', lineHeight: 1 }}>Unity Trust Bank</span>
            </div>

            {/* Desktop Top Navigation (Card Pills) */}
            <nav className="desktop-top-nav" style={{ display: 'flex', gap: '0.5rem', marginLeft: '1.5rem', flexWrap: 'wrap' }}>
              {[
                { id: 'tab-dashboard', label: 'Overview' },
                { id: 'tab-pots', label: 'Savings Goals' },
                { id: 'tab-sync', label: 'Transfers' },
                { id: 'tab-loans', label: 'Products' },
                { id: 'tab-statement', label: 'History' },
                { id: 'tab-transactions', label: 'Finances' },
                { id: 'tab-password', label: 'Security' },
                { id: 'tab-profile', label: 'Profile' }
              ].map(tab => (
                <button
                  key={tab.id}
                  className={activeTab === tab.id ? 'top-nav-btn active' : 'top-nav-btn'}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    backgroundColor: activeTab === tab.id ? '#008839' : (theme === 'dark' ? '#1e293b' : '#ffffff'),
                    border: `1.5px solid ${activeTab === tab.id ? '#008839' : (theme === 'dark' ? '#334155' : '#cbd5e1')}`,
                    color: activeTab === tab.id ? '#ffffff' : (theme === 'dark' ? '#cbd5e1' : '#374151'),
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    padding: '0.45rem 0.9rem',
                    borderRadius: '12px',
                    boxShadow: activeTab === tab.id ? '0 4px 14px rgba(0, 136, 57, 0.3)' : '0 2px 4px rgba(0, 0, 0, 0.03)',
                    transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{ textAlign: 'right' }} className="desktop-accnum">
              <div style={{ fontSize: '0.65rem', color: '#6b7280', fontWeight: '600' }}>Vault Number</div>
              <div style={{ fontFamily: 'monospace', fontWeight: '700', fontSize: '0.85rem', letterSpacing: '0.5px', color: '#282f3b' }}>
                {profile.vaultNumber}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }} className="desktop-greeting">
              <span style={{ fontWeight: '600', fontSize: '0.85rem', color: '#282f3b' }}>
                Hello, {profile.fullName ? profile.fullName.split(' ')[0] : 'User'}
              </span>
            </div>

            {/* User Preferred Currency Selector */}
            <select
              className="desktop-greeting"
              value={effectiveCurrency}
              onChange={(e) => {
                const newCurr = e.target.value;
                store.updateUserProfile(profile.id, { preferredCurrency: newCurr });
                loadData();
              }}
              style={{
                backgroundColor: theme === 'dark' ? '#334155' : '#ffffff',
                color: theme === 'dark' ? '#008839' : '#008839',
                border: `1.5px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`,
                padding: '0.35rem 0.6rem',
                borderRadius: '20px',
                fontWeight: '800',
                fontSize: '0.78rem',
                cursor: 'pointer',
                boxShadow: '0 2px 5px rgba(0,0,0,0.04)',
                outline: 'none'
              }}
              title="Change Default Display Currency"
            >
              {ALL_CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>🌐 {c.code} ({c.symbol})</option>
              ))}
            </select>

            {/* Theme Toggle Button (Light / Dark) */}
            <button
              onClick={toggleTheme}
              style={{
                backgroundColor: theme === 'dark' ? '#334155' : '#ffffff',
                color: theme === 'dark' ? '#f8fafc' : '#1e293b',
                border: `1.5px solid ${theme === 'dark' ? '#475569' : '#cbd5e1'}`,
                padding: '0.35rem 0.75rem',
                borderRadius: '20px',
                fontWeight: '700',
                fontSize: '0.78rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 2px 5px rgba(0,0,0,0.04)'
              }}
              title="Switch Light/Dark Mode"
            >
              <span style={{ fontSize: '0.9rem' }}>{theme === 'dark' ? '☀️' : '🌙'}</span>
              <span className="theme-btn-text">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>

            {/* Logout icon button */}
            <button
              onClick={onLogout}
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                color: '#dc2626',
                cursor: 'pointer',
                fontSize: '0.9rem',
                padding: '0.35rem 0.6rem',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1
              }}
              title="Logout"
            >
              🚪
            </button>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div style={{ padding: '1.25rem 1.5rem', flex: 1, overflowY: 'auto', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>

          {/* CRITICAL RESTRICTION BROADCAST (Applied from Admin Panel) */}
          {alertInfo && (
            <div
              style={{
                backgroundColor: 'rgba(0, 164, 228, 0.08)',
                borderLeft: '5px solid #008839',
                padding: '1.25rem 1.5rem',
                borderRadius: '8px',
                marginBottom: '2rem',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <h4 style={{ color: '#008839', fontWeight: '700', fontSize: '1rem', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                🚨 {alertInfo.subject}
              </h4>
              <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: '1.5' }}>
                {alertInfo.message}
              </p>
            </div>
          )}

          {/* PROFILE COMPLETION WARNING — shown only while KYC not verified */}
          {!profile.isVerified && (
            <div
              style={{
                backgroundColor: 'rgba(234, 179, 8, 0.08)',
                borderLeft: '5px solid #eab308',
                padding: '1.25rem 1.5rem',
                borderRadius: '8px',
                marginBottom: '2rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}
            >
              <span style={{ fontSize: '1.5rem' }}>⚠️</span>
              <div>
                <strong style={{ color: '#92400e', fontSize: '0.95rem' }}>Action Required:</strong>
                <p style={{ color: '#78350f', fontSize: '0.85rem', marginTop: '0.1rem' }}>
                  Please complete your KYC residential and identification details under My Profile to gain unrestricted vault services.
                </p>
              </div>
            </div>
          )}

          {/* TAB CONTENT: Wealth Sync Logs */}
          {activeTab === 'tab-transactions' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

              {/* Header Banner */}
              <div style={{ background: 'linear-gradient(135deg, #111827 0%, #332840 100%)', borderRadius: '12px', padding: '2rem 2.5rem', color: '#fff', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(0, 164, 228,0.15)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', bottom: '-60px', right: '80px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.03)', pointerEvents: 'none' }} />
                <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '0.4rem' }}>📈 Wealth sync (Shares)</h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>Purchase shares in global companies directly from your Unity Trust Bank vault. All orders are subject to admin approval.</p>
                <div style={{ display: 'flex', gap: '2rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Available Balance</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#22c55e' }}>{primarySymbol}{parseFloat(profile.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Active Positions</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#f59e0b' }}>{myTransfers.filter(p => p.status === 'activated').length}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Pending Orders</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#008839' }}>{myTransfers.filter(p => p.status === 'pending').length}</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: selectedShare ? '1.4fr 1fr' : '1fr', gap: '2rem' }}>

                {/* Shares Marketplace */}
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem', color: '#111' }}>🏢 Available Shares</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                    {sharesList.map(share => {
                      const shareLogos = { ko: '/logo_ko.png', aapl: '/logo_aapl.png', msft: '/logo_msft.png', tsla: '/logo_tsla.png' };
                      const shareColors = { ko: '#e53e3e', aapl: '#718096', msft: '#3182ce', tsla: '#d69e2e' };
                      const isSelected = selectedShare?.id === share.id;
                      return (
                        <div
                          key={share.id}
                          onClick={() => { setSelectedShare(isSelected ? null : share); setBuyQty(1); setBuyMsg(''); setBuyErr(''); }}
                          style={{
                            background: isSelected ? 'linear-gradient(135deg, #111827, #332840)' : '#fff',
                            color: isSelected ? '#fff' : '#111',
                            border: isSelected ? '2px solid #008839' : '1px solid var(--border)',
                            borderRadius: '10px',
                            padding: '1.5rem',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            boxShadow: isSelected ? '0 8px 25px rgba(0, 164, 228,0.2)' : 'var(--shadow-sm)'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                            {shareLogos[share.id] ? (
                              <img
                                src={shareLogos[share.id]}
                                alt={share.symbol}
                                style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'contain', backgroundColor: '#fff', padding: '2px', border: '1px solid #e2e8f0' }}
                              />
                            ) : (
                              <span style={{ fontSize: '2rem' }}>📊</span>
                            )}
                            <span style={{ fontSize: '0.65rem', fontWeight: '800', padding: '0.2rem 0.5rem', borderRadius: '4px', backgroundColor: isSelected ? 'rgba(255,255,255,0.15)' : `${shareColors[share.id] || '#666'}15`, color: isSelected ? '#fff' : shareColors[share.id] || '#666', textTransform: 'uppercase' }}>
                              {share.symbol}
                            </span>
                          </div>
                          <div style={{ fontWeight: '700', fontSize: '0.85rem', marginBottom: '0.3rem', color: isSelected ? 'rgba(255,255,255,0.7)' : '#666' }}>
                            {share.name}
                          </div>
                          <div style={{ fontWeight: '800', fontSize: '1.3rem', color: isSelected ? '#22c55e' : '#111' }}>
                            £{share.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </div>
                          <div style={{ fontSize: '0.7rem', marginTop: '0.2rem', color: isSelected ? 'rgba(255,255,255,0.5)' : '#999' }}>per share</div>
                          {isSelected && (
                            <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: '#008839', fontWeight: '700' }}>✓ Selected — configure order →</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Buy Panel — shown when a share is selected */}
                {selectedShare && (
                  <div className="glass-panel" style={{ padding: '1.75rem', position: 'sticky', top: '90px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: '700' }}>Buy Order</h3>
                      <button onClick={() => setSelectedShare(null)} style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#999' }}>×</button>
                    </div>

                    <div style={{ background: 'linear-gradient(135deg, #111827, #332840)', borderRadius: '8px', padding: '1rem', marginBottom: '1.25rem', color: '#fff' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <img
                          src={{ ko: '/logo_ko.png', aapl: '/logo_aapl.png', msft: '/logo_msft.png', tsla: '/logo_tsla.png' }[selectedShare.id]}
                          alt={selectedShare.symbol}
                          style={{ width: '32px', height: '32px', borderRadius: '6px', objectFit: 'contain', backgroundColor: '#fff', padding: '2px' }}
                        />
                        <span style={{ fontSize: '0.9rem', fontWeight: '800' }}>{selectedShare.symbol}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '0.5rem' }}>{selectedShare.name}</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#22c55e' }}>£{selectedShare.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}<span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)', marginLeft: '0.3rem' }}>/ share</span></div>
                    </div>


                    <div className="form-group">
                      <label className="form-label">Quantity</label>
                      <input
                        type="number"
                        min={1}
                        value={buyQty}
                        onChange={e => setBuyQty(Math.max(1, parseInt(e.target.value) || 1))}
                        className="form-control"
                        style={{ fontWeight: '700', fontSize: '1.1rem' }}
                      />
                    </div>

                    <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '1rem', marginBottom: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.85rem', color: '#666' }}>
                        <span>Unit Price</span>
                        <span>£{selectedShare.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.85rem', color: '#666' }}>
                        <span>Quantity</span>
                        <span>× {buyQty}</span>
                      </div>
                      <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '0.6rem', marginTop: '0.6rem', display: 'flex', justifyContent: 'space-between', fontWeight: '800', fontSize: '1rem' }}>
                        <span>Total Cost</span>
                        <span style={{ color: selectedShare.price * buyQty > profile.balance ? '#008839' : '#111' }}>
                          £{(selectedShare.price * buyQty).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      {selectedShare.price * buyQty > profile.balance && (
                        <div style={{ color: '#008839', fontSize: '0.75rem', marginTop: '0.5rem', fontWeight: '600' }}>⚠ Exceeds available balance</div>
                      )}
                    </div>

                    {buyMsg && <div style={{ color: '#16a34a', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: '600', padding: '0.6rem', background: 'rgba(34,197,94,0.06)', borderRadius: '6px' }}>{buyMsg}</div>}
                    {buyErr && <div style={{ color: '#008839', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: '600', padding: '0.6rem', background: 'rgba(0, 164, 228,0.06)', borderRadius: '6px' }}>⚠ {buyErr}</div>}
                    {(profile.status === 'restricted' || profile.transfersDisabled) && (
                      <div style={{ color: '#008839', fontSize: '0.9rem', marginBottom: '1rem', fontWeight: '700', padding: '0.8rem', background: 'rgba(254,226,226,0.3)', borderRadius: '6px' }}>
                        Transfers are currently disabled for your account. Share purchases and wire transfers are blocked.
                      </div>
                    )}
                    <button
                      onClick={handleBuyShares}
                      disabled={profile.status === 'restricted' || profile.transfersDisabled || selectedShare.price * buyQty > profile.balance}
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '0.9rem', fontWeight: '700', opacity: profile.status === 'restricted' || profile.transfersDisabled || selectedShare.price * buyQty > profile.balance ? 0.5 : 1 }}
                    >
                      📨 Submit Purchase Order
                    </button>
                    <p style={{ fontSize: '0.7rem', color: '#999', textAlign: 'center', marginTop: '0.6rem' }}>Orders are reviewed and activated by your vault admin.</p>
                  </div>
                )}
              </div>

              {/* My Portfolio */}
              {myTransfers.length > 0 && (
                <div className="glass-panel" style={{ padding: '1.75rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1.25rem' }}>💼 My Investment Portfolio</h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="corporate-table">
                      <thead>
                        <tr>
                          <th>Company</th>
                          <th>Qty</th>
                          <th>Price at Purchase</th>
                          <th>Total Cost</th>
                          <th>Date</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {myTransfers.map(p => (
                          <tr key={p.id}>
                            <td>
                              <div style={{ fontWeight: '700' }}>{p.shareName}</div>
                              <div style={{ fontSize: '0.7rem', color: '#888', fontWeight: '600' }}>{p.shareSymbol}</div>
                            </td>
                            <td style={{ fontWeight: '700' }}>{p.quantity}</td>
                            <td>£{p.priceAtPurchase.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                            <td style={{ fontWeight: '800' }}>£{p.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                            <td style={{ fontSize: '0.8rem' }}>{new Date(p.timestamp).toLocaleDateString()}</td>
                            <td>
                              <span style={{
                                fontSize: '0.7rem', fontWeight: '800', padding: '0.2rem 0.6rem', borderRadius: '4px', textTransform: 'uppercase',
                                backgroundColor: p.status === 'activated' ? 'rgba(34,197,94,0.1)' : p.status === 'pending' ? 'rgba(234,179,8,0.1)' : 'rgba(0, 164, 228,0.1)',
                                color: p.status === 'activated' ? '#16a34a' : p.status === 'pending' ? '#ca8a04' : '#008839'
                              }}>
                                {p.status === 'activated' ? '✓ ' : p.status === 'pending' ? '⏳ ' : '✗ '}{p.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: Overview */}
          {activeTab === 'tab-dashboard' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '2rem' }} className="dashboard-layout-grid fade-in-up">


              {/* Left Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

                {/* Hello, User Greeting Block + Balance */}
                <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: '16px', background: theme === 'dark' ? 'rgba(15, 23, 42, 0.88)' : 'linear-gradient(135deg, rgba(0,136,57,0.04) 0%, rgba(255,255,255,0.95) 100%)' }}>
                  <div className="greeting-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '50%',
                        background: profilePhoto ? 'transparent' : 'linear-gradient(135deg, #008839, #00b848)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.3rem',
                        fontWeight: '800',
                        boxShadow: '0 4px 12px rgba(0,136,57,0.3)',
                        overflow: 'hidden',
                        flexShrink: 0
                      }}>
                        {profilePhoto
                          ? <img src={profilePhoto} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          : (profile.fullName ? profile.fullName[0].toUpperCase() : '👤')
                        }
                      </div>
                      <div>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: '800', color: theme === 'dark' ? '#f8fafc' : '#1e293b', margin: 0 }}>
                          Hello, {profile.fullName ? profile.fullName.split(' ')[0] : 'User'}!
                        </h2>
                        <span style={{
                          backgroundColor: theme === 'dark' ? 'rgba(34, 197, 94, 0.2)' : '#dcfce7',
                          color: theme === 'dark' ? '#4ade80' : '#166534',
                          fontSize: '0.65rem',
                          fontWeight: '700',
                          padding: '0.15rem 0.6rem',
                          borderRadius: '20px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          display: 'inline-block',
                          marginTop: '0.25rem'
                        }}>
                          Savings Account
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: theme === 'dark' ? '#0f172a' : '#f8fafc', padding: '0.4rem 0.75rem', borderRadius: '10px', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}` }}>
                      <span style={{ fontSize: '0.72rem', fontFamily: 'monospace', color: theme === 'dark' ? '#cbd5e1' : '#475569', fontWeight: '700' }}>
                        {profile.vaultNumber}
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(profile.vaultNumber);
                          alert('Vault number copied!');
                        }}
                        style={{ background: 'none', border: 'none', color: '#008839', cursor: 'pointer', padding: '0', fontSize: '0.9rem' }}
                        title="Copy Vault Number"
                      >
                        📋
                      </button>
                    </div>
                  </div>

                  {/* Balance */}
                  <div style={{ marginBottom: '0.5rem' }}>
                    <div className="balance-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Available Balance</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#64748b' }}>Currency:</span>
                        <select
                          value={effectiveCurrency}
                          onChange={(e) => {
                            const newCurr = e.target.value;
                            store.updateUserProfile(profile.id, { preferredCurrency: newCurr });
                            loadData();
                          }}
                          style={{
                            backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                            color: '#008839',
                            border: `1.5px solid ${theme === 'dark' ? '#334155' : 'rgba(0,136,57,0.3)'}`,
                            padding: '0.25rem 0.55rem',
                            borderRadius: '20px',
                            fontWeight: '800',
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                            outline: 'none',
                            boxShadow: '0 2px 5px rgba(0,0,0,0.03)'
                          }}
                          title="Change Display Currency"
                        >
                          {ALL_CURRENCIES.map(c => (
                            <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <h1 className="balance-amount-heading" style={{ fontSize: '2.8rem', fontWeight: '900', color: '#1e293b', margin: 0, letterSpacing: '-1.5px', lineHeight: 1 }}>
                        {showBalance ? `${primarySymbol}${parseFloat(profile.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : `${primarySymbol} •••••••`}
                      </h1>
                      <button
                        onClick={() => setShowBalance(!showBalance)}
                        style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '1.1rem', padding: 0 }}
                      >
                        {showBalance ? '👁️' : '🙈'}
                      </button>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem', display: 'block' }}>
                      Book balance — {showBalance ? `${primarySymbol}${parseFloat(profile.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : `${primarySymbol} •••••••`}
                    </span>
                  </div>
                </div>

                {/* Quick Action Buttons */}
                <div className="quick-action-btns-grid" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => {
                      setFundingType('select');
                      setShowFundingModal(true);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      background: 'linear-gradient(135deg, #008839, #00b848)',
                      border: 'none',
                      color: '#fff',
                      padding: '0.65rem 1.1rem',
                      borderRadius: '50px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      boxShadow: '0 4px 14px rgba(0,136,57,0.3)',
                      flex: '1 1 auto'
                    }}
                  >
                    + Fund account
                  </button>

                  <button
                    onClick={() => {
                      navigateToTab('tab-sync');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      backgroundColor: '#ffffff',
                      border: '1.5px solid #008839',
                      color: '#008839',
                      padding: '0.65rem 1.1rem',
                      borderRadius: '50px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      flex: '1 1 auto'
                    }}
                  >
                    ≫ Transfer
                  </button>

                  <button
                    onClick={() => {
                      setLimitsSavedMsg('');
                      setShowLimitsModal(true);
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      backgroundColor: '#f8fafc',
                      border: '1.5px solid #e2e8f0',
                      color: '#475569',
                      padding: '0.65rem 1.1rem',
                      borderRadius: '50px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      flex: '1 1 auto'
                    }}
                  >
                    ⚙ Account Limits
                  </button>
                </div>

                {/* Graphical Analytics Card with Dynamic Timeframe */}
                <div className="glass-panel" style={{ padding: '1.25rem', borderRadius: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <h3 style={{ fontSize: '0.95rem', fontWeight: '800', color: '#1e293b', margin: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        📊 Vault Cashflow &amp; Analytics
                      </h3>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>Activity summary and monthly cash volume</span>
                    </div>

                    {/* Timeframe selector tabs */}
                    <div style={{ display: 'flex', gap: '0.3rem', background: '#f1f5f9', padding: '0.2rem', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
                      {['1m', '3m', '6m', '1y'].map(p => (
                        <button
                          key={p}
                          onClick={() => setAnalyticsPeriod(p)}
                          style={{
                            background: analyticsPeriod === p ? '#008839' : 'transparent',
                            color: analyticsPeriod === p ? '#ffffff' : '#64748b',
                            border: 'none',
                            padding: '0.25rem 0.6rem',
                            borderRadius: '15px',
                            fontSize: '0.7rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            textTransform: 'uppercase',
                            transition: 'all 0.2s'
                          }}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Metrics Summary Row */}
                  <div className="analytics-metrics-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
                    <div style={{ background: '#f8fafc', padding: '0.65rem 0.75rem', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Inflow (Credits)</div>
                      <div style={{ fontSize: 'clamp(0.8rem, 2.5vw, 1rem)', fontWeight: '800', color: '#16a34a', marginTop: '0.2rem', whiteSpace: 'nowrap' }}>
                        +£{(transactions.filter(t => t.amount > 0).reduce((acc, t) => acc + t.amount, 0) || 30000).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '0.65rem 0.75rem', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Outflow (Debits)</div>
                      <div style={{ fontSize: 'clamp(0.8rem, 2.5vw, 1rem)', fontWeight: '800', color: '#dc2626', marginTop: '0.2rem', whiteSpace: 'nowrap' }}>
                        -£{Math.abs(transactions.filter(t => t.amount < 0).reduce((acc, t) => acc + t.amount, 0) || 7000).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                    <div style={{ background: '#f8fafc', padding: '0.65rem 0.75rem', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Net Cashflow</div>
                      <div style={{ fontSize: 'clamp(0.8rem, 2.5vw, 1rem)', fontWeight: '800', color: '#008839', marginTop: '0.2rem', whiteSpace: 'nowrap' }}>
                        +£{((transactions.filter(t => t.amount > 0).reduce((acc, t) => acc + t.amount, 0) || 30000) - Math.abs(transactions.filter(t => t.amount < 0).reduce((acc, t) => acc + t.amount, 0) || 7000)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                  </div>

                  {/* Visual SVG Chart */}
                  <div style={{ background: theme === 'dark' ? '#0f172a' : 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)', border: `1px solid ${theme === 'dark' ? '#334155' : '#e2e8f0'}`, borderRadius: '14px', padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', fontSize: '0.75rem', color: theme === 'dark' ? '#cbd5e1' : '#64748b', fontWeight: '700', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <span style={{ color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontWeight: '800' }}>Monthly Activity (2026)</span>
                      <div style={{ display: 'flex', gap: '0.8rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: theme === 'dark' ? '#cbd5e1' : '#475569' }}><span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#008839', display: 'inline-block' }} /> Income</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: theme === 'dark' ? '#cbd5e1' : '#475569' }}><span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#3b82f6', display: 'inline-block' }} /> Balance</span>
                      </div>
                    </div>

                    {/* SVG Bar Chart representation */}
                    <div style={{ height: '130px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '0.3rem', paddingTop: '10px' }}>
                      {[
                        { month: 'Mar', income: 40, balance: 60 },
                        { month: 'Apr', income: 55, balance: 70 },
                        { month: 'May', income: 35, balance: 65 },
                        { month: 'Jun', income: 75, balance: 85 },
                        { month: 'Jul', income: 60, balance: 78 },
                        { month: 'Aug', income: 95, balance: 100 }
                      ].map((item, idx) => (
                        <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                          <div style={{ display: 'flex', gap: '3px', alignItems: 'flex-end', width: '100%', justifyContent: 'center', height: '90px' }}>
                            {/* Green Income Bar */}
                            <div
                              style={{
                                width: '10px',
                                height: `${item.income}%`,
                                background: 'linear-gradient(180deg, #008839 0%, #34d399 100%)',
                                borderRadius: '5px 5px 0 0',
                                transition: 'height 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                              }}
                              title={`Income ${item.income}%`}
                            />
                            {/* Blue Balance Bar */}
                            <div
                              style={{
                                width: '10px',
                                height: `${item.balance}%`,
                                background: 'linear-gradient(180deg, #3b82f6 0%, #93c5fd 100%)',
                                borderRadius: '5px 5px 0 0',
                                transition: 'height 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                              }}
                              title={`Balance ${item.balance}%`}
                            />
                          </div>
                          <span style={{ fontSize: '0.78rem', color: theme === 'dark' ? '#f8fafc' : '#1e293b', fontWeight: '800', marginTop: '0.4rem' }}>{item.month}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Limit alert card */}
                <div style={{
                  backgroundColor: theme === 'dark' ? '#0f172a' : '#f0fdf4',
                  border: `1px solid ${theme === 'dark' ? '#334155' : '#bbf7d0'}`,
                  borderRadius: '14px',
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  position: 'relative'
                }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: '#008839',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '900',
                    fontSize: '1.2rem',
                    flexShrink: 0
                  }}>
                    !
                  </div>
                  <div>
                    <h4 style={{ color: theme === 'dark' ? '#f8fafc' : '#282f3b', fontWeight: '800', fontSize: '0.9rem', margin: '0 0 0.2rem 0' }}>Need higher limits?</h4>
                    <p style={{ color: theme === 'dark' ? '#cbd5e1' : '#475569', fontSize: '0.8rem', margin: '0 0 0.8rem 0' }}>You can easily adjust them in your profile.</p>
                    <button
                      onClick={() => {
                        setLimitsSavedMsg('');
                        setShowLimitsModal(true);
                      }}
                      style={{
                        backgroundColor: '#008839',
                        color: '#fff',
                        border: 'none',
                        padding: '0.4rem 1rem',
                        borderRadius: '50px',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}
                    >
                      Manage limits
                    </button>
                  </div>
                  <button style={{ position: 'absolute', top: '10px', right: '15px', background: 'none', border: 'none', color: theme === 'dark' ? '#94a3b8' : '#475569', cursor: 'pointer', fontSize: '1rem' }}>×</button>
                </div>

                {/* Shortcuts */}
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1rem', color: theme === 'dark' ? '#f8fafc' : '#282f3b' }}>Shortcuts</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', textAlign: 'center' }}>
                    {[
                      { label: 'Smart Escrow', icon: '🛡️', color: '#008839', shadow: 'rgba(0, 136, 57, 0.05)', action: () => setShowEscrowModal(true) },
                      { label: 'Currency Swap', icon: '💱', color: '#3b82f6', shadow: 'rgba(59, 130, 246, 0.05)', action: () => { setSwapMsg(''); setShowSwapModal(true); } },
                      { label: 'DeFi Swap', icon: '🪙', color: '#a855f7', shadow: 'rgba(168, 85, 247, 0.05)', action: () => { setFundingType('crypto'); setShowFundingModal(true); } },
                      { label: 'Audit Ledger', icon: '📊', color: '#10b981', shadow: 'rgba(16, 185, 129, 0.05)', action: () => setActiveTab('tab-statement') }
                    ].map((sh, idx) => (
                      <div
                        key={idx}
                        onClick={sh.action}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                      >
                        <div
                          style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '50%',
                            backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                            border: `1.5px solid ${theme === 'dark' ? '#334155' : '#cbd5e1'}`,
                            boxShadow: `0 4px 10px ${sh.shadow}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.5rem',
                            cursor: 'pointer',
                            transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px) scale(1.06)'; e.currentTarget.style.borderColor = sh.color; }}
                          onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#cbd5e1'; }}
                        >
                          {sh.icon}
                        </div>
                        <span style={{ fontSize: '0.75rem', color: theme === 'dark' ? '#cbd5e1' : '#374151', fontWeight: '700' }}>{sh.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Transaction history section */}
                <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#282f3b', margin: 0 }}>Transaction history</h3>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {/* Dynamic activity filter pills */}
                      <div style={{ display: 'flex', gap: '0.3rem', background: '#f1f5f9', padding: '0.2rem', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
                        {[
                          { id: 'all', label: 'All' },
                          { id: 'credit', label: 'Credits (+)' },
                          { id: 'debit', label: 'Debits (-)' }
                        ].map(f => (
                          <button
                            key={f.id}
                            onClick={() => setTxFilter(f.id)}
                            style={{
                              background: txFilter === f.id ? '#008839' : 'transparent',
                              color: txFilter === f.id ? '#ffffff' : '#64748b',
                              border: 'none',
                              padding: '0.2rem 0.55rem',
                              borderRadius: '15px',
                              fontSize: '0.7rem',
                              fontWeight: '700',
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      <span
                        onClick={() => setActiveTab('tab-statement')}
                        style={{ fontSize: '0.8rem', fontWeight: '700', color: '#008839', cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        See more &gt;
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {transactions.length === 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', padding: '2rem 0', color: '#6b7280' }}>
                        <span style={{ fontSize: '2rem' }}>⏳</span>
                        <span style={{ fontSize: '0.8rem' }}>No past transactions</span>
                      </div>
                    ) : (
                      transactions
                        .filter(tx => txFilter === 'all' || (txFilter === 'credit' ? tx.amount > 0 : tx.amount < 0))
                        .slice(0, 5)
                        .map(tx => {
                          const isCredit = tx.amount > 0;
                          return (
                            <div
                              key={tx.id}
                              onClick={() => viewReceipt(tx)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '0.75rem',
                                backgroundColor: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                cursor: 'pointer'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <span style={{ fontSize: '1.25rem' }}>{isCredit ? '📥' : '📤'}</span>
                                <div>
                                  <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#282f3b' }}>{tx.description}</div>
                                  <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>{new Date(tx.timestamp).toLocaleDateString()}</div>
                                </div>
                              </div>
                              <span className={isCredit ? "tx-credit-green" : "tx-debit-red"} style={{ fontSize: '0.95rem', fontWeight: '800' }}>
                                {isCredit ? '+' : '-'}{getCurrencyDetails(tx.currency).symbol}{Math.abs(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </span>
                            </div>
                          );
                        })
                    )}
                  </div>
                </div>

                {/* Investments Promo Section with tree mockup */}
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1rem', color: '#fff' }}>Investments</h3>
                  <div style={{
                    background: 'linear-gradient(135deg, #1f2937 0%, #ff5a36 100%)',
                    borderRadius: '16px',
                    padding: '2rem',
                    color: '#fff',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{ zIndex: 2, maxWidth: '60%' }}>
                      <h4 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>Grow Your Wealth</h4>
                      <p style={{ fontSize: '0.85rem', opacity: 0.9, margin: '0 0 1.25rem 0', lineHeight: '1.4' }}>Invest directly in high-performing assets and global shares with end-to-end security protocols.</p>
                      <button
                        onClick={() => setActiveTab('tab-transactions')}
                        style={{
                          backgroundColor: '#fff',
                          color: '#ff5a36',
                          border: 'none',
                          padding: '0.6rem 1.2rem',
                          borderRadius: '50px',
                          fontWeight: '800',
                          fontSize: '0.8rem',
                          cursor: 'pointer'
                        }}
                      >
                        Explore Stocks
                      </button>
                    </div>
                    {/* tree graphic overlay */}
                    <div style={{ fontSize: '5rem', opacity: 0.8, filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.3))' }}>🌳</div>
                  </div>
                </div>

              </div>

              {/* Right Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                {/* Mastercard layout */}
                <div
                  className="mastercard"
                  style={{
                    background: 'linear-gradient(135deg, #050a14 0%, #152238 100%)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '16px',
                    padding: '1.25rem 1.5rem',
                    boxShadow: '0 15px 35px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.1)',
                    position: 'relative',
                    color: '#fff',
                    height: '210px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    overflow: 'hidden'
                  }}
                >
                  {/* Card gloss sheen overlay */}
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(225deg, rgba(255, 255, 255, 0.08) 0%, transparent 60%)', pointerEvents: 'none', zIndex: 1 }}></div>

                  {/* Header Row: Branding and contactless waves */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <svg width="22" height="22" viewBox="0 0 100 100" fill="none">
                        <circle cx="50" cy="50" r="45" fill="#008839" /><path d="M30 35 L50 70 L70 35" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      </svg>
                      <span style={{ fontWeight: '800', fontSize: '0.95rem', letterSpacing: '0.5px' }}>Unity Trust Bank</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#008839', letterSpacing: '1px' }}>BLACK EDITION</span>
                  </div>

                  {/* Chip & Contactless Waves Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', zIndex: 2 }}>
                    {/* Gold Chip */}
                    <div style={{
                      width: '36px',
                      height: '28px',
                      borderRadius: '4px',
                      background: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
                      border: '1px solid #e5a93b',
                      position: 'relative',
                      boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.4)'
                    }}>
                      {/* Chip metal grid lines */}
                      <div style={{ position: 'absolute', top: 0, bottom: 0, left: '33%', width: '1px', backgroundColor: 'rgba(0,0,0,0.15)' }}></div>
                      <div style={{ position: 'absolute', top: 0, bottom: 0, left: '66%', width: '1px', backgroundColor: 'rgba(0,0,0,0.15)' }}></div>
                      <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: '1px', backgroundColor: 'rgba(0,0,0,0.15)' }}></div>
                    </div>

                    {/* Wireless Wave icon */}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" style={{ opacity: 0.8 }}>
                      <path d="M5 12c0-2.8 1.1-5.3 2.9-7.1M8 12c0-1.7.7-3.2 1.8-4.2M11 12c0-.6.2-1.1.6-1.5M2 12c0-3.9 1.6-7.4 4.1-9.9" strokeLinecap="round" />
                    </svg>
                  </div>

                  {/* Card Number */}
                  <div style={{ zIndex: 2, margin: '0.4rem 0 0 0' }}>
                    <div style={{ fontFamily: 'monospace', fontSize: '1.2rem', letterSpacing: '2.5px', color: '#fff', textShadow: '1px 1px 2px rgba(0,0,0,0.6)' }}>
                      4921 5820 9348 {profile.vaultNumber ? profile.vaultNumber.slice(-4) : '0000'}
                    </div>
                  </div>

                  {/* Footer Row: Holder and Expiry */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', zIndex: 2 }}>
                    <div>
                      <div style={{ fontSize: '0.55rem', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.5px', marginBottom: '0.2rem' }}>Card Holder</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: '700', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                        {profile.fullName || 'Valued Customer'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.45rem', color: '#94a3b8' }}>VALID THRU</div>
                        <div style={{ fontSize: '0.75rem', fontWeight: '700', fontFamily: 'monospace' }}>12/28</div>
                      </div>
                      {/* Translucent Mastercard Circles */}
                      <div style={{ display: 'flex', width: '32px', height: '20px', position: 'relative' }}>
                        <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#eb001b', opacity: 0.85 }}></div>
                        <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#f79e1b', opacity: 0.85, position: 'absolute', right: 0 }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Controls Panel */}
                <div className="glass-panel" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', color: '#008839', marginBottom: '1rem' }}>Card Controls</h4>

                  {/* Freeze Card Option */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.85rem', color: '#fff' }}>Freeze Card</div>
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '0.1rem 0 0 0' }}>Temporarily lock transaction access.</p>
                    </div>
                    <button
                      onClick={() => {
                        const card = cards[0];
                        if (card) {
                          store.toggleCardFreeze(card.id);
                          loadData();
                        }
                      }}
                      className="btn"
                      style={{
                        backgroundColor: cards[0]?.isFrozen ? '#008839' : 'rgba(255,255,255,0.06)',
                        color: '#fff',
                        fontSize: '0.75rem',
                        padding: '0.4rem 1rem',
                        borderRadius: '50px',
                        border: 'none',
                        fontWeight: '700'
                      }}
                    >
                      {cards[0]?.isFrozen ? '❄️ Frozen' : '🔓 Active'}
                    </button>
                  </div>

                  {/* Spending Limit Option */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '0.85rem', color: '#fff' }}>Monthly Limit</div>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '0.1rem 0 0 0' }}>Daily and online transactions.</p>
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#fff' }}>
                        £{(cards[0]?.spendingLimit || 5000).toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="500"
                      max="20000"
                      step="500"
                      value={cards[0]?.spendingLimit || 5000}
                      onChange={(e) => {
                        const card = cards[0];
                        if (card) {
                          store.updateCardLimit(card.id, e.target.value);
                          loadData();
                        }
                      }}
                      style={{
                        width: '100%',
                        accentColor: '#008839',
                        cursor: 'pointer',
                        marginTop: '0.25rem'
                      }}
                    />
                  </div>
                </div>

                {/* Quick Services */}
                <div className="glass-panel" style={{ padding: '1.5rem', borderLeft: '4px solid #008839' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '1rem' }}>Quick Services</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <button
                      onClick={() => {
                        navigateToTab('tab-sync');
                      }}
                      className="btn btn-secondary"
                      style={{ padding: '0.8rem', flexDirection: 'column', gap: '0.4rem', border: '1px solid var(--border)' }}
                    >
                      <span style={{ fontSize: '1.25rem' }}>💸</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>Wire Sync</span>
                    </button>
                    <button
                      onClick={() => setActiveTab('tab-loans')}
                      className="btn btn-secondary"
                      style={{ padding: '0.8rem', flexDirection: 'column', gap: '0.4rem', border: '1px solid var(--border)' }}
                    >
                      <span style={{ fontSize: '1.25rem' }}>💰</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: '700' }}>Apply Storage Extension</span>
                    </button>
                  </div>
                </div>

                {/* Cashback Rewards Card representation */}
                <div
                  className="glass-panel"
                  style={{
                    padding: '1.5rem',
                    background: 'linear-gradient(to bottom, rgba(230, 0, 40, 0.03), transparent)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: '180px',
                    position: 'relative'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <h4 style={{ fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase', color: '#008839', margin: 0 }}>Cashback Rewards</h4>
                      <span style={{ fontSize: '1.25rem' }}>🎁</span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.4', margin: '0 0 1rem 0' }}>
                      Earn 1% cashback on all transactions. Redeem instantly back into your main account balance.
                    </p>

                    <div style={{ fontSize: '1.5rem', fontWeight: '900', color: '#fff', marginBottom: '0.5rem' }}>
                      £{profile.rewardsBalance ? parseFloat(profile.rewardsBalance).toFixed(2) : '0.00'}
                    </div>

                    {rewardsRedeemSuccess && (
                      <div style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: '700', marginTop: '0.25rem' }}>
                        {rewardsRedeemSuccess}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleRedeemRewards}
                    disabled={redeemingRewards || !profile.rewardsBalance || parseFloat(profile.rewardsBalance) <= 0}
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      fontSize: '0.75rem',
                      padding: '0.6rem',
                      backgroundColor: redeemingRewards ? '#94a3b8' : '#008839',
                      border: 'none',
                      color: '#fff',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    {redeemingRewards ? 'Redeeming...' : 'Redeem to Vault Balance'}
                  </button>
                </div>

              </div>

            </div>
          )}

          {/* TAB CONTENT: Savings Goals / Pots */}
          {activeTab === 'tab-pots' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2rem', width: '100%' }} className="grid-2-col">

              {/* Left Column: Pots List */}
              <div className="glass-panel" style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>Savings Goals & Pots</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '2rem' }}>
                  Create savings pots to set aside money for specific goals and watch your progress.
                </p>

                {pots.length === 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem 0', color: '#94a3b8', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '8px' }}>
                    <span style={{ fontSize: '2.5rem' }}>🏺</span>
                    <span style={{ fontSize: '0.9rem' }}>You have no active savings pots. Create one to get started!</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {pots.map(pot => {
                      const pct = Math.min(100, Math.round((pot.balance / pot.target) * 100)) || 0;
                      return (
                        <div
                          key={pot.id}
                          onClick={() => setSelectedPot(pot)}
                          style={{
                            padding: '1.5rem',
                            backgroundColor: selectedPot?.id === pot.id ? 'rgba(230, 0, 40, 0.08)' : 'rgba(255,255,255,0.02)',
                            border: selectedPot?.id === pot.id ? '2px solid #008839' : '1px solid rgba(255,255,255,0.06)',
                            borderRadius: '12px',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                              <span style={{ fontSize: '1.5rem' }}>🎯</span>
                              <strong style={{ fontSize: '1rem', color: '#fff' }}>{pot.name}</strong>
                            </div>
                            <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#008839' }}>{pct}% Complete</span>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                            <span>Saved: £{parseFloat(pot.balance).toFixed(2)}</span>
                            <span>Target: £{parseFloat(pot.target).toFixed(2)}</span>
                          </div>

                          {/* Progress Bar */}
                          <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '10px', overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', backgroundColor: '#008839', transition: 'width 0.4s ease-out' }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Column: Manage Selected Pot & Create Pot */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                {/* Pot Actions Card */}
                {selectedPot && (
                  <div className="glass-panel" style={{ padding: '2rem', borderLeft: '4px solid #008839' }}>
                    <h4 style={{ fontWeight: '800', fontSize: '1rem', color: '#fff', marginBottom: '1.25rem' }}>
                      Manage: {selectedPot.name}
                    </h4>

                    {potsMsg && (
                      <div style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: 'var(--success)', borderLeft: '4px solid var(--success)', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                        {potsMsg}
                      </div>
                    )}
                    {potsErr && (
                      <div style={{ backgroundColor: 'rgba(230,0,40,0.08)', color: '#008839', borderLeft: '4px solid #008839', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                        {potsErr}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                      <button
                        onClick={() => { setTransferToPotMode(true); setPotsMsg(''); setPotsErr(''); }}
                        className="btn"
                        style={{
                          flex: 1,
                          backgroundColor: transferToPotMode ? '#008839' : 'rgba(255,255,255,0.05)',
                          color: '#fff',
                          fontSize: '0.8rem',
                          fontWeight: '700',
                          padding: '0.6rem',
                          border: 'none',
                          borderRadius: '4px'
                        }}
                      >
                        Deposit to Pot
                      </button>
                      <button
                        onClick={() => { setTransferToPotMode(false); setPotsMsg(''); setPotsErr(''); }}
                        className="btn"
                        style={{
                          flex: 1,
                          backgroundColor: !transferToPotMode ? '#008839' : 'rgba(255,255,255,0.05)',
                          color: '#fff',
                          fontSize: '0.8rem',
                          fontWeight: '700',
                          padding: '0.6rem',
                          border: 'none',
                          borderRadius: '4px'
                        }}
                      >
                        Withdraw to Main
                      </button>
                    </div>

                    <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                      <label className="form-label">Amount (GBP)</label>
                      <input
                        type="number"
                        min="1"
                        step="0.01"
                        className="form-control"
                        placeholder="0.00"
                        value={transferAmount}
                        onChange={(e) => setTransferAmount(e.target.value)}
                      />
                    </div>

                    <button
                      onClick={() => {
                        setPotsMsg('');
                        setPotsErr('');
                        const amt = parseFloat(transferAmount);
                        if (isNaN(amt) || amt <= 0) {
                          setPotsErr('Please enter a valid amount.');
                          return;
                        }
                        if (transferToPotMode) {
                          const res = store.transferToPot(profile.id, selectedPot.id, amt);
                          if (res.error) {
                            setPotsErr(res.error);
                          } else {
                            setPotsMsg(`Successfully added £${amt.toFixed(2)} to pot!`);
                            setTransferAmount('');
                            loadData();
                          }
                        } else {
                          const res = store.transferFromPot(profile.id, selectedPot.id, amt);
                          if (res.error) {
                            setPotsErr(res.error);
                          } else {
                            setPotsMsg(`Successfully withdrew £${amt.toFixed(2)} from pot!`);
                            setTransferAmount('');
                            loadData();
                          }
                        }
                      }}
                      className="btn btn-primary"
                      style={{ width: '100%', padding: '0.8rem' }}
                    >
                      Confirm Transaction
                    </button>
                  </div>
                )}

                {/* Create Pot Card */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                  <h4 style={{ fontWeight: '800', fontSize: '1rem', color: '#fff', marginBottom: '1.25rem' }}>
                    Create Savings Goal
                  </h4>

                  <div className="form-group">
                    <label className="form-label">Goal / Pot Name</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Holiday Fund"
                      value={newPotName}
                      onChange={(e) => setNewPotName(e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <label className="form-label">Target Amount (GBP)</label>
                    <input
                      type="number"
                      min="10"
                      className="form-control"
                      placeholder="e.g. 2000"
                      value={newPotTarget}
                      onChange={(e) => setNewPotTarget(e.target.value)}
                    />
                  </div>

                  <button
                    onClick={() => {
                      if (!newPotName || !newPotTarget) {
                        alert('Please fill out all fields.');
                        return;
                      }
                      store.createPot(profile.id, newPotName, newPotTarget);
                      setNewPotName('');
                      setNewPotTarget('');
                      loadData();
                    }}
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '0.8rem' }}
                  >
                    Create Savings Pot
                  </button>
                </div>

              </div>

            </div>
          )}

          {/* TAB CONTENT: Sync Funds */}
          {activeTab === 'tab-sync' && (
            <div className="glass-panel" style={{ padding: '2.5rem', maxWidth: '800px', margin: '0 auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '2rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>
                    {syncType === 'external' ? 'External Wire Transfer' : 'Internal Transfer'}
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--warning)', fontWeight: '600' }}>
                    ⚠️ Note: Successful transfers cannot be recalled or reversed.
                  </span>
                </div>
                <button
                  onClick={() => setSyncType(syncType === 'external' ? 'internal' : 'external')}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.75rem', padding: '0.5rem 1rem', borderColor: '#008839', color: '#008839' }}
                >
                  Switch to {syncType === 'external' ? 'Internal Transfer' : 'External Transfer'}
                </button>
              </div>

              <form onSubmit={handleSyncSubmit}>
                {profile?.transfersDisabled && (
                  <div style={{
                    marginBottom: '1.5rem',
                    padding: '1rem 1.25rem',
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem'
                  }}>
                    <span style={{ fontSize: '1.25rem', lineHeight: '1' }}>🔒</span>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#991b1b', marginBottom: '0.2rem' }}>
                        Transfers Restricted
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#b91c1c', lineHeight: '1.4' }}>
                        {profile?.transfersDisabledMsg || 'To protect your account, certain account services, including the processing of incoming and outgoing transactions, may remain unavailable until verification has been completed, Thank you.'}
                      </div>
                    </div>
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }} className="grid-2-col">
                  {syncType === 'external' && (
                    <div className="form-group">
                      <label className="form-label">Beneficiary Bank Name</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        placeholder="e.g. Chase Bank"
                        value={syncForm.vaultName}
                        onChange={(e) => setSyncForm({ ...syncForm, vaultName: e.target.value })}
                      />
                    </div>
                  )}

                  <div className="form-group">
                    <label className="form-label">Account Number / IBAN</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="Enter recipient account number"
                      value={syncForm.vaultNumber}
                      onChange={(e) => setSyncForm({ ...syncForm, vaultNumber: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Account Holder Legal Name</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="Recipient full name"
                      value={syncForm.recipientName}
                      onChange={(e) => setSyncForm({ ...syncForm, recipientName: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Transfer Amount</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <select
                        className="form-control"
                        style={{ width: '110px' }}
                        value={syncForm.currency || platformCurrency}
                        onChange={(e) => setSyncForm({ ...syncForm, currency: e.target.value })}
                      >
                        {getOrderedCurrencies().map(c => (
                          <option key={c.code} value={c.code}>{c.label}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        className="form-control"
                        required
                        min="1"
                        step="0.01"
                        placeholder="0.00"
                        value={syncForm.amount}
                        onChange={(e) => setSyncForm({ ...syncForm, amount: e.target.value })}
                      />
                    </div>
                  </div>

                  {syncType === 'external' && (
                    <>
                      <div className="form-group">
                        <label className="form-label">Swift BIC / Routing Code</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          placeholder="e.g. CHASUS33"
                          value={syncForm.swift}
                          onChange={(e) => setSyncForm({ ...syncForm, swift: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Beneficiary Country</label>
                        <select
                          className="form-control"
                          value={syncForm.country}
                          onChange={(e) => {
                            const selectedCountry = e.target.value;
                            const mappedCurr = COUNTRY_CURRENCY_MAP[selectedCountry] || syncForm.currency;
                            setSyncForm({ ...syncForm, country: selectedCountry, currency: mappedCurr });
                          }}
                        >
                          {countriesList.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Sync Purpose / Description (optional)</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Brief description or memo"
                      value={syncForm.description}
                      onChange={(e) => setSyncForm({ ...syncForm, description: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ margin: '1.5rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <input
                    type="checkbox"
                    id="syncAgreement"
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    checked={syncAgreement}
                    onChange={(e) => setSyncAgreement(e.target.checked)}
                  />
                  <label htmlFor="syncAgreement" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    I authorize this transfer and agree to the terms and conditions.
                  </label>
                </div>


                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '1rem', borderRadius: '6px' }}
                >
                  Request Verification & Send
                </button>
              </form>
            </div>
          )}

          {/* TAB CONTENT: Loan Request */}
          {activeTab === 'tab-loans' && (() => {
            const calcRateVal = calcTerm <= 12 ? 4.5 : (calcTerm <= 24 ? 5.2 : (calcTerm <= 36 ? 6.0 : 7.5));
            const calcMonthlyPayment = ((calcAmount * (1 + (calcRateVal / 100) * (calcTerm / 12))) / calcTerm).toFixed(2);
            const calcTotalRepayable = (calcAmount * (1 + (calcRateVal / 100) * (calcTerm / 12))).toFixed(2);

            return (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', maxWidth: '1200px', margin: '0 auto' }} className="grid-2-col">

                {/* Left Panel: Calculator */}
                <div className="glass-panel" style={{ padding: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>Repayments Calculator</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '2rem' }}>
                    Estimate your repayments using our interactive rate slider before submitting your application.
                  </p>

                  {/* Amount Slider */}
                  <div className="form-group" style={{ marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span className="form-label" style={{ fontWeight: '700' }}>Borrowing Amount</span>
                      <span style={{ fontSize: '1.15rem', fontWeight: '800', color: '#008839' }}>
                        £{calcAmount.toLocaleString()}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1000"
                      max="100000"
                      step="1000"
                      value={calcAmount}
                      onChange={(e) => setCalcAmount(parseInt(e.target.value))}
                      style={{ width: '100%', accentColor: '#008839', cursor: 'pointer' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                      <span>£1,000</span>
                      <span>£100,000</span>
                    </div>
                  </div>

                  {/* Term Slider */}
                  <div className="form-group" style={{ marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span className="form-label" style={{ fontWeight: '700' }}>Repayment Term</span>
                      <span style={{ fontSize: '1.15rem', fontWeight: '800', color: '#008839' }}>
                        {calcTerm} Months
                      </span>
                    </div>
                    <input
                      type="range"
                      min="12"
                      max="60"
                      step="12"
                      value={calcTerm}
                      onChange={(e) => setCalcTerm(parseInt(e.target.value))}
                      style={{ width: '100%', accentColor: '#008839', cursor: 'pointer' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                      <span>12 Mos (4.5%)</span>
                      <span>24 Mos (5.2%)</span>
                      <span>36 Mos (6.0%)</span>
                      <span>60 Mos (7.5%)</span>
                    </div>
                  </div>

                  {/* Repayment Breakdown */}
                  <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ color: '#94a3b8' }}>Interest Rate</span>
                      <span style={{ fontWeight: '700', color: '#fff' }}>{calcRateVal}% Fixed APR</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ color: '#94a3b8' }}>Total Repayable</span>
                      <span style={{ fontWeight: '700', color: '#fff' }}>£{parseFloat(calcTotalRepayable).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.06)', margin: '0.5rem 0' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: '700', color: '#fff' }}>Estimated Monthly</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: '900', color: '#10b981' }}>
                        £{parseFloat(calcMonthlyPayment).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setLoanForm({
                        ...loanForm,
                        amount: calcAmount,
                        duration: `${calcTerm} Months (Fixed ${calcRateVal}%)`
                      });
                    }}
                    className="btn btn-secondary"
                    style={{ width: '100%', marginTop: '1.5rem', padding: '0.75rem', borderColor: '#008839', color: '#008839', fontWeight: '700' }}
                  >
                    Apply with these parameters
                  </button>
                </div>

                {/* Right Panel: Application Form */}
                <div className="glass-panel" style={{ padding: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>Instant Credit Application</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '2rem' }}>
                    Secure immediate credit limit approvals up to £250,000 depending on vault history.
                  </p>

                  {loanMsg && (
                    <div style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: 'var(--success)', borderLeft: '4px solid var(--success)', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                      {loanMsg}
                    </div>
                  )}

                  <form onSubmit={handleLoanSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }} className="grid-2-col">
                      <div className="form-group">
                        <label className="form-label">Storage Extension Classification</label>
                        <select
                          className="form-control"
                          value={loanForm.type}
                          onChange={(e) => setLoanForm({ ...loanForm, type: e.target.value })}
                        >
                          <option>Personal Storage Extension</option>
                          <option>Business Expansion</option>
                          <option>Home Enterprise Vault Plan</option>
                          <option>Vehicle Financing</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Requested Limit (£)</label>
                        <input
                          type="number"
                          className="form-control"
                          required
                          min="1000"
                          placeholder="e.g. 50000"
                          value={loanForm.amount}
                          onChange={(e) => setLoanForm({ ...loanForm, amount: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Monthly Gross Income (£)</label>
                        <input
                          type="number"
                          className="form-control"
                          required
                          min="100"
                          placeholder="e.g. 8000"
                          value={loanForm.income}
                          onChange={(e) => setLoanForm({ ...loanForm, income: e.target.value })}
                        />
                      </div>

                      <div className="form-group">
                        <label className="form-label">Employment Status</label>
                        <select
                          className="form-control"
                          value={loanForm.employment}
                          onChange={(e) => setLoanForm({ ...loanForm, employment: e.target.value })}
                        >
                          <option>Full-Time Employee</option>
                          <option>Self-Employed / Freelancer</option>
                          <option>Business Owner</option>
                          <option>Contractor</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Preferred Payback Period</label>
                        <select
                          className="form-control"
                          value={loanForm.duration}
                          onChange={(e) => setLoanForm({ ...loanForm, duration: e.target.value })}
                        >
                          <option>12 Months (Fixed 4.5%)</option>
                          <option>24 Months (Fixed 5.2%)</option>
                          <option>36 Months (Fixed 6.0%)</option>
                          <option>60 Months (Fixed 7.5%)</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label className="form-label">Purpose of Storage Extension</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          placeholder="e.g. Education, Debt consolidation"
                          value={loanForm.purpose}
                          onChange={(e) => setLoanForm({ ...loanForm, purpose: e.target.value })}
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', marginTop: '1.5rem', borderRadius: '6px' }}>
                      Submit Formal Application
                    </button>
                  </form>
                </div>
              </div>
            );
          })()}

          {/* TAB CONTENT: Vault Statement */}
          {activeTab === 'tab-statement' && (
            <div className="glass-panel" style={{ padding: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Account Statement Ledger</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Complete audit record of deposits, credits and withdrawals.</p>
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    placeholder="Search by description..."
                    className="form-control"
                    style={{ width: '220px', fontSize: '0.85rem' }}
                    value={txSearch}
                    onChange={(e) => setTxSearch(e.target.value)}
                  />
                  <select
                    className="form-control"
                    style={{ width: '140px', fontSize: '0.85rem' }}
                    value={txFilterType}
                    onChange={(e) => setTxFilterType(e.target.value)}
                  >
                    <option value="all">All Items</option>
                    <option value="credit">Credits Only</option>
                    <option value="debit">Debits Only</option>
                  </select>

                  <button
                    onClick={triggerPrint}
                    className="btn"
                    style={{ backgroundColor: '#10b981', color: '#fff', fontSize: '0.85rem', fontWeight: '700' }}
                  >
                    🖨️ PDF Statement
                  </button>
                </div>
              </div>

              {/* Activity Logs Ledger Table */}
              <div style={{ overflowX: 'auto' }}>
                <table className="corporate-table">
                  <thead>
                    <tr>
                      <th>Date / Time</th>
                      <th>Reference ID</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions
                      .filter(tx => {
                        const matchSearch = !txSearch || tx.description.toLowerCase().includes(txSearch.toLowerCase());
                        const matchType = txFilterType === 'all' ||
                          (txFilterType === 'credit' ? tx.amount > 0 : tx.amount < 0);
                        return matchSearch && matchType;
                      })
                      .map(tx => {
                        const isCredit = tx.amount > 0;
                        return (
                          <tr key={tx.id} style={{ cursor: 'pointer' }} onClick={() => viewReceipt(tx)}>
                            <td style={{ fontSize: '0.85rem' }}>{new Date(tx.timestamp).toLocaleString()}</td>
                            <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', opacity: 0.7 }}>
                              {tx.id.toUpperCase()}
                            </td>
                            <td style={{ fontWeight: '600' }}>{tx.description}</td>
                            <td>
                              <span
                                style={{
                                  fontSize: '0.65rem',
                                  fontWeight: '800',
                                  padding: '0.2rem 0.5rem',
                                  borderRadius: '20px',
                                  backgroundColor: tx.status === 'completed' ? 'rgba(34,197,94,0.1)' : tx.status === 'pending' ? 'rgba(234,179,8,0.1)' : 'rgba(0, 164, 228,0.1)',
                                  color: tx.status === 'completed' ? 'var(--success)' : tx.status === 'pending' ? 'var(--warning)' : '#008839',
                                  textTransform: 'uppercase'
                                }}
                              >
                                {tx.status}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }} className={isCredit ? "tx-credit-green" : "tx-debit-red"}>
                              {isCredit ? '+' : '-'}{getCurrencyDetails(tx.currency).symbol}{Math.abs(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </td>
                          </tr>
                        );
                      })
                    }
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB CONTENT: Cards Center */}
          {activeTab === 'tab-cards' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem' }}>Manage Your Cards</h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                {/* Loop existing cards */}
                {cards.map(c => (
                  <div key={c.id} className="glass-panel" style={{ padding: '2rem', borderLeft: '4px solid #008839' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                      <span style={{ fontSize: '1.5rem' }}>💳</span>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: '800',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '4px',
                          backgroundColor: c.status === 'activated' ? 'rgba(34,197,94,0.1)' : 'rgba(234,179,8,0.1)',
                          color: c.status === 'activated' ? 'var(--success)' : 'var(--warning)',
                          textTransform: 'uppercase'
                        }}
                      >
                        {c.status}
                      </span>
                    </div>
                    <h4 style={{ fontWeight: '700' }}>{c.tier}</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem', lineHeight: '1.4' }}>
                      Unlimited online authorizations and real-time transaction protection. Multi-currency enabled.
                    </p>
                  </div>
                ))}

                {/* Apply Gold */}
                <div
                  className="glass-panel"
                  style={{
                    padding: '2rem',
                    border: '1px solid #d4af37',
                    background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.04) 0%, transparent 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                      <span style={{ fontSize: '1.5rem' }}>🏆</span>
                      <span style={{ fontSize: '0.7rem', fontWeight: '800', color: '#d4af37' }}>GOLD MEMBER</span>
                    </div>
                    <h4 style={{ fontWeight: '700', color: '#333' }}>Gold Pro Access Key</h4>
                    <ul style={{ paddingLeft: '1.1rem', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <li>0% introductory APR for the initial 6 months</li>
                      <li>Up to £50,000 instant credit limit approval</li>
                      <li>Exclusive worldwide lounge access</li>
                    </ul>
                  </div>
                  <button
                    onClick={applyGoldCard}
                    className="btn"
                    style={{ width: '100%', marginTop: '1.5rem', backgroundColor: '#d4af37', color: '#1a1a1a', fontWeight: '700', border: 'none' }}
                  >
                    Apply for Gold Pro Access Key
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: Security & Password */}
          {activeTab === 'tab-password' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }} className="grid-2-col">

              {/* Credentials Form */}
              <div className="glass-panel" style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.5rem' }}>Update Password</h3>

                {securityMsg && (
                  <div style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: 'var(--success)', borderLeft: '4px solid var(--success)', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    {securityMsg}
                  </div>
                )}
                {securityErr && (
                  <div style={{ backgroundColor: 'rgba(0, 164, 228,0.08)', color: '#008839', borderLeft: '4px solid #008839', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                    {securityErr}
                  </div>
                )}

                <form onSubmit={handleSecuritySubmit}>
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="••••••••"
                      value={securityForm.currentPassword}
                      onChange={(e) => setSecurityForm({ ...securityForm, currentPassword: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input
                      type="password"
                      className="form-control"
                      required
                      placeholder="Min 6 characters"
                      value={securityForm.newPassword}
                      onChange={(e) => setSecurityForm({ ...securityForm, newPassword: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <label className="form-label">Confirm New Password</label>
                    <input
                      type="password"
                      className="form-control"
                      required
                      placeholder="••••••••"
                      value={securityForm.confirmPassword}
                      onChange={(e) => setSecurityForm({ ...securityForm, confirmPassword: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', borderRadius: '4px' }}>
                    Update Password
                  </button>
                </form>
              </div>

              {/* Preferences */}
              <div className="glass-panel" style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.5rem' }}>Security Preferences</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#333' }}>Two-Factor Authentication</div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>Require a dynamic security code during transactions.</p>
                    </div>
                    <span style={{ color: 'var(--success)', fontWeight: '700', fontSize: '0.85rem' }}>Active (OTP Enabled)</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#333' }}>Email Notifications</div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>Receive email logs on ledger debits or balance shifts.</p>
                    </div>
                    <span style={{ color: 'var(--success)', fontWeight: '700', fontSize: '0.85rem' }}>Active</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#333' }}>Marketing Preferences</div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>Get notifications regarding promotional premium cards.</p>
                    </div>
                    <span style={{ color: 'var(--text-muted)', fontWeight: '700', fontSize: '0.85rem' }}>Disabled</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: My Profile */}
          {activeTab === 'tab-profile' && (
            <div className="glass-panel" style={{ padding: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  {/* Profile Avatar with clickable upload */}
                  <div style={{ position: 'relative', cursor: 'pointer' }}>
                    <label htmlFor="profilePhotoInput" style={{ cursor: 'pointer', display: 'block' }} title="Click to change profile photo">
                      <div
                        style={{
                          width: '100px',
                          height: '100px',
                          borderRadius: '50%',
                          backgroundColor: profilePhoto ? 'transparent' : 'var(--primary)',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '3rem',
                          fontWeight: '800',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                          overflow: 'hidden',
                          position: 'relative'
                        }}
                      >
                        {profilePhoto
                          ? <img src={profilePhoto} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          : (profile.fullName ? profile.fullName[0].toUpperCase() : 'U')
                        }
                        {/* Camera overlay */}
                        <div style={{
                          position: 'absolute', bottom: 0, left: 0, right: 0,
                          background: 'rgba(0,0,0,0.45)',
                          padding: '0.25rem 0',
                          textAlign: 'center',
                          fontSize: '0.8rem'
                        }}>📷</div>
                      </div>
                    </label>
                    <input
                      id="profilePhotoInput"
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleProfilePhotoUpload}
                    />
                    {profilePhoto && (
                      <button
                        onClick={removeProfilePhoto}
                        title="Remove photo"
                        style={{
                          position: 'absolute', top: '-4px', right: '-4px',
                          width: '22px', height: '22px',
                          borderRadius: '50%',
                          background: '#dc2626',
                          color: '#fff',
                          border: 'none',
                          fontSize: '0.7rem',
                          cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: '800',
                          lineHeight: 1
                        }}
                      >×</button>
                    )}
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#111' }}>{profile.fullName}</h2>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{profile.email}</p>
                    <span
                      style={{
                        display: 'inline-block',
                        fontSize: '0.7rem',
                        fontWeight: '800',
                        color: 'var(--success)',
                        backgroundColor: 'rgba(34,197,94,0.1)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        marginTop: '0.5rem'
                      }}
                    >
                      ✓ {profile.isVerified ? 'VERIFIED PROFILE' : 'UNVERIFIED PROFILE'}
                    </span>
                    <div style={{ marginTop: '0.6rem', fontSize: '0.72rem', color: '#94a3b8' }}>Click photo to change · Optional</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button onClick={handleOpenProfileModal} className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
                    Edit KYC Profile
                  </button>
                  <button className="btn btn-secondary" style={{ fontSize: '0.85rem' }}>
                    View Vault Limits
                  </button>
                </div>
              </div>

              {/* KYC Profile Details Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '3rem' }} className="grid-2-col">
                <div>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', color: '#008839', marginBottom: '1.5rem' }}>
                    Identity Verification Info
                  </h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }} className="grid-2-col">
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Assigned Vault #</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '700', fontFamily: 'monospace', marginTop: '0.25rem' }}>{profile.vaultNumber}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Vault Signature Key / Identification Tax ID</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '0.25rem' }}>{profile.vaultSignatureKey || 'Not Provided'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Date of Birth</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '0.25rem' }}>{profile.dob || 'Not Provided'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Occupation</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '0.25rem' }}>{profile.occupation || 'Not Provided'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Contact Mobile</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '0.25rem' }}>{profile.phoneNumber || 'Not Provided'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Next of Kin</div>
                      <div style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '0.25rem' }}>{profile.nextOfKin || 'Not Provided'}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', color: '#008839', marginBottom: '1.5rem' }}>
                    Residential Address
                  </h4>
                  <div
                    style={{
                      fontSize: '1rem',
                      lineHeight: '1.7',
                      fontWeight: '600',
                      backgroundColor: '#fbfbfb',
                      border: '1px solid var(--border)',
                      padding: '1.5rem',
                      borderRadius: '8px'
                    }}
                  >
                    {profile.address ? (
                      <div>
                        {profile.address}<br />
                        {profile.city}, {profile.state} {profile.zip}<br />
                        {profile.country}
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No residential address registered. Please update your profile.</span>
                    )}
                  </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', color: '#008839', marginBottom: '1.5rem' }}>
                    Document Verification
                  </h4>
                  <div
                    style={{
                      backgroundColor: '#fbfbfb',
                      border: '1px solid var(--border)',
                      padding: '1.5rem',
                      borderRadius: '8px'
                    }}
                  >
                    {profile.isVerified ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--success)' }}>
                        <span style={{ fontSize: '1.5rem' }}>✓</span>
                        <div>
                          <strong style={{ fontSize: '0.9rem' }}>KYC Verification Approved</strong>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.1rem' }}>
                            Your identity document has been verified. Vault status is fully active.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#008839', marginBottom: '1rem' }}>
                          <span style={{ fontSize: '1.5rem' }}>⚠️</span>
                          <div>
                            <strong style={{ fontSize: '0.9rem' }}>KYC Pending Approval</strong>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.1rem' }}>
                              Please upload a scan of your Passport, National ID, or Driving License to verify your identity.
                            </p>
                          </div>
                        </div>

                        {uploadingId ? (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '1rem', border: '2px dashed var(--border)', borderRadius: '6px', backgroundColor: '#fff' }}>
                            <FontAwesomeIcon icon={faSpinner} spin style={{ color: '#008839', fontSize: '1.5rem', marginBottom: '0.5rem' }} />
                            <span style={{ fontSize: '0.8rem', fontWeight: '600' }}>Uploading document...</span>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <label
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '1.5rem',
                                border: '2px dashed var(--border)',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                backgroundColor: '#fff',
                                transition: 'border-color 0.2s',
                                textAlign: 'center'
                              }}
                              className="upload-dropzone"
                            >
                              <span style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📁</span>
                              <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-main)' }}>Click to select identity document</span>
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>PDF, JPG, PNG (Max 5MB)</span>
                              <input
                                type="file"
                                accept="image/*,.pdf"
                                style={{ display: 'none' }}
                                onChange={handleIdUpload}
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {showSyncErrorModal && (
        <div className="modal-overlay" style={{ display: 'flex', zIndex: 9999 }}>
          <div className="glass-panel" style={{
            padding: '2.5rem 2rem',
            width: '90%',
            maxWidth: '480px',
            textAlign: 'center',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: '#fee2e2',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.25rem'
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1f2937" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            {errorModalTitle && <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#111827', marginBottom: '0.75rem' }}>{errorModalTitle}</h3>}
            <p style={{ fontSize: '0.92rem', color: '#4b5563', lineHeight: '1.6', marginBottom: '1.75rem', padding: '0 0.5rem' }}>
              {syncError}
            </p>
            <button
              type="button"
              onClick={() => { setShowSyncErrorModal(false); setSyncError(''); }}
              style={{
                backgroundColor: errorModalBtnText === 'Got it' ? '#005f6e' : '#008839',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                padding: '0.65rem 2rem',
                fontSize: '0.88rem',
                fontWeight: '700',
                cursor: 'pointer',
                minWidth: '120px',
                display: 'inline-block',
                transition: 'background-color 0.2s'
              }}
            >
              {errorModalBtnText}
            </button>
          </div>
        </div>
      )}

      {/* MODAL: OTP Verification Flow */}
      {showOtpModal && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="glass-panel" style={{ padding: '2.5rem', width: '90%', maxWidth: '420px', textAlign: 'center' }}>
            {/* Icon */}
            <div
              style={{
                width: '68px',
                height: '68px',
                background: 'linear-gradient(135deg, rgba(0, 164, 228,0.1) 0%, rgba(0, 164, 228,0.04) 100%)',
                border: '2px solid rgba(0, 164, 228,0.15)',
                color: '#008839',
                fontSize: '1.8rem',
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}
            >
              🔐
            </div>

            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#111', marginBottom: '0.4rem', letterSpacing: '-0.3px' }}>Verify Your Identity</h3>

            {/* Email sent notice */}
            <div style={{
              background: 'rgba(34,197,94,0.06)',
              border: '1px solid rgba(34,197,94,0.2)',
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              textAlign: 'left'
            }}>
              <span style={{ fontSize: '1rem', flexShrink: 0 }}>✉️</span>
              <div>
                <p style={{ margin: 0, fontSize: '0.78rem', fontWeight: '700', color: '#166534' }}>Code sent to your email</p>
                <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: '#4b7a5a', lineHeight: 1.4 }}>
                  A 6-digit authorization code was sent to <strong>{profile?.email ? profile.email.replace(/(.{2})(.*)(@.*)/, '£1***£3') : 'your registered email'}</strong>. Check your inbox.
                </p>
                {window.location.hostname === 'localhost' && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#b45309', fontWeight: 'bold' }}>
                    {/* [Dev Mode] OTP Code: {profile?.activityLogOTP} */}
                  </div>
                )}
              </div>
            </div>

            {otpError && (
              <div style={{ backgroundColor: 'rgba(0, 164, 228,0.08)', color: '#008839', padding: '0.5rem', fontSize: '0.75rem', borderRadius: '4px', marginBottom: '1rem', fontWeight: '600' }}>
                {otpError}
              </div>
            )}

            <form onSubmit={verifyOtp}>
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <input
                  type="text"
                  className="form-control"
                  required
                  maxLength="6"
                  placeholder="Enter 6-digit OTP code"
                  style={{ textAlign: 'center', fontSize: '1.25rem', fontWeight: '700', letterSpacing: '4px' }}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '0.75rem' }}
                  onClick={() => { setShowOtpModal(false); setOtpResendMsg(''); }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '0.75rem' }}
                >
                  Verify & Send
                </button>
              </div>
            </form>

            {/* Resend OTP */}
            <div style={{ marginTop: '1.25rem', borderTop: '1px solid #f0f0f0', paddingTop: '1rem', textAlign: 'center' }}>

              {/* Resend feedback notification */}
              {otpResendMsg && (
                <div style={{
                  background: otpResendMsg.startsWith('✅') ? 'rgba(34,197,94,0.08)' : 'rgba(0, 164, 228,0.08)',
                  border: `1px solid ${otpResendMsg.startsWith('✅') ? 'rgba(34,197,94,0.3)' : 'rgba(0, 164, 228,0.25)'}`,
                  color: otpResendMsg.startsWith('✅') ? '#166534' : '#008839',
                  borderRadius: '6px',
                  padding: '0.5rem 0.75rem',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  marginBottom: '0.75rem'
                }}>
                  {otpResendMsg}
                </div>
              )}

              <p style={{ fontSize: '0.75rem', color: '#666', margin: '0 0 0.5rem' }}>Didn't receive the code?</p>
              <button
                type="button"
                onClick={async () => {
                  if (profile.email) {
                    setOtpResendMsg('⏳ Sending new code...');
                    const freshOtp = Math.floor(100000 + Math.random() * 900000).toString();
                    store.updateUserProfile(profile.id, { activityLogOTP: freshOtp });
                    setProfile(prev => ({ ...prev, activityLogOTP: freshOtp }));
                    const { sendTransferOTPEmail } = await import('../services/emailjs');
                    const res = await sendTransferOTPEmail(profile.email, profile.fullName, freshOtp);
                    if (res && res.success) {
                      setOtpError('');
                      setOtpResendMsg('✅ A new code has been sent to your email. Check your inbox.');
                    } else {
                      setOtpResendMsg(`❌ Failed to send: ${res?.error || 'Please try again.'}`);
                    }
                    setTimeout(() => setOtpResendMsg(''), 6000);
                  }
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#008839',
                  fontWeight: '700',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  padding: '0',
                  textDecoration: 'underline'
                }}
              >
                🔄 Resend Email
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: TRANSACTION RECEIPT */}
      {showReceipt && receiptTx && (() => {
        const details = getReceiptDetails(receiptTx, profile);
        return (
          <div className="modal-overlay" style={{
            display: 'flex',
            zIndex: '9999',
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: 'flex-start',
            justifyContent: 'center',
            padding: '1.5rem 0.5rem',
            overflowY: 'auto',
            backgroundColor: 'rgba(0, 0, 0, 0.55)',
            backdropFilter: 'blur(4px)',
            WebkitOverflowScrolling: 'touch'
          }}>
            <div id="receiptTemplate" className="animate-fade-in" style={{
              width: '100%',
              maxWidth: '440px',
              background: '#fff',
              borderRadius: '16px',
              boxShadow: '0 25px 60px -12px rgba(0,0,0,0.35)',
              padding: 0,
              boxSizing: 'border-box',
              margin: 'auto 0',
              position: 'relative'
            }}>
              {/* Top Accent Gradient Bar */}
              <div style={{ height: '6px', background: 'linear-gradient(90deg, #008839 0%, #059669 100%)' }}></div>

              {/* Modern Header Logo & Reference Tag */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.75rem 2rem 1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <svg width="36" height="36" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
                    <path d="M20 20V50C20 66.5685 33.4315 80 50 80C66.5685 80 80 66.5685 80 50V20" stroke="#008839" strokeWidth="18" strokeLinecap="round" />
                    <path d="M40 20V50C40 55.5228 44.4772 60 50 60C55.5228 60 60 55.5228 60 50V20" stroke="#008839" strokeWidth="10" strokeLinecap="round" />
                  </svg>
                  <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.1', textAlign: 'left' }}>
                    <span className="receipt-dark" style={{ fontSize: '1.35rem', fontWeight: '800', color: '#111827', letterSpacing: '-0.5px' }}>Unity Trust</span>
                    <span className="receipt-green" style={{ fontSize: '0.85rem', fontWeight: '800', color: '#008839', textTransform: 'uppercase', letterSpacing: '1px' }}>Bank</span>
                  </div>
                </div>
                <div style={{
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  color: '#166534',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  fontFamily: 'monospace',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '20px',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
                }}>
                  Ref: {receiptTx.id.toUpperCase()}
                </div>
              </div>

              {/* Hero Amount Banner */}
              <div style={{ padding: '0 2rem 1.25rem', textAlign: 'left' }}>
                <div style={{
                  background: 'linear-gradient(180deg, #f0fdf4 0%, #ffffff 100%)',
                  borderRadius: '14px',
                  padding: '1.25rem 1.5rem',
                  border: '1px solid #dcfce7',
                  boxShadow: '0 4px 12px rgba(0, 136, 57, 0.05)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ color: '#6b7280', fontSize: '0.82rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Amount</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', backgroundColor: '#dcfce7', color: '#15803d', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.78rem', fontWeight: '700' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#16a34a' }}></span>
                      Successful
                    </div>
                  </div>
                  <div style={{ color: '#008839', fontSize: '1.95rem', fontWeight: '800', letterSpacing: '-0.5px' }}>
                    {details.formattedAmountDisplay}
                  </div>
                </div>
              </div>

              {/* Clean 10-Row Alternating Key-Value List */}
              <div style={{ padding: '0 2rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.88rem', textAlign: 'left' }}>
                {/* Transfer Method */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.7rem 1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                  <span style={{ color: '#6b7280', fontWeight: '500' }}>Transfer Method</span>
                  <span style={{ color: '#111827', fontWeight: '700' }}>{details.transferMethod}</span>
                </div>

                {/* Amount */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.7rem 1rem' }}>
                  <span style={{ color: '#6b7280', fontWeight: '500' }}>Amount</span>
                  <span style={{ color: '#008839', fontWeight: '700' }}>{details.formattedAmountDisplay}</span>
                </div>

                {/* Status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.7rem 1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                  <span style={{ color: '#6b7280', fontWeight: '500' }}>Status</span>
                  <span style={{ color: '#008839', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#008839' }}></span>
                    Successful
                  </span>
                </div>

                {/* Recipient Name */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.7rem 1rem' }}>
                  <span style={{ color: '#6b7280', fontWeight: '500' }}>Recipient Name</span>
                  <span style={{ color: '#111827', fontWeight: '700', textAlign: 'right' }}>{details.recipientName.toUpperCase()}</span>
                </div>

                {/* Account Number */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.7rem 1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                  <span style={{ color: '#6b7280', fontWeight: '500' }}>Account Number</span>
                  <span style={{ color: '#111827', fontWeight: '700', fontFamily: 'monospace' }}>{details.recipientAccount}</span>
                </div>

                {/* Bank Name */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.7rem 1rem' }}>
                  <span style={{ color: '#6b7280', fontWeight: '500' }}>Bank Name</span>
                  <span style={{ color: '#111827', fontWeight: '700', textAlign: 'right' }}>{details.recipientBank.toUpperCase()}</span>
                </div>

                {/* Country */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.7rem 1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                  <span style={{ color: '#6b7280', fontWeight: '500' }}>Country</span>
                  <span style={{ color: '#111827', fontWeight: '700' }}>{details.country}</span>
                </div>

                {/* IBAN */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.7rem 1rem' }}>
                  <span style={{ color: '#6b7280', fontWeight: '500' }}>IBAN</span>
                  <span style={{ color: '#111827', fontWeight: '700', fontFamily: 'monospace', wordBreak: 'break-all' }}>{details.recipientIban}</span>
                </div>

                {/* SWIFT Code */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.7rem 1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                  <span style={{ color: '#6b7280', fontWeight: '500' }}>SWIFT Code</span>
                  <span style={{ color: '#111827', fontWeight: '700', fontFamily: 'monospace' }}>: {details.swiftCode}</span>
                </div>

                {/* Date */}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.7rem 1rem' }}>
                  <span style={{ color: '#6b7280', fontWeight: '500' }}>Date</span>
                  <span style={{ color: '#111827', fontWeight: '700' }}>{details.formattedDateShort}</span>
                </div>
              </div>

              {/* Modern Rectangular Barcode Block */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1.1rem 1rem 0.8rem',
                backgroundColor: '#fafafa',
                borderRadius: '12px',
                border: '1px dashed #cbd5e1',
                margin: '0 2rem 1.25rem'
              }}>
                <svg width="230" height="46" viewBox="0 0 230 46" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="5" y="3" width="3" height="40" fill="#111827"/>
                  <rect x="11" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="16" y="3" width="5" height="40" fill="#111827"/>
                  <rect x="24" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="29" y="3" width="4" height="40" fill="#111827"/>
                  <rect x="36" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="41" y="3" width="6" height="40" fill="#111827"/>
                  <rect x="50" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="55" y="3" width="3" height="40" fill="#111827"/>
                  <rect x="61" y="3" width="5" height="40" fill="#111827"/>
                  <rect x="69" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="74" y="3" width="4" height="40" fill="#111827"/>
                  <rect x="81" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="86" y="3" width="5" height="40" fill="#111827"/>
                  <rect x="94" y="3" width="3" height="40" fill="#111827"/>
                  <rect x="100" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="105" y="3" width="6" height="40" fill="#111827"/>
                  <rect x="114" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="119" y="3" width="4" height="40" fill="#111827"/>
                  <rect x="126" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="131" y="3" width="5" height="40" fill="#111827"/>
                  <rect x="139" y="3" width="3" height="40" fill="#111827"/>
                  <rect x="145" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="150" y="3" width="6" height="40" fill="#111827"/>
                  <rect x="159" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="164" y="3" width="4" height="40" fill="#111827"/>
                  <rect x="171" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="176" y="3" width="5" height="40" fill="#111827"/>
                  <rect x="184" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="189" y="3" width="4" height="40" fill="#111827"/>
                  <rect x="196" y="3" width="3" height="40" fill="#111827"/>
                  <rect x="202" y="3" width="2" height="40" fill="#111827"/>
                  <rect x="207" y="3" width="5" height="40" fill="#111827"/>
                  <rect x="215" y="3" width="3" height="40" fill="#111827"/>
                  <rect x="221" y="3" width="2" height="40" fill="#111827"/>
                </svg>
                <span style={{ fontSize: '0.72rem', color: '#4b5563', fontFamily: 'monospace', fontWeight: '700', letterSpacing: '2.5px', marginTop: '0.35rem' }}>
                  *{receiptTx.id.toUpperCase()}*
                </span>
              </div>

              {/* Footer Note */}
              <div style={{ textAlign: 'center', color: '#9ca3af', fontSize: '0.76rem', borderTop: '1px solid #f1f5f9', padding: '1rem 2rem 0.75rem' }}>
                This is an official auto-generated receipt issued by Unity Trust Bank. Please contact support if you have any questions.
              </div>
              {/* Delivery Notice */}
              <div style={{ margin: '0 2rem 1.25rem', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '0.65rem 0.9rem', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', flexShrink: 0, marginTop: '1px' }}>⏱️</span>
                <p style={{ margin: 0, fontSize: '0.74rem', color: '#92400e', fontWeight: '600', lineHeight: '1.45' }}>
                  Please allow <strong>2–3 working days</strong> for the recipient to receive the funds. Processing times may vary depending on the recipient's bank.
                </p>
              </div>
              {/* Action buttons footer */}
              <div className="no-print" style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
                padding: '0 2.5rem 2rem',
                boxSizing: 'border-box'
              }}>
                <button
                  onClick={() => { setShowReceipt(false); setReceiptTx(null); }}
                  className="btn"
                  style={{
                    width: '100%',
                    backgroundColor: '#008839',
                    color: '#fff',
                    fontSize: '0.9rem',
                    fontWeight: '700',
                    borderRadius: '8px',
                    padding: '0.85rem',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  Done
                </button>
                <button
                  onClick={triggerPrint}
                  className="btn"
                  style={{
                    width: '100%',
                    backgroundColor: '#f3f4f6',
                    color: '#374151',
                    fontSize: '0.9rem',
                    fontWeight: '700',
                    borderRadius: '8px',
                    padding: '0.85rem',
                    border: '1px solid #d1d5db',
                    cursor: 'pointer'
                  }}
                >
                  🖨️ Save PDF
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL: EDIT KYC PROFILE */}
      {showProfileModal && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="glass-panel" style={{ padding: '2.5rem', width: '95%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem', color: '#111' }}>Update KYC Info</h3>

            {profileMsg && (
              <div style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: 'var(--success)', borderLeft: '4px solid var(--success)', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                {profileMsg}
              </div>
            )}

            <form onSubmit={handleProfileEditSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="grid-2-col">
                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={profileForm.dob}
                    onChange={(e) => setProfileForm({ ...profileForm, dob: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="form-control"
                    required
                    placeholder="+971 50 123 4567"
                    value={profileForm.phoneNumber}
                    onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Default Currency</label>
                  <select
                    className="form-control"
                    value={profileForm.preferredCurrency}
                    onChange={(e) => setProfileForm({ ...profileForm, preferredCurrency: e.target.value })}
                  >
                    {ALL_CURRENCIES.map(c => (
                      <option key={c.code} value={c.code}>{c.code} - {c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Vault Signature Key / ID Number</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="XXX-XX-XXXX"
                    value={profileForm.vaultSignatureKey}
                    onChange={(e) => setProfileForm({ ...profileForm, vaultSignatureKey: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Street Address</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Street / Appt Name"
                    value={profileForm.address}
                    onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Dubai"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Dubai"
                    value={profileForm.state}
                    onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Zip Code</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="00000"
                    value={profileForm.zip}
                    onChange={(e) => setProfileForm({ ...profileForm, zip: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Occupation</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Analyst"
                    value={profileForm.occupation}
                    onChange={(e) => setProfileForm({ ...profileForm, occupation: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Next of Kin Contact</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Name & Relationship (Phone)"
                    value={profileForm.nextOfKin}
                    onChange={(e) => setProfileForm({ ...profileForm, nextOfKin: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowProfileModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ESCROW MODAL */}
      {showEscrowModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 3500, padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', borderRadius: '16px', padding: '1.75rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#1e293b', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                🛡️ Smart Escrow Vault Contract
              </h3>
              <button onClick={() => setShowEscrowModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>

            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '1rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#16a34a', display: 'inline-block' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#166534' }}>STATUS: ACTIVE & PROTECTED</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: '#15803d', margin: 0, lineHeight: 1.4 }}>
                256-bit Multi-Sig Escrow contract active on Vault #{profile.vaultNumber}. All inbound and outbound transfers are protected against unauthorized clearing.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: '#64748b' }}>Assigned Vault</span>
                <span style={{ fontWeight: '700', fontFamily: 'monospace' }}>{profile.vaultNumber}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ color: '#64748b' }}>Escrow Holding Balance</span>
                <span style={{ fontWeight: '800', color: '#008839' }}>£0.00 (Ready)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', padding: '0.5rem 0' }}>
                <span style={{ color: '#64748b' }}>Protection Protocol</span>
                <span style={{ fontWeight: '700', color: '#2563eb' }}>Unity Multi-Sig 4.2</span>
              </div>
            </div>

            <button onClick={() => setShowEscrowModal(false)} style={{ width: '100%', background: '#008839', color: '#fff', border: 'none', padding: '0.8rem', borderRadius: '10px', fontWeight: '700', cursor: 'pointer' }}>
              ✓ Done
            </button>
          </div>
        </div>
      )}

      {/* CURRENCY SWAP MODAL */}
      {showSwapModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 3500, padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', borderRadius: '16px', padding: '1.75rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#1e293b', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                💱 Live Currency Swap & Exchange
              </h3>
              <button onClick={() => setShowSwapModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>

            <form onSubmit={handleExecuteSwap} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.3rem' }}>Amount to Swap</label>
                <input
                  type="number"
                  min="1"
                  value={swapForm.amount}
                  onChange={e => setSwapForm({ ...swapForm, amount: e.target.value })}
                  className="form-control"
                  style={{ width: '100%', padding: '0.75rem', fontWeight: '700', fontSize: '1rem' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.3rem' }}>From Currency</label>
                  <select
                    value={swapForm.fromCurrency}
                    onChange={e => setSwapForm({ ...swapForm, fromCurrency: e.target.value })}
                    className="form-control"
                    style={{ width: '100%', padding: '0.75rem', fontWeight: '700' }}
                  >
                    {getOrderedCurrencies().map(c => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#475569', display: 'block', marginBottom: '0.3rem' }}>To Currency</label>
                  <select
                    value={swapForm.toCurrency}
                    onChange={e => setSwapForm({ ...swapForm, toCurrency: e.target.value })}
                    className="form-control"
                    style={{ width: '100%', padding: '0.75rem', fontWeight: '700' }}
                  >
                    {getOrderedCurrencies().map(c => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ background: '#f8fafc', padding: '0.8rem', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>Live Exchange Rate</span>
                  <span style={{ fontWeight: '700', color: '#1e293b' }}>
                    1 {swapForm.fromCurrency} = {EXCHANGE_RATES[`${swapForm.fromCurrency}_${swapForm.toCurrency}`] || 1.2} {swapForm.toCurrency}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', fontWeight: '800', color: '#008839', fontSize: '0.95rem' }}>
                  <span>Converted Total</span>
                  <span>
                    {swapForm.toCurrency} {(parseFloat(swapForm.amount || 0) * (EXCHANGE_RATES[`${swapForm.fromCurrency}_${swapForm.toCurrency}`] || 1.2)).toFixed(2)}
                  </span>
                </div>
              </div>

              {swapMsg && (
                <div style={{ padding: '0.75rem', background: '#dcfce7', color: '#166534', borderRadius: '8px', fontSize: '0.82rem', fontWeight: '700' }}>
                  {swapMsg}
                </div>
              )}

              <button type="submit" style={{ width: '100%', background: '#008839', color: '#fff', border: 'none', padding: '0.85rem', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem' }}>
                💱 Execute Instant Swap
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ACCOUNT SECURITY & LIMITS MODAL */}
      {showLimitsModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 3600,
          padding: '1rem'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '520px',
            borderRadius: '16px',
            padding: '2rem',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
            backgroundColor: '#ffffff'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#1e293b', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                ⚙️ Vault Security &amp; Transfer Limits
              </h3>
              <button
                onClick={() => setShowLimitsModal(false)}
                style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            {limitsSavedMsg && (
              <div style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '0.75rem', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' }}>
                {limitsSavedMsg}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Daily Wire Limit Slider */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.4rem' }}>
                  <span>Daily Wire Transfer Threshold:</span>
                  <span style={{ color: '#008839' }}>£{dailyLimit.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="100000"
                  step="1000"
                  value={dailyLimit}
                  onChange={(e) => setDailyLimit(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: '#008839', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#94a3b8' }}>
                  <span>Min: £1,000</span>
                  <span>Max: £100,000</span>
                </div>
              </div>

              {/* Card Spend Limit Slider */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.4rem' }}>
                  <span>Contactless Card Spend Limit:</span>
                  <span style={{ color: '#008839' }}>£{cardLimit.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="5000"
                  step="100"
                  value={cardLimit}
                  onChange={(e) => setCardLimit(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: '#008839', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#94a3b8' }}>
                  <span>Min: £100</span>
                  <span>Max: £5,000</span>
                </div>
              </div>

              {/* ATM Cash Limit Slider */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.4rem' }}>
                  <span>ATM Daily Cash Limit:</span>
                  <span style={{ color: '#008839' }}>£{atmLimit.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="2500"
                  step="100"
                  value={atmLimit}
                  onChange={(e) => setAtmLimit(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: '#008839', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#94a3b8' }}>
                  <span>Min: £100</span>
                  <span>Max: £2,500</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setLimitsSavedMsg('✓ Security limits updated successfully!');
                  setTimeout(() => {
                    setShowLimitsModal(false);
                    setLimitsSavedMsg('');
                  }, 1400);
                }}
                style={{
                  width: '100%',
                  backgroundColor: '#008839',
                  color: '#ffffff',
                  border: 'none',
                  padding: '0.85rem',
                  borderRadius: '8px',
                  fontWeight: '700',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  marginTop: '0.5rem',
                  transition: 'background-color 0.2s'
                }}
              >
                Save New Security Thresholds
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FUNDING MODAL */}
      {showFundingModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 3500,
          padding: '1rem'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '500px',
            borderRadius: '16px',
            padding: '2rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: theme === 'dark' ? '1px solid rgba(255,255,255,0.06)' : '1px solid #cbd5e1', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: theme === 'dark' ? '#fff' : '#1e293b', margin: 0 }}>Fund Your Account</h3>
              <button
                onClick={() => setShowFundingModal(false)}
                style={{ background: 'none', border: 'none', color: theme === 'dark' ? '#94a3b8' : '#64748b', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            {profile.depositsDisabled && (
              <div style={{ color: '#008839', fontSize: '0.85rem', fontWeight: '700', padding: '0.75rem 1rem', background: 'rgba(0,136,57,0.06)', borderRadius: '8px', border: '1px solid rgba(0,136,57,0.12)', marginBottom: '1.2rem', textAlign: 'left' }}>
                ⚠️ Inbound deposits are currently disabled for your account. Direct clearings and top-ups will be rejected.
              </div>
            )}

            {fundingType === 'select' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <p style={{ color: theme === 'dark' ? '#94a3b8' : '#475569', fontSize: '0.9rem', marginBottom: '1rem' }}>Select your preferred method to fund your Unity Trust Bank digital vault:</p>
                <button
                  onClick={() => {
                    if (profile.depositsDisabled) {
                      setSyncError('Inbound deposits are currently disabled for your account. Direct clearings and top-ups will be rejected.');
                      setErrorModalTitle('Deposit Blocked');
                      setShowSyncErrorModal(true);
                      return;
                    }
                    setFundingType('request');
                  }}
                  style={{
                    padding: '1.2rem',
                    borderRadius: '10px',
                    border: theme === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid #cbd5e1',
                    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
                    color: theme === 'dark' ? '#fff' : '#1e293b',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                    transition: 'all 0.2s',
                    opacity: profile.depositsDisabled ? 0.6 : 1
                  }}
                >
                  <span style={{ fontWeight: '700', fontSize: '1rem', color: theme === 'dark' ? '#fff' : '#1e293b' }}>📋 Request Fund (Bank Transfer)</span>
                  <span style={{ fontSize: '0.75rem', color: theme === 'dark' ? '#94a3b8' : '#475569' }}>View your official bank vault details to receive direct deposits or wire transfers.</span>
                </button>

                <button
                  onClick={() => {
                    if (profile.depositsDisabled) {
                      setSyncError('Inbound deposits are currently disabled for your account. Direct clearings and top-ups will be rejected.');
                      setErrorModalTitle('Deposit Blocked');
                      setShowSyncErrorModal(true);
                      return;
                    }
                    const cfg = store.getCryptoConfig();
                    if (cfg && cfg.length > 0) {
                      setSelectedCrypto(cfg[0].network);
                    }
                    setFundingType('crypto');
                  }}
                  style={{
                    padding: '1.2rem',
                    borderRadius: '10px',
                    border: theme === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid #cbd5e1',
                    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
                    color: theme === 'dark' ? '#fff' : '#1e293b',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                    transition: 'all 0.2s',
                    opacity: profile.depositsDisabled ? 0.6 : 1
                  }}
                >
                  <span style={{ fontWeight: '700', fontSize: '1rem', color: theme === 'dark' ? '#fff' : '#1e293b' }}>🪙 Crypto Funding</span>
                  <span style={{ fontSize: '0.75rem', color: theme === 'dark' ? '#94a3b8' : '#475569' }}>Fund instantly using Bitcoin, Ethereum, USDT, and other networks.</span>
                </button>
              </div>
            )}

            {fundingType === 'request' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ color: theme === 'dark' ? '#fff' : '#1e293b', margin: 0, fontSize: '1rem', fontWeight: '700' }}>Official Vault Details</h4>
                <p style={{ color: theme === 'dark' ? '#94a3b8' : '#475569', fontSize: '0.8rem' }}>Provide these details to the sender to receive bank wire or digital clearing transfers:</p>

                <div style={{ backgroundColor: theme === 'dark' ? '#0e131f' : '#f8fafc', padding: '1rem', borderRadius: '8px', border: theme === 'dark' ? '1px solid rgba(255,255,255,0.06)' : '1px solid #e2e8f0' }}>
                  <div style={{ marginBottom: '0.8rem' }}>
                    <div style={{ fontSize: '0.65rem', color: theme === 'dark' ? '#94a3b8' : '#64748b', fontWeight: '600' }}>BANK NAME</div>
                    <div style={{ fontWeight: '700', color: theme === 'dark' ? '#fff' : '#1e293b', fontSize: '0.85rem' }}>Unity Trust Bank Digital UK</div>
                  </div>
                  <div style={{ marginBottom: '0.8rem' }}>
                    <div style={{ fontSize: '0.65rem', color: theme === 'dark' ? '#94a3b8' : '#64748b', fontWeight: '600' }}>ACCOUNT NAME</div>
                    <div style={{ fontWeight: '700', color: theme === 'dark' ? '#fff' : '#1e293b', fontSize: '0.85rem' }}>{profile.fullName}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.65rem', color: theme === 'dark' ? '#94a3b8' : '#64748b', fontWeight: '600' }}>VAULT ACCOUNT NUMBER</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.2rem' }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: '700', color: theme === 'dark' ? '#fff' : '#1e293b', fontSize: '1rem' }}>{profile.vaultNumber}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(profile.vaultNumber);
                          alert('Account number copied!');
                        }}
                        style={{ backgroundColor: 'rgba(0, 164, 228, 0.1)', border: 'none', color: '#008839', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700' }}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setFundingType('select')}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: 'none', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#cbd5e1', color: theme === 'dark' ? '#fff' : '#334155', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem', marginTop: '1rem' }}
                >
                  Back to options
                </button>
              </div>
            )}

            {fundingType === 'crypto' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h4 style={{ color: theme === 'dark' ? '#fff' : '#1e293b', margin: 0, fontSize: '1rem', fontWeight: '700' }}>Crypto Deposit Address</h4>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.75rem', color: theme === 'dark' ? '#fff' : '#475569' }}>Select Network</label>
                  <select
                    className="form-control"
                    value={selectedCrypto}
                    onChange={(e) => setSelectedCrypto(e.target.value)}
                    style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem' }}
                  >
                    {cryptoConfig.map(c => (
                      <option key={c.network} value={c.network}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const currentNetwork = cryptoConfig.find(c => c.network === selectedCrypto) || { address: 'Address not configured', name: selectedCrypto };
                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                      <div style={{ backgroundColor: theme === 'dark' ? '#0e131f' : '#f8fafc', padding: '1rem', borderRadius: '8px', border: theme === 'dark' ? '1px solid rgba(255,255,255,0.06)' : '1px solid #e2e8f0', wordBreak: 'break-all' }}>
                        <div style={{ fontSize: '0.65rem', color: theme === 'dark' ? '#94a3b8' : '#64748b', marginBottom: '0.4rem', fontWeight: '600' }}>{currentNetwork.name} DEPOSIT ADDRESS</div>
                        <div style={{ fontFamily: 'monospace', fontWeight: '700', color: theme === 'dark' ? '#fff' : '#1e293b', fontSize: '0.9rem', lineHeight: 1.4 }}>
                          {currentNetwork.address}
                        </div>
                        <div style={{ marginTop: '0.8rem', display: 'flex', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(currentNetwork.address);
                              alert(`${currentNetwork.name} address copied!`);
                            }}
                            style={{ backgroundColor: 'rgba(0, 164, 228, 0.1)', border: 'none', color: '#008839', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '700' }}
                          >
                            Copy Address
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', backgroundColor: 'rgba(234,179,8,0.05)', border: '1px solid rgba(234,179,8,0.15)', padding: '0.8rem', borderRadius: '8px' }}>
                        <span style={{ fontSize: '1.2rem' }}>⚠️</span>
                        <p style={{ margin: 0, fontSize: '0.7rem', color: '#ca8a04', lineHeight: 1.4 }}>
                          Only send <strong>{currentNetwork.name}</strong> to this address. Sending any other asset will result in permanent loss.
                        </p>
                      </div>
                    </div>
                  );
                })()}

                <button
                  onClick={() => setFundingType('select')}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: 'none', backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : '#cbd5e1', color: theme === 'dark' ? '#fff' : '#334155', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem', marginTop: '1rem' }}
                >
                  Back to options
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRINT-ONLY AUDIT STATEMENT */}
      <div id="statementTemplate" style={{ display: 'none' }}>
        <div style={{ borderBottom: '2px solid #000', paddingBottom: '10px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '20px' }}>Unity Trust Bank Vault UK Digital</h1>
            <p style={{ margin: '2px 0', fontSize: '11px', color: '#666' }}>Official Digital Statement Audit</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ margin: 0, fontSize: '12px' }}>Statement Period</h2>
            <p style={{ margin: '2px 0', fontSize: '11px' }}>{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
          <div>
            <h3 style={{ fontSize: '10px', color: '#888', textTransform: 'uppercase', margin: '0 0 5px 0' }}>Vault Holder</h3>
            <p style={{ margin: 0, fontWeight: '700', fontSize: '14px' }}>{profile.fullName}</p>
            <p style={{ margin: '2px 0 0 0', fontSize: '11px' }}>{profile.email}</p>
            <p style={{ margin: '2px 0 0 0', fontSize: '11px', fontFamily: 'monospace' }}>Acc No: {profile.vaultNumber}</p>
          </div>
          <div style={{ textAlign: 'right', backgroundColor: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
            <h3 style={{ fontSize: '10px', color: '#888', textTransform: 'uppercase', margin: '0 0 5px 0' }}>Ledger Balance</h3>
            <p style={{ margin: 0, fontWeight: '800', fontSize: '20px' }}>£{parseFloat(profile.balance || 0).toFixed(2)}</p>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
          <thead>
            <tr style={{ backgroundColor: '#eee', borderBottom: '1px solid #000' }}>
              <th style={{ padding: '6px', textAlign: 'left' }}>Date</th>
              <th style={{ padding: '6px', textAlign: 'left' }}>Reference ID</th>
              <th style={{ padding: '6px', textAlign: 'left' }}>Description</th>
              <th style={{ padding: '6px', textAlign: 'right' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map(tx => (
              <tr key={tx.id} style={{ borderBottom: '1px solid #ddd' }}>
                <td style={{ padding: '6px' }}>{new Date(tx.timestamp).toLocaleDateString()}</td>
                <td style={{ padding: '6px', fontFamily: 'monospace' }}>{tx.id.toUpperCase()}</td>
                <td style={{ padding: '6px' }}>{tx.description}</td>
                <td style={{ padding: '6px', textAlign: 'right', fontWeight: '700', color: tx.amount > 0 ? '#16a34a' : '#dc2626' }}>
                  {tx.amount > 0 ? '+' : '-'}${Math.abs(tx.amount).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: '40px', borderTop: '1px solid #ddd', paddingTop: '10px', textAlign: 'center', fontSize: '8px', color: '#999' }}>
          This statement is computer-generated and verified under 256-bit vault authorization scripts. Unity Trust Bank Vault Middle East.
        </div>
      </div>

      {/* ── TRANSFER SUCCESS NOTIFICATION OVERLAY ── */}
      {showTransferSuccess && transferSuccessData && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backgroundColor: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(6px)',
          animation: 'sv-success-backdrop-in 0.3s ease both'
        }}>
          {/* Card */}
          <div style={{
            background: 'linear-gradient(145deg, #ffffff 0%, #f8fffe 100%)',
            borderRadius: '24px',
            padding: '3rem 3.5rem',
            maxWidth: '420px',
            width: '90%',
            textAlign: 'center',
            boxShadow: '0 32px 80px rgba(0,0,0,0.25), 0 0 0 1px rgba(255,255,255,0.1)',
            animation: 'sv-success-card-in 0.55s cubic-bezier(0.22,1,0.36,1) both',
            position: 'relative',
            overflow: 'hidden'
          }}>

            {/* Confetti dots */}
            {[
              { color: '#22c55e', dx: '-80px', dy: '-90px', delay: '0s' },
              { color: '#008839', dx: '90px', dy: '-80px', delay: '0.05s' },
              { color: '#f59e0b', dx: '-70px', dy: '80px', delay: '0.1s' },
              { color: '#3b82f6', dx: '80px', dy: '75px', delay: '0.08s' },
              { color: '#a855f7', dx: '-110px', dy: '10px', delay: '0.12s' },
              { color: '#06b6d4', dx: '105px', dy: '5px', delay: '0.06s' },
              { color: '#22c55e', dx: '30px', dy: '-110px', delay: '0.14s' },
              { color: '#f43f5e', dx: '-30px', dy: '105px', delay: '0.04s' }
            ].map((dot, i) => (
              <div key={i} className="sv-success-dot" style={{
                backgroundColor: dot.color,
                top: '50%', left: '50%',
                marginTop: '-4px', marginLeft: '-4px',
                '--dx': dot.dx, '--dy': dot.dy,
                animationDelay: dot.delay
              }} />
            ))}

            {/* Green check circle */}
            <div style={{
              width: '90px', height: '90px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #16a34a, #22c55e)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1.5rem',
              boxShadow: '0 8px 30px rgba(34,197,94,0.35)',
              animation: 'sv-check-pop 0.6s cubic-bezier(0.22,1,0.36,1) 0.2s both'
            }}>
              <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
                <path d="M10 22L18 30L34 14" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>

            {/* Title */}
            <div style={{
              fontSize: '1.5rem', fontWeight: '800', color: '#111',
              marginBottom: '0.4rem',
              animation: 'sv-amount-in 0.5s ease 0.4s both'
            }}>
              Transfer Sent! 🎉
            </div>
            <div style={{
              color: '#666', fontSize: '0.9rem', marginBottom: '1.5rem',
              animation: 'sv-amount-in 0.5s ease 0.5s both'
            }}>
              Your funds are on their way
            </div>

            {/* Amount pill */}
            <div style={{
              background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
              border: '1px solid #86efac',
              borderRadius: '14px',
              padding: '1rem 1.5rem',
              marginBottom: '1rem',
              animation: 'sv-amount-in 0.5s ease 0.55s both'
            }}>
              <div style={{ fontSize: '2rem', fontWeight: '900', color: '#16a34a', letterSpacing: '-1px' }}>
                {transferSuccessData.currency} {parseFloat(transferSuccessData.amount).toLocaleString('en-GB', { minimumFractionDigits: 2 })}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#4d7c5f', marginTop: '0.25rem', fontWeight: '600' }}>
                To: {transferSuccessData.recipient || 'Recipient'}
              </div>
            </div>

            {/* Reference */}
            <div style={{
              fontSize: '0.72rem', color: '#aaa', fontFamily: 'monospace',
              marginBottom: '1.5rem',
              animation: 'sv-amount-in 0.5s ease 0.6s both'
            }}>
              Ref: {transferSuccessData.tx?.id || '—'}
            </div>

            {/* Progress bar countdown */}
            <div style={{ height: '4px', background: '#e5e7eb', borderRadius: '99px', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${successProgress}%`,
                background: 'linear-gradient(90deg, #22c55e, #16a34a)',
                borderRadius: '99px',
                transition: 'width 0.065s linear'
              }} />
            </div>
            <div style={{ fontSize: '0.7rem', color: '#bbb', marginTop: '0.5rem' }}>
              Opening receipt…
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Breakpoints Styles */}
      <style>{`
        @media (max-width: 1024px) {
          .desktop-sidebar, .desktop-greeting, .desktop-accnum {
            display: none !important;
          }
          .dashboard-burger-btn {
            display: block !important;
          }
          .dashboard-layout-grid {
            grid-template-columns: 1fr !important;
          }
          .grid-2-col {
            grid-template-columns: 1fr !important;
          }
        }

        @keyframes sv-success-backdrop-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes sv-success-card-in {
          0%   { opacity: 0; transform: translateY(40px) scale(0.92); }
          60%  { transform: translateY(-6px) scale(1.02); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes sv-check-pop {
          0%   { transform: scale(0) rotate(-20deg); opacity: 0; }
          60%  { transform: scale(1.25) rotate(5deg); opacity: 1; }
          80%  { transform: scale(0.9); }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes sv-amount-in {
          0%   { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes sv-dot-fly {
          0%   { opacity: 1; transform: translate(0,0) scale(1); }
          100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.3); }
        }
        @keyframes sv-progress-drain {
          from { width: 100%; }
          to   { width: 0%; }
        }
        .sv-success-dot {
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          animation: sv-dot-fly 2.4s ease-out forwards;
        }
      `}</style>

      {/* FLOATING GLASSMOBILE BOTTOM NAV BAR */}
      <div
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '92%',
          maxWidth: '460px',
          backgroundColor: '#ffffff',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          border: '1px solid #cbd5e1',
          borderRadius: '40px',
          padding: '0.6rem 0.8rem',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          boxShadow: '0 8px 30px rgba(0, 136, 57, 0.08), 0 4px 6px rgba(0, 0, 0, 0.02)',
          zIndex: 2500
        }}
        className="mobile-bottom-nav"
      >
        {[
          { id: 'tab-dashboard', label: 'Overview', icon: faHome },
          { id: 'tab-sync', label: 'Transfers', icon: faExchangeAlt },
          { id: 'tab-loans', label: 'Products', icon: faCube },
          { id: 'tab-statement', label: 'History', icon: faFileAlt },
          { id: 'tab-transactions', label: 'Finances', icon: faChartPie }
        ].map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: isActive ? '#008839' : 'none',
                border: 'none',
                color: isActive ? '#fff' : '#4b5563',
                padding: '0.6rem 1rem',
                borderRadius: '30px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                fontSize: '0.8rem',
                fontWeight: isActive ? '800' : '500'
              }}
            >
              <FontAwesomeIcon icon={tab.icon} style={{ fontSize: '0.95rem' }} />
              {isActive && <span style={{ transition: 'opacity 0.2s' }}>{tab.label}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
