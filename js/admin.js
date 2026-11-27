const formulario = document.getElementById("formReceta");
const nombre = document.getElementById("nombre");
const categoria = document.getElementById("categoria");
const imagen = document.getElementById("imagen");
const ingredientes = document.getElementById("ingredientes");
const instrucciones = document.getElementById("instrucciones");
const tabla = document.getElementById("tablaRecetas");
const filtro = document.getElementById("filtro");
const mensaje = document.getElementById("mensaje");
const guardar = document.getElementById("guardar");

let recetas = [];
let idEditar = null;
let cargado = false;

guardar.disabled = true;
if (verificarAcceso("admin")) {
    cargarRecetas();
    formulario.addEventListener("submit", guardarReceta);
    filtro.addEventListener("input", mostrarRecetas);
    document.getElementById("cancelar").addEventListener("click", () => {
        if (!guardar.disabled) limpiarFormulario();
    });
    document.getElementById("consultarUsuarios").addEventListener("click", consultarUsuarios);
}

async function cargarRecetas() {
    document.getElementById("estado").textContent = "Cargando recetas...";
    try {
        recetas = await obtenerRecetas();
        cargado = true;
        guardar.disabled = false;
        mostrarRecetas();
    } catch (error) {
        document.getElementById("estado").textContent = "Error al cargar las recetas. Recarga la página.";
    }
}

// Mostrar los datos con createElement, como en la lista de tareas.
function mostrarRecetas() {
    tabla.innerHTML = "";
    let cantidad = 0;
    for (let i = 0; i < recetas.length; i++) {
        const receta = recetas[i];
        if (receta.name.toLowerCase().includes(filtro.value.trim().toLowerCase())) {
            const fila = document.createElement("tr");
            const celdaNombre = document.createElement("td");
            celdaNombre.textContent = receta.name;
            const celdaCategoria = document.createElement("td");
            celdaCategoria.textContent = receta.mealType.join(", ");
            const acciones = document.createElement("td");

            const editar = document.createElement("button");
            editar.textContent = "Editar";
            editar.className = "btn btn-warning btn-sm me-2 mb-1";
            editar.addEventListener("click", () => editarReceta(receta.id));

            const eliminar = document.createElement("button");
            eliminar.textContent = "Eliminar";
            eliminar.className = "btn btn-danger btn-sm mb-1";
            eliminar.addEventListener("click", () => eliminarReceta(receta.id));

            acciones.appendChild(editar);
            acciones.appendChild(eliminar);
            fila.appendChild(celdaNombre);
            fila.appendChild(celdaCategoria);
            fila.appendChild(acciones);
            tabla.appendChild(fila);
            cantidad++;
        }
    }
    document.getElementById("estado").textContent = "Recetas encontradas: " + cantidad;
}

// Agregar o modificar una receta según idEditar.
async function guardarReceta(e) {
    e.preventDefault();
    if (!verificarAcceso("admin") || !cargado) return;

    if (nombre.value.trim() === "" || categoria.value.trim() === "" || ingredientes.value.trim() === "" || instrucciones.value.trim() === "") {
        mensaje.textContent = "Completa los campos obligatorios.";
        return;
    }

    const receta = {
        name: nombre.value.trim(),
        mealType: categoria.value.trim().split(", "),
        image: imagen.value.trim(),
        ingredients: ingredientes.value.trim().split("\n"),
        instructions: instrucciones.value.trim().split("\n")
    };

    guardar.disabled = true;
    try {
        if (idEditar === null) {
            const res = await fetch("https://dummyjson.com/recipes/add", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(receta)
            });
            if (!res.ok) throw new Error("Error al registrar");
            // ID negativo: distingue las recetas creadas localmente de las de la API.
            receta.id = -Date.now();
            recetas.push(receta);
            mensaje.textContent = "Receta registrada correctamente.";
        } else {
            if (idEditar > 0) {
                const res = await fetch("https://dummyjson.com/recipes/" + idEditar, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(receta)
                });
                if (!res.ok) throw new Error("Error al modificar");
            }
            for (let i = 0; i < recetas.length; i++) {
                if (recetas[i].id === idEditar) {
                    recetas[i].name = receta.name;
                    recetas[i].mealType = receta.mealType;
                    recetas[i].image = receta.image;
                    recetas[i].ingredients = receta.ingredients;
                    recetas[i].instructions = receta.instructions;
                }
            }
            mensaje.textContent = "Receta modificada correctamente.";
        }
        guardarRecetas(recetas);
        limpiarFormulario();
        mostrarRecetas();
    } catch (error) {
        mensaje.textContent = "No se pudo guardar la receta.";
        console.error(error);
    }
    guardar.disabled = false;
}

function editarReceta(id) {
    if (!verificarAcceso("admin") || guardar.disabled) return;
    for (let i = 0; i < recetas.length; i++) {
        if (recetas[i].id === id) {
            idEditar = id;
            nombre.value = recetas[i].name;
            categoria.value = recetas[i].mealType.join(", ");
            imagen.value = recetas[i].image;
            ingredientes.value = recetas[i].ingredients.join("\n");
            instrucciones.value = recetas[i].instructions.join("\n");
            document.getElementById("tituloForm").textContent = "Modificar receta";
            nombre.focus();
        }
    }
}

async function eliminarReceta(id) {
    if (!verificarAcceso("admin") || guardar.disabled) return;
    if (!confirm("¿Deseas eliminar esta receta?")) return;
    guardar.disabled = true;
    try {
        if (id > 0) {
            const res = await fetch("https://dummyjson.com/recipes/" + id, {method: "DELETE"});
            if (!res.ok) throw new Error("Error al eliminar");
        }
        for (let i = 0; i < recetas.length; i++) {
            if (recetas[i].id === id) {
                recetas.splice(i, 1);
                break;
            }
        }
        guardarRecetas(recetas);
        if (idEditar === id) limpiarFormulario();
        mostrarRecetas();
        mensaje.textContent = "Receta eliminada correctamente.";
    } catch (error) {
        mensaje.textContent = "No se pudo eliminar la receta.";
    }
    guardar.disabled = false;
}

function limpiarFormulario() {
    formulario.reset();
    idEditar = null;
    document.getElementById("tituloForm").textContent = "Registrar receta";
}

async function consultarUsuarios() {
    if (!verificarAcceso("admin")) return;
    const tablaUsuarios = document.getElementById("tablaUsuarios");
    const estado = document.getElementById("estadoUsuarios");
    estado.textContent = "Cargando usuarios...";
    try {
        const res = await fetch("https://dummyjson.com/users?limit=0&select=firstName,lastName,username,role");
        if (!res.ok) throw new Error("Error al consultar usuarios");
        const data = await res.json();
        tablaUsuarios.innerHTML = "";
        for (let i = 0; i < data.users.length; i++) {
            const usuario = data.users[i];
            const fila = document.createElement("tr");
            const nombre = document.createElement("td");
            nombre.textContent = usuario.firstName + " " + usuario.lastName;
            const cuenta = document.createElement("td");
            cuenta.textContent = usuario.username;
            const rol = document.createElement("td");
            rol.textContent = usuario.role;
            fila.appendChild(nombre);
            fila.appendChild(cuenta);
            fila.appendChild(rol);
            tablaUsuarios.appendChild(fila);
        }
        estado.textContent = "Usuarios encontrados: " + data.users.length;
    } catch (error) {
        estado.textContent = "Error al consultar los usuarios.";
    }
}
