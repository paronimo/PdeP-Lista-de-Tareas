"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PorFechaVencimiento = exports.PorDificultad = exports.PorFechaCreacion = exports.PorTitulo = exports.CriterioSimple = void 0;
/** Normaliza un número de comparación a -1, 0 o 1. */
const normalizar = (valor) => Math.sign(valor);
/** Invierte la comparación cuando el sentido es descendente. */
const aplicarSentido = (comparacion, sentido) => sentido === "desc" ? -comparacion : comparacion;
/**
 * Base de los criterios "simétricos": los que comparan igual en ambos sentidos
 * salvo por el signo. Implementa el método plantilla `comparar` y obliga a las
 * subclases a definir solo `compararAscendente`.
 */
class CriterioSimple {
    comparar(a, b, sentido) {
        return aplicarSentido(this.compararAscendente(a, b), sentido);
    }
}
exports.CriterioSimple = CriterioSimple;
/**
 * Orden alfabético por título, sin distinguir mayúsculas ni acentos.
 * Delega en `localeCompare` con la configuración española.
 */
class PorTitulo extends CriterioSimple {
    constructor() {
        super(...arguments);
        this.nombre = "TÍTULO";
    }
    compararAscendente(a, b) {
        return normalizar(a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" }));
    }
}
exports.PorTitulo = PorTitulo;
/** Orden cronológico por fecha de creación. */
class PorFechaCreacion extends CriterioSimple {
    constructor() {
        super(...arguments);
        this.nombre = "FECHA DE CREACIÓN";
    }
    compararAscendente(a, b) {
        return normalizar(a.fechaCreacion.getTime() - b.fechaCreacion.getTime());
    }
}
exports.PorFechaCreacion = PorFechaCreacion;
/** Orden por dificultad (1 = fácil ... 5 = difícil). */
class PorDificultad extends CriterioSimple {
    constructor() {
        super(...arguments);
        this.nombre = "DIFICULTAD";
    }
    compararAscendente(a, b) {
        return normalizar(a.dificultad - b.dificultad);
    }
}
exports.PorDificultad = PorDificultad;
/**
 * Orden por fecha de vencimiento.
 *
 * Caso especial: las tareas SIN vencimiento (`null`) van SIEMPRE al final, en
 * los dos sentidos. Por eso NO hereda el método plantilla (que invertiría el
 * resultado y las mandaría al principio en descendente): sobreescribe
 * `comparar` y resuelve el caso nulo ANTES de aplicar el sentido.
 * Es un caso real de sobreescritura para cambiar un comportamiento heredado.
 */
class PorFechaVencimiento extends CriterioSimple {
    constructor() {
        super(...arguments);
        this.nombre = "FECHA DE VENCIMIENTO";
    }
    compararAscendente(a, b) {
        // Las dos tienen fecha: comparación cronológica normal.
        if (a.fechaprevista === null || b.fechaprevista === null)
            return 0;
        return normalizar(a.fechaprevista.getTime() - b.fechaprevista.getTime());
    }
    comparar(a, b, sentido) {
        // El caso nulo se resuelve antes y sin invertir: null siempre al final.
        if (a.fechaprevista === null && b.fechaprevista === null)
            return 0;
        if (a.fechaprevista === null)
            return 1;
        if (b.fechaprevista === null)
            return -1;
        return super.comparar(a, b, sentido);
    }
}
exports.PorFechaVencimiento = PorFechaVencimiento;
