const { V } = await import('./version.js?t=' + Date.now());
const { logout } = await import(`./auth.js?v=${V}`);
// Todos los archivos viven en la misma carpeta, así que los links son directos.
//
// El menú de arriba tiene POCAS entradas a propósito: cada una abre una
// sección, y dentro de la sección hay una segunda fila de pestañas con las
// páginas que pertenecen a ella. Así no hay 8 links compitiendo arriba.
const SECCIONES = [
  {
    id: 'semana',
    titulo: 'Mi semana',
    paginas: [{ href: 'mi-semana.html', texto: 'Mi semana' }],
  },
  {
    id: 'planificar',
    titulo: 'Planificar',
    soloAdmin: true,
    paginas: [
      { href: 'planificador.html', texto: 'Armar la semana' },
      { href: 'plantilla.html', texto: 'Plantilla del mes' },
      { href: 'semana.html', texto: 'Hoja para imprimir' },
    ],
  },
  {
    id: 'campos',
    titulo: 'Campos',
    paginas: [
      { href: 'mis-campos.html', texto: 'Por supervisor', tituloSup: 'Mis campos' },
      { href: 'campos.html', texto: 'Editar el catálogo', soloAdmin: true },
    ],
  },
  {
    id: 'historial',
    titulo: 'Historial',
    paginas: [
      { href: 'historial.html', texto: 'Qué se visitó' },
      { href: 'dashboard.html', texto: 'Resumen del mes', soloAdmin: true },
    ],
  },
  {
    id: 'bonos',
    titulo: 'Bonos',
    soloAdmin: true,
    paginas: [{ href: 'bonos.html', texto: 'Bono de supervisores' }],
  },
];

function paginaActual() {
  const f = window.location.pathname.split('/').pop();
  return f && f.length ? f : 'index.html';
}

export function renderTopbar(profile, loginPath = 'login.html') {
  const el = document.getElementById('topbar');
  if (!el) return;
  const isAdmin = profile?.rol === 'admin';
  const aqui = paginaActual();

  const visibles = SECCIONES
    .filter((s) => !s.soloAdmin || isAdmin)
    .map((s) => ({ ...s, paginas: s.paginas.filter((p) => !p.soloAdmin || isAdmin) }))
    .filter((s) => s.paginas.length);

  const seccionActiva = visibles.find((s) => s.paginas.some((p) => p.href === aqui)) || visibles[0];

  el.innerHTML = `
    <div class="barra-sup">
      <div class="brand">BAUMSYSTEM<span>Operaciones</span></div>
      <nav class="nav-principal">
        ${visibles.map((s) => {
          const texto = s.id === 'campos' && !isAdmin ? 'Mis campos' : s.titulo;
          return `<a href="${s.paginas[0].href}"${s === seccionActiva ? ' class="activa"' : ''}>${texto}</a>`;
        }).join('')}
      </nav>
      <div class="yo">
        <span>${profile?.nombre_completo ?? ''}${isAdmin ? ' · admin' : ''}</span>
        <button id="logoutBtn" type="button">Salir</button>
      </div>
    </div>`;

  // La segunda fila solo aparece si la sección tiene más de una página.
  const sub = document.getElementById('subnav');
  if (sub) {
    if (seccionActiva && seccionActiva.paginas.length > 1) {
      sub.className = 'subnav';
      sub.innerHTML = seccionActiva.paginas.map((p) =>
        `<a href="${p.href}"${p.href === aqui ? ' class="activa"' : ''}>${p.texto}</a>`).join('');
    } else {
      sub.className = '';
      sub.innerHTML = '';
    }
  }

  document.getElementById('logoutBtn').addEventListener('click', () => logout(loginPath));
}
