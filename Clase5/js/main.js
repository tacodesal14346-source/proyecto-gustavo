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


/* =========================================================
   CLASE 5 · OBSERVERS, FILTROS, VALIDACIÓN Y ANIMACIONES
   ========================================================= */

// ---------- 7. Elementos que aparecen al hacer scroll ----------
const observador = new IntersectionObserver(entradas => {
  entradas.forEach(entrada => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('visible');
      observador.unobserve(entrada.target); // solo se anima una vez
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => observador.observe(el));

// ---------- 8. Efecto máquina de escribir ----------
const typed = document.getElementById('typed');
const palabras = ['sin límites', 'con ciencia', 'con arte', 'con tecnología', 'con valores'];
let indicePalabra = 0;
let indiceLetra = 0;
let borrando = false;

function escribir() {
  const palabra = palabras[indicePalabra];
  typed.textContent = palabra.slice(0, indiceLetra);

  if (!borrando && indiceLetra < palabra.length) {
    indiceLetra++;
  } else if (borrando && indiceLetra > 0) {
    indiceLetra--;
  } else {
    // Terminó de escribir o de borrar: cambiamos de modo
    borrando = !borrando;
    if (!borrando) indicePalabra = (indicePalabra + 1) % palabras.length;
    setTimeout(escribir, borrando ? 1500 : 300);
    return;
  }

  setTimeout(escribir, borrando ? 50 : 100);
}

escribir();

// ---------- 9. Filtro de talleres ----------
const botonesFiltro = document.querySelectorAll('.filter-btn');
const talleres = document.querySelectorAll('.workshop');

botonesFiltro.forEach(boton => {
  boton.addEventListener('click', () => {
    botonesFiltro.forEach(b => b.classList.remove('active'));
    boton.classList.add('active');

    const categoria = boton.dataset.filter;

    talleres.forEach(taller => {
      const coincide = categoria === 'todos' || taller.dataset.category === categoria;
      taller.classList.toggle('hide', !coincide);

      if (coincide) {
        // Truco para reiniciar la animación
        taller.classList.remove('pop');
        void taller.offsetWidth;
        taller.classList.add('pop');
      }
    });
  });
});

// ---------- 10. Validación del formulario ----------
const formulario = document.getElementById('contact-form');
formulario.noValidate = true; // desactivamos los globos del navegador: validamos nosotros

// Cada regla devuelve true o el mensaje de error
const reglas = {
  nombre: valor => valor.trim().length >= 3 || 'Escribe al menos 3 letras',
  correo: valor => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) || 'Escribe un correo válido',
  interes: valor => valor !== '' || 'Selecciona una opción',
  mensaje: valor => valor.trim().length >= 10 || 'El mensaje debe tener al menos 10 caracteres'
};

function validarCampo(campo) {
  const resultado = reglas[campo.name](campo.value);
  const error = campo.parentElement.querySelector('.form__error');

  if (resultado === true) {
    campo.classList.remove('error');
    campo.classList.add('success');
    error.textContent = '';
    return true;
  }

  campo.classList.remove('success');
  campo.classList.add('error');
  error.textContent = resultado;
  return false;
}

const campos = formulario.querySelectorAll('[name]');

// Si un campo tenía error, se revisa otra vez mientras el usuario escribe
campos.forEach(campo => {
  campo.addEventListener('input', () => {
    if (campo.classList.contains('error')) validarCampo(campo);
  });
});

formulario.addEventListener('submit', evento => {
  evento.preventDefault(); // evita que la página se recargue

  const resultados = [...campos].map(validarCampo);
  const todoCorrecto = resultados.every(Boolean);

  if (todoCorrecto) {
    const primerNombre = formulario.nombre.value.trim().split(' ')[0];
    mostrarToast(`¡Gracias, ${primerNombre}! Te contactaremos pronto 🎉`);
    formulario.reset();
    campos.forEach(campo => campo.classList.remove('success'));
  }
});

// ---------- 11. Notificación tipo "toast" ----------
function mostrarToast(mensaje) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = mensaje;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 50);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 500);
  }, 3500);
}

// ---------- 12. Botón "volver arriba" y barra de progreso ----------
const botonArriba = document.getElementById('to-top');
const barraProgreso = document.getElementById('progress-bar');

window.addEventListener('scroll', () => {
  botonArriba.classList.toggle('show', window.scrollY > 500);

  const total = document.documentElement.scrollHeight - window.innerHeight;
  barraProgreso.style.width = (window.scrollY / total) * 100 + '%';
});

// ---------- 13. Año automático en el footer ----------
document.getElementById('year').textContent = new Date().getFullYear();
