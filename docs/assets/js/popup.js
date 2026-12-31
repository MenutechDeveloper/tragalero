// Abre la ventana con el iframe.
document.getElementById('openIframe').addEventListener('click', () => {
  document.getElementById('iframePopup').style.display = 'flex';
});

// Cierra la ventana del iframe.
document.getElementById('closeIframe').addEventListener('click', () => {
  document.getElementById('iframePopup').style.display = 'none';
});
