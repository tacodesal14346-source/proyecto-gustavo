/* =========================================================
   PREPA HORIZONTE — JavaScript
   ========================================================= */

/* =========================================================
   CLASE 4 · DOM, EVENTOS Y LOCALSTORAGE
   ========================================================= */

// ---------- 1. Seleccionar elementos del HTML ----------
const header = document.getElementById('header');
const navMenu = document.getElementById('nav-menu');
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.querySelectorAll('.nav__link');
const themeToggle = document.getElementById('theme-toggle');

// ---------- 2. Menú hamburguesa (celular) ----------
function cerrarMenu() {
  navMenu.classList.remove('show');
  navToggle.textContent = '☰';
  navToggle.setAttribute('aria-expanded', 'false');
}

navToggle.addEventListener('click', () => {
  const abierto = navMenu.classList.toggle('show');
  navToggle.textContent = abierto ? '✕' : '☰';
  navToggle.setAttribute('aria-expanded', abierto);
});

// Al elegir una opción, el menú se cierra
navLinks.forEach(link => link.addEventListener('click', cerrarMenu));

// ---------- 3. Modo oscuro (se recuerda con localStorage) ----------
function aplicarTema(tema) {
  document.documentElement.setAttribute('data-theme', tema);
  themeToggle.textContent = tema === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('tema', tema);
}

aplicarTema(localStorage.getItem('tema') || 'light');

themeToggle.addEventListener('click', () => {
  const temaActual = document.documentElement.getAttribute('data-theme');
  aplicarTema(temaActual === 'dark' ? 'light' : 'dark');
});

// ---------- 4. Header con sombra y enlace activo al hacer scroll ----------
const secciones = document.querySelectorAll('section[id]');

function actualizarNavegacion() {
  header.classList.toggle('scrolled', window.scrollY > 50);

  let seccionActual = '';
  secciones.forEach(seccion => {
    if (window.scrollY >= seccion.offsetTop - 150) {
      seccionActual = seccion.id;
    }
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === '#' + seccionActual);
  });
}

window.addEventListener('scroll', actualizarNavegacion);
actualizarNavegacion();

// ---------- 5. Contadores animados ----------
function animarContador(elemento) {
  const meta = Number(elemento.dataset.count);
  const sufijo = elemento.dataset.suffix || '';
  const duracion = 2000; // milisegundos
  const inicio = performance.now();

  function paso(ahora) {
    const progreso = Math.min((ahora - inicio) / duracion, 1);
    const suave = 1 - Math.pow(1 - progreso, 3); // empieza rápido y frena al final
    elemento.textContent = Math.floor(suave * meta).toLocaleString('es-MX') + sufijo;
    if (progreso < 1) requestAnimationFrame(paso);
  }

  requestAnimationFrame(paso);
}

document.querySelectorAll('[data-count]').forEach(animarContador);

// ---------- 6. Acordeón de preguntas frecuentes ----------
const faqItems = document.querySelectorAll('.faq__item');

faqItems.forEach(item => {
  const pregunta = item.querySelector('.faq__question');

  pregunta.addEventListener('click', () => {
    const estabaAbierto = item.classList.contains('open');

    // Cerramos todas...
    faqItems.forEach(otro => {
      otro.classList.remove('open');
      otro.querySelector('.faq__question').setAttribute('aria-expanded', 'false');
    });

    // ...y abrimos la que se tocó (si estaba cerrada)
    if (!estabaAbierto) {
      item.classList.add('open');
      pregunta.setAttribute('aria-expanded', 'true');
    }
  });
});
