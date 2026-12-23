import { logout } from './auth.js';

// Todos los archivos viven en la misma carpeta, así que los links son
// directos: no hay rutas con ../ ni carpetas que calcular.
export function renderTopbar(profile, loginPath = 'login.html') {
  const el = document.getElementById('topbar');
  if (!el) return;
  const isAdmin = profile?.rol === 'admin';

  el.innerHTML = `
    <div class="brand">BAUMSYSTEM · Operaciones</div>
    <nav>
      <a href="mi-semana.html">Mi semana</a>
      ${isAdmin ? `<a href="semana.html">Hoja de la semana</a>` : ''}
      <a href="mis-campos.html">${isAdmin ? 'Campos por supervisor' : 'Mis campos'}</a>
      <a href="historial.html">Historial</a>
      ${isAdmin ? `
      <a href="planificador.html">Planificador</a>
      <a href="plantilla.html">Plantilla mensual</a>
      <a href="dashboard.html">Dashboard</a>
      <a href="campos.html">Campos</a>` : ''}
    </nav>
    <div style="display:flex;align-items:center;gap:10px;">
      <span style="font-size:0.85rem;opacity:0.85;">${profile?.nombre_completo ?? ''}${isAdmin ? ' · admin' : ''}</span>
      <button id="logoutBtn" type="button">Salir</button>
    </div>
  `;

  document.getElementById('logoutBtn').addEventListener('click', () => logout(loginPath));
}
