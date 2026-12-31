// Guarda el aviso de instalación que entrega el navegador.
let deferredPrompt;

document.addEventListener('DOMContentLoaded', () => {
  const installBtn = document.getElementById('installBtn');

  // El navegador avisa cuando la PWA se puede instalar.
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.classList.add('instalable');
  });

  // El botón abre el diálogo de instalación.
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) {
      alert('This app is already installed');
      return;
    }

    deferredPrompt.prompt();
    const choiceResult = await deferredPrompt.userChoice;

    // Solo se registra el resultado de la elección.
    console.log(choiceResult.outcome === 'accepted' ? 'Instalación aceptada' : 'Instalación descartada');

    deferredPrompt = null;
  });
});
