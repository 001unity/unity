// src/views/Admin.jsx - Unity Trust Bank Admin Control Panel
import React, { useState, useEffect } from 'react';
import { store } from '../services/store';
import { sendLoginOTPEmail, sendCustomEmail } from '../services/emailjs';
import html2pdf from 'html2pdf.js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUsers, faReceipt, faCreditCard, faHandHoldingDollar, faTriangleExclamation,
  faSignOutAlt, faPlus, faMinus, faPen, faTrash, faUserShield, faKey,
  faEdit, faInfoCircle, faCoins, faVault, faCheck, faTimesCircle, faChartLine,
  faLock, faLockOpen, faUnlockAlt, faBan, faGlobe, faEllipsisV
} from '@fortawesome/free-solid-svg-icons';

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

const getReceiptDetails = (tx, usersList = []) => {
  if (!tx) return null;

  let targetUser = {};
  if (Array.isArray(usersList)) {
    targetUser = usersList.find(u => u.id === tx.userId) || {};
  } else if (usersList && typeof usersList === 'object') {
    targetUser = usersList;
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
    formattedDateShort,
    hasExchangeRate: true,
    userFullName: targetUser.fullName || 'Customer',
    userVaultNumber: targetUser.vaultNumber || '12345678'
  };
};

const SHARE_ICONS = { ko: '🥤', aapl: '🍎', msft: '🪟', tsla: '⚡' };

const ToggleSwitch = ({ checked, onChange }) => {
  return (
    <div
      onClick={onChange}
      style={{
        width: '38px',
        height: '20px',
        borderRadius: '10px',
        backgroundColor: checked ? '#008839' : '#ccc',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
        display: 'inline-block',
        verticalAlign: 'middle'
      }}
    >
      <div
        style={{
          width: '16px',
          height: '16px',
          borderRadius: '50%',
          backgroundColor: '#fff',
          position: 'absolute',
          top: '2px',
          left: checked ? '20px' : '2px',
          transition: 'left 0.2s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
        }}
      />
    </div>
  );
};

function SharePriceCard({ share, onSave }) {
  const [newPrice, setNewPrice] = React.useState(share.price.toString());
  const [priceMsg, setPriceMsg] = React.useState('');
  React.useEffect(() => { setNewPrice(share.price.toString()); }, [share.price]);
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: '10px', padding: '1.25rem', background: '#fafafa' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '1.5rem' }}>{SHARE_ICONS[share.id] || '📊'}</span>
        <div>
          <div style={{ fontWeight: '800', fontSize: '0.85rem' }}>{share.symbol}</div>
          <div style={{ fontSize: '0.7rem', color: '#888' }}>{share.name}</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <span style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)', color: '#888', fontSize: '0.85rem' }}>£</span>
          <input
            type="number" step="0.01" min="1" value={newPrice}
            onChange={e => { setNewPrice(e.target.value); setPriceMsg(''); }}
            style={{ width: '100%', padding: '0.5rem 0.5rem 0.5rem 1.5rem', border: '1px solid var(--border)', borderRadius: '6px', fontSize: '0.9rem', fontWeight: '700' }}
          />
        </div>
        <button
          onClick={() => {
            const res = onSave(share.id, newPrice);
            if (res && res.error) { setPriceMsg('❌ ' + res.error); }
            else { setPriceMsg('✓ Updated'); setTimeout(() => setPriceMsg(''), 2000); }
          }}
          style={{ padding: '0.5rem 0.8rem', backgroundColor: '#008839', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '700', fontSize: '0.8rem' }}
        >
          Save
        </button>
      </div>
      {priceMsg && <div style={{ fontSize: '0.72rem', marginTop: '0.4rem', color: priceMsg.includes('✓') ? '#16a34a' : '#008839', fontWeight: '700' }}>{priceMsg}</div>}
    </div>
  );
}

const tabIcons = {
  'tab-users': faUsers,
  'tab-transactions': faReceipt,
  'tab-cards': faCreditCard,
  'tab-loans': faHandHoldingDollar,
  'tab-restrictions': faTriangleExclamation,
  'tab-syncments': faChartLine,
  'tab-crypto': faCoins,
  'tab-settings': faGlobe
};

