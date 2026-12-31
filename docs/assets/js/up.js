$(document).ready(function () {
    // El botón de subir aparece en cuanto la página deja el inicio.
    $('.ir-arriba').click(function () {
        $('body, html').animate({ scrollTop: '0px' }, 300);
    });

    // Muestra u oculta el botón según el desplazamiento.
    $(window).scroll(function () {
        if ($(this).scrollTop() > 0) {
            $('.ir-arriba').slideDown(300);
        } else {
            $('.ir-arriba').slideUp(300);
        }
    });
});
