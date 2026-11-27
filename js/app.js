// Funciones de sesión, como en el ejercicio de clase.
function cerrarSesion() {
    sessionStorage.removeItem("sesionActiva");
    window.location.href = "../index.html";
}

function verificarAcceso(rolRequerido) {
    const sesion = JSON.parse(sessionStorage.getItem("sesionActiva"));

    if (!sesion) {
        window.location.href = "../index.html";
        return false;
    } else if (sesion.rol !== rolRequerido) {
        if (sesion.rol === "admin") {
            window.location.href = "admin.html";
        } else if (sesion.rol === "user") {
            window.location.href = "usuario.html";
        } else {
            cerrarSesion();
        }
        return false;
    } else {
        document.getElementById("infoUsuario").textContent = "Hola, " + sesion.user;
        document.getElementById("contenido").hidden = false;
        return true;
    }
}

// Obtener las recetas guardadas o consultar la API por primera vez.
async function obtenerRecetas() {
    const guardadas = localStorage.getItem("recetario_basico_recetas");
    if (guardadas !== null) {
        return JSON.parse(guardadas);
    }

    const res = await fetch("https://dummyjson.com/recipes?limit=0");
    if (!res.ok) {
        throw new Error("No se pudieron cargar las recetas.");
    }
    const data = await res.json();
    guardarRecetas(data.recipes);
    return data.recipes;
}

function guardarRecetas(recetas) {
    localStorage.setItem("recetario_basico_recetas", JSON.stringify(recetas));
}
