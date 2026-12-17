// Fundación Rómulo Raggio: comportamiento compartido por todas las páginas.
document.documentElement.classList.add("js");

// ---------------------------------------------------------
// 1. Navbar: alto real (para el índice fijo de Nuestra historia)
//    y cierre automático del menú en mobile
// ---------------------------------------------------------
(function () {
    const encabezado = document.querySelector(".encabezado");
    const menu = document.getElementById("navbarSupportedContent");
    const botonMenu = document.querySelector(".boton-menu");

    function medirNavbar() {
        if (!encabezado || (menu && menu.classList.contains("show"))) return;
        document.documentElement.style.setProperty("--alto-nav", encabezado.offsetHeight + "px");
    }

    medirNavbar();
    window.addEventListener("resize", medirNavbar);
    window.addEventListener("load", medirNavbar);

    if (!menu || !botonMenu) return;

    menu.addEventListener("show.bs.collapse", function () {
        botonMenu.setAttribute("aria-label", "Cerrar menú");
    });

    menu.addEventListener("hide.bs.collapse", function () {
        botonMenu.setAttribute("aria-label", "Abrir menú");
    });

    // Al tocar una opción del menú en mobile, el menú se cierra
    menu.addEventListener("click", function (evento) {
        if (evento.target.closest("a, button") && menu.classList.contains("show")) {
            bootstrap.Collapse.getOrCreateInstance(menu).hide();
        }
    });

    // La tecla Escape también cierra el menú
    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape" && menu.classList.contains("show")) {
            bootstrap.Collapse.getOrCreateInstance(menu).hide();
            botonMenu.focus();
        }
    });
})();

// ---------------------------------------------------------
// 2. Formulario de reserva con confirmación
// ---------------------------------------------------------
(function () {
    const form = document.getElementById("formReserva");
    if (!form) return;

    const mensaje = document.getElementById("mensajeReserva");
    const resumen = document.getElementById("resumenReserva");
    const fecha = document.getElementById("fecha");
    const avisoFecha = document.getElementById("avisoFecha");

    // Si se llega desde un curso o evento, se muestra qué se está reservando
    const actividad = new URLSearchParams(window.location.search).get("actividad");
    if (actividad) {
        document.getElementById("nombreActividad").textContent = actividad;
        document.getElementById("campoActividad").value = actividad;
        document.getElementById("reservaActividad").hidden = false;
    }

    // No se puede elegir una fecha pasada
    const hoy = new Date();
    hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
    fecha.min = hoy.toISOString().slice(0, 10);

    // Las salas abren de lunes a viernes
    function validarFecha() {
        fecha.setCustomValidity("");

        if (!fecha.value) {
            avisoFecha.textContent = "Elegí la fecha de tu visita.";
            return;
        }

        if (fecha.value < fecha.min) {
            fecha.setCustomValidity("Fecha pasada");
            avisoFecha.textContent = "Elegí una fecha a partir de hoy.";
            return;
        }

        const dia = new Date(fecha.value + "T12:00").getDay();
        if (dia === 0 || dia === 6) {
            fecha.setCustomValidity("Fin de semana");
            avisoFecha.textContent = "Las salas abren de lunes a viernes. Elegí otro día.";
        }
    }

    fecha.addEventListener("change", validarFecha);
    fecha.addEventListener("input", validarFecha);

    form.addEventListener("submit", function (evento) {
        evento.preventDefault();
        validarFecha();

        if (!form.checkValidity()) {
            form.classList.add("validado");
            const primerError = form.querySelector(":invalid");
            if (primerError) primerError.focus();
            return;
        }

        const datos = new FormData(form);
        const nombre = datos.get("Nombre").trim().split(" ")[0];
        const fechaTexto = new Date(fecha.value + "T12:00").toLocaleDateString("es-AR", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

        const queReserva = actividad ? "un lugar en «" + actividad + "»" : "una visita";
        resumen.textContent =
            nombre + ", pediste " + queReserva + " para el " + fechaTexto.replace(",", "") +
            ", a las " + datos.get("Horario") +
            ", para " + datos.get("Visitantes") +
            ". Te escribiremos a " + datos.get("Email") + ".";

        form.hidden = true;
        mensaje.hidden = false;
        mensaje.focus();
        mensaje.scrollIntoView({ block: "start" });
    });

    // "Hacer otra reserva" vuelve a mostrar el formulario vacío
    document.getElementById("otraReserva").addEventListener("click", function () {
        form.reset();
        form.classList.remove("validado");
        fecha.setCustomValidity("");
        mensaje.hidden = true;
        form.hidden = false;
        form.querySelector("input").focus();
    });
})();

// ---------------------------------------------------------
// 2b. Carrusel de Arquitectura: la leyenda cambia con cada foto
// ---------------------------------------------------------
(function () {
    const carrusel = document.getElementById("carruselArquitectura");
    const leyenda = document.getElementById("leyendaArquitectura");
    if (!carrusel || !leyenda) return;

    carrusel.addEventListener("slid.bs.carousel", function (evento) {
        leyenda.textContent = evento.relatedTarget.dataset.leyenda;
    });
})();

// ---------------------------------------------------------
// 3. Nuestra historia: los capítulos aparecen al hacer scroll
// ---------------------------------------------------------
(function () {
    const bloques = document.querySelectorAll(".revelar");
    const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!bloques.length || reducirMovimiento || !("IntersectionObserver" in window)) return;

    document.documentElement.classList.add("revela");

    const observador = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
            if (entrada.isIntersecting) {
                entrada.target.classList.add("visible");
                observador.unobserve(entrada.target);
            }
        });
    }, { rootMargin: "0px 0px -10% 0px" });

    bloques.forEach(function (bloque) {
        observador.observe(bloque);
    });
})();
