// Requiere que la página haya cargado antes el script clásico:
// <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
// (así evitamos depender de imports ESM desde un CDN, que algunas redes bloquean).
const { V } = await import('./version.js?t=' + Date.now());
const { SUPABASE_URL, SUPABASE_ANON_KEY } = await import(`./config.js?v=${V}`);
export const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
