import { useEffect, useState } from "react";
import Navbar from "../components/public/Navbar";
import Hero from "../components/public/Hero";
import ServicesSection from "../components/public/ServicesSection";
import About from "../components/public/About";
import Booking from "../components/public/Booking";
import Footer from "../components/public/Footer";
import { supabase, isSupabaseConfigured, isMissingTableError } from "../lib/supabase";
import type { BusinessSettings, Service } from "../lib/types";

export default function PublicSite() {
  const [services, setServices] = useState<Service[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  // The catalog tables don't exist: a fresh database without the setup SQL.
  const [catalogMissing, setCatalogMissing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    let active = true;

    (async () => {
      setLoadFailed(false);
      setCatalogMissing(false);
      try {
        const [servicesRes, settingsRes] = await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("is_active", true)
            .order("created_at", { ascending: true }),
          supabase
            .from("business_settings")
            .select("*")
            .limit(1)
            .maybeSingle(),
        ]);

        if (!active) return;

        if (servicesRes.error || settingsRes.error) setLoadFailed(true);
        if (
          isMissingTableError(servicesRes.error) ||
          isMissingTableError(settingsRes.error)
        )
          setCatalogMissing(true);
        if (servicesRes.data) setServices(servicesRes.data as Service[]);
        if (settingsRes.data)
          setSettings(settingsRes.data as BusinessSettings);
      } catch {
        if (active) setLoadFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <div className="min-h-screen bg-[#f7f7f5] text-ink-900">
      {!isSupabaseConfigured && (
        <div className="relative z-50 bg-amber-50 px-4 py-2 text-center text-xs font-semibold text-amber-800">
          Supabase isn't configured yet — paste your VITE_SUPABASE_URL and
          VITE_SUPABASE_ANON_KEY into <code>.env</code> and restart{" "}
          <code>npm run dev</code>.
        </div>
      )}
      <Navbar settings={settings} />
      <main>
        <Hero settings={settings} />
        <ServicesSection services={services} loading={loading} />
        <About settings={settings} />
        <Booking
          services={services}
          settings={settings}
          loadFailed={loadFailed}
          catalogMissing={catalogMissing}
          onRetryLoad={() => setAttempt((n) => n + 1)}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
