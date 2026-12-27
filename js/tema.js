// Fundación Cuenca Viva — modo claro / oscuro
// Se carga en el <head> para aplicar el tema antes de pintar la página y evitar un destello.

(() => {
  const CLAVE = 'tema';
  const raiz = document.documentElement;
  const sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)');

  // localStorage puede estar bloqueado (navegación privada, cookies desactivadas)
  const leerGuardado = () => {
    try {
      const valor = localStorage.getItem(CLAVE);
      return valor === 'oscuro' || valor === 'claro' ? valor : null;
    } catch (e) {
      return null;
    }
  };

  const guardar = (tema) => {
    try { localStorage.setItem(CLAVE, tema); } catch (e) { /* se aplica solo en esta página */ }
  };

  const aplicar = (tema) => {
    raiz.dataset.tema = tema;
    const interruptor = document.querySelector('.interruptor-tema');
    if (interruptor) interruptor.setAttribute('aria-checked', String(tema === 'oscuro'));
  };

  // Sin una elección guardada se sigue la preferencia del dispositivo
  const temaActual = () => leerGuardado() || (sistemaOscuro.matches ? 'oscuro' : 'claro');

  aplicar(temaActual());

  document.addEventListener('DOMContentLoaded', () => {
    aplicar(raiz.dataset.tema);
    const interruptor = document.querySelector('.interruptor-tema');
    if (!interruptor) return;
    interruptor.addEventListener('click', () => {
      const nuevo = raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
      guardar(nuevo);
      aplicar(nuevo);
    });
  });

  sistemaOscuro.addEventListener('change', () => aplicar(temaActual()));

  // Mantiene sincronizadas las demás pestañas abiertas y las páginas restauradas con "Atrás"
  window.addEventListener('storage', (e) => { if (e.key === CLAVE) aplicar(temaActual()); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) aplicar(temaActual()); });
})();
