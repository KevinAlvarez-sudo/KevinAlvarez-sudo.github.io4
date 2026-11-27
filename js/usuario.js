const catalogo = document.getElementById("catalogo");
const filtro = document.getElementById("filtro");
const categoriaSelect = document.getElementById("categoriaSelect");
const buscar = document.getElementById("buscar");
const todas = document.getElementById("todas");
const verFavoritos = document.getElementById("verFavoritos");
const estado = document.getElementById("estado");

let recetas = [];
let favoritos = [];
let soloFavoritos = false;
let claveFavoritos = "";

if (verificarAcceso("user")) {
    const sesion = JSON.parse(sessionStorage.getItem("sesionActiva"));
    claveFavoritos = "recetario_basico_favoritos_" + sesion.id;
    favoritos = JSON.parse(localStorage.getItem(claveFavoritos)) || [];
    cargarRecetas();
    buscar.addEventListener("click", mostrarRecetas);
    todas.addEventListener("click", () => cambiarVista(false));
    verFavoritos.addEventListener("click", () => cambiarVista(true));
}

async function cargarRecetas() {
    estado.textContent = "Cargando recetas...";
    try {
        recetas = await obtenerRecetas();
        cargarCategorias();
        mostrarRecetas();
    } catch (error) {
        estado.textContent = "Error al cargar las recetas. Recarga la página.";
    }
}

function cargarCategorias() {
    let categorias = [];
    for (let i = 0; i < recetas.length; i++) {
        for (let j = 0; j < recetas[i].mealType.length; j++) {
            const categoria = recetas[i].mealType[j];
            if (!categorias.includes(categoria)) {
                categorias.push(categoria);
                const opcion = document.createElement("option");
                opcion.value = categoria;
                opcion.textContent = categoria;
                categoriaSelect.appendChild(opcion);
            }
        }
    }
}

function cambiarVista(favoritosActivos) {
    soloFavoritos = favoritosActivos;
    filtro.value = "";
    categoriaSelect.value = "";
    if (soloFavoritos) {
        todas.className = "btn btn-outline-success mb-3";
        verFavoritos.className = "btn btn-success mb-3";
    } else {
        todas.className = "btn btn-success mb-3";
        verFavoritos.className = "btn btn-outline-success mb-3";
    }
    mostrarRecetas();
}

function mostrarRecetas() {
    catalogo.innerHTML = "";
    let cantidad = 0;
    const texto = filtro.value.trim().toLowerCase();
    const categoria = categoriaSelect.value;

    for (let i = 0; i < recetas.length; i++) {
        const receta = recetas[i];
        if (receta.name.toLowerCase().includes(texto) &&
            (categoria === "" || receta.mealType.includes(categoria)) &&
            (!soloFavoritos || favoritos.includes(receta.id))) {
            crearTarjeta(receta);
            cantidad++;
        }
    }
    estado.textContent = "Recetas encontradas: " + cantidad;
    if (cantidad === 0) estado.textContent = "No se encontraron recetas.";
}

// La estructura de la tarjeta es fija; los datos se agregan como texto.
function crearTarjeta(receta) {
    const columna = document.createElement("article");
    columna.className = "col-sm-6 col-lg-4";
    columna.innerHTML =
        '<div class="card h-100">' +
            '<img class="card-img-top receta-imagen">' +
            '<div class="card-body">' +
                '<h2 class="card-title h5"></h2>' +
                '<p class="categoria text-secondary"></p>' +
                '<details class="mb-3">' +
                    '<summary>Ver receta</summary>' +
                    '<h3 class="h6 mt-3">Ingredientes</h3><ul></ul>' +
                    '<h3 class="h6">Preparación</h3><ol></ol>' +
                '</details>' +
                '<button class="btn btn-outline-success w-100"></button>' +
            '</div>' +
        '</div>';

    const foto = columna.querySelector("img");
    foto.alt = "Imagen de " + receta.name;
    if (receta.image.startsWith("https://") || receta.image.startsWith("http://")) {
        foto.src = receta.image;
    } else {
        foto.hidden = true;
    }
    columna.querySelector("h2").textContent = receta.name;
    columna.querySelector(".categoria").textContent = receta.mealType.join(", ");

    for (let i = 0; i < receta.ingredients.length; i++) {
        const li = document.createElement("li");
        li.textContent = receta.ingredients[i];
        columna.querySelector("ul").appendChild(li);
    }
    for (let i = 0; i < receta.instructions.length; i++) {
        const li = document.createElement("li");
        li.textContent = receta.instructions[i];
        columna.querySelector("ol").appendChild(li);
    }

    const boton = columna.querySelector("button");
    if (favoritos.includes(receta.id)) {
        boton.textContent = "Quitar de favoritos";
    } else {
        boton.textContent = "Agregar a favoritos";
    }
    boton.addEventListener("click", () => cambiarFavorito(receta.id));
    catalogo.appendChild(columna);
}

function cambiarFavorito(id) {
    if (!verificarAcceso("user")) return;
    let encontrado = false;
    for (let i = 0; i < favoritos.length; i++) {
        if (favoritos[i] === id) {
            favoritos.splice(i, 1);
            encontrado = true;
            break;
        }
    }
    if (encontrado === false) {
        favoritos.push(id);
    }
    localStorage.setItem(claveFavoritos, JSON.stringify(favoritos));
    mostrarRecetas();
}
