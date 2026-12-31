// Inicia la galería solo en las páginas que tienen enlaces marcados.
if (document.querySelectorAll('[data-bss-baguettebox]').length > 0) {
   baguetteBox.run('[data-bss-baguettebox]', { animation: 'slideIn' });
}
