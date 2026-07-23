"use client";

import { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import SplashScreen from "../src/components/splash/SplashScreen";
import { Button } from "@/components/ui/button";
import { supabase } from "../src/utils/supabase";
import ChatInterface from "../src/components/chat/ChatInterface";

export default function LandingPage() {
  const [user, setUser] = useState<any>(null);
  const [isBooting, setIsBooting] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Aktifkan flag mounted saat sudah di browser
    setMounted(true);

    // 1. Ambil data user yang aktif saat ini saat pertama kali load
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });

    // 2. Dengarkan perubahan status auth (login/logout) secara real-time
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    // Timer untuk Splash Screen
    const timer = setTimeout(() => {
      setIsBooting(false);
    }, 2500);

    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, []);

  // Fungsi pemicu login Google OAuth
  const handleLogin = async () => {
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      //  Arahkan langsung ke halaman utama
      redirectTo: `${window.location.origin}`,
    },
  });
};

  // Fungsi pemicu logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white bg-gradient-to-b from-slate-950 to-purple-950/30 flex flex-col">
      <AnimatePresence>
        {isBooting && <SplashScreen />}
      </AnimatePresence>

      {/* Navbar */}
      <nav className="flex justify-between items-center p-6 border-b border-purple-900/50 backdrop-blur-md sticky top-0 bg-slate-950/50 z-50 transition-all">
        <div 
          className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-slate-200 bg-clip-text text-transparent italic cursor-pointer"
          onClick={() => setShowChat(false)}
        >
          Fazora.ai
        </div>
        <div className="hidden md:flex space-x-6 text-slate-300">
          <a href="#" className="hover:text-purple-400 transition">Features</a>
          <a href="#" className="hover:text-purple-400 transition">Pricing</a>
          <a href="#" className="hover:text-purple-400 transition">About</a>
        </div>

        {/* Tombol Login/Logout Dinamis */}
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-purple-300 hidden sm:inline">{user.email}</span>
            <Button 
              variant="outline" 
              onClick={handleLogout}
              className="border-red-500/50 bg-transparent text-red-200 hover:bg-red-900/20"
            >
              Logout
            </Button>
          </div>
        ) : (
          <Button 
            variant="outline" 
            onClick={handleLogin}
            className="border-purple-500/50 bg-transparent text-purple-200 hover:bg-purple-900/20"
          >
            Login Google
          </Button>
        )}
      </nav>

      {/* Area Konten Dinamis (Hero vs Chat) */}
      <div className="flex-grow flex flex-col justify-center">
        {!showChat ? (
          <section className="flex flex-col items-center justify-center py-20 px-4 text-center animate-in fade-in duration-700">
            <h2 className="text-5xl md:text-6xl font-extrabold mb-6 tracking-tight">
              Masa Depan AI di <br /> 
              <span className="text-purple-500">Jari Tangan Anda</span>
            </h2>
            <p className="text-slate-400 max-w-2xl mb-8 text-lg">
              Fazora AI membantu otomasi alur kerja Anda dengan kecerdasan buatan tercepat dan terakurat.
            </p>
            <Button 
              size="lg" 
              onClick={() => setShowChat(true)} 
              className="bg-purple-600 hover:bg-purple-700 text-white shadow-[0_0_20px_rgba(147,51,234,0.3)] transition-all transform hover:scale-105"
            >
              Mulai Sekarang
            </Button>
          </section>
        ) : (
          <section className="py-10 px-4 animate-in fade-in zoom-in-95 duration-500 ease-out flex-grow flex items-center">
            {/* Render ChatInterface secara aman hanya setelah dipasang di client browser */}
            {mounted && <ChatInterface/>}
          </section>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-purple-900/30 py-8 px-10 text-center mt-auto">
        <p className="text-slate-500 text-sm">
          © 2026 Fazora AI. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
