import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import './globals.css';

export const revalidate = 0;

const supabaseServer = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export async function generateMetadata(): Promise<Metadata> {
  const { data: settings } = await supabaseServer
    .from('site_settings')
    .select('*')
    .single();

  return {
    title: `${
      settings?.store_name || 'Sree Poola Jada'
    } | Bridal & Traditional Floral Jadas`,
    description:
      settings?.hero_tagline ||
      'Order custom fresh and silk Poola Jadas online.',
    openGraph: {
      title: settings?.store_name || 'Sree Poola Jada',
      description: settings?.hero_tagline,
      images: settings?.logo_url ? [settings.logo_url] : [],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: settings } = await supabaseServer
    .from('site_settings')
    .select('*')
    .single();

  const resolvedMapLink =
    settings?.map_url?.trim() ||
    (settings?.store_address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          settings.store_address
        )}`
      : '');

  return (
    <html lang="en">
      <body className="flower-garden-bg min-h-screen text-stone-900">
        <header className="sticky top-0 z-40 maroon-floral-header border-b-2 border-amber-400 shadow-md relative">
          {/* Top Main Brand & Admin Navigation Row */}
          <div className="px-6 py-3.5">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              <a href="/" className="flex items-center gap-3.5">
                {settings?.logo_url && (
                  <img
                    src={settings.logo_url}
                    alt={settings.store_name}
                    className="h-12 w-auto object-contain rounded-lg bg-white/95 p-0.5 shadow-sm ring-2 ring-amber-300/60"
                  />
                )}
                <div className="bg-rose-950/75 backdrop-blur-[2px] px-3 py-1 rounded-lg">
                  <span className="text-2xl font-serif font-bold text-amber-200 block leading-tight drop-shadow">
                    {settings?.store_name || 'Sree Poola Jada'}
                  </span>
                  <span className="text-xs text-amber-100 font-medium">
                    ✿ Handcrafted Bridal &amp; Traditional Floral Creations
                  </span>
                </div>
              </a>

              <a
                href="/admin"
                className="text-xs text-amber-200 hover:text-white border border-amber-400/40 bg-rose-950/85 px-3.5 py-1.5 rounded-lg font-medium shadow-sm transition shrink-0"
              >
                Admin Portal
              </a>
            </div>
          </div>

          {/* Slim Gold Address & Location Map Bar at Bottom of Header */}
          {(settings?.store_address || settings?.map_url) && (
            <div className="bg-amber-300 border-t border-amber-400 px-6 py-1 text-[11px] md:text-xs text-rose-950">
              <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold truncate">
                  <span className="text-rose-900 shrink-0">📍</span>
                  <span className="truncate">
                    <strong className="text-rose-900">Address:</strong>{' '}
                    {settings.store_address}
                  </span>
                </div>
                {resolvedMapLink && (
                  <a
                    href={resolvedMapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-rose-950 hover:bg-rose-900 text-amber-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold transition shrink-0"
                  >
                    🗺️ Map ↗
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Traditional Hanging Mango Leaves (Mamidi Toranam) & Marigolds */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 -bottom-7 h-7 overflow-hidden drop-shadow-sm"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='140' height='28' viewBox='0 0 140 28' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 1 Q35 7 70 1 Q105 7 140 1' stroke='%2314532d' stroke-width='2' fill='none'/%3E%3Cpath d='M22 2 C14 10, 14 19, 22 26 C30 19, 30 10, 22 2 Z' fill='%2315803d' stroke='%2314532d' stroke-width='0.9'/%3E%3Cpath d='M22 3 L22 24' stroke='%2386efac' stroke-width='0.9'/%3E%3Cpath d='M48 3 C40 11, 40 20, 48 27 C56 20, 56 11, 48 3 Z' fill='%2316a34a' stroke='%2314532d' stroke-width='0.9'/%3E%3Cpath d='M48 4 L48 25' stroke='%23bbf7d0' stroke-width='0.9'/%3E%3Ccircle cx='70' cy='8' r='5.5' fill='%23facc15' stroke='%23b45309' stroke-width='0.9'/%3E%3Ccircle cx='70' cy='8' r='2' fill='%23dc2626'/%3E%3Cpath d='M92 3 C84 11, 84 20, 92 27 C100 20, 100 11, 92 3 Z' fill='%2315803d' stroke='%2314532d' stroke-width='0.9'/%3E%3Cpath d='M92 4 L92 25' stroke='%2386efac' stroke-width='0.9'/%3E%3Cpath d='M118 2 C110 10, 110 19, 118 26 C126 19, 126 10, 118 2 Z' fill='%2316a34a' stroke='%2314532d' stroke-width='0.9'/%3E%3Cpath d='M118 3 L118 24' stroke='%23bbf7d0' stroke-width='0.9'/%3E%3Ccircle cx='140' cy='7' r='5' fill='%23f59e0b' stroke='%23b45309' stroke-width='0.9'/%3E%3Ccircle cx='0' cy='7' r='5' fill='%23f59e0b' stroke='%23b45309' stroke-width='0.9'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'repeat-x',
            }}
          />
        </header>

        {children}
      </body>
    </html>
  );
}
