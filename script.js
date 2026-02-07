let usuarioConectado = localStorage.getItem("iduser") || null;
let listaPaises = [];
let listaPaisesConUsuarios = [];
let listaObjetivos = [];
let valorFiltroGlobal = "";
let miLatitud;
let miLongitud;
let map;

class Usuario {
    constructor(usuario, password, idPais) {
        this.usuario = usuario;
        this.password = password;
        this.idPais = idPais;
    }
}

const menu = document.querySelector("#menu");
const ruteo = document.querySelector("#ruteo");
const pantallaHome = document.querySelector("#pantallaHome");
const pantallaLogin = document.querySelector("#pantallaLogin");
const pantallaRegistrarUsuario = document.querySelector("#pantallaRegistrarUsuario");
const pantallaAgregarEvaluacion = document.querySelector("#pantallaAgregarEvaluaciones");
const pantallaEvaluaciones = document.querySelector("#pantallaEvaluaciones");
const pantallaMapaUsuarios = document.querySelector("#pantallaMapaUsuarios");
const pantallaInforme = document.querySelector("#pantallaInforme");

inicio();

function inicio() {
    ocultarPantalla();
    opcionesMenuUsuario();
    pantallaHome.style.display = "block";
    ruteo.addEventListener("ionRouteDidChange", navegar);
    document.querySelector("#btnHacerRegistroUsuario").addEventListener("click", previaRegistrarUsuario);
    document.querySelector("#btnHacerLogin").addEventListener("click", previaLogin);
    document.querySelector("#btnLogout").addEventListener("click", logout);
    document.querySelector("#btnHacerEvaluacion").addEventListener("click", previaAgregarEvaluacion);
    document.querySelector("#btnListarEvaluaciones").addEventListener("click", previaCargarEvaluaciones);
    document.querySelector("#btnInforme").addEventListener("click", cargarEvaluacionesInforme);
    document.querySelector("#slcFiltro").addEventListener("ionChange", valorFiltroSeleccionado);
    document.querySelector("#btnMapaUsuarioPorPais").addEventListener("click", armarMapa);
    previaCargarPaises();
    getMiPosicion();
}

document.addEventListener('DOMContentLoaded', () => { limitarFechaActual(); });
document.addEventListener('DOMContentLoaded', () => { sesionIniciada(); });
function limitarFechaActual() {
    const hoy = new Date();
    const año = hoy.getFullYear();
    const mes = ('0' + (hoy.getMonth() + 1)).slice(-2);
    const dia = ('0' + hoy.getDate()).slice(-2);
    const horas = ('0' + hoy.getHours()).slice(-2);
    const minutos = ('0' + hoy.getMinutes()).slice(-2);
    const segundos = ('0' + hoy.getSeconds()).slice(-2);
    const fechaMaxima = `${año}-${mes}-${dia}T${horas}:${minutos}:${segundos}`;
    document.querySelector('#txtFecha').setAttribute('max', fechaMaxima);
}

function ocultarPantalla() {
    pantallaHome.style.display = "none";
    pantallaLogin.style.display = "none";
    pantallaRegistrarUsuario.style.display = "none";
    pantallaAgregarEvaluacion.style.display = "none";
    pantallaEvaluaciones.style.display = "none";
    pantallaMapaUsuarios.style.display = "none";
    pantallaInforme.style.display = "none";
}

function opcionesMenuUsuario() {
    if (usuarioConectado == null) {
        mostrarMenuInvitado();
    } else {
        mostrarMenuUsuario();
    }
}

function mostrarMenuInvitado() {
    document.querySelector("#btnHome").style.display = "none";
    document.querySelector("#btnLogin").style.display = "block";
    document.querySelector("#btnRegistrarUsuario").style.display = "block";
    document.querySelector("#btnLogout").style.display = "none";
    document.querySelector("#btnAgregarEvaluacion").style.display = "none";
    document.querySelector("#btnListarEvaluaciones").style.display = "none";
    document.querySelector("#btnInforme").style.display = "none";
    document.querySelector("#btnMapaUsuarioPorPais").style.display = "none";
}

