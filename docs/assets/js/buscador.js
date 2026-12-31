// Pinta los restaurantes según el radio o el texto buscado.
function mostrarRestaurantes(radio, filtroNombre = "") {
    const grid = document.getElementById('restaurantsGrid');
    grid.innerHTML = "";

    let lista = restaurantes;

    // Con texto en el buscador se ignora el radio y se muestran todos.
    if (filtroNombre.trim() === "") {
        // Filtro por radio, solo si el navegador dio la ubicación.
        if (latUser !== null && lonUser !== null && radio < 9999) {
            lista = lista
                .map(r => {
                    const distancia = calcularDistancia(latUser, lonUser, r.lat, r.lon);
                    return { ...r, distancia };
                })
                .filter(r => r.distancia <= radio)
                .sort((a, b) => a.distancia - b.distancia);
        }
    } else {
        // La búsqueda por texto recorre todos los restaurantes y el selector vuelve a "Todos".
        document.getElementById('radioBusqueda').value = "9999";
        lista = restaurantes.filter(r => r.nombre.toLowerCase().includes(filtroNombre.toLowerCase()));
    }

    // Resultados o mensaje cuando no hay coincidencias.
    if (lista.length === 0) {
        const mensaje = document.createElement('p');
        mensaje.textContent = "No se encontraron restaurantes.";
        mensaje.style.textAlign = "center";
        mensaje.style.color = "#555";
        mensaje.style.padding = "20px 0";
        grid.appendChild(mensaje);
    } else {
        lista.forEach(r => {
            const link = document.createElement('a');
            link.href = r.url;
            link.innerHTML = `<img src="${r.imagen}" alt="${r.nombre}">`;
            grid.appendChild(link);
        });
    }
}

// Pide la ubicación al cargar la página.
if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            latUser = pos.coords.latitude;
            lonUser = pos.coords.longitude;
            mostrarRestaurantes(parseInt(document.getElementById('radioBusqueda').value));
        },
        () => mostrarRestaurantes(9999)
    );
} else {
    mostrarRestaurantes(9999);
}

// Al cambiar el radio se vuelve a pintar la lista.
document.getElementById('radioBusqueda').addEventListener('change', function() {
    mostrarRestaurantes(
        parseInt(this.value),
        document.getElementById('searchInput').value
    );
});

// Búsqueda en vivo mientras se escribe.
document.getElementById('searchInput').addEventListener('input', function() {
    mostrarRestaurantes(
        parseInt(document.getElementById('radioBusqueda').value),
        this.value
    );
});
