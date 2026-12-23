// Utilidades compartidas: fechas, colores por supervisor, formato.

export function toISODate(d) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// Devuelve el lunes (como Date, a medianoche local) de la semana que contiene `date`.
export function mondayOf(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0=domingo .. 6=sábado
  const diff = (day === 0 ? -6 : 1 - day); // si es domingo retrocede 6 días
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function nombreDia(date) {
  const idx = (date.getDay() + 6) % 7; // lunes=0
  return DIAS[idx];
}

export function fechaCorta(date) {
  return `${date.getDate()}-${MESES[date.getMonth()]}`;
}

export function rangoSemanaTexto(monday) {
  const friday = addDays(monday, 4);
  return `Semana del ${fechaCorta(monday)} al ${fechaCorta(friday)}`;
}

// Lunes a viernes de la semana, como array de Date
export function diasHabiles(monday) {
  return [0, 1, 2, 3, 4].map((n) => addDays(monday, n));
}

// Ordenado de más específico a menos, y comparado con "empieza con" porque
// profiles.nombre_completo trae el nombre completo (ej. "Jose Miguel Ortega"),
// no solo el primer nombre.
const SUP_CLASS = [
  ['Jose Miguel', 'josemiguel'],
  ['Esteban', 'esteban'],
  ['Javier', 'javier'],
  ['Cesar', 'cesar'],
];

// Devuelve el sufijo de color ('esteban', 'josemiguel', 'javier', 'cesar' o 'sin')
// para un nombre completo. Se usa tanto para el badge como para chips/botones
// del planificador, así el color de cada supervisor es siempre el mismo en toda la app.
export function supervisorClase(nombre) {
  if (!nombre) return 'sin';
  const match = SUP_CLASS.find(([prefix]) => nombre.startsWith(prefix));
  return match ? match[1] : 'sin';
}

export function badgeSupervisor(nombre) {
  if (!nombre) return `<span class="badge badge-sin">Sin asignar</span>`;
  const cls = supervisorClase(nombre);
  return `<span class="badge badge-${cls}">${escapeHtml(nombre)}</span>`;
}

export function escapeHtml(s) {
  if (s === null || s === undefined) return '';
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// ---------------------------------------------------------------
// Avisos y confirmaciones DENTRO de la página.
// Antes se usaban alert() y confirm() del navegador: ventanas grises
// que cortan la pantalla y no se pueden leer bien en el teléfono.
// ---------------------------------------------------------------

// Muestra un aviso arriba del contenido. tipo: 'ok' | 'error' | 'info'
export function aviso(tipo, texto, donde = 'msg') {
  const cont = document.getElementById(donde);
  if (!cont) return;
  cont.innerHTML = `<div class="msg msg-${tipo}">${escapeHtml(texto)}</div>`;
  cont.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  if (tipo === 'ok') {
    clearTimeout(cont._t);
    cont._t = setTimeout(() => { cont.innerHTML = ''; }, 4000);
  }
}

export function limpiarAviso(donde = 'msg') {
  const cont = document.getElementById(donde);
  if (cont) cont.innerHTML = '';
}

// Confirmación en la misma página. Devuelve true o false.
export function confirmar({ titulo, texto = '', aceptar = 'Sí, continuar', cancelar = 'Cancelar', peligro = false }) {
  return new Promise((resolve) => {
    const capa = document.createElement('div');
    capa.className = 'confirm-capa';
    capa.innerHTML = `
      <div class="confirm-caja" role="dialog" aria-modal="true">
        <h3>${escapeHtml(titulo)}</h3>
        ${texto ? `<p>${escapeHtml(texto)}</p>` : ''}
        <div class="confirm-botones">
          <button type="button" class="secondary" data-no>${escapeHtml(cancelar)}</button>
          <button type="button" class="${peligro ? 'peligro' : ''}" data-si>${escapeHtml(aceptar)}</button>
        </div>
      </div>`;
    const cerrar = (r) => { document.removeEventListener('keydown', tecla); capa.remove(); resolve(r); };
    const tecla = (e) => { if (e.key === 'Escape') cerrar(false); };
    capa.querySelector('[data-no]').addEventListener('click', () => cerrar(false));
    capa.querySelector('[data-si]').addEventListener('click', () => cerrar(true));
    capa.addEventListener('click', (e) => { if (e.target === capa) cerrar(false); });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(capa);
    capa.querySelector('[data-si]').focus();
  });
}
