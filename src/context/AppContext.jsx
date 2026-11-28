import React, { createContext, useState, useEffect, useContext, useCallback, useRef } from 'react';

const AppContext = createContext();

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbytlqN_rqeb2j_T2i_a0qT1eGiIgcor_HEAAY1sBLzuxPLZ0AIvBF6hoJsCMcTheF1HUw/exec";

// ---------- Page URLs (so every section has its own address for Google & sharing) ----------
export const SECTION_PATHS = {
  about: '/',
  consultants: '/consultants',
  booking: '/booking',
  services: '/services',
  blog: '/blog',
  queries: '/queries',
  reachus: '/reach-us',
  games_hub: '/games',
  letters: '/games/letters-never-sent',
  bloom: '/games/thought-bloom',
  invaders: '/games/thought-invaders',
  heartbeat: '/games/heartbeat-drummer',
  pop_pressure: '/games/pop-the-pressure',
  mybookings: '/my-bookings',
  login: '/login',
  admin: '/admin'
};

export const pathFor = (section) => SECTION_PATHS[section] || '/';

const sectionFromPath = (pathname) => {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  const match = Object.entries(SECTION_PATHS).find(([, p]) => p === clean);
  return match ? match[0] : 'about';
};

const ADMIN_TOKEN_KEY = 'poovilAdminToken';
const SESSION_KEY = 'poovilSession';
const MY_BOOKINGS_KEY = 'poovilMyBookings';
const GUEST = () => ({ id: 'guest_' + Date.now(), name: 'Guest', email: '', age: '', number: '', role: 'user' });
const ADMIN_USER = { id: 'admin', name: 'Admin', email: '', role: 'admin' };

// Pages that need a signed-in client account
const SIGNED_IN_ONLY = ['booking', 'mybookings'];
export const isSignedInUser = (u) => !!u && u.role === 'user' && !!u.email;

// ---------- Browser cache ----------
// Pages show the last copy straight away, then quietly swap in fresh data from Google.
// Only the signed-in person's own details are cached (never other clients' details),
// private session notes are left out, and everything personal is cleared on sign-out.
const CACHE_KEYS = {
  user: 'poovilUserCache',
  myBookings: 'poovilMyBookingsCache',
  blogs: 'poovilBlogsCache',
  slots: 'poovilSlotsCache'
};
const readCache = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const writeCache = (key, value) => {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch { /* storage full or blocked */ }
};

// Older Apps Script versions don't send bookings with getMe/login; ask for them separately then
const bookingsFrom = async (data, session) => {
  if (Array.isArray(data.bookings)) return data.bookings;
  try {
    const res = await postToScript({ action: 'getMyBookings', session }, { quiet: true });
    return res.status === 'success' && Array.isArray(res.bookings) ? res.bookings : [];
  } catch {
    return [];
  }
};

// Shape a booking from the sheet for the My Bookings table
const toMyBooking = (b) => ({
  id: b.bookingId,
  userId: b.userId,
  consultantName: b.consultant,
  date: b.date,
  time: b.time,
  status: b.status,
  note: b.issue
});

const getStored = (store, key) => {
  try { return store.getItem(key) || ''; } catch { return ''; }
};
const setStored = (store, key, value) => {
  try { value ? store.setItem(key, value) : store.removeItem(key); } catch { /* storage blocked */ }
};

// ---------- Network activity (drives the thin loading bar at the top of the page) ----------
let inFlight = 0;
const busyListeners = new Set();
const setInFlight = (delta) => {
  inFlight = Math.max(0, inFlight + delta);
  busyListeners.forEach(fn => fn(inFlight > 0));
};
// Wraps a request so the top loading bar shows while it runs (quiet: true skips the bar)
const track = async (promise, quiet) => {
  if (!quiet) setInFlight(1);
  try { return await promise; } finally { if (!quiet) setInFlight(-1); }
};

// POST as text/plain so the browser can read Apps Script's reply without a CORS preflight
const postToScript = (payload, { quiet = false } = {}) => track(
  fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  }).then(res => res.json()),
  quiet
);

const getFromScript = (action, { quiet = false } = {}) => track(
  fetch(`${APPS_SCRIPT_URL}?action=${action}`).then(res => res.json()),
  quiet
);

