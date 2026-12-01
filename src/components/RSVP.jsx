import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../utils/api';

/**
 * RSVP & Heartfelt Wishes Wall Component
 * Persists responses and guest blessings to MongoDB (or local dev storage).
 */
const RSVP = ({ config, guestName, slug = 'default' }) => {
  const [formData, setFormData] = useState({
    name: guestName || '',
    phone: '',
    attendance: 'yes',
    guests: '1',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [wishes, setWishes] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/api/wishes?slug=${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.success && Array.isArray(data.wishes)) {
          setWishes(data.wishes);
        }
      })
      .catch(() => {
        // Offline or unreachable backend
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (config?.rsvpEnabled === false) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/api/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          guests: formData.attendance === 'no' ? 0 : Number(formData.guests),
          slug,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to submit RSVP');
      }
      if (result.rsvp?.message) {
        setWishes((prev) => [result.rsvp, ...prev]);
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Could not reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: guestName || '',
      phone: '',
      attendance: 'yes',
      guests: '1',
      message: '',
    });
    setSubmitted(false);
    setError('');
  };

  return (
    <section className="relative w-full max-w-4xl mx-auto px-6 py-16 md:py-20 rounded-3xl royal-glass-card overflow-hidden">
      {/* Ornate Corner Accents */}
      <div className="absolute top-4 left-4 w-7 h-7 border-t border-l rounded-tl border-gold-400/35 pointer-events-none" />
      <div className="absolute top-4 right-4 w-7 h-7 border-t border-r rounded-tr border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-7 h-7 border-b border-l rounded-bl border-gold-400/35 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-7 h-7 border-b border-r rounded-br border-gold-400/35 pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <span className="font-sans text-[10px] tracking-[4px] uppercase text-gold-500/80 font-semibold block mb-2">
            Confirm Your Presence
          </span>
          <h2 className="text-3xl md:text-4xl font-serif tracking-[4px] gold-text-gradient mb-2">
            R S V P &amp; WISHES
          </h2>
          <p className="font-sans text-[10px] md:text-xs tracking-[2px] uppercase text-stone-400">
            {config?.rsvpDeadline ? `Kindly respond by ${config.rsvpDeadline}` : 'Kindly share your presence & heartfelt blessings'}
          </p>
        </div>

        {submitted ? (
          <div className="text-center py-8 animate-scale-in space-y-5 bg-stone-950/60 border border-gold-500/25 rounded-2xl p-6">
            <svg className="w-14 h-14 text-gold-400 mx-auto animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="space-y-2">
              <h3 className="font-serif text-2xl tracking-[1px] text-gold-100 font-bold">
                Blessings Received!
              </h3>
              <p className="text-xs sm:text-sm font-sans max-w-sm mx-auto leading-relaxed text-stone-300">
                Thank you for responding. Your warm presence and blessings mean the world to us.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-sans text-gold-400 hover:text-gold-200 underline tracking-[1px] uppercase transition-colors cursor-pointer"
            >
              Submit Another Response
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-sans tracking-[1.5px] uppercase text-gold-400 font-semibold">
                  FULL NAME
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border rounded-xl py-3 px-4 font-sans text-sm transition-all duration-300 focus:outline-none focus:border-gold-400 bg-stone-950/80 border-gold-800/35 text-gold-100 placeholder-stone-600 focus:ring-1 focus:ring-gold-500"
                  placeholder="Enter your full name"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-sans tracking-[1.5px] uppercase text-gold-400 font-semibold">
                  PHONE / WHATSAPP (OPTIONAL)
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full border rounded-xl py-3 px-4 font-sans text-sm transition-all duration-300 focus:outline-none focus:border-gold-400 bg-stone-950/80 border-gold-800/35 text-gold-100 placeholder-stone-600 focus:ring-1 focus:ring-gold-500"
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-sans tracking-[1.5px] uppercase text-gold-400 font-semibold">
                  ATTENDANCE
                </label>
                <div className="flex space-x-3">
                  <label
                    className={`flex items-center flex-1 justify-center border rounded-xl py-3 px-3 cursor-pointer transition-all duration-300 ${
                      formData.attendance === 'yes'
                        ? 'bg-gold-500/15 border-gold-400 text-gold-100'
                        : 'bg-stone-950/80 border-gold-800/35 text-stone-300 hover:border-gold-600/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="attendance"
                      value="yes"
                      checked={formData.attendance === 'yes'}
                      onChange={() => setFormData({ ...formData, attendance: 'yes', guests: formData.guests === '0' ? '1' : formData.guests })}
                      className="accent-gold-500 mr-2"
                    />
                    <span className="text-xs font-sans font-semibold">Joyfully Accepts</span>
                  </label>
                  <label
                    className={`flex items-center flex-1 justify-center border rounded-xl py-3 px-3 cursor-pointer transition-all duration-300 ${
                      formData.attendance === 'no'
                        ? 'bg-red-950/30 border-red-500/50 text-red-200'
                        : 'bg-stone-950/80 border-gold-800/35 text-stone-300 hover:border-gold-600/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="attendance"
                      value="no"
                      checked={formData.attendance === 'no'}
                      onChange={() => setFormData({ ...formData, attendance: 'no', guests: '0' })}
                      className="accent-gold-500 mr-2"
                    />
                    <span className="text-xs font-sans font-semibold">Declines</span>
                  </label>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-sans tracking-[1.5px] uppercase text-gold-400 font-semibold">
                  NUMBER OF GUESTS
                </label>
                <select
                  disabled={formData.attendance === 'no'}
                  value={formData.guests}
                  onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                  className="w-full border rounded-xl py-3 px-4 font-sans text-sm transition-all duration-300 focus:outline-none focus:border-gold-400 disabled:opacity-40 disabled:cursor-not-allowed bg-stone-950/80 border-gold-800/35 text-gold-100"
                >
                  <option value="1">1 Guest</option>
                  <option value="2">2 Guests</option>
                  <option value="3">3 Guests</option>
                  <option value="4">4 Guests</option>
                  <option value="5">5 Guests</option>
                  <option value="6">6+ Guests</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-sans tracking-[1.5px] uppercase text-gold-400 font-semibold">
                BLESSINGS &amp; WISHES FOR THE COUPLE
              </label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows="3"
                className="w-full border rounded-xl py-3 px-4 font-sans text-sm transition-all duration-300 focus:outline-none focus:border-gold-400 resize-none bg-stone-950/80 border-gold-800/35 text-gold-100 placeholder-stone-600 focus:ring-1 focus:ring-gold-500"
                placeholder="Write a warm blessing or note for the bride & groom..."
              />
            </div>

            {error && (
              <div className="text-xs font-sans text-red-300 bg-red-950/30 border border-red-800/40 rounded-xl py-2.5 px-4 text-center">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-gold-600 via-gold-500 to-gold-600 hover:from-gold-500 hover:to-gold-400 text-stone-950 font-bold py-3.5 px-6 rounded-xl text-xs font-sans tracking-[2.5px] uppercase shadow-[0_6px_24px_rgba(197,168,80,0.28)] active:scale-[0.99] transition-all duration-300 flex items-center justify-center cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Sending Blessings...' : 'Confirm Attendance & Send Wishes'}
            </button>
          </form>
        )}

        {/* Heartfelt Wishes Wall */}
        {wishes.length > 0 && (
          <div className="mt-12 pt-8 border-t border-gold-800/25">
            <h3 className="text-center font-serif text-lg tracking-[2px] text-gold-200 uppercase mb-6">
              Heartfelt Wishes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-80 overflow-y-auto pr-1">
              {wishes.map((wish, idx) => (
                <div
                  key={wish._id || idx}
                  className="rounded-xl p-4 bg-stone-950/65 border border-gold-800/25 text-left space-y-2"
                >
                  <p className="font-display italic text-xs sm:text-sm text-stone-200 leading-relaxed">
                    &ldquo;{wish.message}&rdquo;
                  </p>
                  <div className="flex items-center justify-between text-[10px] font-sans uppercase tracking-[1.5px]">
                    <span className="text-gold-400 font-semibold">— {wish.name}</span>
                    <span className={wish.attendance === 'no' ? 'text-stone-500' : 'text-emerald-400/80'}>
                      {wish.attendance === 'no' ? 'Sending Love' : 'Attending'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default RSVP;