function mostrarMenuUsuario() {
    document.querySelector("#btnHome").style.display = "block";
    document.querySelector("#btnLogin").style.display = "none";
    document.querySelector("#btnRegistrarUsuario").style.display = "none";
    document.querySelector("#btnAgregarEvaluacion").style.display = "block";
    document.querySelector("#btnListarEvaluaciones").style.display = "block";
    document.querySelector("#btnInforme").style.display = "block";
    document.querySelector("#btnMapaUsuarioPorPais").style.display = "block";
    document.querySelector("#btnLogout").style.display = "block";
}

function navegar(evento) {
    ocultarPantalla();
    if (evento.detail.to == "/") pantallaHome.style.display = "block";
    if (evento.detail.to == "/login") pantallaLogin.style.display = "block";
    if (evento.detail.to == "/registrar") pantallaRegistrarUsuario.style.display = "block";
    if (evento.detail.to == "/agregarEvaluacion") pantallaAgregarEvaluacion.style.display = "block";
    if (evento.detail.to == "/listarEvaluaciones") pantallaEvaluaciones.style.display = "block";
    if (evento.detail.to == "/mapaUsuarios") pantallaMapaUsuarios.style.display = "block";
    if (evento.detail.to == "/informe") pantallaInforme.style.display = "block";
}

function cerrarMenu() {
    menu.close();
}

function previaCargarPaises() {
    fetch("https://goalify.develotion.com/paises.php")
        .then(function (response) {
            return response.json();
        })
        .then(function (informacion) {
            listaPaises = informacion.paises;
            cargarSelectPaises(listaPaises);
        })
        .catch(function (error) {
            console.log(error);
        });
}

function cargarSelectPaises(listaPaises) {
    let miSelect = "";
    for (let unPais of listaPaises) {
        miSelect += `<ion-select-option value="${unPais.id}">${unPais.name} </ion-select-option>`;
    }
    document.querySelector("#slcPaises").innerHTML = miSelect;
}

function previaRegistrarUsuario() {
    let usuario = document.querySelector("#txtNombre").value;
    let password = document.querySelector("#txtContrasena").value;
    let pais = Number(document.querySelector("#slcPaises").value);

    let nuevoUsuario = new Usuario(usuario, password, pais);
    hacerRegistro(nuevoUsuario);
}

function hacerRegistro(nuevoUsuario) {
    fetch(`https://goalify.develotion.com/usuarios.php`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevoUsuario),
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (informacion) {
            if (informacion.codigo >= 200 && informacion.codigo <= 299) {
                mostrarMensaje("SUCCESS", "Bienvenido", "", 2000);
                // Guardar la sesión
                localStorage.setItem("token", informacion.token);
                localStorage.setItem("iduser", informacion.id);
                usuarioConectado = localStorage.getItem("iduser");
                ocultarPantalla();
                sesionIniciada();
                pantallaHome.style.display = "block";
            } else {
                mostrarMensaje("ERROR", `${informacion.mensaje}`, "", 3000);
            }
        })
        .catch(function (error) {
            console.log(error);
        });
}
function previaLogin() {
    let usuario = document.querySelector("#txtUsuario").value;
    let password = document.querySelector("#txtPass").value;

    let nuevoLogin = new Object();

    nuevoLogin.usuario = usuario;
    nuevoLogin.password = password;
    login(nuevoLogin);
}

function login(nuevoLogin) {
    fetch(`https://goalify.develotion.com/login.php`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(nuevoLogin),
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (informacion) {
            if (informacion.codigo >= 200 && informacion.codigo <= 299) {
                // Guardar la sesión
                localStorage.setItem("token", informacion.token);
                localStorage.setItem("iduser", informacion.id);
                usuarioConectado = localStorage.getItem("iduser");
                mostrarMensaje("SUCCESS", "Bienvenido", "", 2000);
                ocultarPantalla();
                sesionIniciada();
                pantallaHome.style.display = "block";
            } else {
                mostrarMensaje("ERROR", `${informacion.mensaje}`, "", 3000);
            }
        })
        .catch(function (error) {
            console.log(error);
        });
}

