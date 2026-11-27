const formulario = document.getElementById("loginForm");
const usuario = document.getElementById("usuario");
const clave = document.getElementById("clave");
const mensaje = document.getElementById("mensaje");
const entrar = document.getElementById("entrar");
const demoAdmin = document.getElementById("demoAdmin");
const demoUsuario = document.getElementById("demoUsuario");

// Si ya inició sesión, regresar a su página.
const sesion = JSON.parse(sessionStorage.getItem("sesionActiva"));
if (sesion) {
    if (sesion.rol === "admin") {
        window.location.href = "paginas/admin.html";
    } else if (sesion.rol === "user") {
        window.location.href = "paginas/usuario.html";
    }
}

formulario.addEventListener("submit", iniciarSesion);

async function iniciarSesion(e) {
    e.preventDefault();
    entrar.disabled = true;
    mensaje.textContent = "Iniciando sesión...";

    try {
        const res = await fetch("https://dummyjson.com/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({username: usuario.value.trim(), password: clave.value})
        });
        const data = await res.json();

        if (data.accessToken) {
            // Consultar el rol del usuario autenticado.
            const respuesta = await fetch("https://dummyjson.com/auth/me", {
                headers: { Authorization: "Bearer " + data.accessToken }
            });
            const perfil = await respuesta.json();

            if (respuesta.ok && (perfil.role === "admin" || perfil.role === "user")) {
                const sesion = {
                    id: perfil.id,
                    user: perfil.username,
                    rol: perfil.role
                };
                sessionStorage.setItem("sesionActiva", JSON.stringify(sesion));

                if (sesion.rol === "admin") {
                    window.location.href = "paginas/admin.html";
                } else {
                    window.location.href = "paginas/usuario.html";
                }
            } else {
                mensaje.textContent = "No tienes un rol permitido.";
            }
        } else {
            mensaje.textContent = "Usuario o contraseña incorrectos.";
        }
    } catch (error) {
        mensaje.textContent = "Error al conectar con la API.";
        console.error(error);
    }
    entrar.disabled = false;
}

// Cuentas ficticias y públicas, para probar los dos perfiles.
demoAdmin.addEventListener("click", () => {
    usuario.value = "emilys";
    clave.value = "emilyspass";
    mensaje.textContent = "Presiona Ingresar.";
});

demoUsuario.addEventListener("click", async () => {
    demoUsuario.disabled = true;
    try {
        const res = await fetch("https://dummyjson.com/users/filter?key=role&value=user&limit=1&select=username,password,role");
        const data = await res.json();
        if (res.ok && data.users.length > 0) {
            usuario.value = data.users[0].username;
            clave.value = data.users[0].password;
            mensaje.textContent = "Presiona Ingresar.";
        } else {
            mensaje.textContent = "No se encontró una cuenta de prueba.";
        }
    } catch (error) {
        mensaje.textContent = "Error al obtener la cuenta de prueba.";
    }
    demoUsuario.disabled = false;
});
