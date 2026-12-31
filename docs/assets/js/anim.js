// Abre y cierra el menú de navegación en pantallas pequeñas.
const toggleMenu = document.querySelector('.toggle');
const navigation = document.querySelector('.navigation');

toggleMenu.onclick = function () {
    toggleMenu.classList.toggle('active');
    navigation.classList.toggle('active');
};