function sesionIniciada() {
    if (localStorage.getItem("iduser") != null) {
        opcionesMenuUsuario();
        cargarPeticionesConAutorizacion();
    }
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("iduser");
    usuarioConectado = null;
    ocultarPantalla();
    opcionesMenuUsuario();
    ruteo.push("/login");
}

function cargarPeticionesConAutorizacion() {
    previaCargarObjetivos();
    previaCargarCantidadUsuariosPorPais();
}

function previaCargarObjetivos() {
    fetch(`https://goalify.develotion.com/objetivos.php`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            token: localStorage.getItem("token"),
            iduser: usuarioConectado,
        }
    })
        .then(function (response) {
            return response.json();

        })
        .then(function (informacion) {
            listaObjetivos = informacion.objetivos;
            cargarSelectObjetivos(listaObjetivos);
        })
        .catch(function (error) {
            console.log(error);
        });
}

function cargarSelectObjetivos(listaObjetivos) {
    let miSelect = "";
    for (let unObjetivo of listaObjetivos) {
        miSelect += `<ion-select-option value="${unObjetivo.id}">${unObjetivo.nombre} ${unObjetivo.emoji}</ion-select-option>`;
    }
    document.querySelector("#slcObjetivos").innerHTML = miSelect;
}

function previaAgregarEvaluacion() {
    let calificacion = Number(document.querySelector("#txtCalificacion").value);
    let objetivo = document.querySelector("#slcObjetivos").value;
    let fechaCompleta = document.querySelector("#txtFecha").value;

    if (calificacion < -5 || calificacion > 5) {
        mostrarMensaje("ERROR", "La calificación debe estar entre -5 y 5", "");
        return;
    }

    if (objetivo == undefined) {
        mostrarMensaje("ERROR", "Debe seleccionar un objetivo", "");
        return;
    }

    if (fechaCompleta == undefined) {
        mostrarMensaje("ERROR", "Debe seleccionar una fecha", "");
        return;
    }

    let fecha = fechaCompleta.split("T")[0];

    let nuevaEvaluacion = new Object();
    nuevaEvaluacion.idObjetivo = objetivo;
    nuevaEvaluacion.idUsuario = usuarioConectado;
    nuevaEvaluacion.calificacion = calificacion;
    nuevaEvaluacion.fecha = fecha;

    agregarEvaluacion(nuevaEvaluacion);
}

function agregarEvaluacion(nuevaEvaluacion) {
    fetch(`https://goalify.develotion.com/evaluaciones.php`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            token: localStorage.getItem("token"),
            iduser: usuarioConectado,
        },
        body: JSON.stringify(nuevaEvaluacion),
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (informacion) {
            if (informacion.codigo >= 200 && informacion.codigo <= 299) {
                mostrarMensaje("SUCCESS", "Evaluación registrada con éxito", "");
                previaCargarEvaluaciones();
                ruteo.push("/listarEvaluaciones");
            } else {
                mostrarMensaje("ERROR", `${informacion.mensaje}`, "");
            }
        })
        .catch(function (error) {
            console.log(error);
        });
}

