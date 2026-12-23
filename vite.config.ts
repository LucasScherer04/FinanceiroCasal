import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Lê SOMENTE as variáveis públicas do Supabase, por nome (whitelist).
// Aceita tanto VITE_* (cadastro manual) quanto os nomes da integração Supabase <-> Vercel.
// A service_role key nunca é lida aqui, então nunca vai parar no bundle.
function pick(env: Record<string, string>, names: string[]) {
  for (const n of names) if (env[n]) return env[n]
  return ''
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  let supabaseUrl = pick(env, ['VITE_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_URL']).trim()
  // aceita URL colada com caminho extra (ex.: https://xxx.supabase.co/rest/v1/) e usa só a origem
  try {
    if (supabaseUrl) supabaseUrl = new URL(supabaseUrl).origin
  } catch {
    console.warn(`\n⚠️  URL do Supabase inválida: "${supabaseUrl}"\n`)
  }
  const supabaseKey = pick(env, [
    'VITE_SUPABASE_PUBLISHABLE_KEY',
    'VITE_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
    'SUPABASE_ANON_KEY',
    'SUPABASE_PUBLISHABLE_KEY',
  ])
  if (!supabaseUrl || !supabaseKey) {
    console.warn('\n⚠️  Variáveis do Supabase não encontradas. Veja .env.example\n')
  }

  return {
    define: {
      __SUPABASE_URL__: JSON.stringify(supabaseUrl),
      __SUPABASE_KEY__: JSON.stringify(supabaseKey),
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'icon.svg'],
        manifest: {
          name: 'Nosso Apê',
          short_name: 'Nosso Apê',
          description: 'Nossa caminhada até o apartamento dos sonhos',
          lang: 'pt-BR',
          start_url: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#ffffff',
          theme_color: '#047857',
          icons: [
            { src: 'pwa-64x64.png?v=2', sizes: '64x64', type: 'image/png' },
            { src: 'pwa-192x192.png?v=2', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png?v=2', sizes: '512x512', type: 'image/png' },
            { src: 'maskable-icon-512x512.png?v=2', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          navigateFallback: '/index.html',
          globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,woff2}'],
        },
      }),
    ],
  }
})
