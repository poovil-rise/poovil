import React from 'react';
import { useApp } from './context/AppContext';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Toast from './components/Toast';
import FloralBackground from './components/FloralBackground';

// Pages
import Login from './pages/Login';
import About from './pages/About';
import Consultants from './pages/Consultants';
import GamesHub from './pages/GamesHub';
import Booking from './pages/Booking';
import Services from './pages/Services';
import Queries from './pages/Queries';
import ReachUs from './pages/ReachUs';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';
import Blog from './pages/Blog';
import LettersNeverSent from './pages/LettersNeverSent';
import ThoughtBloom from './pages/ThoughtBloom';
import ThoughtInvaders from './pages/ThoughtInvaders';
import HeartbeatDrummer from './pages/HeartbeatDrummer';
import PopPressure from './pages/PopPressure';
import { useSEO } from './hooks/useSEO';
import { TopProgressBar } from './components/Loader';

// Titles for pages that don't call useSEO themselves
const SECTION_SEO = {
  queries: {
    title: 'Queries & Response | Poovil Mental Health Support',
    description: 'Ask the Poovil team your questions about counseling, therapy sessions and emotional wellness, and read our responses.'
  },
  reachus: {
    title: 'Reach Us | Contact Poovil Psychology',
    description: 'Contact Poovil on Instagram, WhatsApp, Facebook, X or email to ask about online counseling with Tamil-speaking psychologists.'
  },
  games_hub: {
    title: 'Mindful Games for Stress Relief | Poovil',
    description: 'Free calming games from Poovil to ease stress, overthinking and anxiety: Letters Never Sent, Thought Bloom, Thought Invaders, Heartbeat Drummer and Pop the Pressure.'
  },
  letters: {
    title: 'Letters Never Sent – Emotional Release Game | Poovil',
    description: 'Write the letter you never sent and let it go. A gentle emotional-release exercise from Poovil.'
  },
  bloom: {
    title: 'Thought Bloom – Calming Puzzle Game | Poovil',
    description: 'A calming puzzle that helps you slow down and refocus. Free mindfulness game by Poovil.'
  },
  invaders: {
    title: 'Thought Invaders – Beat Negative Thoughts | Poovil',
    description: 'Defeat negative thoughts in this playful arcade game inspired by cognitive reframing. Free from Poovil.'
  },
  heartbeat: {
    title: 'Heartbeat Drummer – Breathing & Rhythm Game | Poovil',
    description: 'Match a calming heartbeat rhythm to slow your breathing and ease anxiety. Free from Poovil.'
  },
  pop_pressure: {
    title: 'Pop the Pressure – Stress Relief Game | Poovil',
    description: 'Pop away stress bubbles in this quick, satisfying stress-relief game from Poovil.'
  },
  mybookings: { title: 'My Bookings | Poovil', noindex: true },
  login: { title: 'Sign In | Poovil', noindex: true },
  admin: { title: 'Admin | Poovil', noindex: true }
};
const App = () => {
  const { activeSection, busy } = useApp();
  useSEO(SECTION_SEO[activeSection] || {});
  
  const isGame = ['letters', 'bloom', 'invaders', 'heartbeat', 'pop_pressure'].includes(activeSection);

  return (
    <>
      {/* 3D ANIMATED FLORAL BACKGROUND */}
      <FloralBackground />

      {/* LOADING BAR (shows while the site waits for Google Sheets) */}
      <TopProgressBar active={busy} />

      {/* TOAST SYSTEM */}
      <Toast />

      {/* CORE ROUTER / COORDINATOR */}
      {activeSection === 'login' ? (
        <Login />
      ) : activeSection === 'admin' ? (
        <AdminDashboard />
      ) : (
        <div id="userApp" className="page active" style={{ flexDirection: 'column', height: isGame ? '100vh' : 'auto', overflow: isGame ? 'hidden' : 'auto' }}>
          <Navigation />
          
          <main style={{ flex: 1, position: 'relative', zIndex: 1, overflow: isGame ? 'hidden' : 'visible' }}>
            {activeSection === 'about' && <About />}
            {activeSection === 'consultants' && <Consultants />}
            {activeSection === 'booking' && <Booking />}
            {activeSection === 'games_hub' && <GamesHub />}
            {activeSection === 'letters' && <LettersNeverSent />}
            {activeSection === 'bloom' && <ThoughtBloom />}
            {activeSection === 'invaders' && <ThoughtInvaders />}
            {activeSection === 'heartbeat' && <HeartbeatDrummer />}
            {activeSection === 'pop_pressure' && <PopPressure />}
            {activeSection === 'mybookings' && <MyBookings />}
            {activeSection === 'queries' && <Queries />}
            {activeSection === 'reachus' && <ReachUs />}
            {activeSection === 'services' && <Services />}
            {activeSection === 'blog' && <Blog />}
          </main>

          {!isGame && <Footer />}
        </div>
      )}
    </>
  );
};

export default App;