function previaCargarEvaluaciones() {
    fetch(`https://goalify.develotion.com/evaluaciones.php?idUsuario=${usuarioConectado}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            token: localStorage.getItem("token"),
            iduser: usuarioConectado,
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (informacion) {
            cargarListaEvaluaciones(informacion.evaluaciones);
        })
        .catch(function (error) {
            console.log(error);
        });
}
function cargarListaEvaluaciones(listaEvaluaciones) {
    let evaluacionesContainer = document.querySelector("#contenedorEvaluaciones");
    evaluacionesContainer.innerHTML = "";
    let listaFiltrada = filtrarEvaluaciones(listaEvaluaciones);
    for (let unaEvaluacion of listaFiltrada) {
        let emoji = buscarEmojiPorIdObjetivo(unaEvaluacion.idObjetivo);
        evaluacionesContainer.innerHTML += `<ion-item>
                    <ion-label>
                    <h3>Id: ${unaEvaluacion.id}</h3>
                      <h3>Calificación: ${unaEvaluacion.calificacion}</h3>
                    <h3>Fecha: ${unaEvaluacion.fecha}</h3>
                    <h3>${emoji}</h3>
                    </ion-label>
                    <ion-button onclick="eliminarEvaluacion(${unaEvaluacion.id})">Eliminar</ion-button>
                </ion-item>`
    }
}
function valorFiltroSeleccionado(evento) {
    valorFiltroGlobal = evento.detail.value;
    previaCargarEvaluaciones();
}

function filtrarEvaluaciones(listaEvaluaciones) {
    let listaFiltrada = [];
    let valorFiltro = valorFiltroGlobal;

    if (valorFiltro === "" || valorFiltro === undefined) {
        return listaEvaluaciones;
    }

    let fechaHoy = new Date();

    let dia = fechaHoy.getDate();
    let mes = fechaHoy.getMonth() + 1;
    let anio = fechaHoy.getFullYear();
    if (dia < 10) {
        dia = "0" + dia;
    }
    if (mes < 10) {
        mes = "0" + mes;
    }
    fechaHoy = `${anio}-${mes}-${dia}`;

    if (valorFiltro === "mensual") {
        // Restar un mes a la fecha actual
        let haceUnMes = new Date();
        haceUnMes.setMonth(haceUnMes.getMonth() - 1);

        let dia = haceUnMes.getDate();
        let mes = haceUnMes.getMonth() + 1;
        let anio = haceUnMes.getFullYear();
        if (dia < 10) {
            dia = "0" + dia;
        }
        if (mes < 10) {
            mes = "0" + mes;
        }
        haceUnMes = `${anio}-${mes}-${dia}`;

        for (let unaEvaluacion of listaEvaluaciones) {
            if (unaEvaluacion.fecha >= haceUnMes && unaEvaluacion.fecha <= fechaHoy) {
                listaFiltrada.push(unaEvaluacion);
            }
        }
    } else if (valorFiltro === "semanal") {
        // Restar 7 días a la fecha actual
        let haceUnaSemana = new Date();
        haceUnaSemana.setDate(haceUnaSemana.getDate() - 7);

        let dia = haceUnaSemana.getDate();
        let mes = haceUnaSemana.getMonth() + 1;
        let anio = haceUnaSemana.getFullYear();
        if (dia < 10) {
            dia = "0" + dia;
        }
        if (mes < 10) {
            mes = "0" + mes;
        }
        haceUnaSemana = `${anio}-${mes}-${dia}`;

        for (let unaEvaluacion of listaEvaluaciones) {
            if (unaEvaluacion.fecha >= haceUnaSemana && unaEvaluacion.fecha <= fechaHoy) {
                listaFiltrada.push(unaEvaluacion);
            }
        }
    }

    return listaFiltrada;
}




function eliminarEvaluacion(idEvaluacion) {
    fetch(`https://goalify.develotion.com/evaluaciones.php?idEvaluacion=${idEvaluacion}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            "token": localStorage.getItem("token"),
            "iduser": usuarioConectado
        },
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            if (data && data.error) {
                throw data.error;
            } else {
                mostrarMensaje("SUCCESS", "Evaluación eliminada con éxito", "");
                previaCargarEvaluaciones();
            }
        })
        .catch(function (error) {
            console.log(error)
        })
}

