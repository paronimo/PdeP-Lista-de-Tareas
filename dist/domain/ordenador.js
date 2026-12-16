"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ordenarCon = exports.criterioPorClave = exports.esClaveCriterio = exports.CRITERIOS = void 0;
const criterios_1 = require("./criterios");
/**
 * Catálogo de criterios disponibles.
 *
 * Reemplaza el `switch (criterio)` de TareaService.ordenarTareas: en lugar de
 * ramificar con `case`, se busca el criterio en el mapa y se lo usa. Agregar un
 * criterio nuevo es agregar una entrada acá (y su clase), sin tocar el servicio.
 */
exports.CRITERIOS = {
    titulo: new criterios_1.PorTitulo(),
    creacion: new criterios_1.PorFechaCreacion(),
    vencimiento: new criterios_1.PorFechaVencimiento(),
    dificultad: new criterios_1.PorDificultad(),
};
/** Indica si la clave recibida corresponde a un criterio conocido. */
const esClaveCriterio = (valor) => valor in exports.CRITERIOS;
exports.esClaveCriterio = esClaveCriterio;
/** Devuelve el criterio pedido por su clave. */
const criterioPorClave = (clave) => exports.CRITERIOS[clave];
exports.criterioPorClave = criterioPorClave;
/**
 * Ordena una copia de la lista con el criterio y el sentido indicados.
 * Función de alto orden: recibe el comportamiento (el criterio) como dato.
 */
const ordenarCon = (tareas, criterio, sentido = "asc") => [...tareas].sort((a, b) => criterio.comparar(a, b, sentido));
exports.ordenarCon = ordenarCon;
