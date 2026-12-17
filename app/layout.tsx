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
    title: `${settings?.store_name || 'Sree Poola Jada'} | Bridal & Traditional Floral Jadas`,
    description: settings?.hero_tagline || 'Order custom fresh and silk Poola Jadas online.',
    openGraph: {
      title: settings?.store_name || 'Sree Poola Jada',
      description: settings?.hero_tagline,
      images: settings?.logo_url ? [settings.logo_url] : [],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { data: settings } = await supabaseServer
    .from('site_settings')
    .select('*')
    .single();

  const resolvedMapLink =
    settings?.map_url?.trim() ||
    (settings?.store_address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.store_address)}`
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
                  <div className="h-14 w-14 aspect-square rounded-full overflow-hidden bg-white p-0.5 shadow-md ring-2 ring-amber-300 shrink-0">
                    <img
                      src={settings.logo_url}
                      alt={settings.store_name || 'Sree Poola Jada'}
                      className="h-full w-full object-cover rounded-full"
                    />
                  </div>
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

          {/* Slim Gold Address, Phone Number & Google Maps Icon Bar at Bottom of Header */}
          {(settings?.store_address || settings?.store_phone || settings?.map_url) && (
            <div className="bg-amber-300 border-t border-amber-400 px-6 py-1 text-[11px] md:text-xs text-rose-950">
              <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-semibold min-w-0">
                  {settings?.store_address && (
                    <span className="flex items-center gap-1 truncate">
                      <span className="text-rose-900 shrink-0">📍</span>
                      <span className="truncate">
                        <strong className="text-rose-900">Address:</strong>{' '}
                        {settings.store_address}
                      </span>
                    </span>
                  )}

                  {settings?.store_phone && (
                    <a
                      href={`tel:${settings.store_phone.replace(/\s+/g, '')}`}
                      className="flex items-center gap-1 text-rose-950 hover:text-rose-800 shrink-0"
                    >
                      <span>📞</span>
                      <span>
                        <strong className="text-rose-900">Phone:</strong>{' '}
                        {settings.store_phone}
                      </span>
                    </a>
                  )}
                </div>

                {resolvedMapLink && (
                  <a
                    href={resolvedMapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open in Google Maps"
                    aria-label="Open in Google Maps"
                    className="inline-flex items-center justify-center bg-white hover:bg-amber-50 border border-rose-950/20 p-1 rounded-full shadow-sm transition shrink-0"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M12 2C8.13 2 5 5.13 5 9c0 1.74.5 3.37 1.41 4.84.95 1.54 2.2 2.86 3.16 4.4.47.75.81 1.45 1.17 2.26.26.55.47 1.5 1.26 1.5s1-.95 1.25-1.5c.37-.81.7-1.51 1.17-2.26.96-1.53 2.21-2.85 3.16-4.4C18.5 12.37 19 10.74 19 9c0-3.87-3.13-7-7-7z"
                      />
                      <path
                        fill="#4285F4"
                        d="M12 2v7l4.95-4.95C15.68 2.78 13.93 2 12 2z"
                      />
                      <path
                        fill="#34A853"
                        d="M7.05 13.95L12 9v13c-.79 0-1-.95-1.26-1.5-.36-.81-.7-1.51-1.17-2.26-.8-1.28-1.78-2.4-2.52-4.29z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5 9c0 1.74.5 3.37 1.41 4.84.2.32.42.63.64.93L12 9H5z"
                      />
                      <circle cx="12" cy="9" r="2.7" fill="#FFFFFF" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Traditional Hanging Mango Leaves (Mamidi Toranam) & Marigolds */}
          <div
            aria-hidden="true"
            className="anim-toranam-sway pointer-events-none absolute -left-2 -right-2 -bottom-7 h-7 overflow-hidden drop-shadow-sm"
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