export default function Admin({ user, onLogout, onNavigate }) {
  const [activeTab, setActiveTab] = useState('tab-users');
  const [usersList, setUsersList] = useState([]);
  const [transactionsList, setTransactionsList] = useState([]);
  // alias
  const activityLogs = transactionsList;
  const [cardsList, setCardsList] = useState([]);
  const [loansList, setLoansList] = useState([]);
  const [sharesList, setSharesList] = useState([]);
  const [sharePurchasesList, setSharePurchasesList] = useState([]);
  const [adminSearch, setAdminSearch] = useState('');
  const [cryptoConfigList, setCryptoConfigList] = useState([]);
  const [cryptoMsg, setCryptoMsg] = useState('');

  // Platform Settings state
  const [globalCurrency, setGlobalCurrency] = useState(() => store.getPlatformCurrency());
  const [settingsMsg, setSettingsMsg] = useState('');

  // Onboard New Customer Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    email: '',
    password: '',
    fullName: '',
    dob: '',
    vaultSignatureKey: '',
    address: '',
    city: '',
    country: 'UNITED ARAB EMIRATES',
    vaultType: 'Savings Vault',
    balance: '0.00'
  });
  const [createMsg, setCreateMsg] = useState('');

  // Edit Customer Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    id: '',
    email: '',
    password: '',
    fullName: '',
    vaultNumber: '',
    balance: '',
    dob: '',
    vaultSignatureKey: '',
    phoneNumber: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    nextOfKin: '',
    occupation: '',
    novaPoints: '',
    smartSavings: '',
    isVerified: 'false',
    status: 'active',
    activityLogOTP: ''
  });
  const [editMsg, setEditMsg] = useState('');

  // Adjust Balance Modal
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [balanceForm, setBalanceForm] = useState({
    userId: '',
    userName: '',
    type: 'credit', // credit or debit
    amount: '',
    currency: 'GBP',
    description: ''
  });

  // Edit Activity Log Modal
  const [showTxModal, setShowTxModal] = useState(false);
  const [editTxForm, setEditTxForm] = useState({
    id: '',
    description: '',
    amount: '',
    status: 'completed'
  });

  // Receipt Modal State
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptTx, setReceiptTx] = useState(null);

  // More Actions pop-out modal state
  const [popoutUser, setPopoutUser] = useState(null);

  // More Actions dropdown state
  const [activeMenuUserId, setActiveMenuUserId] = useState(null);

  // Email User Modal states
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailTargetUser, setEmailTargetUser] = useState(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [emailMsg, setEmailMsg] = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);

  // Restrictions Page State
  const [restrictForm, setRestrictForm] = useState({
    userId: '',
    subject: '',
    message: ''
  });
  const [restrictMsg, setRestrictMsg] = useState('');

  // Custom Action Message Modal state
  // actionType: 'deposit' | 'transfer' | 'suspend'
  const [showActionMsgModal, setShowActionMsgModal] = useState(false);
  const [actionMsgTarget, setActionMsgTarget] = useState(null); // user object
  const [actionMsgType, setActionMsgType] = useState(''); // 'deposit' | 'transfer' | 'suspend'
  const [actionMsgText, setActionMsgText] = useState('');
  const [actionMsgNewValue, setActionMsgNewValue] = useState(null); // the bool being set

  // Generate Random Transactions state
  const [showGenTxModal, setShowGenTxModal] = useState(false);
  const [genTxCount, setGenTxCount] = useState(30);
  const [genTxTargetUserId, setGenTxTargetUserId] = useState('all');
  const [genTxSuccessMsg, setGenTxSuccessMsg] = useState('');

  const handleGenerateTransactions = () => {
    const target = genTxTargetUserId === 'all' ? null : genTxTargetUserId;
    const res = store.generateRandomTransactions(parseInt(genTxCount) || 30, target);
    if (res.error) {
      alert(res.error);
    } else {
      loadData();
      setGenTxSuccessMsg(`Successfully generated ${res.count} historical activity log records!`);
      setTimeout(() => setGenTxSuccessMsg(''), 4000);
      setShowGenTxModal(false);
    }
  };

  // Open the action message modal
  const openActionMsgModal = (user, type, newValue) => {
    setActionMsgTarget(user);
    setActionMsgType(type);
    setActionMsgNewValue(newValue);
    // Prefill existing message if set
    if (type === 'deposit') setActionMsgText(user.depositsDisabledMsg || '');
    else if (type === 'transfer') setActionMsgText(user.transfersDisabledMsg || '');
    else if (type === 'suspend') setActionMsgText(user.suspendedMsg || '');
    else setActionMsgText('');
    setShowActionMsgModal(true);
  };

  // Confirm and apply the action with the custom message
  const confirmActionMsg = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!actionMsgTarget) {
      setShowActionMsgModal(false);
      return;
    }
    try {
      const targetId = actionMsgTarget.id;
      const targetEmail = actionMsgTarget.email;
      const msgVal = (actionMsgText || '').trim();
      if (actionMsgType === 'deposit') {
        store.updateUserProfile(targetId, {
          email: targetEmail,
          depositsDisabled: Boolean(actionMsgNewValue),
          depositsDisabledMsg: actionMsgNewValue ? msgVal : ''
        });
      } else if (actionMsgType === 'transfer') {
        store.updateUserProfile(targetId, {
          email: targetEmail,
          transfersDisabled: Boolean(actionMsgNewValue),
          transfersDisabledMsg: actionMsgNewValue ? msgVal : ''
        });
      } else if (actionMsgType === 'suspend') {
        const newStatus = actionMsgNewValue || 'suspended';
        store.updateUserProfile(targetId, {
          email: targetEmail,
          status: newStatus,
          suspendedMsg: newStatus === 'suspended' ? msgVal : ''
        });
      }
    } catch (err) {
      console.error('[Admin] Error applying action message:', err);
    } finally {
      setShowActionMsgModal(false);
      setActionMsgTarget(null);
      setActionMsgText('');
      setActionMsgNewValue(null);
      loadData();
    }
  };

  // Mobile navigation trigger
  const [adminSidebarOpen, setAdminSidebarOpen] = useState(false);

  const loadData = React.useCallback(() => {
    const users = store.getUsers();
    const txs = store.getTransactions();
    console.log('[Admin] Loaded users from cloud store:', users.length, users.map(u => u.email));
    setUsersList([...users]);
    setTransactionsList([...txs]);
    setCardsList([...store.getCards()]);
    setLoansList([...store.getLoans()]);
    setSharesList([...store.getShares()]);
    setSharePurchasesList([...store.getSharePurchases()]);
    setCryptoConfigList([...store.getCryptoConfig()]);
  }, []);

  useEffect(() => {
    loadData();
    // Poll every 1 second for fast sync
    const interval = setInterval(loadData, 1000);
    // Also fetch latest cloud snapshot every 3 seconds so changes across devices sync reliably
    const cloudInterval = setInterval(() => {
      if (store.refreshFromCloud) store.refreshFromCloud();
    }, 3000);
    // Also listen for localStorage writes from other tabs / same-tab custom events
    const onStorage = () => loadData();
    const onSettings = () => setGlobalCurrency(store.getPlatformCurrency());
    window.addEventListener('storage', onStorage);
    window.addEventListener('ut_users_updated', onStorage);
    window.addEventListener('ut_settings_updated', onSettings);
    return () => {
      clearInterval(interval);
      clearInterval(cloudInterval);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('ut_users_updated', onStorage);
      window.removeEventListener('ut_settings_updated', onSettings);
    };
  }, [loadData]);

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

      html2pdf()
        .set({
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
        })
        .from(receiptEl)
        .save()
        .then(() => {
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
        })
        .catch((err) => {
          console.error('PDF export error:', err);
          // Restore on error too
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
      window.print();
    }
  };

  // Onboard User
  const handleCreateSubmit = (e) => {
    e.preventDefault();
    setCreateMsg('');
    // Pass all fields to updated registerUser signature (dob, phone, type, accNumber, cardNumber)
    const res = store.registerUser(
      createForm.email,
      createForm.password,
      createForm.fullName,
      createForm.dob,
      '',
      'online_storage',
      '',
      ''
    );
    if (res.error) {
      setCreateMsg(res.error);
    } else {
      // Apply Vault Signature Key, Address, City, Country overrides
      const updates = {
        vaultSignatureKey: createForm.vaultSignatureKey,
        address: createForm.address,
        city: createForm.city,
        country: createForm.country
      };

      const bal = parseFloat(createForm.balance);
      if (bal > 0) {
        store.createTransaction(res.user.id, 'Opening Vault Credit', bal, '', 'deposit');
      }

      store.updateUserProfile(res.user.id, updates);
      setCreateMsg('Customer registered and onboarded successfully!');
      setTimeout(() => {
        setShowCreateModal(false);
        setCreateForm({
          email: '',
          password: '',
          fullName: '',
          dob: '',
          vaultSignatureKey: '',
          address: '',
          city: '',
          country: 'UNITED ARAB EMIRATES',
          vaultType: 'Savings Vault',
          balance: '0.00'
        });
        loadData();
      }, 1000);
    }
  };

  // Edit User
  const handleOpenEdit = (userObj) => {
    setEditForm({
      id: userObj.id,
      email: userObj.email || '',
      password: userObj.password || '',
      fullName: userObj.fullName,
      vaultNumber: userObj.vaultNumber,
      balance: (userObj.balance || 0).toString(),
      dob: userObj.dob || '',
      vaultSignatureKey: userObj.vaultSignatureKey || '',
      phoneNumber: userObj.phoneNumber || '',
      address: userObj.address || '',
      city: userObj.city || '',
      state: userObj.state || '',
      zip: userObj.zip || '',
      country: userObj.country || '',
      nextOfKin: userObj.nextOfKin || '',
      occupation: userObj.occupation || '',
      novaPoints: (userObj.novaPoints || 0).toString(),
      smartSavings: (userObj.smartSavings || 0).toString(),
      isVerified: userObj.isVerified?.toString() || 'false',
      status: userObj.status || 'active',
      activityLogOTP: userObj.activityLogOTP || ''
    });
    setEditMsg('');
    setShowEditModal(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    setEditMsg('');
    const updates = {
      ...editForm,
      balance: parseFloat(editForm.balance) || 0,
      availableBalance: parseFloat(editForm.balance) || 0,
      novaPoints: parseInt(editForm.novaPoints) || 0,
      smartSavings: parseInt(editForm.smartSavings) || 0,
      isVerified: editForm.isVerified === 'true'
    };
    const res = store.updateUserProfile(editForm.id, updates);
    if (res.error) {
      setEditMsg('⚠️ ' + res.error);
      return;
    }
    setEditMsg('Profile changes committed successfully.');
    setTimeout(() => {
      setShowEditModal(false);
      loadData();
    }, 1000);
  };

  const handleSetUserStatus = (userId, status) => {
    const res = store.updateUserProfile(userId, { status });
    if (res.error) {
      alert(res.error);
      return;
    }
    loadData();
  };

  // Reset OTP code
  const resetOtpCode = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setEditForm({ ...editForm, activityLogOTP: code });
    store.updateUserProfile(editForm.id, { activityLogOTP: code });
    if (editForm.email) {
      sendLoginOTPEmail(editForm.email, editForm.fullName, code);
    }
    alert(`Security authorization OTP code set to: £${code}`);
  };

  const handleOpenEmailModal = (u) => {
    setEmailTargetUser(u);
    setEmailSubject(`Important account notice regarding your Unity Trust Bank vault`);
    setEmailBody(`Dear ${u.fullName},\n\nWe are writing to notify you regarding your Unity Trust Bank account...\n\nSincerely,\nUnity Trust Security`);
    setEmailMsg('');
    setEmailErr('');
    setShowEmailModal(true);
  };

  const handleSendEmailSubmit = async (e) => {
    e.preventDefault();
    setEmailMsg('');
    setEmailErr('');
    setEmailLoading(true);
    try {
      const res = await sendCustomEmail(emailTargetUser.email, emailTargetUser.fullName, emailSubject, emailBody);
      if (res.success) {
        setEmailMsg(`Success: Custom email successfully dispatched to ${emailTargetUser.email}!`);
      } else {
        setEmailErr(`EmailJS Error: ${res.error || 'Check configurations.'}`);
      }
    } catch (err) {
      console.error(err);
      setEmailErr(`Failed to send email: ${err.message || String(err)}`);
    } finally {
      setEmailLoading(false);
    }
  };

  // Delete User Profile
  const handleDeleteUser = (uid, name) => {
    if (window.confirm(`Confirm permanent deletion of user vault for ${name}? All activityLogs will be archived.`)) {
      store.deleteUser(uid);
      alert('User deleted.');
      loadData();
    }
  };

  // Adjust Balance
  const handleOpenBalance = (userObj, type) => {
    setBalanceForm({
      userId: userObj.id,
      userName: userObj.fullName,
      type,
      amount: '',
      currency: 'GBP',
      description: type === 'credit' ? 'Regulatory Vault Credit Deposit' : 'Regulatory Debit Adjustment'
    });
    setShowBalanceModal(true);
  };

  const handleBalanceSubmit = (e) => {
    e.preventDefault();
    const amt = parseFloat(balanceForm.amount);
    if (amt <= 0 || isNaN(amt)) return;

    const finalAmount = balanceForm.type === 'credit' ? amt : -amt;
    const res = store.createTransaction(
      balanceForm.userId,
      balanceForm.description,
      finalAmount,
      '',
      balanceForm.type === 'credit' ? 'deposit' : 'withdrawal',
      '',
      balanceForm.currency
    );

    if (res.error) {
      alert(res.error);
    } else {
      setShowBalanceModal(false);
      loadData();
    }
  };

  // Edit Activity Log Status & Details
  const handleOpenTxEdit = (tx) => {
    const details = getReceiptDetails(tx, usersList);
    setEditTxForm({
      id: tx.id,
      description: tx.description || '',
      amount: Math.abs(tx.amount).toString(),
      status: tx.status || 'completed',
      recipientName: tx.recipientName || details?.recipientName || '',
      recipientBank: tx.recipientBank || tx.bankName || tx.vaultName || details?.recipientBank || '',
      recipientAccount: tx.recipientVault || tx.senderVault || details?.recipientAccount || '',
      recipientIban: tx.recipientIban || tx.iban || details?.recipientIban || '',
      swiftCode: tx.swiftCode || tx.swift || details?.swiftCode || '',
      recipientCountry: tx.recipientCountry || tx.country || details?.country || ''
    });
    setShowTxModal(true);
  };

  const handleTxSubmit = (e) => {
    e.preventDefault();
    const txs = store.getTransactions();
    const idx = txs.findIndex(t => t.id === editTxForm.id);
    if (idx !== -1) {
      const sign = txs[idx].amount < 0 ? -1 : 1;
      txs[idx].description = editTxForm.description;
      txs[idx].amount = parseFloat(editTxForm.amount) * sign;
      txs[idx].status = editTxForm.status;
      if (editTxForm.recipientName) txs[idx].recipientName = editTxForm.recipientName;
      if (editTxForm.recipientBank) {
        txs[idx].recipientBank = editTxForm.recipientBank;
        txs[idx].bankName = editTxForm.recipientBank;
        txs[idx].vaultName = editTxForm.recipientBank;
      }
      if (editTxForm.recipientAccount) txs[idx].recipientVault = editTxForm.recipientAccount;
      if (editTxForm.recipientIban) txs[idx].recipientIban = editTxForm.recipientIban;
      if (editTxForm.swiftCode) txs[idx].swiftCode = editTxForm.swiftCode;
      if (editTxForm.recipientCountry) txs[idx].recipientCountry = editTxForm.recipientCountry;

      store.saveTransactions(txs);
      setShowTxModal(false);
      loadData();
    }
  };

  // Handle Card & Loan Approvals
  const updateCardStatus = (cid, status) => {
    const cards = store.getCards();
    const idx = cards.findIndex(c => c.id === cid);
    if (idx !== -1) {
      cards[idx].status = status;
      store.saveCards(cards);
      loadData();
    }
  };

  const updateLoanStatus = (lid, status) => {
    const loans = store.getLoans();
    const idx = loans.findIndex(l => l.id === lid);
    if (idx !== -1) {
      loans[idx].status = status;
      store.saveLoans(loans);

      // If storage extension is activated, credit the user's vault balance!
      if (status === 'activated') {
        const targetLoan = loans[idx];
        store.createTransaction(
          targetLoan.userId,
          `Loan Credit Activated: £${targetLoan.type}`,
          targetLoan.amount,
          '',
          'deposit'
        );
      }

      loadData();
    }
  };

  // Vault alert broadcasts
  const handleRestrictSubmit = (e) => {
    e.preventDefault();
    if (!restrictForm.userId) return;
    store.setUserAlert(restrictForm.userId, restrictForm.subject, restrictForm.message);
    setRestrictMsg('Restriction alert updated successfully!');
    setTimeout(() => {
      setRestrictMsg('');
      setRestrictForm({ userId: '', subject: '', message: '' });
    }, 1200);
  };

  const clearAlert = (uid) => {
    store.setUserAlert(uid, '', '');
    alert('Security warnings cleared for user.');
    loadData();
  };

  const getCurrencyDetails = (code) => {
    const c = (code || globalCurrency || 'GBP').toUpperCase();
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

  const primarySymbol = getCurrencyDetails(globalCurrency).symbol;

  const txCurrency = receiptTx?.currency || 'GBP';
  const currInfo = getCurrencyDetails(txCurrency);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #f4fbf7 0%, #f1f5f9 100%)', color: '#282f3b' }}>
      <style>{`
        /* Admin modern digital dashboard overrides */
        .admin-sidebar {
          display: none !important;
        }
        .dashboard-burger-btn {
          display: none !important;
        }
        header {
          background-color: #ffffff !important;
          border-bottom: 1px solid #cbd5e1 !important;
          color: #282f3b !important;
          box-shadow: 0 2px 10px rgba(0,0,0,0.02) !important;
        }
        header h2 {
          color: #282f3b !important;
        }
        header .admin-header-search {
          background-color: #ffffff !important;
          border-color: #cbd5e1 !important;
          color: #282f3b !important;
        }
        .glass-panel {
          background-color: #ffffff !important;
          backdrop-filter: none !important;
          border: 1px solid #cbd5e1 !important;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04) !important;
          color: #282f3b !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }
        .glass-panel h3, .glass-panel h4 {
          color: #282f3b !important;
        }
        .glass-panel p, .glass-panel span {
          color: #4b5563 !important;
        }
        input, select, textarea {
          background-color: #ffffff !important;
          border: 1px solid #cbd5e1 !important;
          color: #282f3b !important;
        }
        input:focus, select:focus, textarea:focus {
          border-color: #008839 !important;
          box-shadow: 0 0 10px rgba(0,136,57,0.15) !important;
          outline: none;
        }
        .corporate-table th {
          background-color: #f8fafc !important;
          color: #4b5563 !important;
          border-bottom: 2px solid #cbd5e1 !important;
        }
        .corporate-table td {
          border-bottom: 1px solid #e5e7eb !important;
        }
        .corporate-table tr:hover td {
          background-color: rgba(0, 136, 57, 0.02) !important;
        }
        .corporate-table td div {
        }
        .form-label {
          color: #4b5563 !important;
        }
        .form-control {
          background-color: #ffffff !important;
          border-color: #cbd5e1 !important;
          color: #282f3b !important;
        }
        .form-control:focus {
          border-color: #008839 !important;
          box-shadow: 0 0 10px rgba(0, 136, 57, 0.15) !important;
        }
        .btn {
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }
        .btn:hover {
          transform: translateY(-2px) scale(1.02);
        }
        .btn:active {
          transform: translateY(0) scale(0.98);
        }
        
        button {
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        button:hover {
          transform: translateY(-1px);
        }
        button:active {
          transform: translateY(0);
        }
        
        @media (min-width: 769px) {
          .admin-sidebar {
            display: flex !important;
          }
        }
        @media (max-width: 768px) {
          .dashboard-burger-btn {
            display: inline-block !important;
            color: #282f3b !important;
          }
          .admin-header-search {
            width: 100% !important;
          }
        }
        .admin-menu-item {
          background: transparent !important;
          border: none !important;
          padding: 0.65rem 1.15rem !important;
          font-size: 0.82rem !important;
          font-weight: 600 !important;
          color: #374151 !important;
          cursor: pointer !important;
          width: 100% !important;
          text-align: left !important;
          display: flex !important;
          align-items: center !important;
          gap: 0.6rem !important;
          transition: background-color 0.15s !important;
          box-shadow: none !important;
          border-radius: 0 !important;
          transform: none !important;
          margin: 0 !important;
        }
        .admin-menu-item:hover {
          background-color: #f1f5f9 !important;
          transform: none !important;
          color: #111827 !important;
        }
      `}</style>

      {/* SIDEBAR */}
      <aside
        style={{
          width: '280px',
          backgroundColor: '#ffffff',
          color: '#282f3b',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          borderRight: '1px solid #cbd5e1'
        }}
        className="admin-sidebar"
      >
        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #cbd5e1' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <svg width="32" height="32" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="#008839" />
              <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" fill="none" />
              <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
            </svg>
            <div>
              <div style={{ fontWeight: '800', fontSize: '1.1rem', color: '#282f3b', lineHeight: 1 }}>Unity Trust Bank</div>
              <div style={{ fontSize: '0.55rem', color: '#008839', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase', marginTop: '0.15rem' }}>Admin Control</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '1.5rem 1rem' }}>
          <ul style={{ listStyle: 'none' }}>
            {[
              { id: 'tab-users', label: 'Customer Management' },
              { id: 'tab-transactions', label: 'Global Ledger' },
              { id: 'tab-cards', label: 'Card Applications' },
              { id: 'tab-loans', label: 'Loan Approvals' },
              { id: 'tab-syncments', label: 'Transactions & Shares' },
              { id: 'tab-restrictions', label: 'Restrictions Center' },
              { id: 'tab-crypto', label: 'Crypto Deposit Settings' },
              { id: 'tab-settings', label: 'Currency Settings' }
            ].map(tab => (
              <li key={tab.id} style={{ marginBottom: '0.4rem' }}>
                <button
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.8rem 1.2rem',
                    border: 'none',
                    backgroundColor: activeTab === tab.id ? 'rgba(0, 136, 57, 0.08)' : 'transparent',
                    color: activeTab === tab.id ? '#008839' : '#4b5563',
                    fontWeight: activeTab === tab.id ? '700' : '500',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.8rem',
                    transition: 'all 0.2s',
                    borderLeft: activeTab === tab.id ? '3px solid #008839' : '3px solid transparent'
                  }}
                >
                  <FontAwesomeIcon icon={tabIcons[tab.id]} style={{ width: '16px' }} />
                  <span style={{ fontSize: '0.9rem' }}>{tab.label}</span>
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
            Sign Out <FontAwesomeIcon icon={faSignOutAlt} style={{ marginLeft: '0.25rem' }} />
          </button>
        </div>
      </aside>

      {/* MOBILE ADMIN SIDEBAR */}
      {adminSidebarOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 3000, display: 'flex' }}>
          <div onClick={() => setAdminSidebarOpen(false)} style={{ position: 'absolute', width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.4)' }} />
          <div style={{ position: 'relative', width: '280px', height: '100%', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', color: '#282f3b', borderRight: '1px solid #cbd5e1' }}>
            <div style={{ padding: '1.2rem 1rem', borderBottom: '1px solid #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '62px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <svg width="24" height="24" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="#008839" />
                  <path d="M28 25V50C28 62.15 37.85 72 50 72C62.15 72 72 62.15 72 50V25" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" fill="none" />
                  <path d="M42 25V50C42 54.42 45.58 58 50 58C54.42 58 58 54.42 58 50V25" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" fill="none" />
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: '800', fontSize: '0.95rem' }}>Unity Trust Bank</span>
                  <span style={{ fontSize: '0.75rem', color: '#008839', fontWeight: '700', lineHeight: 1 }}>Admin</span>
                </div>
              </div>
              <button onClick={() => setAdminSidebarOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', color: '#282f3b', cursor: 'pointer' }}>&times;</button>
            </div>
            <nav style={{ flex: 1, minHeight: 0, padding: '1rem 0 0 0', overflowY: 'auto' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {[
                  { id: 'tab-users', label: 'Customer Management' },
                  { id: 'tab-transactions', label: 'Global Ledger' },
                  { id: 'tab-cards', label: 'Card Applications' },
                  { id: 'tab-loans', label: 'Loan Approvals' },
                  { id: 'tab-syncments', label: 'Transactions & Shares' },
                  { id: 'tab-restrictions', label: 'Restrictions Center' },
                  { id: 'tab-crypto', label: 'Crypto Deposit Settings' },
                  { id: 'tab-settings', label: 'Currency Settings' }
                ].map(tab => (
                  <li key={tab.id} style={{ marginBottom: '0.25rem' }}>
                    <button
                      onClick={() => { setActiveTab(tab.id); setAdminSidebarOpen(false); }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '0.75rem 1rem',
                        border: 'none',
                        backgroundColor: activeTab === tab.id ? 'rgba(0, 136, 57, 0.08)' : 'transparent',
                        color: activeTab === tab.id ? '#008839' : '#4b5563',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.8rem'
                      }}
                    >
                      <FontAwesomeIcon icon={tabIcons[tab.id]} style={{ width: '16px' }} />
                      <span style={{ fontSize: '0.85rem' }}>{tab.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <div style={{ padding: '1rem', borderTop: '1px solid #cbd5e1' }}>
              <button
                onClick={() => { setAdminSidebarOpen(false); onLogout(); }}
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  color: '#dc2626',
                  border: '1px solid #dc2626',
                  padding: '0.95rem 1rem',
                  borderRadius: '8px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WORKSPACE */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* HEADER */}
        <header
          className="admin-header"
          style={{
            minHeight: '70px',
            backgroundColor: '#fff',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 1.5rem',
            position: 'sticky',
            top: 0,
            zIndex: 1000,
            flexWrap: 'wrap',
            gap: '0.75rem'
          }}
        >
          <div className="admin-header-left" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', minWidth: 0 }}>
            <button onClick={() => setAdminSidebarOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'none', color: '#333', padding: '0.25rem' }} className="dashboard-burger-btn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap', minWidth: 0 }}>
              {activeTab.replace('tab-', 'Unity Trust Bank ')}
            </h2>
          </div>

          <div className="admin-header-right" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end', minWidth: 0, width: '100%' }}>
            <input
              type="text"
              placeholder="Search records..."
              className="form-control admin-header-search"
              style={{ width: '220px', maxWidth: '100%', minWidth: 0, fontSize: '0.85rem', padding: '0.5rem 0.8rem' }}
              value={adminSearch}
              onChange={(e) => setAdminSearch(e.target.value)}
            />
            <button onClick={() => setShowGenTxModal(true)} className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'rgba(0, 136, 57, 0.08)', color: '#008839', border: '1px solid rgba(0, 136, 57, 0.2)' }}>
              <FontAwesomeIcon icon={faReceipt} /> Generate History
            </button>
            {activeTab === 'tab-users' && (
              <>
                <button onClick={loadData} className="btn btn-secondary" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FontAwesomeIcon icon={faUsers} /> Refresh ({usersList.filter(u => u.role !== 'admin').length})
                </button>
                <button onClick={() => setShowCreateModal(true)} className="btn btn-primary" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FontAwesomeIcon icon={faPlus} /> Add New User
                </button>
              </>
            )}
          </div>
        </header>

        {/* WORKSPACE CONTENT */}
        <div style={{ padding: '2rem', flex: 1, overflowY: 'auto' }}>
          {genTxSuccessMsg && (
            <div style={{ backgroundColor: '#dcfce7', color: '#15803d', border: '1px solid #86efac', padding: '0.85rem 1.25rem', borderRadius: '10px', marginBottom: '1.5rem', fontSize: '0.9rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <FontAwesomeIcon icon={faCheck} /> {genTxSuccessMsg}
            </div>
          )}

          {/* TAB: Customers */}
          {activeTab === 'tab-users' && (
            <>
              {/* Interactive System Analytics Header Bar */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="glass-panel" style={{ padding: '1rem 1.25rem', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>System Vault Liabilities</span>
                  <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#008839', marginTop: '0.2rem' }}>
                    {primarySymbol}{usersList.filter(u => u.role !== 'admin').reduce((sum, u) => sum + parseFloat(u.balance || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1rem 1.25rem', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Active Customers</span>
                  <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#1e293b', marginTop: '0.2rem' }}>
                    {usersList.filter(u => u.role !== 'admin').length} Profiles
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1rem 1.25rem', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Verified KYC Accounts</span>
                  <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#16a34a', marginTop: '0.2rem' }}>
                    {usersList.filter(u => u.role !== 'admin' && u.isVerified).length} Verified
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1rem 1.25rem', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Global Ledger Records</span>
                  <div style={{ fontSize: '1.35rem', fontWeight: '800', color: '#3b82f6', marginTop: '0.2rem' }}>
                    {transactionsList.length} Activity Logs
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <div style={{ overflowX: 'auto' }}>
                  <table className="corporate-table">
                    <thead>
                      <tr>
                        <th>Customer Profile</th>
                        <th>Email / Number</th>
                        <th style={{ textAlign: 'center' }}>Deposit</th>
                        <th style={{ textAlign: 'center' }}>Transfer</th>
                        <th style={{ textAlign: 'center' }}>Req. KYC</th>
                        <th style={{ textAlign: 'center' }}>Login</th>
                        <th>Balance</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(() => {
                        const nonAdminUsers = usersList
                          .filter(u => u.role !== 'admin')
                          .filter(u => {
                            if (!adminSearch) return true;
                            const nameMatch = u.fullName && u.fullName.toLowerCase().includes(adminSearch.toLowerCase());
                            const accMatch = u.vaultNumber && String(u.vaultNumber).includes(adminSearch);
                            const emailMatch = u.email && u.email.toLowerCase().includes(adminSearch.toLowerCase());
                            return nameMatch || accMatch || emailMatch;
                          });
                        if (nonAdminUsers.length === 0) {
                          return (
                            <tr>
                              <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#888', fontSize: '0.9rem' }}>
                                <FontAwesomeIcon icon={faUsers} style={{ fontSize: '1.5rem', marginBottom: '0.5rem', display: 'block', margin: '0 auto 0.5rem' }} />
                                {adminSearch ? `No customers match "${adminSearch}"` : 'No customers registered yet. Register a user to see them here.'}
                              </td>
                            </tr>
                          );
                        }
                        return nonAdminUsers.map(u => (
                          <tr key={u.id}>
                            <td>
                              <div style={{ fontWeight: '700', color: '#111' }}>{u.fullName}</div>
                              <div style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: '#666', marginTop: '0.1rem' }}>
                                ACC: {u.vaultNumber}
                              </div>
                            </td>
                            <td>
                              <div>{u.email}</div>
                              <div style={{ fontSize: '0.75rem', color: '#888', marginTop: '0.1rem' }}>{u.phoneNumber || 'No phone'}</div>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <ToggleSwitch
                                checked={!u.depositsDisabled}
                                onChange={() => {
                                  const newVal = !u.depositsDisabled;
                                  if (newVal) {
                                    // Disabling deposits — prompt for custom message
                                    openActionMsgModal(u, 'deposit', true);
                                  } else {
                                    // Re-enabling — just do it, clear message
                                    store.updateUserProfile(u.id, { email: u.email, depositsDisabled: false, depositsDisabledMsg: '' });
                                    loadData();
                                  }
                                }}
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <ToggleSwitch
                                checked={!u.transfersDisabled}
                                onChange={() => {
                                  const newVal = !u.transfersDisabled;
                                  if (newVal) {
                                    // Disabling transfers — prompt for custom message
                                    openActionMsgModal(u, 'transfer', true);
                                  } else {
                                    // Re-enabling — just do it, clear message
                                    store.updateUserProfile(u.id, { email: u.email, transfersDisabled: false, transfersDisabledMsg: '' });
                                    loadData();
                                  }
                                }}
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <ToggleSwitch
                                checked={u.isVerified}
                                onChange={() => {
                                  store.updateUserProfile(u.id, { isVerified: !u.isVerified });
                                  loadData();
                                }}
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                onClick={() => {
                                  localStorage.setItem('admin_impersonator_id', user.id);
                                  store.setCurrentUser(u);
                                  onNavigate('/dashboard');
                                }}
                                className="btn"
                                style={{
                                  padding: '0.35rem 0.75rem',
                                  fontSize: '0.75rem',
                                  backgroundColor: '#008839',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontWeight: '700',
                                  cursor: 'pointer'
                                }}
                              >
                                Login
                              </button>
                            </td>
                            <td style={{ fontWeight: '800' }}>
                              {primarySymbol}{parseFloat(u.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPopoutUser(u);
                                }}
                                className="btn btn-secondary"
                                style={{
                                  padding: '0.4rem 0.85rem',
                                  fontSize: '0.78rem',
                                  borderColor: '#008839',
                                  color: '#008839',
                                  backgroundColor: 'rgba(0, 136, 57, 0.06)',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.4rem',
                                  fontWeight: '700',
                                  borderRadius: '6px',
                                  cursor: 'pointer'
                                }}
                              >
                                More Actions <FontAwesomeIcon icon={faEllipsisV} style={{ fontSize: '0.75rem' }} />
                              </button>
                            </td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* TAB: Global Ledger */}
          {activeTab === 'tab-transactions' && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ overflowX: 'auto' }}>
                <table className="corporate-table">
                  <thead>
                    <tr>
                      <th>Date / Time</th>
                      <th>Beneficiary</th>
                      <th>Description</th>
                      <th>Status</th>
                      <th>Amount</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactionsList
                      .filter(tx => !adminSearch || tx.description.toLowerCase().includes(adminSearch.toLowerCase()))
                      .map(tx => {
                        const targetUser = usersList.find(u => u.id === tx.userId);
                        return (
                          <tr key={tx.id}>
                            <td style={{ fontSize: '0.85rem' }}>{new Date(tx.timestamp).toLocaleString()}</td>
                            <td>
                              <div style={{ fontWeight: '700' }}>{targetUser ? targetUser.fullName : 'Deleted User'}</div>
                              <div style={{ fontSize: '0.75rem', color: '#888' }}>
                                Acc: {targetUser ? targetUser.vaultNumber : '------'}
                              </div>
                            </td>
                            <td style={{ fontWeight: '500' }}>{tx.description}</td>
                            <td>
                              <span style={{ fontSize: '0.65rem', fontWeight: '800', padding: '0.2rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase', backgroundColor: tx.status === 'completed' ? 'rgba(34,197,94,0.1)' : tx.status === 'pending' ? 'rgba(234,179,8,0.1)' : 'rgba(0, 164, 228,0.1)', color: tx.status === 'completed' ? 'var(--success)' : tx.status === 'pending' ? 'var(--warning)' : '#008839' }}>
                                {tx.status}
                              </span>
                            </td>
                            <td style={{ fontWeight: '800', color: tx.amount > 0 ? '#16a34a' : '#dc2626' }} className={tx.amount > 0 ? 'tx-credit-green' : 'tx-debit-red'}>
                              {tx.amount > 0 ? '+' : '-'}{getCurrencyDetails(tx.currency).symbol}{Math.abs(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                <button onClick={() => { setReceiptTx(tx); setShowReceipt(true); }} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', borderColor: '#bbb' }}>
                                  View Receipt
                                </button>
                                <button onClick={() => handleOpenTxEdit(tx)} className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', borderColor: '#bbb' }}>
                                  Override Tx
                                </button>
                                <button
                                  onClick={() => {
                                    if (window.confirm("Are you sure you want to permanently delete this activityLog? The corresponding customer balance will be adjusted accordingly.")) {
                                      const res = store.deleteTransaction(tx.id);
                                      if (res.error) {
                                        alert(res.error);
                                      } else {
                                        loadData();
                                      }
                                    }
                                  }}
                                  className="btn"
                                  style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'rgba(0, 164, 228,0.1)', color: '#008839', border: 'none' }}
                                >
                                  Delete
                                </button>
                              </div>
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

          {/* TAB: Card Applications */}
          {activeTab === 'tab-cards' && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ overflowX: 'auto' }}>
                <table className="corporate-table">
                  <thead>
                    <tr>
                      <th>Submission Date</th>
                      <th>Customer</th>
                      <th>Card Tier Requested</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Decision Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cardsList.map(c => {
                      const targetUser = usersList.find(u => u.id === c.userId);
                      return (
                        <tr key={c.id}>
                          <td>{new Date(c.timestamp).toLocaleDateString()}</td>
                          <td>
                            <div style={{ fontWeight: '700' }}>{targetUser ? targetUser.fullName : 'Deleted User'}</div>
                            <div style={{ fontSize: '0.75rem', color: '#888' }}>Acc: {targetUser?.vaultNumber}</div>
                          </td>
                          <td style={{ fontWeight: '600' }}>{c.tier}</td>
                          <td>
                            <span style={{ fontSize: '0.65rem', fontWeight: '850', padding: '0.2rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase', backgroundColor: c.status === 'activated' ? 'rgba(34,197,94,0.1)' : c.status === 'pending' ? 'rgba(234,179,8,0.1)' : 'rgba(0, 164, 228,0.1)', color: c.status === 'activated' ? 'var(--success)' : c.status === 'pending' ? 'var(--warning)' : '#008839' }}>
                              {c.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {c.status === 'pending' ? (
                              <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                <button onClick={() => updateCardStatus(c.id, 'activated')} className="btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'rgba(34,197,94,0.1)', color: 'var(--success)', border: 'none' }}>
                                  Approve Card
                                </button>
                                <button onClick={() => updateCardStatus(c.id, 'rejected')} className="btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'rgba(0, 164, 228,0.1)', color: '#008839', border: 'none' }}>
                                  Reject Card
                                </button>
                              </div>
                            ) : (
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Actioned</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: Loan Approvals */}
          {activeTab === 'tab-loans' && (
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ overflowX: 'auto' }}>
                <table className="corporate-table">
                  <thead>
                    <tr>
                      <th>Submission Date</th>
                      <th>Customer</th>
                      <th>Requested Limit</th>
                      <th>Net Income</th>
                      <th>Purpose</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Decision Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loansList.map(l => {
                      const targetUser = usersList.find(u => u.id === l.userId);
                      return (
                        <tr key={l.id}>
                          <td>{new Date(l.timestamp).toLocaleDateString()}</td>
                          <td>
                            <div style={{ fontWeight: '700' }}>{targetUser ? targetUser.fullName : 'Deleted User'}</div>
                            <div style={{ fontSize: '0.75rem', color: '#888' }}>Acc: {targetUser?.vaultNumber}</div>
                          </td>
                          <td style={{ fontWeight: '800' }}>£{l.amount.toLocaleString()}</td>
                          <td style={{ fontWeight: '600' }}>£{l.income.toLocaleString()}/mo</td>
                          <td>{l.purpose}</td>
                          <td>
                            <span style={{ fontSize: '0.65rem', fontWeight: '850', padding: '0.2rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase', backgroundColor: l.status === 'activated' ? 'rgba(34,197,94,0.1)' : l.status === 'pending' ? 'rgba(234,179,8,0.1)' : 'rgba(0, 164, 228,0.1)', color: l.status === 'activated' ? 'var(--success)' : l.status === 'pending' ? 'var(--warning)' : '#008839' }}>
                              {l.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {l.status === 'pending' ? (
                              <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                <button onClick={() => updateLoanStatus(l.id, 'activated')} className="btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'rgba(34,197,94,0.1)', color: 'var(--success)', border: 'none' }}>
                                  Approve
                                </button>
                                <button onClick={() => updateLoanStatus(l.id, 'rejected')} className="btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'rgba(0, 164, 228,0.1)', color: '#008839', border: 'none' }}>
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Actioned</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: Transactions & Shares */}
          {activeTab === 'tab-syncments' && (() => {
            const shareIcons = { ko: '🥤', aapl: '🍎', msft: '🪟', tsla: '⚡' };
            const pendingOrders = sharePurchasesList.filter(p => p.status === 'pending');
            const allOrders = sharePurchasesList;

            const handleApprove = (purchaseId) => {
              const res = store.approveSharePurchase(purchaseId);
              if (res.error) { alert('Error: ' + res.error); }
              else { loadData(); }
            };
            const handleReject = (purchaseId) => {
              const res = store.rejectSharePurchase(purchaseId);
              if (res.error) { alert('Error: ' + res.error); }
              else { loadData(); }
            };

            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                {/* Header */}
                <div style={{ background: 'linear-gradient(135deg, #111827 0%, #332840 100%)', borderRadius: '12px', padding: '2rem 2.5rem', color: '#fff' }}>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: '800', marginBottom: '0.4rem' }}>📈 Investment Management</h2>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem' }}>Manage share prices, review and approve customer purchase orders.</p>
                  <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Pending Orders</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#f59e0b' }}>{pendingOrders.length}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Orders</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#22c55e' }}>{allOrders.length}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Listed Stocks</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#fff' }}>{sharesList.length}</div>
                    </div>
                  </div>
                </div>

                {/* Share Price Manager */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.5rem' }}>🏷️ Manage Share Prices</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1.5rem' }}>Update live unit prices. Changes sync to all user dashboards in real-time.</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.25rem' }}>
                    {sharesList.map(share => (
                      <SharePriceCard
                        key={share.id}
                        share={share}
                        onSave={(id, price) => { const res = store.updateSharePrice(id, price); loadData(); return res; }}
                      />
                    ))}
                  </div>
                </div>

                {/* Pending Purchase Approvals */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.4rem' }}>📋 Purchase Order Approvals</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1.5rem' }}>Approve or reject customer syncment orders. Approving deducts the cost from the customer's balance.</p>
                  {allOrders.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: '#999' }}>
                      <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📭</div>
                      <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>No syncment orders yet</div>
                      <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>Orders placed by customers will appear here.</div>
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table className="corporate-table">
                        <thead>
                          <tr>
                            <th>Customer</th>
                            <th>Share</th>
                            <th>Qty</th>
                            <th>Unit Price</th>
                            <th>Total Cost</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allOrders.slice().reverse().map(p => {
                            const customer = usersList.find(u => u.id === p.userId);
                            return (
                              <tr key={p.id}>
                                <td>
                                  <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>{customer?.fullName || 'Unknown'}</div>
                                  <div style={{ fontSize: '0.7rem', color: '#888' }}>{customer?.vaultNumber || p.userId}</div>
                                </td>
                                <td>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <span>{shareIcons[p.shareId] || '📊'}</span>
                                    <div>
                                      <div style={{ fontWeight: '700', fontSize: '0.8rem' }}>{p.shareSymbol}</div>
                                      <div style={{ fontSize: '0.65rem', color: '#888' }}>{p.shareName}</div>
                                    </div>
                                  </div>
                                </td>
                                <td style={{ fontWeight: '800' }}>{p.quantity}</td>
                                <td>£{p.priceAtPurchase.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                <td style={{ fontWeight: '800', color: '#111' }}>£{p.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                <td style={{ fontSize: '0.75rem', color: '#666' }}>{new Date(p.timestamp).toLocaleDateString()}</td>
                                <td>
                                  <span style={{
                                    fontSize: '0.65rem', fontWeight: '800', padding: '0.2rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase',
                                    backgroundColor: p.status === 'activated' ? 'rgba(34,197,94,0.1)' : p.status === 'pending' ? 'rgba(234,179,8,0.12)' : 'rgba(0, 164, 228,0.08)',
                                    color: p.status === 'activated' ? '#16a34a' : p.status === 'pending' ? '#ca8a04' : '#008839'
                                  }}>
                                    {p.status}
                                  </span>
                                </td>
                                <td>
                                  {p.status === 'pending' ? (
                                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                                      <button
                                        onClick={() => handleApprove(p.id)}
                                        style={{ padding: '0.3rem 0.7rem', backgroundColor: '#16a34a', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '700', fontSize: '0.75rem' }}
                                      >
                                        <FontAwesomeIcon icon={faCheck} style={{ marginRight: '0.3rem' }} />Approve
                                      </button>
                                      <button
                                        onClick={() => handleReject(p.id)}
                                        style={{ padding: '0.3rem 0.7rem', backgroundColor: '#008839', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '700', fontSize: '0.75rem' }}
                                      >
                                        <FontAwesomeIcon icon={faTimesCircle} style={{ marginRight: '0.3rem' }} />Reject
                                      </button>
                                    </div>
                                  ) : (
                                    <span style={{ fontSize: '0.75rem', color: '#999' }}>{p.status === 'activated' ? '✓ Activated' : '✗ Rejected'}</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* TAB: Vault Warnings/Restrictions */}
          {activeTab === 'tab-restrictions' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '2rem' }} className="grid-2-col">
              {/* Alert formulation */}
              <div className="glass-panel" style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1rem' }}>Issue Security Broadcast</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1.5rem' }}>
                  Force a customized block banner alert at the top of a user's dashboard view.
                </p>

                {restrictMsg && (
                  <div style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: 'var(--success)', padding: '0.75rem', fontSize: '0.8rem', borderRadius: '4px', marginBottom: '1rem' }}>
                    {restrictMsg}
                  </div>
                )}

                <form onSubmit={handleRestrictSubmit}>
                  <div className="form-group">
                    <label className="form-label">Target Customer</label>
                    <select
                      className="form-control"
                      required
                      value={restrictForm.userId}
                      onChange={(e) => setRestrictForm({ ...restrictForm, userId: e.target.value })}
                    >
                      <option value="">-- Choose User --</option>
                      {usersList.filter(u => u.role !== 'admin').map(u => (
                        <option key={u.id} value={u.id}>{u.fullName} (Acc: {u.vaultNumber})</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Alert Header / Subject</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="e.g. Identity Re-Verification Required"
                      value={restrictForm.subject}
                      onChange={(e) => setRestrictForm({ ...restrictForm, subject: e.target.value })}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                    <label className="form-label">Detailed Alert Alert Message</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      required
                      placeholder="Enter detailed instructions for user to resolve alert block..."
                      value={restrictForm.message}
                      onChange={(e) => setRestrictForm({ ...restrictForm, message: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%', borderRadius: '4px' }}>
                    Deploy Dashboard Warning Alert
                  </button>
                </form>
              </div>

              {/* Active alerts grid */}
              <div className="glass-panel" style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.5rem' }}>Active Alerts</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {usersList.filter(u => u.role !== 'admin').map(u => {
                    const alert = store.getUserAlert(u.id);
                    if (!alert) return null;
                    return (
                      <div key={u.id} style={{ border: '1px solid #fca5a5', backgroundColor: 'rgba(254,226,226,0.3)', padding: '1rem', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <strong style={{ fontSize: '0.9rem', color: '#111' }}>{u.fullName}</strong>
                          <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#dc2626', margin: '0.2rem 0' }}>
                            Subject: {alert.subject}
                          </div>
                          <p style={{ fontSize: '0.8rem', color: '#555', lineHeight: '1.4' }}>{alert.message}</p>
                        </div>
                        <button onClick={() => clearAlert(u.id)} className="btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: '#ef4444', color: '#fff', border: 'none' }}>
                          Clear Alert
                        </button>
                      </div>
                    );
                  })}

                  {usersList.filter(u => u.role !== 'admin' && store.getUserAlert(u.id)).length === 0 && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem' }}>
                      No warning restrictions currently broadcasted.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          {/* TAB: Crypto Deposit Settings */}
          {activeTab === 'tab-crypto' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              <div className="glass-panel" style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.5rem', color: '#111' }}>Crypto Deposit Configurations</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                  Configure deposit addresses for each supported crypto network. Users will see these addresses under their "+ Fund account" &rarr; "Crypto Funding" section.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {cryptoConfigList.map((cfg, index) => (
                    <div key={cfg.network} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 3fr', gap: '1rem', alignItems: 'center', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc' }} className="grid-2-col">
                      <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '0.9rem' }}>
                        {cfg.network}
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <input
                          type="text"
                          className="form-control"
                          value={cfg.name}
                          placeholder="Display Name"
                          onChange={(e) => {
                            const updated = [...cryptoConfigList];
                            updated[index].name = e.target.value;
                            setCryptoConfigList(updated);
                          }}
                        />
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <input
                          type="text"
                          className="form-control"
                          value={cfg.address}
                          placeholder="Deposit Wallet Address"
                          onChange={(e) => {
                            const updated = [...cryptoConfigList];
                            updated[index].address = e.target.value;
                            setCryptoConfigList(updated);
                          }}
                        />
                      </div>
                    </div>
                  ))}

                  {cryptoMsg && (
                    <div style={{ color: '#16a34a', fontWeight: '700', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                      {cryptoMsg}
                    </div>
                  )}

                  <div style={{ marginTop: '1rem' }}>
                    <button
                      onClick={() => {
                        store.saveCryptoConfig(cryptoConfigList);
                        setCryptoMsg('✓ Crypto deposit addresses updated successfully!');
                        setTimeout(() => setCryptoMsg(''), 3000);
                      }}
                      className="btn btn-primary"
                      style={{ padding: '0.75rem 2rem', fontWeight: '700', fontSize: '0.9rem' }}
                    >
                      Save Crypto Configurations
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* TAB: Currency Settings */}
          {activeTab === 'tab-settings' && (
            <div className="fade-in-up" style={{ padding: '2rem' }}>
              <div className="glass-panel" style={{ padding: '2rem', borderRadius: '12px', maxWidth: '600px' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '0.4rem', color: '#111' }}>
                  🌍 Currency Settings
                </h3>
                <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '2rem', lineHeight: '1.5' }}>
                  Configure the global default currency for the Unity Trust Bank platform. These settings apply across all customer dashboards.
                </p>

                {/* Currency Selector */}
                <div style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
                  <label style={{ fontWeight: '700', fontSize: '0.88rem', color: '#374151', display: 'block', marginBottom: '0.5rem' }}>
                    <FontAwesomeIcon icon={faGlobe} style={{ marginRight: '0.4rem', color: '#008839' }} />
                    Default / Global Currency
                  </label>
                  <p style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '1rem', lineHeight: '1.5' }}>
                    This currency will be shown first on all currency lists and used as the primary balance currency symbol on user dashboards.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
                    {[
                      { code: 'GBP', symbol: '£', name: 'British Pound' },
                      { code: 'USD', symbol: '$', name: 'US Dollar' },
                      { code: 'EUR', symbol: '€', name: 'Euro' },
                      { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
                      { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
                      { code: 'AED', symbol: 'AED', name: 'UAE Dirham' },
                      { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
                      { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
                      { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
                      { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
                      { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' },
                      { code: 'THB', symbol: '฿', name: 'Thai Baht' },

                    ].map(c => (
                      <button
                        key={c.code}
                        onClick={() => setGlobalCurrency(c.code)}
                        style={{
                          padding: '0.75rem 0.5rem',
                          border: globalCurrency === c.code ? '2px solid #008839' : '2px solid #e5e7eb',
                          borderRadius: '10px',
                          background: globalCurrency === c.code ? 'rgba(0,136,57,0.07)' : '#fff',
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'all 0.15s'
                        }}
                      >
                        <div style={{ fontSize: '1.3rem', fontWeight: '800', color: globalCurrency === c.code ? '#008839' : '#111' }}>{c.symbol}</div>
                        <div style={{ fontSize: '0.75rem', fontWeight: '700', color: globalCurrency === c.code ? '#008839' : '#374151', marginTop: '0.15rem' }}>{c.code}</div>
                        <div style={{ fontSize: '0.65rem', color: '#9ca3af', marginTop: '0.05rem' }}>{c.name}</div>
                      </button>
                    ))}
                  </div>

                  {settingsMsg && (
                    <div style={{ background: 'rgba(0,136,57,0.08)', color: '#008839', border: '1px solid rgba(0,136,57,0.2)', borderRadius: '8px', padding: '0.75rem 1rem', fontSize: '0.85rem', fontWeight: '600', marginBottom: '1rem' }}>
                      {settingsMsg}
                    </div>
                  )}

                  <button
                    onClick={() => {
                      store.setPlatformCurrency(globalCurrency);
                      setSettingsMsg(`✓ Global currency set to ${globalCurrency}. All dashboards will update immediately.`);
                      setTimeout(() => setSettingsMsg(''), 4000);
                    }}
                    className="btn btn-primary"
                    style={{ padding: '0.75rem 2rem', fontWeight: '700', fontSize: '0.9rem', backgroundColor: '#008839', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                  >
                    Save Currency Setting
                  </button>
                </div>

                <div style={{ fontSize: '0.78rem', color: '#9ca3af', lineHeight: '1.6' }}>
                  <strong style={{ color: '#6b7280' }}>Note:</strong> Changing the global currency updates the symbol shown on user balances and sets that currency as the default selection on all transfer forms. Individual transaction currencies are not retroactively changed.
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* MODAL: CUSTOM ACTION MESSAGE */}
      {showActionMsgModal && actionMsgTarget && (() => {
        const typeLabels = {
          deposit: { title: '🚫 Disable Deposits', subtitle: 'This message will be shown to the user when they try to make a deposit.', placeholder: 'e.g. Deposits to your account are currently unavailable pending an account review. Please contact support.' },
          transfer: { title: '🔒 Disable Transfers', subtitle: 'This message will be shown to the user when they attempt a wire transfer or sync.', placeholder: 'e.g. Outbound transfers are suspended for your account. A compliance review is in progress. Please allow 3–5 business days.' },
          suspend: { title: '⛔ Suspend Account', subtitle: 'This message will be shown to the user at login when their account is suspended.', placeholder: 'e.g. Your account has been suspended due to suspicious activity. Please contact our support team immediately.' }
        };
        const lbl = typeLabels[actionMsgType] || { title: 'Set Message', subtitle: '', placeholder: '' };
        return (
          <div className="modal-overlay" style={{ display: 'flex', zIndex: 10001 }}>
            <div className="glass-panel" style={{ padding: '2.5rem', width: '95%', maxWidth: '520px' }}>
              {/* Header */}
              <div style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#111', marginBottom: '0.35rem' }}>{lbl.title}</h3>
                <div style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: '500', lineHeight: '1.5' }}>
                  Customer: <span style={{ color: '#008839', fontWeight: '700' }}>{actionMsgTarget.fullName}</span>
                </div>
                <p style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.5rem', lineHeight: '1.5', borderLeft: '3px solid #008839', paddingLeft: '0.75rem', background: 'rgba(0,136,57,0.04)', borderRadius: '0 6px 6px 0', padding: '0.5rem 0.75rem', marginBottom: 0 }}>
                  {lbl.subtitle}
                </p>
              </div>

              {/* Message textarea */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" style={{ fontWeight: '700', fontSize: '0.82rem', marginBottom: '0.4rem', display: 'block' }}>
                  Error Message <span style={{ color: '#9ca3af', fontWeight: '400' }}>(shown to user)</span>
                </label>
                <textarea
                  className="form-control"
                  rows="5"
                  placeholder={lbl.placeholder}
                  value={actionMsgText}
                  onChange={(e) => setActionMsgText(e.target.value)}
                  style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit', fontSize: '0.88rem', lineHeight: '1.5', boxSizing: 'border-box' }}
                />
                <div style={{ fontSize: '0.73rem', color: '#9ca3af', marginTop: '0.35rem' }}>
                  Leave blank to use the default system message.
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setShowActionMsgModal(false);
                    setActionMsgTarget(null);
                    setActionMsgText('');
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1, backgroundColor: actionMsgType === 'suspend' ? '#dc2626' : '#008839', color: '#fff', border: 'none', fontWeight: '700' }}
                  onClick={confirmActionMsg}
                >
                  {actionMsgType === 'suspend' ? 'Confirm Suspend' : actionMsgType === 'deposit' ? 'Confirm Disable Deposits' : 'Confirm Disable Transfers'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL: EMAIL CUSTOMER */}
      {showEmailModal && emailTargetUser && (
        <div className="modal-overlay" style={{ display: 'flex', zIndex: 10000 }}>
          <div className="glass-panel" style={{ padding: '2.5rem', width: '95%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', textTransform: 'uppercase', color: '#008839', marginBottom: '1.5rem' }}>
              ✉️ Email Customer: {emailTargetUser.fullName}
            </h3>

            {emailMsg && (
              <div style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: 'var(--success)', borderLeft: '4px solid var(--success)', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                {emailMsg}
              </div>
            )}
            {emailErr && (
              <div style={{ backgroundColor: 'rgba(239,68,68,0.08)', color: '#dc2626', borderLeft: '4px solid #dc2626', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                {emailErr}
              </div>
            )}

            <form onSubmit={handleSendEmailSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label">Recipient Email</label>
                <input
                  type="email"
                  className="form-control"
                  readOnly
                  disabled
                  value={emailTargetUser.email}
                  style={{ backgroundColor: '#f3f4f6', cursor: 'not-allowed' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="Enter email subject"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Message Body</label>
                <textarea
                  className="form-control"
                  required
                  rows="8"
                  placeholder="Type your message here..."
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  style={{ width: '100%', resize: 'vertical', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setShowEmailModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={emailLoading}
                  className="btn btn-primary"
                  style={{ flex: 1, backgroundColor: '#008839', color: '#fff', border: 'none' }}
                >
                  {emailLoading ? 'Sending...' : 'Send Email'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ONBOARD NEW CUSTOMER */}
      {showCreateModal && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="glass-panel" style={{ padding: '2.5rem', width: '95%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', textTransform: 'uppercase', color: '#008839', marginBottom: '1.5rem' }}>
              Onboard New Customer
            </h3>

            {createMsg && (
              <div style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: 'var(--success)', borderLeft: '4px solid var(--success)', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                {createMsg}
              </div>
            )}

            <form onSubmit={handleCreateSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }} className="grid-2-col">
                <div style={{ gridColumn: '1 / -1', borderBottom: '1px solid #eee', paddingBottom: '0.5rem', fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  1. ACCOUNT CREDENTIALS
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    placeholder="john@example.com"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Temporary Access Password</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    placeholder="••••••••"
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1', borderBottom: '1px solid #eee', paddingBottom: '0.5rem', fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  2. KYC PERSONAL PROFILE
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Full Legal Name</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="e.g. John Doe"
                    value={createForm.fullName}
                    onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={createForm.dob}
                    onChange={(e) => setCreateForm({ ...createForm, dob: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">SSN / Tax Identification ID</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="XXX-XX-XXXX"
                    value={createForm.vaultSignatureKey}
                    onChange={(e) => setCreateForm({ ...createForm, vaultSignatureKey: e.target.value })}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1', borderBottom: '1px solid #eee', paddingBottom: '0.5rem', fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  3. RESIDENTIAL INFORMATION
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Home Address</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Street No & Name"
                    value={createForm.address}
                    onChange={(e) => setCreateForm({ ...createForm, address: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Dubai"
                    value={createForm.city}
                    onChange={(e) => setCreateForm({ ...createForm, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={createForm.country}
                    onChange={(e) => setCreateForm({ ...createForm, country: e.target.value })}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1', borderBottom: '1px solid #eee', paddingBottom: '0.5rem', fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  4. ACCOUNT SETUP & FUNDING
                </div>

                <div className="form-group">
                  <label className="form-label">Vault Classification</label>
                  <select
                    className="form-control"
                    value={createForm.vaultType}
                    onChange={(e) => setCreateForm({ ...createForm, vaultType: e.target.value })}
                  >
                    <option>Savings Vault</option>
                    <option>Current Vault</option>
                    <option>Business Premium Vault</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Opening Deposit Balance (£)</label>
                  <input
                    type="number"
                    className="form-control"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={createForm.balance}
                    onChange={(e) => setCreateForm({ ...createForm, balance: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Create Customer Portfolio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT CUSTOMER (FULL PROFILE OVERRIDE) */}
      {showEditModal && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="glass-panel" style={{ padding: '2.5rem', width: '95%', maxWidth: '800px', maxHeight: '92vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#111', margin: 0 }}>Full Profile Override</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Edit any field for: <strong>{editForm.fullName}</strong></p>
              </div>
              <button onClick={() => setShowEditModal(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#666' }}>&times;</button>
            </div>

            {editMsg && (
              <div style={{ backgroundColor: 'rgba(34,197,94,0.08)', color: 'var(--success)', borderLeft: '4px solid var(--success)', padding: '0.75rem 1rem', borderRadius: '4px', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                {editMsg}
              </div>
            )}

            <form onSubmit={handleEditSubmit}>
              {/* SECTION: Credentials */}
              <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#008839', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem', paddingBottom: '0.4rem', borderBottom: '2px solid #fce4e4' }}>🔑 Login Credentials</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }} className="grid-2-col">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Login Password</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Set new password"
                    value={editForm.password}
                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                  />
                </div>
              </div>

              {/* SECTION: Vault Info */}
              <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#008839', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem', paddingBottom: '0.4rem', borderBottom: '2px solid #fce4e4' }}>🏦 Vault Information</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }} className="grid-2-col">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Vault Number</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editForm.vaultNumber}
                    onChange={(e) => setEditForm({ ...editForm, vaultNumber: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Balance (£)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={editForm.balance}
                    onChange={(e) => setEditForm({ ...editForm, balance: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Nova Points</label>
                  <input
                    type="number"
                    className="form-control"
                    value={editForm.novaPoints}
                    onChange={(e) => setEditForm({ ...editForm, novaPoints: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Smart Savings (£)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={editForm.smartSavings}
                    onChange={(e) => setEditForm({ ...editForm, smartSavings: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">KYC Verification State</label>
                  <select
                    className="form-control"
                    value={editForm.isVerified}
                    onChange={(e) => setEditForm({ ...editForm, isVerified: e.target.value })}
                  >
                    <option value="true">Verified</option>
                    <option value="false">Pending</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Vault Status</label>
                  <select
                    className="form-control"
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  >
                    <option value="active">Active (Full Access)</option>
                    <option value="restricted">Restricted (Disable Wires)</option>
                    <option value="suspended">Suspended (Locked Out)</option>
                  </select>
                </div>
              </div>

              {/* SECTION: Personal Info */}
              <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#008839', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem', paddingBottom: '0.4rem', borderBottom: '2px solid #fce4e4' }}>👤 Personal Details</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }} className="grid-2-col">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Full Legal Name</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Date of Birth</label>
                  <input
                    type="date"
                    className="form-control"
                    value={editForm.dob}
                    onChange={(e) => setEditForm({ ...editForm, dob: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">SSN / Tax ID</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editForm.vaultSignatureKey}
                    onChange={(e) => setEditForm({ ...editForm, vaultSignatureKey: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Mobile Contact</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editForm.phoneNumber}
                    onChange={(e) => setEditForm({ ...editForm, phoneNumber: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Occupation</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editForm.occupation}
                    onChange={(e) => setEditForm({ ...editForm, occupation: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Next of Kin</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Name & contact phone"
                    value={editForm.nextOfKin}
                    onChange={(e) => setEditForm({ ...editForm, nextOfKin: e.target.value })}
                  />
                </div>
              </div>

              {/* SECTION: Address */}
              <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#008839', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem', paddingBottom: '0.4rem', borderBottom: '2px solid #fce4e4' }}>📍 Residential Address</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }} className="grid-2-col">
                <div className="form-group" style={{ margin: 0, gridColumn: '1 / -1' }}>
                  <label className="form-label">Street Address</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editForm.city}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">State / Emirate</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editForm.state}
                    onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">ZIP / Postal Code</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editForm.zip}
                    onChange={(e) => setEditForm({ ...editForm, zip: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editForm.country}
                    onChange={(e) => setEditForm({ ...editForm, country: e.target.value })}
                  />
                </div>
              </div>

              {/* SECURITY OTP LOOKUP */}
              <div
                style={{
                  marginTop: '1.5rem',
                  padding: '1.5rem',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.65rem', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                    Active Activity Log security code (OTP)
                  </div>
                  <h2 style={{ fontSize: '1.75rem', fontWeight: '900', fontFamily: 'monospace', letterSpacing: '4px', color: '#0f172a', marginTop: '0.25rem' }}>
                    {editForm.activityLogOTP}
                  </h2>
                  <div style={{ fontSize: '0.65rem', color: '#64748b' }}>Provide this OTP code to authorize pending user wire syncs</div>
                </div>

                <button type="button" onClick={resetOtpCode} className="btn btn-secondary" style={{ fontSize: '0.75rem', padding: '0.5rem 1rem' }}>
                  Reset OTP Code
                </button>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2.5rem' }}>
                <button type="button" className="btn btn-secondary" style={{ padding: '0.8rem 2rem' }} onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem 2rem' }}>
                  Save Profile Overrides
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BALANCE ADJUSTMENT */}
      {showBalanceModal && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="glass-panel" style={{ padding: '2rem', width: '90%', maxWidth: '480px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px', flexShrink: 0,
                background: balanceForm.type === 'credit'
                  ? 'linear-gradient(135deg,#16a34a,#22c55e)'
                  : 'linear-gradient(135deg,#b70e14,#008839)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <FontAwesomeIcon icon={balanceForm.type === 'credit' ? faPlus : faMinus} style={{ color: '#fff', fontSize: '1.2rem' }} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0, color: '#111' }}>
                  {balanceForm.type === 'credit' ? 'Credit Vault' : 'Debit Vault'}
                </h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                  {balanceForm.userName}
                </p>
              </div>
              <button onClick={() => setShowBalanceModal(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: '#999' }}>&times;</button>
            </div>

            <form onSubmit={handleBalanceSubmit}>
              {/* Currency + Amount row */}
              <div className="form-group">
                <label className="form-label">Currency &amp; Amount</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select
                    className="form-control"
                    style={{ width: '130px', flexShrink: 0, fontWeight: '700' }}
                    value={balanceForm.currency}
                    onChange={(e) => setBalanceForm({ ...balanceForm, currency: e.target.value })}
                  >
                    <option value="GBP">GBP (£)</option>
                    <option value="USD">USD ($)</option>
                    <option value="AUD">AUD (A$)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="CAD">CAD (C$)</option>
                    <option value="JPY">JPY (¥)</option>
                  </select>
                  <input
                    type="number"
                    className="form-control"
                    required
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    value={balanceForm.amount}
                    onChange={(e) => setBalanceForm({ ...balanceForm, amount: e.target.value })}
                    style={{ flex: 1 }}
                  />
                </div>
                {balanceForm.amount && (
                  <div style={{ fontSize: '0.72rem', color: balanceForm.type === 'credit' ? '#16a34a' : '#008839', marginTop: '0.4rem', fontWeight: '700' }}>
                    {balanceForm.type === 'credit' ? '+ ' : '− '}
                    {balanceForm.currency} {parseFloat(balanceForm.amount || 0).toLocaleString('en-GB', { minimumFractionDigits: 2 })}
                  </div>
                )}
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Statement Description / Memo</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="Reason for adjustment"
                  value={balanceForm.description}
                  onChange={(e) => setBalanceForm({ ...balanceForm, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowBalanceModal(false)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1, border: 'none', borderRadius: '6px', padding: '0.75rem',
                    fontWeight: '800', cursor: 'pointer', fontSize: '0.9rem', color: '#fff',
                    background: balanceForm.type === 'credit'
                      ? 'linear-gradient(135deg,#16a34a,#22c55e)'
                      : 'linear-gradient(135deg,#b70e14,#008839)'
                  }}
                >
                  Commit {balanceForm.type === 'credit' ? 'Credit' : 'Debit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT TRANSACTION OVERRIDE */}
      {showTxModal && (
        <div className="modal-overlay" style={{ display: 'flex' }}>
          <div className="glass-panel" style={{ padding: '2rem', width: '90%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1.5rem', color: '#111' }}>Override Statement Activity Log</h3>

            <form onSubmit={handleTxSubmit}>
              <div className="form-group">
                <label className="form-label">Activity Log Memo Description</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={editTxForm.description}
                  onChange={(e) => setEditTxForm({ ...editTxForm, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Recipient Bank Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. STANDARD CHARTERED BANK / UNITY TRUST BANK"
                  value={editTxForm.recipientBank || ''}
                  onChange={(e) => setEditTxForm({ ...editTxForm, recipientBank: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Recipient Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. John Doe"
                  value={editTxForm.recipientName || ''}
                  onChange={(e) => setEditTxForm({ ...editTxForm, recipientName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Account Number</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. 2231574838"
                  value={editTxForm.recipientAccount || ''}
                  onChange={(e) => setEditTxForm({ ...editTxForm, recipientAccount: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">IBAN</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. GB29NWBK60161331926819"
                  value={editTxForm.recipientIban || ''}
                  onChange={(e) => setEditTxForm({ ...editTxForm, recipientIban: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">SWIFT Code</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. SCBLGB2L"
                  value={editTxForm.swiftCode || ''}
                  onChange={(e) => setEditTxForm({ ...editTxForm, swiftCode: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Activity Log Absolute Value (£)</label>
                <input
                  type="number"
                  className="form-control"
                  required
                  step="0.01"
                  value={editTxForm.amount}
                  onChange={(e) => setEditTxForm({ ...editTxForm, amount: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Activity Log Status State</label>
                <select
                  className="form-control"
                  value={editTxForm.status}
                  onChange={(e) => setEditTxForm({ ...editTxForm, status: e.target.value })}
                >
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowTxModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Override Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TRANSACTION RECEIPT */}
      {showReceipt && receiptTx && (() => {
        const details = getReceiptDetails(receiptTx, usersList);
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
                    <span style={{ fontSize: '1.35rem', fontWeight: '800', color: '#111827', letterSpacing: '-0.5px' }}>Unity Trust</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: '800', color: '#008839', textTransform: 'uppercase', letterSpacing: '1px' }}>Bank</span>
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

      {/* MORE ACTIONS POP-OUT MODAL */}
      {popoutUser && (
        <div
          onClick={() => setPopoutUser(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
              border: '1px solid #cbd5e1',
              overflow: 'hidden'
            }}
          >
            {/* Pop-Out Header */}
            <div style={{ padding: '1.4rem 1.6rem', background: 'linear-gradient(135deg, #008839 0%, #005c26 100%)', color: '#ffffff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: 'rgba(255, 255, 255, 0.2)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.15rem', border: '2px solid rgba(255, 255, 255, 0.35)' }}>
                  {popoutUser.fullName ? popoutUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'CU'}
                </div>
                <div>
                  <div style={{ fontSize: '1.1rem', fontWeight: '800', letterSpacing: '-0.2px', lineHeight: 1.2 }}>
                    {popoutUser.fullName}
                  </div>
                  <div style={{ fontSize: '0.78rem', opacity: 0.9, marginTop: '0.15rem' }}>
                    {popoutUser.email}
                  </div>
                  <div style={{ fontSize: '0.7rem', backgroundColor: 'rgba(255,255,255,0.2)', padding: '0.1rem 0.5rem', borderRadius: '10px', display: 'inline-block', marginTop: '0.3rem', fontWeight: '600' }}>
                    ACC: {popoutUser.vaultNumber || 'N/A'} • {popoutUser.country || 'UNITED KINGDOM'}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setPopoutUser(null)}
                style={{ background: 'rgba(255, 255, 255, 0.2)', border: 'none', color: '#ffffff', width: '32px', height: '32px', borderRadius: '50%', fontSize: '1.2rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                &times;
              </button>
            </div>

            {/* Quick Stats Banner */}
            <div style={{ padding: '0.85rem 1.6rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Vault Balance</span>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#008839' }}>
                  {primarySymbol}{parseFloat(popoutUser.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.7rem', padding: '0.25rem 0.6rem', borderRadius: '6px', fontWeight: '700', textTransform: 'uppercase', backgroundColor: popoutUser.status === 'suspended' ? '#fee2e2' : '#dcfce7', color: popoutUser.status === 'suspended' ? '#991b1b' : '#166534' }}>
                  {popoutUser.status || 'active'}
                </span>
                <span style={{ fontSize: '0.7rem', padding: '0.25rem 0.6rem', borderRadius: '6px', fontWeight: '700', textTransform: 'uppercase', backgroundColor: popoutUser.isVerified ? '#e0f2fe' : '#fef3c7', color: popoutUser.isVerified ? '#075985' : '#92400e' }}>
                  {popoutUser.isVerified ? 'KYC Verified' : 'KYC Pending'}
                </span>
              </div>
            </div>

            {/* Pop-Out Action Items Grid */}
            <div style={{ padding: '1.4rem 1.6rem', maxHeight: '60vh', overflowY: 'auto' }}>
              <div style={{ marginBottom: '1.2rem' }}>
                <div style={{ fontSize: '0.68rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.6rem' }}>
                  Account Operations
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.6rem' }}>
                  <button
                    onClick={() => {
                      const u = popoutUser;
                      setPopoutUser(null);
                      localStorage.setItem('admin_impersonator_id', user.id);
                      store.setCurrentUser(u);
                      onNavigate('/dashboard');
                    }}
                    style={{ padding: '0.75rem 0.9rem', border: '1px solid #008839', borderRadius: '10px', backgroundColor: 'rgba(0, 136, 57, 0.05)', color: '#008839', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem' }}
                  >
                    <FontAwesomeIcon icon={faUserShield} style={{ fontSize: '1rem', color: '#008839' }} />
                    <div>
                      <div>Login as User</div>
                      <div style={{ fontSize: '0.65rem', fontWeight: '500', color: '#64748b' }}>Impersonate Portal</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      const u = popoutUser;
                      setPopoutUser(null);
                      handleOpenBalance(u, 'credit');
                    }}
                    style={{ padding: '0.75rem 0.9rem', border: '1px solid #cbd5e1', borderRadius: '10px', backgroundColor: '#f8fafc', color: '#16a34a', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem' }}
                  >
                    <FontAwesomeIcon icon={faPlus} style={{ fontSize: '1rem', color: '#16a34a' }} />
                    <div>
                      <div>Credit Vault</div>
                      <div style={{ fontSize: '0.65rem', fontWeight: '500', color: '#64748b' }}>Deposit Credit</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      const u = popoutUser;
                      setPopoutUser(null);
                      handleOpenBalance(u, 'debit');
                    }}
                    style={{ padding: '0.75rem 0.9rem', border: '1px solid #cbd5e1', borderRadius: '10px', backgroundColor: '#f8fafc', color: '#dc2626', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem' }}
                  >
                    <FontAwesomeIcon icon={faMinus} style={{ fontSize: '1rem', color: '#dc2626' }} />
                    <div>
                      <div>Debit Vault</div>
                      <div style={{ fontSize: '0.65rem', fontWeight: '500', color: '#64748b' }}>Deduct Balance</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      const u = popoutUser;
                      setPopoutUser(null);
                      setGenTxTargetUserId(u.id);
                      setShowGenTxModal(true);
                    }}
                    style={{ padding: '0.75rem 0.9rem', border: '1px solid #cbd5e1', borderRadius: '10px', backgroundColor: '#f8fafc', color: '#008839', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem' }}
                  >
                    <FontAwesomeIcon icon={faReceipt} style={{ fontSize: '1rem', color: '#008839' }} />
                    <div>
                      <div>Generate History</div>
                      <div style={{ fontSize: '0.65rem', fontWeight: '500', color: '#64748b' }}>Create Activity Logs</div>
                    </div>
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: '1.2rem' }}>
                <div style={{ fontSize: '0.68rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.6rem' }}>
                  Vault Settings & Access
                </div>
                <button
                  onClick={() => {
                    const u = popoutUser;
                    setPopoutUser(null);
                    handleOpenEdit(u);
                  }}
                  style={{ width: '100%', padding: '0.75rem 0.9rem', border: '1px solid #cbd5e1', borderRadius: '10px', backgroundColor: '#ffffff', color: '#1e293b', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <FontAwesomeIcon icon={faEdit} style={{ fontSize: '0.9rem', color: '#475569' }} />
                    <span>Edit Profile, Address & Security OTP</span>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#008839', fontWeight: '700' }}>Edit &rarr;</span>
                </button>
              </div>

              <div>
                <div style={{ fontSize: '0.68rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.6rem' }}>
                  Security Controls
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.6rem' }}>
                  <button
                    onClick={() => {
                      const u = popoutUser;
                      setPopoutUser(null);
                      if (u.transfersDisabled) {
                        store.updateUserProfile(u.id, { transfersDisabled: false, transfersDisabledMsg: '' });
                        loadData();
                      } else {
                        openActionMsgModal(u, 'transfer', true);
                      }
                    }}
                    style={{ padding: '0.75rem 0.9rem', border: popoutUser.transfersDisabled ? '1px solid #16a34a' : '1px solid #dc2626', borderRadius: '10px', backgroundColor: popoutUser.transfersDisabled ? '#f0fdf4' : '#fef2f2', color: popoutUser.transfersDisabled ? '#166534' : '#991b1b', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem' }}
                  >
                    <FontAwesomeIcon icon={popoutUser.transfersDisabled ? faUnlockAlt : faLock} style={{ fontSize: '1rem', color: popoutUser.transfersDisabled ? '#16a34a' : '#dc2626' }} />
                    <div>
                      <div>{popoutUser.transfersDisabled ? 'Unlock Transfers' : 'Lock Transfers'}</div>
                      <div style={{ fontSize: '0.65rem', fontWeight: '500', opacity: 0.85 }}>{popoutUser.transfersDisabled ? 'Enable Transfers' : 'Disable Outbound Sync'}</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      const u = popoutUser;
                      setPopoutUser(null);
                      if (u.status === 'suspended') {
                        handleSetUserStatus(u.id, 'active');
                        store.updateUserProfile(u.id, { suspendedMsg: '' });
                        loadData();
                      } else {
                        openActionMsgModal(u, 'suspend', 'suspended');
                      }
                    }}
                    style={{ padding: '0.75rem 0.9rem', border: popoutUser.status === 'suspended' ? '1px solid #16a34a' : '1px solid #f59e0b', borderRadius: '10px', backgroundColor: popoutUser.status === 'suspended' ? '#f0fdf4' : '#fffbeb', color: popoutUser.status === 'suspended' ? '#166534' : '#b45309', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem' }}
                  >
                    <FontAwesomeIcon icon={popoutUser.status === 'suspended' ? faUnlockAlt : faBan} style={{ fontSize: '1rem' }} />
                    <div>
                      <div>{popoutUser.status === 'suspended' ? 'Reactivate Vault' : 'Suspend Vault'}</div>
                      <div style={{ fontSize: '0.65rem', fontWeight: '500', opacity: 0.85 }}>{popoutUser.status === 'suspended' ? 'Unlock Account' : 'Block Access'}</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      const u = popoutUser;
                      setPopoutUser(null);
                      handleDeleteUser(u.id, u.fullName);
                    }}
                    style={{ padding: '0.75rem 0.9rem', border: '1px solid #fca5a5', borderRadius: '10px', backgroundColor: '#fef2f2', color: '#991b1b', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '0.6rem' }}
                  >
                    <FontAwesomeIcon icon={faTrash} style={{ fontSize: '1rem', color: '#dc2626' }} />
                    <div>
                      <div>Delete Customer</div>
                      <div style={{ fontSize: '0.65rem', fontWeight: '500', color: '#991b1b' }}>Permanent Removal</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Pop-Out Footer */}
            <div style={{ padding: '0.85rem 1.6rem', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0', textAlign: 'right' }}>
              <button
                onClick={() => setPopoutUser(null)}
                className="btn btn-secondary"
                style={{ padding: '0.45rem 1.2rem', fontSize: '0.8rem', fontWeight: '700' }}
              >
                Close Pop-Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Generate Random Old Transactions Modal */}
      {showGenTxModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '1rem' }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', borderRadius: '16px', backgroundColor: '#ffffff', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <FontAwesomeIcon icon={faReceipt} style={{ color: '#008839', fontSize: '1.2rem' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#1e293b', margin: 0 }}>Generate Historical Activity Logs</h3>
              </div>
              <button onClick={() => setShowGenTxModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.4rem', cursor: 'pointer', lineHeight: 1 }}>×</button>
            </div>

            <div style={{ padding: '1.5rem' }}>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem', lineHeight: '1.4' }}>
                Instantly generate realistic historical transactions (spanning past 2 years, varied currencies, amounts, and descriptions) and sync them live to Cloud Firestore.
              </p>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#334155', marginBottom: '0.4rem' }}>Target Customer Account</label>
                <select
                  value={genTxTargetUserId}
                  onChange={(e) => setGenTxTargetUserId(e.target.value)}
                  className="form-control"
                  style={{ width: '100%', padding: '0.6rem', fontSize: '0.88rem' }}
                >
                  <option value="all">★ All Customers (Distributed randomly)</option>
                  {usersList.filter(u => u.role !== 'admin').map(u => (
                    <option key={u.id} value={u.id}>
                      {u.fullName} ({u.vaultNumber || u.email})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#334155', marginBottom: '0.4rem' }}>Number of Records to Generate</label>
                <select
                  value={genTxCount}
                  onChange={(e) => setGenTxCount(parseInt(e.target.value))}
                  className="form-control"
                  style={{ width: '100%', padding: '0.6rem', fontSize: '0.88rem' }}
                >
                  <option value={10}>10 Historical Records</option>
                  <option value={25}>25 Historical Records</option>
                  <option value={50}>50 Historical Records</option>
                  <option value={100}>100 Historical Records</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button onClick={() => setShowGenTxModal(false)} className="btn btn-secondary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}>
                  Cancel
                </button>
                <button onClick={handleGenerateTransactions} className="btn btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem', backgroundColor: '#008839', borderColor: '#008839' }}>
                  <FontAwesomeIcon icon={faPlus} style={{ marginRight: '0.4rem' }} /> Generate Activity Logs
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Breakpoints */}
      <style>{`
        @media (max-width: 1024px) {
          .admin-sidebar {
            display: none !important;
          }
          .dashboard-burger-btn {
            display: block !important;
          }
          .grid-2-col {
            grid-template-columns: 1fr !important;
          }
          .admin-header {
            padding: 0.75rem 1rem !important;
            justify-content: space-between !important;
          }
          .admin-header-left,
          .admin-header-right {
            width: 100%;
            display: flex !important;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.75rem;
          }
          .admin-header-right {
            justify-content: flex-start !important;
          }
          .admin-header-search {
            width: 100% !important;
            max-width: 100% !important;
          }
        }

        @media (max-width: 640px) {
          .admin-header {
            padding: 0.75rem 0.75rem !important;
            gap: 0.65rem !important;
          }
          .admin-header-right {
            justify-content: stretch !important;
          }
          .admin-header-right > button,
          .admin-header-right .form-control {
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
}