export const AppProvider = ({ children }) => {
  // What the browser cache had when the page opened
  const [initialCache] = useState(() => {
    const hasSession = !!getStored(localStorage, SESSION_KEY);
    const user = hasSession ? readCache(CACHE_KEYS.user) : null;
    const mine = user ? readCache(CACHE_KEYS.myBookings) : null;
    return {
      user: user && isSignedInUser(user) ? user : null,
      myBookings: mine && user && mine.userId === user.id ? mine.bookings : null,
      blogs: readCache(CACHE_KEYS.blogs),
      slots: readCache(CACHE_KEYS.slots)
    };
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      if (sessionStorage.getItem(ADMIN_TOKEN_KEY)) return ADMIN_USER;
    } catch { /* storage blocked */ }
    return initialCache.user || GUEST(); // cached user: signed in straight away after a reload
  });

  const defaultBlogs = [
    {
      id: 'b1',
      title: 'Cultivating Inner Peace in a Restless World',
      specialty: 'Mindfulness & Anxiety',
      author: 'Harishmitha CB',
      date: 'May 15, 2026',
      icon: '🌿',
      content: "In today's fast-paced world, finding a moment of silence can feel almost impossible. Constant notifications, work deadlines, and social obligations keep our brains in a perpetual state of high alert. However, mindfulness isn't about emptying your mind; it's about becoming aware of the present moment without judgment.\n\nTo begin cultivating inner peace today, try these simple steps:\n\n1. **The 5-4-3-2-1 Grounding Method**: Name five things you can see, four you can touch, three you can hear, two you can smell, and one you can taste. This brings your focus entirely back to your physical body.\n2. **Sinusoidal Breathing**: Inhale deeply for four seconds, hold for four seconds, and exhale slowly for six seconds.\n3. **Mindful Transitions**: Spend the first five minutes of your lunch break away from all screens. Just focus on the textures and flavors of your food.\n\nRemember, your mind deserves gentle care. Healing doesn't happen overnight, but small, intentional pauses create the foundation for lasting mental resilience."
    },
    {
      id: 'b2',
      title: 'Understanding Cognitive Reframing: Changing Your Narrative',
      specialty: 'CBT & Thought Patterns',
      author: 'Koushika P',
      date: 'May 18, 2026',
      icon: '🧠',
      content: "Have you ever caught yourself thinking, \"I fail at everything I try\"? This is what psychologists call a cognitive distortion—an exaggerated, negative thought pattern that doesn't reflect reality. Cognitive Behavioral Therapy (CBT) teaches us that while we cannot always control external events, we can control how we interpret them.\n\nCognitive reframing is the process of identifying these negative patterns and actively challenging them.\n\nHow to Reframe Your Thoughts:\n- **Step 1: Catch it.** Notice when you make a sweeping generalization (e.g., \"I ruined that presentation, I am terrible at my job\").\n- **Step 2: Check it.** Ask yourself, what objective evidence supports this? What evidence contradicts it? Did you really fail at the entire presentation, or just one slide?\n- **Step 3: Change it.** Rephrase the thought in a balanced, realistic way: \"I made a mistake on one slide, but I received positive feedback on the rest of the presentation. I will practice more next time.\"\n\nBy reframing our thoughts, we reduce emotional distress and open up constructive pathways for problem-solving."
    },
    {
      id: 'b3',
      title: 'Setting Boundaries: The Ultimate Act of Self-Love',
      specialty: 'Relationships & Family',
      author: 'Subiksha Varsa E',
      date: 'May 20, 2026',
      icon: '❤️',
      content: "Many of us grow up believing that being \"good\" means saying yes to every request, helping everyone around us, and neglecting our own needs. However, saying yes to others when your body is screaming \"no\" only leads to resentment, fatigue, and burnout.\n\nBoundaries are not walls to keep people out; they are doors that govern who and what we let into our life. They protect your energy, emotional wellness, and self-respect.\n\nSimple ways to set healthy boundaries:\n1. **Use direct language**: \"I would love to help, but I do not have the bandwidth for this right now.\" You do not owe anyone a detailed excuse.\n2. **Protect your personal time**: Decide on a time in the evening where you turn off work notifications and stick to it.\n3. **Acknowledge the discomfort**: Setting boundaries can trigger guilt, especially if you are a people-pleaser. Understand that this guilt is a normal part of growth—it is the sound of your old habits adjusting to healthy new ones.\n\nBoundaries allow you to love others from a full cup rather than a place of exhaustion."
    }
  ];

  // Accounts, blog posts and bookings all live in the Google Sheet (via Apps Script),
  // so they are the same on every device. `bookings` here only holds taken slots.
  const [db, setDb] = useState(() => ({
    bookings: Array.isArray(initialCache.slots) ? initialCache.slots : [],
    blogs: Array.isArray(initialCache.blogs) ? initialCache.blogs : []
  }));
  // Loading flags so pages can show a spinner instead of looking empty or frozen
  const [slotsLoading, setSlotsLoading] = useState(true); // booking page always re-checks free times
  const [blogsLoading, setBlogsLoading] = useState(() => !initialCache.blogs);
  const [accountBookingsLoading, setAccountBookingsLoading] = useState(
    () => !!getStored(localStorage, SESSION_KEY) && !initialCache.myBookings
  );
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    busyListeners.add(setBusy);
    return () => busyListeners.delete(setBusy);
  }, []);
  const [serverBlogsEmpty, setServerBlogsEmpty] = useState(false);

  // The signed-in client's own bookings, loaded from the sheet (same on every device)
  const [accountBookings, setAccountBookings] = useState(() => initialCache.myBookings || []);

  const [activeSection, setActiveSectionState] = useState(() => sectionFromPath(window.location.pathname));
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const [consultants] = useState([
    {
      id: 'c1',
      name: 'Harishmitha CB',
      specialty: 'Holistic Wellness & Emotional Health',
      bio: 'I believe every emotion deserves to be understood 🌿. A safe space for counseling, emotional support, and self-growth. Helping you understand your thoughts, feelings, and patterns with clarity and care.\n Feel • Heal • Grow 🌸\n\n English, Tamil, Telugu',
      exp: '2 years exp.',
      emoji: '👩‍⚕️',
      slots: ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'],
      photo: '/assets/image_5.jpeg'
    },
    {
      id: 'c2',
      name: 'Subiksha Varsa E',
      specialty: 'Relationships, Family & Problem-Solving',
      bio: 'Everyone deserves a space to feel heard without judgment. Why? Because we live in a world where we constantly expect and demand perfection, strength, and certainty often leaving little room for vulnerability, emotions, or honest conversations. This space is created to help you pause, reflect, heal, and reconnect with yourself in a safe and supportive environment.\n\n English, Tamil',
      exp: '2 years exp.',
      emoji: '👩‍⚕️',
      slots: ['10:00 AM', '11:00 AM', '12:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'],
      photo: '/assets/image_6.jpeg'
    },
    {
      id: 'c3',
      name: 'Koushika P',
      specialty: 'Stress Management & Skill Development',
      bio: 'As a psychologist, I have experience in individual counseling. I create a safe space where you can talk openly, make sense of what you’re feeling, and work toward real, positive change at your pace.\n\nEnglish, Tamil',
      exp: '2 years exp.',
      emoji: '👩‍⚕️',
      slots: ['9:00 AM', '10:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'],
      photo: '/assets/image_7.jpeg'
    }
  ]);

  // ---------- Routing ----------
  // Refs so navigation always sees the latest user, even right after signing in
  const userRef = useRef(currentUser);
  userRef.current = currentUser;
  const afterLoginRef = useRef(null);
  const [authChecked, setAuthChecked] = useState(() => !getStored(localStorage, SESSION_KEY) || !!initialCache.user);

  const setActiveSection = useCallback((target, { replace = false } = {}) => {
    let section = target;
    // Booking and My Bookings need an account: send guests to sign in / register first,
    // then bring them back to where they were going.
    if (SIGNED_IN_ONLY.includes(section) && !isSignedInUser(userRef.current)) {
      afterLoginRef.current = section;
      section = 'login';
      setToastMessage('Please sign in or create an account to book a session.');
      setTimeout(() => setToastMessage(''), 3500);
    }
    const path = pathFor(section);
    if (window.location.pathname !== path) {
      window.history[replace ? 'replaceState' : 'pushState']({ section }, '', path);
    }
    setActiveSectionState(section);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onPop = () => setActiveSectionState(sectionFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Unknown URLs go home; the admin page needs an admin session
  useEffect(() => {
    const known = Object.values(SECTION_PATHS).includes(window.location.pathname.replace(/\/+$/, '') || '/');
    if (!known) setActiveSection('about', { replace: true });
  }, [setActiveSection]);

  useEffect(() => {
    if (activeSection === 'admin' && currentUser.role !== 'admin') setActiveSection('about', { replace: true });
  }, [activeSection, currentUser.role, setActiveSection]);

  // Someone opening /booking or /my-bookings directly (after we know if they're signed in)
  useEffect(() => {
    if (authChecked && SIGNED_IN_ONLY.includes(activeSection) && !isSignedInUser(currentUser)) {
      setActiveSection(activeSection, { replace: true });
    }
  }, [authChecked, activeSection, currentUser, setActiveSection]);

  // ---------- Booked slots (public, no personal details) ----------
  const refreshSlots = useCallback(() => {
    return getFromScript('getSlots', { quiet: true })
      .then(data => {
        if (data.status === 'success' && Array.isArray(data.slots)) {
          const slots = data.slots.map(s => {
            const matched = consultants.find(c => c.name === s.consultant);
            return {
              consultantId: matched ? matched.id : null,
              consultantName: s.consultant,
              date: s.date,
              time: s.time,
              status: s.status
            };
          });
          setDb(prev => ({ ...prev, bookings: slots }));
          writeCache(CACHE_KEYS.slots, slots);
        }
      })
      .catch(err => console.error('Failed to fetch booked slots:', err))
      .finally(() => setSlotsLoading(false));
  }, [consultants]);

  useEffect(() => { refreshSlots(); }, [refreshSlots]);

  // ---------- Blog posts (shared for everyone) ----------
  const refreshBlogs = useCallback(() => {
    return getFromScript('getBlogs', { quiet: !!initialCache.blogs })
      .then(data => {
        if (data.status !== 'success' || !Array.isArray(data.blogs)) throw new Error(data.error);
        if (data.blogs.length > 0) {
          setDb(prev => ({ ...prev, blogs: data.blogs }));
          writeCache(CACHE_KEYS.blogs, data.blogs);
          setServerBlogsEmpty(false);
        } else {
          setDb(prev => ({ ...prev, blogs: defaultBlogs })); // show the starter articles
          setServerBlogsEmpty(true);
        }
      })
      .catch(err => {
        console.error('Failed to fetch blog posts:', err);
        setDb(prev => (prev.blogs.length ? prev : { ...prev, blogs: defaultBlogs }));
      })
      .finally(() => setBlogsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { refreshBlogs(); }, [refreshBlogs]);

  // ---------- Local storage ----------
  // Older versions kept accounts (plain-text passwords) and bookings here; remove them.
  useEffect(() => {
    try {
      localStorage.removeItem('poovilDB');
      localStorage.removeItem(MY_BOOKINGS_KEY);
    } catch { /* ignore */ }
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // ---------- Accounts (stored in the Google Sheet, work on every device) ----------
  // Stay signed in after a refresh, on this device
  useEffect(() => {
    const session = getStored(localStorage, SESSION_KEY);
    if (!session) return;
    // One request returns the user AND their bookings. With a cached copy on screen,
    // it runs quietly in the background.
    postToScript({ action: 'getMe', session }, { quiet: !!initialCache.user })
      .then(async data => {
        if (data.status === 'success') {
          if (userRef.current.role !== 'admin') userRef.current = data.user;
          setCurrentUser(prev => (prev.role === 'admin' ? prev : data.user));
          setAccountBookings((await bookingsFrom(data, session)).map(toMyBooking));
        } else {
          // Session expired: sign out on this device
          setStored(localStorage, SESSION_KEY, '');
          if (userRef.current.role !== 'admin') {
            userRef.current = GUEST();
            setCurrentUser(prev => (prev.role === 'admin' ? prev : userRef.current));
          }
          setAccountBookings([]);
        }
      })
      .catch(() => { /* offline: keep the cached copy */ })
      .finally(() => {
        setAccountBookingsLoading(false);
        setAuthChecked(true);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the signed-in person's own details cached; clear them when they sign out
  useEffect(() => {
    if (isSignedInUser(currentUser)) {
      writeCache(CACHE_KEYS.user, currentUser);
      writeCache(CACHE_KEYS.myBookings, {
        userId: currentUser.id,
        bookings: accountBookings.map(({ note: _note, ...rest }) => rest) // private notes stay out of the cache
      });
    } else if (currentUser.role !== 'admin') {
      writeCache(CACHE_KEYS.user, null);
      writeCache(CACHE_KEYS.myBookings, null);
    }
  }, [currentUser, accountBookings]);

  const login = async (email, password) => {
    try {
      const data = await postToScript({ action: 'login', email: email.trim(), password });
      if (data.status !== 'success') {
        return { success: false, error: data.error || 'Invalid email or password' };
      }
      setStored(localStorage, SESSION_KEY, data.session);
      userRef.current = data.user;
      setCurrentUser(data.user);
      // Bookings normally come back with the sign-in (older scripts: one extra request)
      if (!Array.isArray(data.bookings)) setAccountBookingsLoading(true);
      bookingsFrom(data, data.session).then(list => {
        setAccountBookings(list.map(toMyBooking));
        setAccountBookingsLoading(false);
      });
      const next = afterLoginRef.current || 'about';
      afterLoginRef.current = null;
      setActiveSection(next);
      showToast(next === 'booking'
        ? `Welcome, ${data.user.name}! Now pick a date and time.`
        : `Welcome back, ${data.user.name}!`);
      return { success: true };
    } catch {
      return { success: false, error: 'Could not reach the server. Check your connection.' };
    }
  };

  const register = async (name, email, age, password, number = '') => {
    try {
      const data = await postToScript({ action: 'register', name: name.trim(), email: email.trim(), age, password, number });
      if (data.status !== 'success') {
        return { success: false, error: data.error || 'Could not create your account.' };
      }
      // Sign straight in, so a new client goes right back to booking
      return login(email, password);
    } catch {
      return { success: false, error: 'Could not reach the server. Check your connection.' };
    }
  };

  // ---------- Admin (checked by the Apps Script, not in the browser) ----------
  const adminRequest = async (action, extra = {}, options = {}) => {
    let token = '';
    try { token = sessionStorage.getItem(ADMIN_TOKEN_KEY) || ''; } catch { /* ignore */ }
    const data = await postToScript({ action, token, ...extra }, options);
    if (data.error === 'unauthorized' || data.error === 'locked') {
      try { sessionStorage.removeItem(ADMIN_TOKEN_KEY); } catch { /* ignore */ }
      setCurrentUser(GUEST());
      setActiveSection('about');
      showToast('Admin session expired. Please sign in again.');
    }
    return data;
  };

  const adminLogin = async (password) => {
    try {
      const data = await postToScript({ action: 'verifyAdmin', token: password });
      if (data.status !== 'success') {
        const msg = data.error === 'locked'
          ? 'Too many attempts. Try again in 15 minutes.'
          : data.error === 'admin_not_configured'
            ? 'Admin password is not set up in Apps Script yet.'
            : 'Incorrect password. Try again.';
        return { success: false, error: msg };
      }
      try { sessionStorage.setItem(ADMIN_TOKEN_KEY, password); } catch { /* ignore */ }
      setCurrentUser(ADMIN_USER);
      setActiveSection('admin');
      showToast('Admin Panel unlocked.');
      return { success: true };
    } catch {
      return { success: false, error: 'Could not reach the server. Check your connection.' };
    }
  };

  const logout = () => {
    setStored(sessionStorage, ADMIN_TOKEN_KEY, '');
    const session = getStored(localStorage, SESSION_KEY);
    if (session) {
      postToScript({ action: 'logout', session }).catch(() => { /* ignore */ });
      setStored(localStorage, SESSION_KEY, '');
    }
    setAccountBookings([]);
    setCurrentUser(GUEST());
    setSelectedConsultant(null);
    setSelectedDate(null);
    setSelectedSlot(null);
    setActiveSection('about');
    showToast('Signed out successfully.');
  };

  // ---------- Bookings ----------
  // Waits for the Google Sheet to confirm, so the client only sees "confirmed" when it really is.
  const addBooking = async (name, email, number, age, note) => {
    if (!isSignedInUser(currentUser)) {
      setActiveSection('booking'); // sends guests to sign in first
      return false;
    }
    if (!selectedConsultant || !selectedDate || !selectedSlot) {
      showToast('Missing booking specifications.');
      return false;
    }

    const newBooking = {
      id: 'b' + Date.now(),
      userId: currentUser.id,
      consultantId: selectedConsultant.id,
      consultantName: selectedConsultant.name,
      date: selectedDate,
      time: selectedSlot,
      clientName: name,
      clientEmail: email,
      clientAge: parseInt(age, 10),
      clientNumber: number,
      note,
      status: 'pending',
      bookedAt: new Date().toISOString()
    };

    const session = getStored(localStorage, SESSION_KEY);
    let data;
    try {
      data = await postToScript({
        action: 'createBooking',
        session: session || undefined,
        bookingId: newBooking.id,
        clientName: newBooking.clientName,
        clientEmail: newBooking.clientEmail,
        clientAge: newBooking.clientAge,
        clientNumber: newBooking.clientNumber,
        consultant: newBooking.consultantName,
        date: newBooking.date,
        time: newBooking.time,
        issue: newBooking.note,
        bookedAt: new Date(newBooking.bookedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
      });
    } catch {
      showToast('Could not reach the server. Please check your connection and try again.');
      return false;
    }

    if (data.status !== 'success') {
      showToast(data.error === 'slot_taken'
        ? 'Sorry, that slot was just booked by someone else. Please pick another time.'
        : data.error === 'login_required'
          ? 'Your sign-in has expired. Please sign in again and re-book.'
          : 'We could not save your booking. Please check your details and try again.');
      refreshSlots();
      return false;
    }

    // Confirmed: mark the slot as taken and show it in My Bookings straight away
    setDb(prev => ({
      ...prev,
      bookings: [...prev.bookings, {
        id: newBooking.id, consultantId: newBooking.consultantId, consultantName: newBooking.consultantName,
        date: newBooking.date, time: newBooking.time, status: 'pending'
      }]
    }));
    setAccountBookings(prev => [...prev, {
      id: newBooking.id, userId: newBooking.userId, consultantName: newBooking.consultantName,
      date: newBooking.date, time: newBooking.time, status: 'pending', note: newBooking.note
    }]);
    showToast('Booking confirmed! See you soon.');
    setSelectedSlot(null);
    return true;
  };

  // ---------- Blog editing (admin, saved to the sheet) ----------
  // The first time the admin opens the site with an empty Blogs tab, copy the starter articles in.
  useEffect(() => {
    if (currentUser.role !== 'admin' || !serverBlogsEmpty) return;
    adminRequest('seedBlogs', { blogs: [...defaultBlogs].reverse() })
      .then(data => { if (data.status === 'success') refreshBlogs(); })
      .catch(() => { /* try again next time */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.role, serverBlogsEmpty]);

  const addBlogPost = async (title, content, author, icon, specialty) => {
    try {
      const data = await adminRequest('addBlog', { post: { title, content, author, icon, specialty } });
      if (data.status !== 'success') throw new Error(data.error);
      setDb(prev => ({ ...prev, blogs: [data.post, ...(prev.blogs || [])] }));
      setServerBlogsEmpty(false);
      showToast('Blog article published successfully!');
      return data.post;
    } catch {
      showToast('Could not publish the article. Please try again.');
      return null;
    }
  };

  const updateBlogPost = async (id, updatedFields) => {
    try {
      const data = await adminRequest('updateBlog', { id, post: updatedFields });
      if (data.status !== 'success') throw new Error(data.error);
      setDb(prev => ({
        ...prev,
        blogs: (prev.blogs || []).map(post => (post.id === id ? { ...post, ...updatedFields } : post))
      }));
      showToast('Blog article updated successfully!');
      return true;
    } catch {
      showToast('Could not update the article. Please try again.');
      return false;
    }
  };

  const deleteBlogPost = async (id) => {
    try {
      const data = await adminRequest('deleteBlog', { id });
      if (data.status !== 'success') throw new Error(data.error);
      setDb(prev => ({ ...prev, blogs: (prev.blogs || []).filter(post => post.id !== id) }));
      showToast('Blog article deleted.');
      return true;
    } catch {
      showToast('Could not delete the article. Please try again.');
      return false;
    }
  };

  // "My Bookings": the signed-in client's bookings from the sheet
  const myBookings = accountBookings;

  return (
    <AppContext.Provider value={{
      currentUser,
      db,
      myBookings,
      authChecked,
      busy,
      slotsLoading,
      blogsLoading,
      accountBookingsLoading,
      activeSection,
      setActiveSection,
      selectedConsultant,
      setSelectedConsultant,
      selectedDate,
      setSelectedDate,
      selectedSlot,
      setSelectedSlot,
      toastMessage,
      showToast,
      consultants,
      login,
      adminLogin,
      adminRequest,
      register,
      logout,
      addBooking,
      refreshSlots,
      refreshBlogs,
      setDb,
      addBlogPost,
      updateBlogPost,
      deleteBlogPost
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
