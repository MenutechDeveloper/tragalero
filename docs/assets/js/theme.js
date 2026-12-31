// Cambia el tema visual de la página.
function setTheme(theme) {
    const themeButtons = document.querySelectorAll('[data-theme-value]');
    const htmlElement = document.documentElement;

    // Aplica el tema al documento y lo guarda en el navegador.
    htmlElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('theme', theme);

    // Marca el botón del tema que está activo.
    themeButtons.forEach(btn => {
        if (btn.getAttribute('data-theme-value') === theme) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Cambia el logo según el tema elegido.
    const logos = document.querySelectorAll('.logo-img, .login-logo, .navbar-brand img, .logo-main');
    let logoSrc = './assets/img/tragalero.png'; // Logo blanco, que es el del tema oscuro.

    if (theme === 'light') {
        logoSrc = './assets/img/tragalero_negro.png';
    } else if (theme === 'medio') {
        logoSrc = './assets/img/tragalero_amarillo.png';
    }

    logos.forEach(img => {
        img.src = logoSrc;
    });

    // Avisa a los demás scripts del cambio de tema.
    window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
}

// Queda disponible para el HTML.
window.setTheme = setTheme;

document.addEventListener('DOMContentLoaded', () => {
    const themeButtons = document.querySelectorAll('[data-theme-value]');

    // Recupera el tema guardado o usa el claro.
    let savedTheme = localStorage.getItem('theme') || 'light';
    const validThemes = ['light', 'dark', 'medio'];
    if (!validThemes.includes(savedTheme)) {
        savedTheme = 'light';
    }
    setTheme(savedTheme);

    themeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.getAttribute('data-theme-value');
            setTheme(theme);
        });
    });
});
