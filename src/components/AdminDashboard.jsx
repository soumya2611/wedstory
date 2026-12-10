import { useState, useEffect, useCallback, useRef } from 'react';
import QRCode from 'qrcode';
import { API_BASE_URL } from '../utils/api';
import { THEME_PRESETS, NAME_FONT_PRESETS } from '../utils/themes';
import { SECTION_DEFINITIONS, DEFAULT_SECTION_ORDER, resolveSectionOrder } from '../utils/sectionOrder';
import { getOrderedCouple } from '../utils/coupleOrder';

const TOKEN_STORAGE_KEY = 'admin_token';

const AdminDashboard = ({ initialConfig, onSaveConfig, slug = 'default' }) => {
  const [config, setConfigState] = useState(() => JSON.parse(JSON.stringify(initialConfig)));
  const hasEditedRef = useRef(false);

  const setConfig = useCallback((updater) => {
    hasEditedRef.current = true;
    setConfigState(updater);
  }, []);

  useEffect(() => {
    if (!hasEditedRef.current && initialConfig) {
      setConfigState(JSON.parse(JSON.stringify(initialConfig)));
    }
  }, [initialConfig]);
  const [activeTab, setActiveTab] = useState('couple');
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [uploadProgress, setUploadProgress] = useState({});
  const [rsvps, setRsvps] = useState([]);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [vipGuestName, setVipGuestName] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Admin Route Protection (server-verified bearer token)
  const [authToken, setAuthToken] = useState(() => sessionStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(sessionStorage.getItem(TOKEN_STORAGE_KEY)));
  const [inputUser, setInputUser] = useState('');
  const [inputPass, setInputPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleLogout = (reason = '') => {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setAuthToken('');
    setIsAuthenticated(false);
    setInputPass('');
    if (reason) {
      setLoginError(reason);
    }
  };

  useEffect(() => {
    if (!authToken) return;
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/admin/verify`, {
      headers: { Authorization: `Bearer ${authToken}` }
    })
      .then((res) => {
        if (!cancelled && (res.status === 401 || res.status === 503)) {
          handleLogout('Session expired. Please log in again.');
        }
      })
      .catch(() => {
        // Keep current session when API is temporarily unreachable offline
      });
    return () => {
      cancelled = true;
    };
  }, [authToken]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setLoginError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: inputUser.trim(), password: inputPass })
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.token) {
        throw new Error(result.error || 'Access Denied: Invalid admin credentials');
      }
      sessionStorage.setItem(TOKEN_STORAGE_KEY, result.token);
      setAuthToken(result.token);
      setIsAuthenticated(true);
      setInputPass('');
      setLoginError('');
    } catch (error) {
      setLoginError(error.message || 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleTextChange = (path, value) => {
    const keys = path.split('.');
    setConfig((prev) => {
      const updated = { ...prev };
      let current = updated;
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...(current[keys[i]] || {}) };
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return updated;
    });
  };

  const uploadFileToServer = async (file, progressKey) => {
    setUploadProgress((prev) => ({ ...prev, [progressKey]: 'uploading' }));
    try {
      // 1. Try direct browser-to-Cloudinary signed upload (bypasses Vercel's 4.5MB body cap for MP3s & photos)
      try {
        const sigRes = await fetch(`${API_BASE_URL}/api/upload-signature`, {
          headers: { Authorization: `Bearer ${authToken}` }
        });
        if (sigRes.status === 401) {
          handleLogout('Session expired. Please log in again.');
          return null;
        }
        if (sigRes.ok) {
          const sig = await sigRes.json();
          if (sig?.success && sig.signature && sig.cloudName && sig.apiKey) {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('api_key', sig.apiKey);
            formData.append('timestamp', String(sig.timestamp));
            formData.append('signature', sig.signature);
            formData.append('folder', sig.folder || 'wedding_invitation');

            const cloudRes = await fetch(
              `https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`,
              { method: 'POST', body: formData }
            );
            const cloudData = await cloudRes.json();
            if (!cloudRes.ok || !cloudData?.secure_url) {
              throw new Error(cloudData?.error?.message || 'Cloudinary upload failed');
            }
            showToast(`${file.name} uploaded successfully!`, 'success');
            setUploadProgress((prev) => ({ ...prev, [progressKey]: 'done' }));
            return cloudData.secure_url;
          }
        }
      } catch (directErr) {
        // Only fall back to /api/upload-file when /api/upload-signature isn't available (e.g. local Vite dev)
        if (directErr?.message?.includes('Cloudinary')) {
          throw directErr;
        }
      }

      // 2. Fallback: base64 upload via /api/upload-file (local Vite dev middleware or legacy server)
      const sanitizedName = file.name.replace(/[^a-zA-Z0-9_.-]/g, '');
      const uniqueName = `${progressKey.replace(/\./g, '_')}_${Date.now()}_${sanitizedName}`;

      const base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
      });

      const response = await fetch(`${API_BASE_URL}/api/upload-file`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({ filename: uniqueName, base64Data })
      });

      const result = await response.json();
      if (response.status === 401) {
        handleLogout('Session expired. Please log in again.');
        return null;
      }
      if (result.success) {
        showToast(`${file.name} uploaded successfully!`, 'success');
        setUploadProgress((prev) => ({ ...prev, [progressKey]: 'done' }));
        return result.url;
      }
      throw new Error(result.error || 'Server upload failed');
    } catch (error) {
      console.error(error);
      showToast(`Upload failed: ${error.message}`, 'error');
      setUploadProgress((prev) => ({ ...prev, [progressKey]: 'error' }));
      return null;
    }
  };

  const handleFileChange = async (e, path) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFileToServer(file, path);
    if (url) {
      handleTextChange(path, url);
    }
  };

  const handleGalleryUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFileToServer(file, 'gallery');
    if (url) {
      setConfig((prev) => ({
        ...prev,
        galleryEnabled: true,
        gallery: [...(prev.gallery || []), { id: `photo_${Date.now()}`, url, caption: '' }]
      }));
    }
    e.target.value = '';
  };

  const handleGalleryCaption = (index, caption) => {
    setConfig((prev) => {
      const next = [...(prev.gallery || [])];
      next[index] = { ...next[index], caption };
      return { ...prev, gallery: next };
    });
  };

  const deleteGalleryPhoto = (index) => {
    setConfig((prev) => ({
      ...prev,
      gallery: (prev.gallery || []).filter((_, idx) => idx !== index)
    }));
  };

  const moveSectionOrder = (index, direction) => {
    setConfig((prev) => {
      const current = resolveSectionOrder(prev.sectionOrder);
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= current.length) return prev;
      const next = [...current];
      [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
      return { ...prev, sectionOrder: next };
    });
  };

  const handlePrintedCardUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadFileToServer(file, 'printedCard');
    if (url) {
      setConfig((prev) => {
        const currentCard = prev.printedCard || {};
        const currentImages = Array.isArray(currentCard.images) ? currentCard.images : [];
        const defaultLabel =
          currentImages.length === 0 ? 'Front Page' : currentImages.length === 1 ? 'Inside / Details' : `Page ${currentImages.length + 1}`;
        return {
          ...prev,
          printedCard: {
            ...currentCard,
            enabled: currentCard.enabled !== false,
            images: [...currentImages, { id: `card_${Date.now()}`, url, label: defaultLabel }]
          }
        };
      });
    }
    e.target.value = '';
  };

  const handlePrintedCardLabel = (index, label) => {
    const currentCard = config.printedCard || {};
    const nextImages = [...(currentCard.images || [])];
    nextImages[index] = { ...nextImages[index], label };
    setConfig({ ...config, printedCard: { ...currentCard, images: nextImages } });
  };

  const deletePrintedCardImage = (index) => {
    const currentCard = config.printedCard || {};
    const nextImages = (currentCard.images || []).filter((_, idx) => idx !== index);
    setConfig({ ...config, printedCard: { ...currentCard, images: nextImages } });
  };

  const fetchRsvps = useCallback(async () => {
    if (!authToken) return;
    setRsvpLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/rsvps?slug=${encodeURIComponent(slug)}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (res.status === 401) {
        handleLogout('Session expired. Please log in again.');
        return;
      }
      const data = await res.json();
      if (data?.success && Array.isArray(data.rsvps)) {
        setRsvps(data.rsvps);
      }
    } catch {
      // Ignore offline fetch
    } finally {
      setRsvpLoading(false);
    }
  }, [authToken, slug]);

  useEffect(() => {
    if (!isAuthenticated || activeTab !== 'guests' || !authToken) return;
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/rsvps?slug=${encodeURIComponent(slug)}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    })
      .then((res) => {
        if (res.status === 401) {
          if (!cancelled) handleLogout('Session expired. Please log in again.');
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data?.success && Array.isArray(data.rsvps)) {
          setRsvps(data.rsvps);
        }
      })
      .catch(() => {
        // Ignore offline fetch
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, activeTab, authToken, slug]);

  const baseShareUrl = `${window.location.origin}${window.location.pathname}${slug !== 'default' ? `?card=${encodeURIComponent(slug)}` : ''}`;
  const vipShareUrl = vipGuestName.trim()
    ? `${baseShareUrl}${baseShareUrl.includes('?') ? '&' : '?'}to=${encodeURIComponent(vipGuestName.trim())}`
    : baseShareUrl;

  useEffect(() => {
    if (!isAuthenticated || activeTab !== 'guests') return;
    QRCode.toDataURL(vipShareUrl, {
      width: 320,
      margin: 2,
      color: { dark: '#1c1917', light: '#fefdf6' }
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [isAuthenticated, activeTab, vipShareUrl]);

  const deleteRsvpEntry = async (id) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/rsvps/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (res.ok) {
        setRsvps((prev) => prev.filter((r) => r._id !== id));
        showToast('Guest entry removed.', 'info');
      }
    } catch {
      showToast('Failed to remove guest entry.', 'error');
    }
  };

  const exportRsvpsCsv = () => {
    const header = ['Name', 'Phone', 'Attendance', 'Guests', 'Message', 'Submitted At'];
    const escapeCsv = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = rsvps.map((r) => [
      escapeCsv(r.name),
      escapeCsv(r.phone || r.email),
      escapeCsv(r.attendance),
      r.guests ?? 0,
      escapeCsv(r.message),
      escapeCsv(r.createdAt)
    ]);
    const csv = [header.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wedding_guest_rsvps.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleEventChange = (index, field, value) => {
    const updatedEvents = [...config.events];
    updatedEvents[index] = { ...updatedEvents[index], [field]: value };
    setConfig({ ...config, events: updatedEvents });
  };

  const addEvent = () => {
    const newEvent = {
      id: `event_${Date.now()}`,
      title: 'New Ceremony',
      time: '12:00 PM',
      date: 'July 04, 2026',
      desc: 'Short description of the ceremony.',
      venue: 'Venue Name, City',
      mapUrl: 'https://maps.google.com'
    };
    setConfig({ ...config, events: [...config.events, newEvent] });
    showToast('New event added!', 'success');
  };

  const deleteEvent = (index) => {
    const updatedEvents = config.events.filter((_, idx) => idx !== index);
    setConfig({ ...config, events: updatedEvents });
    showToast('Event removed!', 'warning');
  };

  const handleSaveToDisk = async () => {
    setLoading(true);
    try {
      const slugParam = slug !== 'default' ? `?slug=${encodeURIComponent(slug)}` : '';
      const response = await fetch(`${API_BASE_URL}/api/save-config${slugParam}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify(config)
      });
      const result = await response.json();
      if (response.status === 401) {
        handleLogout('Session expired. Please log in again.');
        return;
      }
      if (result.success) {
        hasEditedRef.current = false;
        onSaveConfig(config); // Update parent state & LocalStorage
        showToast('Configuration saved successfully!', 'success');
      } else {
        throw new Error(result.error || 'Failed to save config');
      }
    } catch (error) {
      console.error(error);
      // Fallback: Save to LocalStorage only
      onSaveConfig(config);
      showToast(`Warning: Saved to browser storage only (Server API unavailable). Download JSON config to save permanently.`, 'warning');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadConfig = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'weddingConfig.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Configuration JSON downloaded successfully!', 'success');
  };

  const handleResetToDefault = () => {
    if (window.confirm('Are you sure you want to reset all modifications to the initial code defaults?')) {
      hasEditedRef.current = false;
      setConfigState(JSON.parse(JSON.stringify(initialConfig)));
      showToast('Reverted modifications to default settings.', 'info');
    }
  };

  const navigateToCard = () => {
    // Save current config to localStorage temporarily so they can preview it
    localStorage.setItem('wedding_invitation_config_preview', JSON.stringify(config));
    window.location.hash = ''; // Go back to wedding invitation main screen
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-200 flex flex-col justify-center items-center py-12 px-6 font-sans relative overflow-hidden select-none">
        {/* Blurry wedding background image layer */}
        <div className="absolute inset-0 bg-[url('/wedding_envelope_bg.png')] bg-cover bg-center bg-no-repeat blur-[4px] scale-102 opacity-25 -z-10" />
        <div className="absolute inset-0 bg-stone-950/80 -z-10" />

        {/* Dynamic decorative floating particles */}
        <div className="absolute top-10 left-10 w-48 h-48 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-48 h-48 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Login Container Box */}
        <div className="relative w-full max-w-md p-8 md:p-10 rounded-2xl border border-gold-800/20 bg-stone-900/60 backdrop-blur-md shadow-2xl shadow-black/80 text-center animate-scale-in">
          {/* Decorative Corner Brackets */}
          <div className="absolute top-3 left-3 w-6 h-6 border-t border-l border-gold-500/30" />
          <div className="absolute top-3 right-3 w-6 h-6 border-t border-r border-gold-500/30" />
          <div className="absolute bottom-3 left-3 w-6 h-6 border-b border-l border-gold-500/30" />
          <div className="absolute bottom-3 right-3 w-6 h-6 border-b border-r border-gold-500/30" />

          {/* Golden Key/Lock Icon */}
          <div className="flex justify-center mb-6">
            <div className="p-4 border rounded-full bg-stone-950 border-gold-600/30 text-gold-400 shadow-[0_0_15px_rgba(197,168,80,0.1)]">
              <svg className="w-8 h-8 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>
          </div>

          <h2 className="text-2xl font-serif tracking-[2px] gold-text-gradient font-bold uppercase mb-2">
            Admin Authentication
          </h2>
          <p className="text-[10px] uppercase tracking-[3px] text-stone-400 mb-8 font-medium">
            Protected Wedding Card Portal
          </p>

          <form onSubmit={handleLoginSubmit} className="space-y-6 text-left">
            <div className="space-y-2">
              <label className="block text-[10px] font-sans tracking-[1.5px] uppercase text-gold-500/80 font-bold">
                Username
              </label>
              <input
                type="text"
                required
                value={inputUser}
                onChange={(e) => setInputUser(e.target.value)}
                className="w-full border rounded-lg py-3 px-4 font-sans text-sm transition-all duration-300 focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100 placeholder-stone-750 focus:ring-1 focus:ring-gold-500"
                placeholder="Enter admin username"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-sans tracking-[1.5px] uppercase text-gold-500/80 font-bold">
                Password
              </label>
              <input
                type="password"
                required
                value={inputPass}
                onChange={(e) => setInputPass(e.target.value)}
                className="w-full border rounded-lg py-3 px-4 font-sans text-sm transition-all duration-300 focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100 placeholder-stone-750 focus:ring-1 focus:ring-gold-500"
                placeholder="Enter password"
              />
            </div>

            {loginError && (
              <div className="text-red-400 text-xs font-sans tracking-[0.5px] font-semibold text-center bg-red-950/20 border border-red-900/30 py-2 px-3 rounded-lg animate-shake">
                ❌ {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full relative group overflow-hidden bg-gradient-to-r from-gold-600 via-gold-500 to-gold-700 hover:from-gold-500 hover:to-gold-600 disabled:opacity-60 text-stone-950 font-bold py-3.5 px-6 rounded-lg text-xs font-sans tracking-[2px] uppercase shadow-[0_4px_15px_rgba(197,168,80,0.2)] hover:shadow-[0_4px_25px_rgba(197,168,80,0.4)] active:scale-98 transition-all duration-300 flex items-center justify-center cursor-pointer"
            >
              {authLoading ? 'Verifying...' : 'Access Dashboard'}
            </button>
          </form>

          <button
            onClick={() => window.location.hash = ''}
            className="mt-6 text-[10px] font-sans text-stone-500 hover:text-gold-500 tracking-[1px] uppercase transition-colors"
          >
            ← Return to Invitation Card
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-200 py-10 px-4 md:px-8 font-sans selection:bg-gold-500 selection:text-stone-950 relative">
      {/* Decorative Traditional Borders on top */}
      <div className="max-w-6xl mx-auto flex justify-between items-center mb-8 border-b border-gold-800/20 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif tracking-[2px] gold-text-gradient font-bold uppercase">
            Wedding Card Admin
          </h1>
          <p className="text-[10px] uppercase tracking-[3px] text-stone-400 mt-1">
            Customize Invitation Details & Asset Links
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              const nextMode = config.colorMode === 'light' ? 'dark' : 'light';
              handleTextChange('colorMode', nextMode);
              showToast(
                nextMode === 'light'
                  ? 'Invitation theme set to Light Mode (Ivory & Gold). Click Save to persist!'
                  : 'Invitation theme set to Dark Mode (Royal Obsidian). Click Save to persist!',
                'info'
              );
            }}
            className={`px-3.5 py-2 text-xs font-sans tracking-[1px] border rounded-lg transition cursor-pointer flex items-center space-x-1.5 ${config.colorMode === 'light'
              ? 'border-amber-400/50 bg-amber-50 text-amber-950 hover:bg-amber-100 font-semibold'
              : 'border-gold-500/35 bg-stone-900/80 text-gold-200 hover:border-gold-400'
              }`}
            title="Toggle Invitation Website between Dark and Light theme"
          >
            <span>{config.colorMode === 'light' ? '☀️ Light Theme' : '🌙 Dark Theme'}</span>
          </button>
          <button
            onClick={navigateToCard}
            className="px-4 py-2 text-xs font-sans tracking-[1px] border border-gold-500/30 rounded-lg hover:border-gold-500 hover:text-gold-200 transition bg-stone-900/60 cursor-pointer flex items-center space-x-1.5"
          >
            <span>👁️ Live Preview</span>
          </button>
          <button
            onClick={() => handleLogout()}
            className="px-4 py-2 text-xs font-sans tracking-[1px] border border-red-900/40 text-red-300 rounded-lg hover:border-red-500 hover:bg-red-500/10 transition bg-stone-900/60 cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">

        {/* Sidebar tabs */}
        <div className="lg:col-span-1 space-y-2">
          {[
            { id: 'couple', label: 'Bride & Groom Profile', icon: '💑' },
            { id: 'story', label: 'Pre-Wedding Photos', icon: '📸' },
            { id: 'printed', label: 'Printed Hardcopy Card', icon: '💌' },
            { id: 'dates', label: 'Dates & Timer', icon: '📅' },
            { id: 'events', label: 'Events Schedule', icon: '🗺️' },
            { id: 'media', label: 'Themes, Media & Style', icon: '✨' },
            { id: 'text', label: 'Invitations & Guide', icon: '📜' },
            { id: 'guests', label: 'Guests, RSVPs & QR', icon: '🎟️' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full text-left p-3.5 rounded-xl border font-sans text-sm tracking-[0.5px] transition duration-300 flex items-center space-x-3 cursor-pointer ${activeTab === tab.id
                ? 'bg-gradient-to-r from-gold-600/20 to-gold-500/10 border-gold-500 text-gold-200 shadow-[0_0_15px_rgba(197,168,80,0.1)]'
                : 'bg-stone-900/40 border-stone-800/30 hover:border-gold-800/40 hover:bg-stone-900/60 text-stone-400'
                }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}

          {/* Quick Info Block */}
          <div className="mt-8 border border-gold-900/20 rounded-xl p-4 bg-stone-950/40 text-[11px] leading-relaxed text-stone-500 font-medium">
            <span className="font-semibold text-gold-500 block mb-1">PRO-TIP:</span>
            In development, clicking "Save to Disk" overwrites <code className="text-stone-400">weddingConfig.json</code> on your machine automatically, making it ready to build & deploy immediately.
          </div>
        </div>

        {/* Form area */}
        <div className="lg:col-span-3">
          <div className="bg-stone-900/60 border border-gold-800/20 rounded-2xl p-6 md:p-8 backdrop-blur-md shadow-2xl relative">

            {/* Form tab title */}
            <div className="mb-6 border-b border-stone-850 pb-4">
              <h2 className="text-xl font-serif tracking-[1px] text-gold-200 font-bold uppercase">
                {activeTab === 'couple' && 'Bride & Groom Profile'}
                {activeTab === 'story' && 'Pre-Wedding Photo Gallery'}
                {activeTab === 'printed' && 'Printed Hardcopy Invitation Card'}
                {activeTab === 'dates' && 'Dates & Reveal Timer'}
                {activeTab === 'events' && 'Ceremony Timelines'}
                {activeTab === 'media' && 'Theme Presets, Media & Styling'}
                {activeTab === 'text' && 'Invitation Copy & Guest Guide'}
                {activeTab === 'guests' && 'Guest RSVPs, VIP Links & QR Code'}
              </h2>
            </div>

            {/* TAB CONTENT: Couple Profile */}
            {activeTab === 'couple' && (
              <div className="space-y-8 animate-fade-in">
                {/* Invitation Side / Name Display Order */}
                <div className="border border-gold-900/20 p-5 rounded-xl bg-stone-950/30 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <label className="block text-xs text-stone-300 font-semibold uppercase tracking-wider">
                      Invitation Side (Name Display Order)
                    </label>
                    <span className="text-[11px] text-stone-400">
                      Controls which name &amp; family appears first across the lock screen, cover, profile, and letter
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {[
                      {
                        value: 'bride',
                        title: "Bride's Side (Bride First)",
                        preview: `${config.bride.firstName || 'Bride'} & ${config.groom.firstName || 'Groom'}`,
                      },
                      {
                        value: 'groom',
                        title: "Groom's Side (Groom First)",
                        preview: `${config.groom.firstName || 'Groom'} & ${config.bride.firstName || 'Bride'}`,
                      },
                    ].map((option) => {
                      const isSelected = (config.nameOrder || 'bride') === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => handleTextChange('nameOrder', option.value)}
                          className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                            isSelected
                              ? 'border-gold-500 bg-gold-500/10 shadow-[0_0_20px_rgba(197,168,80,0.12)]'
                              : 'border-gold-800/25 bg-stone-950/50 hover:border-gold-600/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-semibold uppercase tracking-wider ${isSelected ? 'text-gold-300' : 'text-stone-300'}`}>
                              {option.title}
                            </span>
                            <span
                              className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                isSelected ? 'border-gold-400 bg-gold-400' : 'border-stone-600'
                              }`}
                            >
                              {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-stone-950" />}
                            </span>
                          </div>
                          <p className="mt-1.5 font-serif text-base text-gold-100">{option.preview}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Bride Section */}
                  <div className="space-y-4 border border-gold-900/10 p-5 rounded-xl bg-stone-950/20">
                    <span className="text-[10px] tracking-[2px] text-gold-500 uppercase font-bold block mb-1">Bride's Details</span>
                    <div className="space-y-3">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">First Name</label>
                      <input
                        type="text"
                        value={config.bride.firstName}
                        onChange={(e) => handleTextChange('bride.firstName', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="First Name (e.g. Lipsa)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Full Name</label>
                      <input
                        type="text"
                        value={config.bride.fullName}
                        onChange={(e) => handleTextChange('bride.fullName', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Full Name (e.g. Lipsa Mohanty)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Nickname / Pet Name</label>
                      <input
                        type="text"
                        value={config.bride.nickname}
                        onChange={(e) => handleTextChange('bride.nickname', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Nickname (e.g. Mama)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Parents' Names</label>
                      <input
                        type="text"
                        value={config.bride.parentNames}
                        onChange={(e) => handleTextChange('bride.parentNames', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Parents (e.g. Mrs. Shantilata & Mr. Abhimanyu Barik)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Relation Description (e.g. Only daughter)</label>
                      <input
                        type="text"
                        value={config.bride.relation || ''}
                        onChange={(e) => handleTextChange('bride.relation', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Relation (e.g. Only daughter / Elder daughter)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Place / Location of Bride's Party</label>
                      <input
                        type="text"
                        value={config.bride.location || config.bride.grandparentNames || ''}
                        onChange={(e) => {
                          handleTextChange('bride.location', e.target.value);
                          handleTextChange('bride.grandparentNames', '');
                        }}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Location (e.g. Pubusahi, Khordha)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Bride Portrait Image</label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'bride.image')}
                          className="hidden"
                          id="bride-img-upload"
                        />
                        <label
                          htmlFor="bride-img-upload"
                          className="px-4 py-2 border border-dashed rounded-lg text-xs font-sans hover:border-gold-500 hover:text-gold-200 transition bg-stone-950/60 cursor-pointer block border-gold-800/30 text-stone-400"
                        >
                          {uploadProgress['bride.image'] === 'uploading' ? 'Uploading...' : 'Choose Image'}
                        </label>
                        {config.bride.image ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-12 h-12 rounded overflow-hidden border border-gold-800/20 bg-stone-950">
                              <img src={config.bride.image} className="w-full h-full object-cover" alt="bride preview" />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTextChange('bride.image', '')}
                              className="px-2 py-1 text-[9px] font-sans tracking-[0.5px] uppercase font-bold text-red-400 hover:text-red-300 border border-red-900/30 rounded bg-red-950/20 hover:bg-red-900/20 transition cursor-pointer"
                              title="Remove custom image and use default"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-stone-500 italic">Using default asset</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Groom Section */}
                  <div className="space-y-4 border border-gold-900/10 p-5 rounded-xl bg-stone-950/20">
                    <span className="text-[10px] tracking-[2px] text-gold-500 uppercase font-bold block mb-1">Groom's Details</span>
                    <div className="space-y-3">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">First Name</label>
                      <input
                        type="text"
                        value={config.groom.firstName}
                        onChange={(e) => handleTextChange('groom.firstName', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="First Name (e.g. Aditya)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Full Name</label>
                      <input
                        type="text"
                        value={config.groom.fullName}
                        onChange={(e) => handleTextChange('groom.fullName', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Full Name (e.g. Aditya Narayan Sahoo)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Nickname / Pet Name</label>
                      <input
                        type="text"
                        value={config.groom.nickname}
                        onChange={(e) => handleTextChange('groom.nickname', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Nickname (e.g. Tiki)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Parents' Names</label>
                      <input
                        type="text"
                        value={config.groom.parentNames}
                        onChange={(e) => handleTextChange('groom.parentNames', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Parents (e.g. Mrs. Minati Bara Behera & Mr. Dhirendra Behera)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Relation Description (e.g. Middle son)</label>
                      <input
                        type="text"
                        value={config.groom.relation || ''}
                        onChange={(e) => handleTextChange('groom.relation', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Relation (e.g. Middle son / Only son / Younger son)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Place / Location of Groom's Party</label>
                      <input
                        type="text"
                        value={config.groom.location || config.groom.grandparentNames || ''}
                        onChange={(e) => {
                          handleTextChange('groom.location', e.target.value);
                          handleTextChange('groom.grandparentNames', '');
                        }}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Location (e.g. Pubusahi, Khordha)"
                      />
                    </div>
                    <div className="space-y-3 mt-4">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Groom Portrait Image</label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'groom.image')}
                          className="hidden"
                          id="groom-img-upload"
                        />
                        <label
                          htmlFor="groom-img-upload"
                          className="px-4 py-2 border border-dashed rounded-lg text-xs font-sans hover:border-gold-500 hover:text-gold-200 transition bg-stone-950/60 cursor-pointer block border-gold-800/30 text-stone-400"
                        >
                          {uploadProgress['groom.image'] === 'uploading' ? 'Uploading...' : 'Choose Image'}
                        </label>
                        {config.groom.image ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-12 h-12 rounded overflow-hidden border border-gold-800/20 bg-stone-950">
                              <img src={config.groom.image} className="w-full h-full object-cover" alt="groom preview" />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleTextChange('groom.image', '')}
                              className="px-2 py-1 text-[9px] font-sans tracking-[0.5px] uppercase font-bold text-red-400 hover:text-red-300 border border-red-900/30 rounded bg-red-950/20 hover:bg-red-900/20 transition cursor-pointer"
                              title="Remove custom image and use default"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-stone-500 italic">Using default asset</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Portrait Filter Toggle */}
                  <div className="border border-gold-900/10 p-5 rounded-xl bg-stone-950/20 mt-4 space-y-3">
                    <label className="block text-xs text-stone-400 font-semibold uppercase">Profile Images Style</label>
                    <select
                      value={config.coupleImageGrayscale === false ? 'color' : 'grayscale'}
                      onChange={(e) => handleTextChange('coupleImageGrayscale', e.target.value === 'grayscale')}
                      className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                    >
                      <option value="grayscale">Classic Black & White (Grayscale)</option>
                      <option value="color">Full Color (Colorful)</option>
                    </select>
                    <span className="text-[10px] text-stone-500 block leading-relaxed">
                      Choose whether the bride and groom profile portraits should be displayed in colorful or classic black & white (grayscale).
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Pre-Wedding Photo Gallery */}
            {activeTab === 'story' && (
              <div className="space-y-6 animate-fade-in">
                <div className="space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="galleryEnabled"
                        checked={config.galleryEnabled !== false}
                        onChange={(e) => handleTextChange('galleryEnabled', e.target.checked)}
                        className="accent-gold-500 h-4 w-4 cursor-pointer"
                      />
                      <label htmlFor="galleryEnabled" className="text-xs text-gold-400 font-bold uppercase tracking-[1.5px] cursor-pointer">
                        Show Pre-Wedding Photo Carousel
                      </label>
                    </div>
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleGalleryUpload}
                        className="hidden"
                        id="gallery-photo-upload"
                      />
                      <label
                        htmlFor="gallery-photo-upload"
                        className="px-3.5 py-1.5 border border-dashed border-gold-500/50 rounded-lg text-xs font-sans hover:border-gold-400 hover:text-gold-200 transition bg-stone-950/60 cursor-pointer text-gold-400 inline-block"
                      >
                        {uploadProgress.gallery === 'uploading' ? 'Uploading...' : '+ Upload Photo'}
                      </label>
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-400">
                    Photos automatically glide in a smooth left-to-right carousel on phones and laptops. Remember to click <strong className="text-gold-300">Save Changes to Disk</strong> after uploading so guests on all devices see your photos.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {(config.gallery || []).map((photo, idx) => (
                      <div key={photo.id || idx} className="rounded-xl border border-gold-800/25 bg-stone-950/40 p-3 space-y-2.5">
                        <div className="aspect-[4/5] rounded-lg overflow-hidden bg-stone-900 relative">
                          <img src={photo.url} alt={photo.caption || 'Gallery'} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => deleteGalleryPhoto(idx)}
                            className="absolute top-2 right-2 px-2 py-1 text-[10px] rounded bg-stone-950/80 text-red-300 border border-red-800/50 hover:bg-red-600 hover:text-white cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                        <input
                          type="text"
                          value={photo.caption || ''}
                          onChange={(e) => handleGalleryCaption(idx, e.target.value)}
                          className="w-full border rounded-lg py-1.5 px-2.5 text-xs bg-stone-950 border-gold-800/30 text-gold-100 focus:outline-none focus:border-gold-500"
                          placeholder="Photo caption..."
                        />
                      </div>
                    ))}
                  </div>
                  {(!config.gallery || config.gallery.length === 0) && (
                    <p className="text-xs text-stone-500 italic">No gallery photos uploaded yet. Upload photos to display the Polaroid gallery &amp; lightbox.</p>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: Dates & Countdown */}
            {activeTab === 'dates' && (
              <div className="space-y-6 animate-fade-in max-w-2xl">
                <div className="space-y-4">
                  <h3 className="text-xs text-gold-500 font-bold uppercase tracking-[2px] mb-4">Wedding Target Timer & Reveal</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Wedding Target Date-Time (for countdown)</label>
                      <input
                        type="datetime-local"
                        value={config.weddingDate.substring(0, 16)}
                        onChange={(e) => handleTextChange('weddingDate', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                      />
                      <span className="text-[10px] text-stone-500 block">Must be ISO format, e.g. 2026-07-04T17:00:00</span>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Tithi / Astrology Detail</label>
                      <input
                        type="text"
                        value={config.tithi}
                        onChange={(e) => handleTextChange('tithi', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Ashaadha Shukla Navami Tithi"
                      />
                    </div>
                  </div>

                  <div className="border border-gold-900/10 p-5 rounded-xl bg-stone-950/20 space-y-4 mt-6">
                    <span className="text-[10px] tracking-[2px] text-gold-500 uppercase font-bold block mb-1">Scratch Card Calendar Display</span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="block text-xs text-stone-400 font-semibold uppercase">Month Card Value</label>
                        <input
                          type="text"
                          value={config.formattedMonth}
                          onChange={(e) => handleTextChange('formattedMonth', e.target.value)}
                          className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100 font-serif"
                          placeholder="JULY"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-xs text-stone-400 font-semibold uppercase">Day Card Value</label>
                        <input
                          type="text"
                          value={config.formattedDay}
                          onChange={(e) => handleTextChange('formattedDay', e.target.value)}
                          className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100 font-serif"
                          placeholder="04"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-xs text-stone-400 font-semibold uppercase">Year Card Value</label>
                        <input
                          type="text"
                          value={config.formattedYear}
                          onChange={(e) => handleTextChange('formattedYear', e.target.value)}
                          className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100 font-serif"
                          placeholder="2026"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Events Schedule */}
            {activeTab === 'events' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xs text-gold-500 font-bold uppercase tracking-[2px]">Wedding Ceremonies List</h3>
                  <button
                    onClick={addEvent}
                    className="px-3 py-1.5 border border-gold-500/50 rounded-lg text-xs font-sans hover:bg-gold-500 hover:text-stone-950 hover:border-gold-500 transition cursor-pointer text-gold-400"
                  >
                    + Add Ceremony Event
                  </button>
                </div>

                <div className="space-y-6">
                  {config.events.map((event, idx) => (
                    <div
                      key={event.id || idx}
                      className="border border-gold-800/20 rounded-xl p-5 bg-stone-950/20 relative group transition-all duration-300 hover:border-gold-500/30"
                    >
                      <button
                        onClick={() => deleteEvent(idx)}
                        className="absolute top-4 right-4 text-stone-500 hover:text-red-400 hover:scale-110 transition p-1 cursor-pointer text-xs"
                        title="Delete Event"
                      >
                        🗑️ Remove
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                        <div className="space-y-2">
                          <label className="block text-xs text-stone-400 font-semibold uppercase">Ceremony Title</label>
                          <input
                            type="text"
                            value={event.title}
                            onChange={(e) => handleEventChange(idx, 'title', e.target.value)}
                            className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                            placeholder="e.g. Haldi Ceremony"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-xs text-stone-400 font-semibold uppercase">Date Text</label>
                          <input
                            type="text"
                            value={event.date}
                            onChange={(e) => handleEventChange(idx, 'date', e.target.value)}
                            className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                            placeholder="e.g. July 03, 2026"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-xs text-stone-400 font-semibold uppercase">Time Text</label>
                          <input
                            type="text"
                            value={event.time}
                            onChange={(e) => handleEventChange(idx, 'time', e.target.value)}
                            className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                            placeholder="e.g. 10:00 AM"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="block text-xs text-stone-400 font-semibold uppercase">Venue Address Description</label>
                          <input
                            type="text"
                            value={event.venue}
                            onChange={(e) => handleEventChange(idx, 'venue', e.target.value)}
                            className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                            placeholder="e.g. Grand Palace, Udaipur"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="block text-xs text-stone-400 font-semibold uppercase">Google Maps URL</label>
                          <input
                            type="text"
                            value={event.mapUrl}
                            onChange={(e) => handleEventChange(idx, 'mapUrl', e.target.value)}
                            className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                            placeholder="https://maps.google.com/..."
                          />
                        </div>
                      </div>

                      <div className="space-y-2 mt-4">
                        <label className="block text-xs text-stone-400 font-semibold uppercase">Brief Ceremony Description</label>
                        <textarea
                          value={event.desc}
                          onChange={(e) => handleEventChange(idx, 'desc', e.target.value)}
                          rows="2"
                          className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100 resize-none"
                          placeholder="Details about the ritual..."
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: Media & Styling */}
            {activeTab === 'media' && (
              <div className="space-y-6 animate-fade-in max-w-2xl">
                <div className="space-y-4">
                  <h3 className="text-xs text-gold-500 font-bold uppercase tracking-[2px] mb-4">1-Click Theme Presets &amp; Atmosphere</h3>

                  {/* Dark / Light Mode Toggle */}
                  <div className="border border-gold-900/15 p-5 rounded-xl bg-stone-950/20 space-y-3">
                    <label className="block text-xs text-stone-400 font-semibold uppercase">Website Appearance (Dark / Light)</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleTextChange('colorMode', 'dark')}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center space-x-3 ${config.colorMode !== 'light'
                          ? 'border-gold-400 bg-gold-500/10 text-gold-100'
                          : 'border-gold-900/20 bg-stone-950/50 text-stone-300 hover:border-gold-600/40'
                          }`}
                      >
                        <span className="w-7 h-7 rounded-full bg-stone-950 border border-gold-500/40 flex items-center justify-center text-sm">🌙</span>
                        <div>
                          <div className="text-xs font-bold">Dark Royal</div>
                          <div className="text-[10px] text-stone-400">Obsidian &amp; Gold</div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTextChange('colorMode', 'light')}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center space-x-3 ${config.colorMode === 'light'
                          ? 'border-gold-400 bg-gold-500/10 text-gold-100'
                          : 'border-gold-900/20 bg-stone-950/50 text-stone-300 hover:border-gold-600/40'
                          }`}
                      >
                        <span className="w-7 h-7 rounded-full bg-[#faf4e8] border border-amber-500/40 flex items-center justify-center text-sm">☀️</span>
                        <div>
                          <div className="text-xs font-bold">Light Ivory</div>
                          <div className="text-[10px] text-stone-400">Cream &amp; Antique Gold</div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Couple Name Font Theme */}
                  <div className="border border-gold-900/15 p-5 rounded-xl bg-stone-950/20 space-y-3">
                    <div>
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Couple Name Font Style</label>
                      <p className="text-[11px] text-stone-400 mt-1">
                        Choose a typography style for the couple&apos;s display names on the lock screen &amp; cover page (switch from Great Vibes if capital letters like &ldquo;A&rdquo; look too small).
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {Object.values(NAME_FONT_PRESETS).map((font) => {
                        const isSelected = (config.nameFont || 'great-vibes') === font.id;
                        const ordered = getOrderedCouple(config);
                        const previewText = `${ordered.first?.firstName || 'Aditya'} & ${ordered.second?.firstName || 'Lipsa'}`;
                        return (
                          <button
                            key={font.id}
                            type="button"
                            onClick={() => handleTextChange('nameFont', font.id)}
                            className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                              isSelected
                                ? 'border-gold-400 bg-gold-500/10 text-gold-100'
                                : 'border-gold-900/20 bg-stone-950/50 text-stone-300 hover:border-gold-600/40'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-300">
                                {font.label}
                              </span>
                            </div>
                            <p
                              className="text-2xl text-gold-100 mt-1.5 leading-snug truncate"
                              style={{
                                fontFamily: font.fontFamily,
                                fontStyle: font.fontStyle,
                                textTransform: font.textTransform,
                                letterSpacing: font.letterSpacing,
                              }}
                            >
                              {previewText}
                            </p>
                            <span className="text-[10px] text-stone-400 block mt-0.5">{font.description}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Page Section Display Order */}
                  <div className="border border-gold-900/15 p-5 rounded-xl bg-stone-950/20 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <label className="block text-xs text-stone-400 font-semibold uppercase">
                          Page Section Order (After Cover Page)
                        </label>
                        <p className="text-[11px] text-stone-400 mt-0.5">
                          Control which section appears first, second, etc. right after the landing cover page.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTextChange('sectionOrder', DEFAULT_SECTION_ORDER)}
                        className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold border border-gold-700/40 rounded-lg text-gold-300 hover:border-gold-400 cursor-pointer"
                      >
                        Reset Order
                      </button>
                    </div>
                    <div className="space-y-2">
                      {resolveSectionOrder(config.sectionOrder).map((sectionId, idx, list) => {
                        const meta = SECTION_DEFINITIONS.find((s) => s.id === sectionId);
                        if (!meta) return null;
                        return (
                          <div
                            key={sectionId}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-gold-900/20 bg-stone-950/50"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="w-6 h-6 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-300 text-xs font-bold flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-gold-100 truncate">{meta.label}</div>
                                <div className="text-[10px] text-stone-400 truncate">{meta.desc}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveSectionOrder(idx, -1)}
                                className="px-2 py-1 text-xs rounded border border-gold-800/40 bg-stone-900 text-gold-200 hover:border-gold-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                title="Move Up"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={idx === list.length - 1}
                                onClick={() => moveSectionOrder(idx, 1)}
                                className="px-2 py-1 text-xs rounded border border-gold-800/40 bg-stone-900 text-gold-200 hover:border-gold-400 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                title="Move Down"
                              >
                                ↓
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Theme Presets */}
                  <div className="border border-gold-900/10 p-5 rounded-xl bg-stone-950/20 space-y-4">
                    <label className="block text-xs text-stone-400 font-semibold uppercase">Luxury Theme Preset</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {Object.values(THEME_PRESETS).map((preset) => {
                        const isSelected = (config.themePreset || 'royal-gold') === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              setConfig((prev) => ({
                                ...prev,
                                themePreset: preset.id,
                                customBgCss: '',
                                customBgColor: ''
                              }))
                            }
                            className={`flex items-center space-x-3 p-3 rounded-xl border text-left transition cursor-pointer ${isSelected
                              ? 'border-gold-400 bg-gold-500/10 text-gold-100'
                              : 'border-gold-900/20 bg-stone-950/50 text-stone-300 hover:border-gold-600/40'
                              }`}
                          >
                            <span
                              className="w-7 h-7 rounded-full border border-white/20 shrink-0"
                              style={{ background: preset.swatch }}
                            />
                            <span className="text-xs font-semibold">{preset.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div>
                        <label className="block text-[10px] text-stone-400 font-semibold uppercase mb-1.5">
                          Floating Ambient Particles
                        </label>
                        <select
                          value={config.ambientParticles || 'both'}
                          onChange={(e) => handleTextChange('ambientParticles', e.target.value)}
                          className="w-full border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100 focus:outline-none focus:border-gold-500"
                        >
                          <option value="both">Gold Embers + Rose &amp; Jasmine Petals</option>
                          <option value="embers">Gold Embers Only</option>
                          <option value="petals">Rose &amp; Jasmine Petals Only</option>
                          <option value="none">None</option>
                        </select>
                      </div>
                      <div className="flex items-end pb-2">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={config.showToran !== false}
                            onChange={(e) => handleTextChange('showToran', e.target.checked)}
                            className="accent-gold-500 h-4 w-4 cursor-pointer"
                          />
                          <span className="text-xs text-stone-300">Show Hanging Marigold Garland (Envelope)</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  <h3 className="text-xs text-gold-500 font-bold uppercase tracking-[2px] pt-2">Backgrounds &amp; Music</h3>

                  {/* BG Image */}
                  <div className="border border-gold-900/10 p-5 rounded-xl bg-stone-950/20 space-y-4">
                    <label className="block text-xs text-stone-400 font-semibold uppercase">Global Wedding Background Image</label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'bgImage')}
                        className="hidden"
                        id="bg-img-upload"
                      />
                      <label
                        htmlFor="bg-img-upload"
                        className="px-4 py-2 border border-dashed rounded-lg text-xs font-sans hover:border-gold-500 hover:text-gold-200 transition bg-stone-950/60 cursor-pointer block border-gold-800/30 text-stone-400"
                      >
                        {uploadProgress['bgImage'] === 'uploading' ? 'Uploading...' : 'Choose Background'}
                      </label>
                      {config.bgImage ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-12 h-12 rounded overflow-hidden border border-gold-800/20 bg-stone-950">
                            <img src={config.bgImage} className="w-full h-full object-cover" alt="bg preview" />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleTextChange('bgImage', '')}
                            className="px-2 py-1 text-[9px] font-sans tracking-[0.5px] uppercase font-bold text-red-400 hover:text-red-300 border border-red-900/30 rounded bg-red-950/20 hover:bg-red-900/20 transition cursor-pointer"
                            title="Remove custom image and use default"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-stone-500 italic">Using default asset</span>
                      )}
                    </div>
                  </div>

                  {/* Envelope Background Image */}
                  <div className="border border-gold-900/10 p-5 rounded-xl bg-stone-950/20 space-y-4">
                    <label className="block text-xs text-stone-400 font-semibold uppercase">Envelope Page Background Image</label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'envelopeBg')}
                        className="hidden"
                        id="envelope-bg-img-upload"
                      />
                      <label
                        htmlFor="envelope-bg-img-upload"
                        className="px-4 py-2 border border-dashed rounded-lg text-xs font-sans hover:border-gold-500 hover:text-gold-200 transition bg-stone-950/60 cursor-pointer block border-gold-800/30 text-stone-400"
                      >
                        {uploadProgress['envelopeBg'] === 'uploading' ? 'Uploading...' : 'Choose Envelope Background'}
                      </label>
                      {config.envelopeBg ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-12 h-12 rounded overflow-hidden border border-gold-800/20 bg-stone-950">
                            <img src={config.envelopeBg} className="w-full h-full object-cover" alt="envelope bg preview" />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleTextChange('envelopeBg', '')}
                            className="px-2 py-1 text-[9px] font-sans tracking-[0.5px] uppercase font-bold text-red-400 hover:text-red-300 border border-red-900/30 rounded bg-red-950/20 hover:bg-red-900/20 transition cursor-pointer"
                            title="Remove custom image and use default"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-stone-500 italic">Using default asset</span>
                      )}
                    </div>
                  </div>

                  {/* Custom CSS Background Pattern & Color */}
                  <div className="border border-gold-900/10 p-5 rounded-xl bg-stone-950/20 space-y-4">
                    <label className="block text-xs text-stone-400 font-semibold uppercase">Custom CSS Background Pattern</label>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] text-stone-500 font-bold uppercase mb-1">Background Color (Hex/RGB/HSL)</label>
                        <input
                          type="text"
                          value={config.customBgColor || ''}
                          onChange={(e) => handleTextChange('customBgColor', e.target.value)}
                          className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                          placeholder="e.g. #0a0a0a or rgb(10, 10, 10)"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-stone-500 font-bold uppercase mb-1">Gradient Pattern CSS code (Value of background-image)</label>
                        <textarea
                          value={config.customBgCss || ''}
                          onChange={(e) => handleTextChange('customBgCss', e.target.value)}
                          rows="4"
                          className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100 font-mono resize-none leading-relaxed"
                          placeholder="e.g. repeating-radial-gradient(circle at 50% 40%, rgba(168,85,247,0.18) 0 6px, rgba(168,85,247,0) 6px 22px), radial-gradient(circle at 50% 40%, rgba(59,130,246,0.18), transparent 55%)"
                        />
                        <span className="text-[10px] text-stone-500 block mt-1 leading-relaxed border-t border-stone-850 pt-2">
                          Paste the CSS code for the <code className="text-stone-400">background-image</code> value here. You can copy pattern backgrounds from websites like <a href="https://gradienty.codes" target="_blank" rel="noopener noreferrer" className="text-gold-500 hover:underline">gradienty.codes</a>. Leave empty to fallback to the default blurred image background.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Themesong Music */}
                  <div className="border border-gold-900/10 p-5 rounded-xl bg-stone-950/20 space-y-4">
                    <label className="block text-xs text-stone-400 font-semibold uppercase">Wedding Theme Song (.mp3)</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="music-themesongEnabled"
                        checked={config.music.themesongEnabled !== false}
                        onChange={(e) => handleTextChange('music.themesongEnabled', e.target.checked)}
                        className="accent-gold-500 rounded bg-stone-950 border-gold-800/30 text-gold-500 focus:ring-gold-500 h-4 w-4 cursor-pointer"
                      />
                      <label htmlFor="music-themesongEnabled" className="text-xs text-stone-300 select-none cursor-pointer">
                        Enable Background Music (Theme Song)
                      </label>
                    </div>
                    <div className="flex items-center space-x-4">
                      <input
                        type="file"
                        accept="audio/mp3,audio/*"
                        onChange={(e) => handleFileChange(e, 'music.themesong')}
                        className="hidden"
                        id="themesong-audio-upload"
                      />
                      <label
                        htmlFor="themesong-audio-upload"
                        className="px-4 py-2 border border-dashed rounded-lg text-xs font-sans hover:border-gold-500 hover:text-gold-200 transition bg-stone-950/60 cursor-pointer block border-gold-800/30 text-stone-400"
                      >
                        {uploadProgress['music.themesong'] === 'uploading' ? 'Uploading...' : 'Upload Music'}
                      </label>
                      {config.music.themesong ? (
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] text-gold-400 font-mono max-w-[200px] truncate">{config.music.themesong}</span>
                          <button
                            type="button"
                            onClick={() => handleTextChange('music.themesong', '')}
                            className="px-2 py-1 text-[9px] font-sans tracking-[0.5px] uppercase font-bold text-red-400 hover:text-red-300 border border-red-900/30 rounded bg-red-950/20 hover:bg-red-900/20 transition cursor-pointer"
                            title="Remove custom music and use default"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-stone-500 italic">Using default asset</span>
                      )}
                    </div>
                  </div>

                  {/* Lockscreen Music */}
                  <div className="border border-gold-900/10 p-5 rounded-xl bg-stone-950/20 space-y-4">
                    <label className="block text-xs text-stone-400 font-semibold uppercase">Lockscreen Opening Music (.mp3)</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="music-lockscreenEnabled"
                        checked={config.music.lockscreenEnabled !== false}
                        onChange={(e) => handleTextChange('music.lockscreenEnabled', e.target.checked)}
                        className="accent-gold-500 rounded bg-stone-950 border-gold-800/30 text-gold-500 focus:ring-gold-500 h-4 w-4 cursor-pointer"
                      />
                      <label htmlFor="music-lockscreenEnabled" className="text-xs text-stone-300 select-none cursor-pointer">
                        Enable Lockscreen Opening Music
                      </label>
                    </div>
                    <div className="flex items-center space-x-4">
                      <input
                        type="file"
                        accept="audio/mp3,audio/*"
                        onChange={(e) => handleFileChange(e, 'music.lockscreen')}
                        className="hidden"
                        id="lockscreen-audio-upload"
                      />
                      <label
                        htmlFor="lockscreen-audio-upload"
                        className="px-4 py-2 border border-dashed rounded-lg text-xs font-sans hover:border-gold-500 hover:text-gold-200 transition bg-stone-950/60 cursor-pointer block border-gold-800/30 text-stone-400"
                      >
                        {uploadProgress['music.lockscreen'] === 'uploading' ? 'Uploading...' : 'Upload Music'}
                      </label>
                      {config.music.lockscreen ? (
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] text-gold-400 font-mono max-w-[200px] truncate">{config.music.lockscreen}</span>
                          <button
                            type="button"
                            onClick={() => handleTextChange('music.lockscreen', '')}
                            className="px-2 py-1 text-[9px] font-sans tracking-[0.5px] uppercase font-bold text-red-400 hover:text-red-300 border border-red-900/30 rounded bg-red-950/20 hover:bg-red-900/20 transition cursor-pointer"
                            title="Remove custom music and use default"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-stone-500 italic">Using default asset</span>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* TAB CONTENT: Formal Invitation Text */}
            {activeTab === 'text' && (
              <div className="space-y-6 animate-fade-in max-w-2xl">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-xs text-stone-400 font-semibold uppercase">Main Invitation Statement</label>
                    <textarea
                      value={config.invitationDesc}
                      onChange={(e) => handleTextChange('invitationDesc', e.target.value)}
                      rows="4"
                      className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100 resize-none leading-relaxed"
                      placeholder="Invitation text..."
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Inviter Name (Formal)</label>
                      <input
                        type="text"
                        value={config.inviter}
                        onChange={(e) => handleTextChange('inviter', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Mrs. Sarojini Dei & Mr. Purushottam Barik"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Main Wedding Date Label (Format)</label>
                      <input
                        type="text"
                        value={config.formattedDate}
                        onChange={(e) => handleTextChange('formattedDate', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Friday, July 4, 2026"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 mt-4">
                    <label className="block text-xs text-stone-400 font-semibold uppercase">Browser Page Title</label>
                    <input
                      type="text"
                      value={config.pageTitle}
                      onChange={(e) => handleTextChange('pageTitle', e.target.value)}
                      className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                      placeholder="Lipsa & Aditya - Wedding Invitation"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div className="space-y-2">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Footer Built-With Credit</label>
                      <input
                        type="text"
                        value={config.credit}
                        onChange={(e) => handleTextChange('credit', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Built with Love • Lipsa & Aditya • 2026"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-xs text-stone-400 font-semibold uppercase">Footer Copyright Signature</label>
                      <input
                        type="text"
                        value={config.footerCreditCopy}
                        onChange={(e) => handleTextChange('footerCreditCopy', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="© Soumya2611 X Antigravity •"
                      />
                    </div>
                  </div>

                  {/* Cover & Envelope Copy */}
                  <div className="border border-gold-900/20 p-5 rounded-xl bg-stone-950/20 space-y-4 mt-4">
                    <span className="text-[10px] tracking-[2px] text-gold-500 uppercase font-bold block">Hero Cover &amp; Envelope Copy</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-[10px] text-stone-400 uppercase font-semibold">Hero Top Invocation</label>
                        <input
                          type="text"
                          value={config.cover?.topInvocation ?? 'Shree Ganeshay Namah'}
                          onChange={(e) => handleTextChange('cover.topInvocation', e.target.value)}
                          className="w-full border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100 focus:outline-none focus:border-gold-500"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-[10px] text-stone-400 uppercase font-semibold">Hero Subtitle</label>
                        <input
                          type="text"
                          value={config.cover?.subtitle ?? 'THE WEDDING INVITATION'}
                          onChange={(e) => handleTextChange('cover.subtitle', e.target.value)}
                          className="w-full border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100 focus:outline-none focus:border-gold-500"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-stone-400 uppercase font-semibold">Envelope Quote</label>
                      <input
                        type="text"
                        value={config.envelopeQuote ?? 'We request the honor of your presence to witness and bless our sacred bond of marriage.'}
                        onChange={(e) => handleTextChange('envelopeQuote', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100 focus:outline-none focus:border-gold-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-stone-400 uppercase font-semibold">Default Letter Salutation (when no ?to= guest link)</label>
                      <input
                        type="text"
                        value={config.salutation ?? 'Respected Sir / Madam,'}
                        onChange={(e) => handleTextChange('salutation', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100 focus:outline-none focus:border-gold-500"
                      />
                    </div>
                  </div>

                  {/* Blessings / Shloka Section */}
                  <div className="border border-gold-900/20 p-5 rounded-xl bg-stone-950/20 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] tracking-[2px] text-gold-500 uppercase font-bold">Blessings &amp; Shloka Section</span>
                      <label className="flex items-center space-x-2 text-xs text-stone-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.blessings?.enabled !== false}
                          onChange={(e) => handleTextChange('blessings.enabled', e.target.checked)}
                          className="accent-gold-500 h-4 w-4 cursor-pointer"
                        />
                        <span>Show Blessings Section</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={config.blessings?.salutation ?? '॥ श्री गणेशाय नमः ॥'}
                        onChange={(e) => handleTextChange('blessings.salutation', e.target.value)}
                        className="border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Salutation"
                      />
                      <input
                        type="text"
                        value={config.blessings?.shlokaLine1 ?? 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।'}
                        onChange={(e) => handleTextChange('blessings.shlokaLine1', e.target.value)}
                        className="border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Verse Line 1"
                      />
                    </div>
                    <input
                      type="text"
                      value={config.blessings?.shlokaLine2 ?? 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥'}
                      onChange={(e) => handleTextChange('blessings.shlokaLine2', e.target.value)}
                      className="w-full border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100"
                      placeholder="Verse Line 2"
                    />
                    <textarea
                      rows="2"
                      value={
                        config.blessings?.translation ??
                        'O Lord of the curved trunk and massive body, whose splendor is equal to a million suns, please make all my undertakings free of obstacles, always.'
                      }
                      onChange={(e) => handleTextChange('blessings.translation', e.target.value)}
                      className="w-full border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100 resize-none"
                      placeholder="English translation..."
                    />
                  </div>

                  {/* Guest Hospitality Guide */}
                  <div className="border border-gold-900/20 p-5 rounded-xl bg-stone-950/20 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] tracking-[2px] text-gold-500 uppercase font-bold">Celebration Guide (Dress Code, Travel &amp; Host)</span>
                      <label className="flex items-center space-x-2 text-xs text-stone-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.guestInfo?.enabled !== false}
                          onChange={(e) => handleTextChange('guestInfo.enabled', e.target.checked)}
                          className="accent-gold-500 h-4 w-4 cursor-pointer"
                        />
                        <span>Enable Guide</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={config.guestInfo?.dressCode || ''}
                        onChange={(e) => handleTextChange('guestInfo.dressCode', e.target.value)}
                        className="border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Dress Code (e.g. Traditional Silk / Pastel)"
                      />
                      <input
                        type="text"
                        value={config.guestInfo?.accommodation || ''}
                        onChange={(e) => handleTextChange('guestInfo.accommodation', e.target.value)}
                        className="border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Travel / Stay note"
                      />
                      <input
                        type="text"
                        value={config.guestInfo?.hostName || ''}
                        onChange={(e) => handleTextChange('guestInfo.hostName', e.target.value)}
                        className="border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="Host Contact Name"
                      />
                      <input
                        type="text"
                        value={config.guestInfo?.whatsappNumber || ''}
                        onChange={(e) => handleTextChange('guestInfo.whatsappNumber', e.target.value)}
                        className="border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100"
                        placeholder="WhatsApp Number (with country code, e.g. 9198...)"
                      />
                    </div>
                    <input
                      type="text"
                      value={config.guestInfo?.hostPhone || ''}
                      onChange={(e) => handleTextChange('guestInfo.hostPhone', e.target.value)}
                      className="w-full border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100"
                      placeholder="Call Phone Number (e.g. +91 98765 43210)"
                    />
                  </div>

                  {/* Save & Share Actions Box Control */}
                  <div className="border border-gold-900/20 p-5 rounded-xl bg-stone-950/20 space-y-3">
                    <span className="text-[10px] tracking-[2px] text-gold-500 uppercase font-bold block">
                      Save &amp; Share Actions Box (Bottom Card)
                    </span>
                    <p className="text-xs text-stone-400">
                      Choose which buttons appear in the &ldquo;We Can&apos;t Wait To Celebrate With You&rdquo; card near the footer.
                    </p>
                    <select
                      value={config.inviteActionsMode || 'both'}
                      onChange={(e) => handleTextChange('inviteActionsMode', e.target.value)}
                      className="w-full border rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-gold-500 bg-stone-950 border-gold-800/30 text-gold-100"
                    >
                      <option value="both">Both (Add To Calendar &amp; Share Invitation)</option>
                      <option value="calendar">Only Add To Calendar</option>
                      <option value="share">Only Share Invitation</option>
                      <option value="none">Hide Entire Box</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: Guests, VIP Links & QR Code */}
            {activeTab === 'guests' && (
              <div className="space-y-8 animate-fade-in">
                {/* RSVP Toggle */}
                <div className="border border-gold-900/20 p-5 rounded-xl bg-stone-950/20 flex flex-wrap items-center justify-between gap-4">
                  <label className="flex items-center space-x-2 text-xs text-gold-300 font-semibold uppercase cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.rsvpEnabled !== false}
                      onChange={(e) => handleTextChange('rsvpEnabled', e.target.checked)}
                      className="accent-gold-500 h-4 w-4 cursor-pointer"
                    />
                    <span>Enable Live RSVP &amp; Wishes Wall</span>
                  </label>
                  <input
                    type="text"
                    value={config.rsvpDeadline || ''}
                    onChange={(e) => handleTextChange('rsvpDeadline', e.target.value)}
                    className="border rounded-lg py-2 px-3 text-xs bg-stone-950 border-gold-800/30 text-gold-100 w-full sm:w-64"
                    placeholder="RSVP Deadline (e.g. June 25, 2030)"
                  />
                </div>

                {/* VIP Link & QR Code Generator */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border border-gold-900/20 p-5 rounded-xl bg-stone-950/20">
                  <div className="md:col-span-2 space-y-4">
                    <span className="text-[10px] tracking-[2px] text-gold-500 uppercase font-bold block">
                      Personalized VIP Guest Link Generator
                    </span>
                    <input
                      type="text"
                      value={vipGuestName}
                      onChange={(e) => setVipGuestName(e.target.value)}
                      className="w-full border rounded-lg py-2.5 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100 focus:outline-none focus:border-gold-500"
                      placeholder="Type guest name (e.g. Rahul Sharma & Family)"
                    />
                    <div className="p-3 rounded-lg bg-stone-950 border border-gold-800/25 text-xs font-mono text-gold-200 break-all">
                      {vipShareUrl}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(vipShareUrl);
                          showToast('Personalized invite link copied!', 'success');
                        }}
                        className="px-4 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-stone-950 font-bold text-xs uppercase tracking-[1px] cursor-pointer"
                      >
                        Copy Invite Link
                      </button>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(`You are cordially invited! Open your personalized wedding invitation: ${vipShareUrl}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500 hover:text-stone-950 text-emerald-300 font-semibold text-xs uppercase tracking-[1px]"
                      >
                        Send via WhatsApp
                      </a>
                    </div>
                  </div>

                  {/* Printable QR Code */}
                  <div className="flex flex-col items-center justify-center space-y-3 bg-stone-950/50 rounded-xl p-4 border border-gold-800/20">
                    <span className="text-[10px] tracking-[2px] text-gold-400 uppercase font-bold">Printable QR Code</span>
                    {qrDataUrl && (
                      <img src={qrDataUrl} alt="Wedding invitation QR code" className="w-36 h-36 rounded-lg border border-gold-500/30" />
                    )}
                    {qrDataUrl && (
                      <a
                        href={qrDataUrl}
                        download="wedding-invitation-qr.png"
                        className="px-3 py-1.5 rounded-lg border border-gold-500/40 text-gold-300 hover:bg-gold-500 hover:text-stone-950 text-[11px] font-semibold uppercase tracking-[1px] transition"
                      >
                        Download QR PNG
                      </a>
                    )}
                  </div>
                </div>

                {/* Guest Responses Table */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xs text-gold-500 font-bold uppercase tracking-[2px]">Guest RSVP Responses</h3>
                      <p className="text-xs text-stone-400 mt-1">
                        Attending Parties: <strong className="text-emerald-300">{rsvps.filter((r) => r.attendance !== 'no').length}</strong> •
                        Total Guests: <strong className="text-gold-200">{rsvps.reduce((sum, r) => sum + (r.attendance === 'no' ? 0 : Number(r.guests) || 1), 0)}</strong> •
                        Declined: <strong className="text-red-300">{rsvps.filter((r) => r.attendance === 'no').length}</strong>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={fetchRsvps}
                        className="px-3 py-1.5 rounded-lg border border-gold-500/30 text-xs text-gold-300 hover:border-gold-400 cursor-pointer"
                      >
                        {rsvpLoading ? 'Refreshing...' : '↻ Refresh'}
                      </button>
                      <button
                        type="button"
                        onClick={exportRsvpsCsv}
                        disabled={rsvps.length === 0}
                        className="px-3 py-1.5 rounded-lg border border-gold-500/40 text-xs text-gold-300 hover:bg-gold-500 hover:text-stone-950 disabled:opacity-40 cursor-pointer"
                      >
                        Export CSV
                      </button>
                    </div>
                  </div>

                  {rsvps.length === 0 ? (
                    <div className="p-6 text-center rounded-xl border border-gold-900/20 bg-stone-950/30 text-xs text-stone-400">
                      No RSVP responses yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {rsvps.map((r) => (
                        <div key={r._id} className="p-4 rounded-xl border border-gold-800/20 bg-stone-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-serif text-sm font-bold text-gold-100">{r.name}</span>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-semibold ${r.attendance === 'no' ? 'bg-red-950/50 text-red-300 border border-red-800/40' : 'bg-emerald-950/50 text-emerald-300 border border-emerald-800/40'
                                  }`}
                              >
                                {r.attendance === 'no' ? 'Declined' : `Attending (${r.guests || 1})`}
                              </span>
                              {(r.phone || r.email) && <span className="text-xs text-stone-400">• {r.phone || r.email}</span>}
                            </div>
                            {r.message && <p className="text-xs text-stone-300 italic">&ldquo;{r.message}&rdquo;</p>}
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteRsvpEntry(r._id)}
                            className="self-start sm:self-center text-xs text-red-400 hover:text-red-300 border border-red-900/30 px-2.5 py-1 rounded-lg cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: Printed Hardcopy Card */}
            {activeTab === 'printed' && (
              <div className="space-y-6 animate-fade-in">
                <div className="border border-gold-900/20 p-5 rounded-xl bg-stone-950/20 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center space-x-2 text-xs text-gold-300 font-semibold uppercase cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.printedCard?.enabled !== false}
                        onChange={(e) => handleTextChange('printedCard.enabled', e.target.checked)}
                        className="accent-gold-500 h-4 w-4 cursor-pointer"
                      />
                      <span>Show Printed Invitation Card Section</span>
                    </label>
                    <a
                      href="#/printed-card"
                      className="px-3.5 py-1.5 rounded-lg border border-gold-500/40 text-gold-300 hover:bg-gold-500 hover:text-stone-950 text-xs font-semibold uppercase tracking-[1px] transition"
                    >
                      View Card Page ↗
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-stone-400 uppercase font-semibold">Section Title</label>
                      <input
                        type="text"
                        value={config.printedCard?.title ?? 'INVITATION HARDCOPY'}
                        onChange={(e) => handleTextChange('printedCard.title', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-stone-400 uppercase font-semibold">Subtitle</label>
                      <input
                        type="text"
                        value={
                          config.printedCard?.subtitle ??
                          'View, download, or share our traditional printed wedding invitation card with family and friends.'
                        }
                        onChange={(e) => handleTextChange('printedCard.subtitle', e.target.value)}
                        className="w-full border rounded-lg py-2 px-3 text-sm bg-stone-950 border-gold-800/30 text-gold-100"
                      />
                    </div>
                  </div>
                </div>

                <div className="border border-gold-900/20 p-5 rounded-xl bg-stone-950/20 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-gold-400 font-bold uppercase tracking-[1.5px] block">
                        Printed Card Pages (Front / Inside / Back)
                      </span>
                      <span className="text-[11px] text-stone-400">
                        Upload photos or scans of the actual printed wedding card so guests can view, download, or share on WhatsApp.
                      </span>
                    </div>
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePrintedCardUpload}
                        className="hidden"
                        id="printed-card-upload"
                      />
                      <label
                        htmlFor="printed-card-upload"
                        className="px-4 py-2 border border-dashed border-gold-500/50 rounded-lg text-xs font-sans hover:border-gold-400 hover:text-gold-200 transition bg-stone-950/60 cursor-pointer text-gold-300 inline-block"
                      >
                        {uploadProgress.printedCard === 'uploading' ? 'Uploading...' : '+ Upload Card Page'}
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {(config.printedCard?.images || []).map((img, idx) => (
                      <div key={img.id || idx} className="rounded-xl border border-gold-800/25 bg-stone-950/50 p-3 space-y-2.5">
                        <div className="aspect-[3/4] rounded-lg overflow-hidden bg-stone-900 relative">
                          <img src={img.url} alt={img.label || 'Printed card'} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => deletePrintedCardImage(idx)}
                            className="absolute top-2 right-2 px-2 py-1 text-[10px] rounded bg-stone-950/85 text-red-300 border border-red-800/50 hover:bg-red-600 hover:text-white cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                        <input
                          type="text"
                          value={img.label || ''}
                          onChange={(e) => handlePrintedCardLabel(idx, e.target.value)}
                          className="w-full border rounded-lg py-1.5 px-2.5 text-xs bg-stone-950 border-gold-800/30 text-gold-100 focus:outline-none focus:border-gold-500"
                          placeholder="Label (e.g. Front Page)"
                        />
                      </div>
                    ))}
                  </div>
                  {(!config.printedCard?.images || config.printedCard.images.length === 0) && (
                    <p className="text-xs text-stone-500 italic">
                      No printed card images uploaded yet. Upload your card photo(s) to enable the downloadable &amp; WhatsApp-shareable page.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Dashboard Save Actions Footer */}
            <div className="border-t border-stone-850 mt-10 pt-6 flex flex-wrap gap-4 justify-between items-center">
              <div className="flex gap-3">
                <button
                  onClick={handleResetToDefault}
                  className="px-4 py-2.5 text-xs font-sans tracking-[0.5px] border border-red-900/30 text-red-400 rounded-lg hover:border-red-500 hover:bg-red-500/10 transition cursor-pointer"
                >
                  Reset Defaults
                </button>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleDownloadConfig}
                  className="px-4 py-2.5 text-xs font-sans tracking-[0.5px] border border-gold-500/40 text-gold-400 rounded-lg hover:border-gold-500 hover:bg-stone-950 transition cursor-pointer"
                >
                  📥 Download Config JSON
                </button>
                <button
                  onClick={handleSaveToDisk}
                  disabled={loading}
                  className="px-6 py-2.5 bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-600 text-stone-950 font-bold rounded-lg text-xs tracking-[1px] uppercase shadow-[0_4px_15px_rgba(197,168,80,0.15)] active:scale-98 transition flex items-center justify-center cursor-pointer"
                >
                  {loading ? 'Saving...' : '💾 Save Changes To Disk'}
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Floating Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 left-6 z-55 max-w-sm p-4 rounded-xl border shadow-2xl transition duration-500 animate-slide-in ${toast.type === 'success' ? 'bg-stone-900 border-green-800 text-green-300' :
          toast.type === 'warning' ? 'bg-stone-900 border-amber-800 text-amber-300' :
            toast.type === 'info' ? 'bg-stone-900 border-blue-800 text-blue-300' :
              'bg-stone-900 border-red-800 text-red-300'
          }`}>
          <div className="flex items-center space-x-2 text-xs font-sans tracking-[0.5px] uppercase font-bold">
            <span>{toast.type === 'success' ? '✅' : toast.type === 'warning' ? '⚠️' : toast.type === 'info' ? 'ℹ️' : '❌'}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
