// Muestra los pasos cuando entran en pantalla.
function activarAnimacionesScroll() {
  const steps = document.querySelectorAll('.step');
  if (!steps.length) return;

  // Cada paso alterna la clase visible al 20% de avance del scroll.
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      entry.target.classList.toggle('visible', entry.isIntersecting);
    });
  }, { threshold: 0.2 });

  steps.forEach(step => observer.observe(step));
}