function cargarEvaluacionesInforme() {
    fetch(`https://goalify.develotion.com/evaluaciones.php?idUsuario=${usuarioConectado}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            token: localStorage.getItem("token"),
            iduser: usuarioConectado,
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (informacion) {
            calcularInformeEvaluaciones(informacion.evaluaciones);
        })
        .catch(function (error) {
            console.log(error);
        });
}

function calcularInformeEvaluaciones(evaluaciones) {
    let promedio = 0;
    let cantEvaluaciones = evaluaciones.length;
    let fechaHoy = new Date();
    let dia = fechaHoy.getDate();
    let mes = fechaHoy.getMonth() + 1;
    let anio = fechaHoy.getFullYear();
    if (dia < 10) {
        dia = "0" + dia;
    }
    if (mes < 10) {
        mes = "0" + mes;
    }
    fechaHoy = `${anio}-${mes}-${dia}`;
    let promedioHoy = 0;
    let cantEvaluacionesHoy = 0;

    for (let unaEvaluacion of evaluaciones) {
        promedio += unaEvaluacion.calificacion;
        if (unaEvaluacion.fecha == fechaHoy) {
            promedioHoy += unaEvaluacion.calificacion;
            cantEvaluacionesHoy++;
        }
    }
    promedio = promedio / cantEvaluaciones;
    document.querySelector("#txtPromedio").innerHTML = promedio.toFixed(2);
    if (isNaN(promedio)) {
        document.querySelector("#txtPromedio").innerHTML = "No hay evaluaciones registradas.";
    }

    promedioHoy = promedioHoy / cantEvaluacionesHoy;
    document.querySelector("#txtPromedioDiario").innerHTML = promedioHoy.toFixed(2);
    if (isNaN(promedioHoy)) {
        document.querySelector("#txtPromedioDiario").innerHTML = "No hay evaluaciones registradas en el día de hoy.";
    }
}
function buscarEmojiPorIdObjetivo(idObjetivo) {
    for (let unObjetivo of listaObjetivos) {
        if (unObjetivo.id == idObjetivo) {
            return unObjetivo.emoji;
        }
    }
    return "No se encontró emoji";
}

function getMiPosicion() {
    navigator.geolocation.getCurrentPosition(miUbicacion);
}

function miUbicacion(position) {
    miLatitud = position.coords.latitude;
    miLongitud = position.coords.longitude;
    armarMapa();
}

function armarMapa() {
    if (map) {
        map.remove();
    }
    map = L.map('map').setView([miLatitud, miLongitud], 13);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 3,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    agregarMarcadoresMapa();
}

function agregarMarcadoresMapa() {
    for (let unPais of listaPaises) {
        let paisBuscado = buscarPaisPorId(unPais.id);
        L.marker([unPais.latitude, unPais.longitude]).addTo(map)
            .bindPopup(`${unPais.name} <br> Cantidad de usuarios: ${mostrarUsuariosPorPais(paisBuscado)}`)
            .openPopup();
    }
}

function previaCargarCantidadUsuariosPorPais() {
    fetch(`https://goalify.develotion.com/usuariosPorPais.php`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            token: localStorage.getItem("token"),
            iduser: usuarioConectado,
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (informacion) {
            listaPaisesConUsuarios = informacion.paises;
        })
        .catch(function (error) {
            console.log(error);
        });
}

function buscarPaisPorId(idPais) {
    let i = 0;
    let paisEncontrado = null;
    while (i < listaPaises.length && !paisEncontrado) {
        if (listaPaises[i].id == idPais) {
            paisEncontrado = listaPaises[i];
            return paisEncontrado;
        }
        i++;
    }
    return null;
}

function mostrarUsuariosPorPais(pais) {
    let cantidadUsuarios = 0;
    for (let unPais of listaPaisesConUsuarios) {
        if (pais != null) {
            if (unPais.id == pais.id) {
                cantidadUsuarios = unPais.cantidadDeUsuarios;
                return cantidadUsuarios;
            }
        }
    }

}

function mostrarMensaje(tipo, titulo, texto, duracion) {
    const toast = document.createElement("ion-toast");
    toast.header = titulo;
    toast.message = texto;
    if (!duracion) {
        duracion = 2000;
    }
    toast.duration = duracion;
    if (tipo === "ERROR") {
        toast.color = "danger";
        toast.icon = "alert-circle-outline";
    } else if (tipo === "WARNING") {
        toast.color = "warning";
        toast.icon = "warning-outline";
    } else if (tipo === "SUCCESS") {
        toast.color = "success";
        toast.icon = "checkmark-circle-outline";
    }
    document.body.appendChild(toast);
    toast.present();
}
