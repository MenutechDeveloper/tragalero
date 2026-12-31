// Filtra los elementos con clase .fc mientras se escribe en #buscador.
document.addEventListener("keyup", e => {
  if (!e.target.matches("#buscador")) return;

  if (e.key === "Escape") e.target.value = "";

  const texto = e.target.value.toLowerCase();

  document.querySelectorAll(".fc").forEach(item => {
    const coincide = item.textContent.toLowerCase().includes(texto);
    item.classList.toggle("filtro", !coincide);
  });
});
