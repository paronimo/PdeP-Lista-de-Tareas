import { Tarea } from "../models/Tarea";

/*
 * ============================================================================
 * ORDENAMIENTO POR POLIMORFISMO (patrón Strategy + método plantilla)
 * ============================================================================
 * Antes cada criterio era un método más un `switch (criterio)` en
 * TareaService.ordenarTareas: cada criterio nuevo obligaba a editar el switch.
 *
 * Ahora cada criterio es una CLASE que sabe comparar dos tareas; todas
 * responden al mismo mensaje `comparar(...)` y cada una lo resuelve a su
 * manera (polimorfismo). El switch desaparece: se elige el objeto por nombre
 * en un mapa y se le pide que compare.
 *
 * Diseño:
 *  - `CriterioComparacion` es el CONTRATO (interfaz).
 *  - `CriterioSimple` es una CLASE ABSTRACTA que implementa el método común
 *    (aplicar el sentido) y delega en las subclases el "cómo comparar".
 *    Es el patrón *método plantilla*: las subclases solo escriben
 *    `compararAscendente` y heredan gratis el manejo del sentido.
 *  - El sentido se pasa como parámetro (no se guarda en la clase) para que los
 *    criterios sigan siendo SIN ESTADO y se puedan compartir como singletons.
 * ============================================================================
 */

/** Sentido del ordenamiento. */
export type Sentido = "asc" | "desc";

/** Contrato común de todos los criterios de comparación. */
export interface CriterioComparacion {
  /** Descripción legible del criterio, para mostrar en consola. */
  readonly nombre: string;

  /** Compara dos tareas; nunca devuelve NaN (un NaN rompe el orden de sort). */
  comparar(a: Tarea, b: Tarea, sentido: Sentido): number;
}

/** Normaliza un número de comparación a -1, 0 o 1. */
const normalizar = (valor: number): number => Math.sign(valor);

/** Invierte la comparación cuando el sentido es descendente. */
const aplicarSentido = (comparacion: number, sentido: Sentido): number =>
  sentido === "desc" ? -comparacion : comparacion;

/**
 * Base de los criterios "simétricos": los que comparan igual en ambos sentidos
 * salvo por el signo. Implementa el método plantilla `comparar` y obliga a las
 * subclases a definir solo `compararAscendente`.
 */
export abstract class CriterioSimple implements CriterioComparacion {
  abstract readonly nombre: string;

  /** Comparación en sentido ascendente. Es lo único que define cada subclase. */
  protected abstract compararAscendente(a: Tarea, b: Tarea): number;

  comparar(a: Tarea, b: Tarea, sentido: Sentido): number {
    return aplicarSentido(this.compararAscendente(a, b), sentido);
  }
}

/**
 * Orden alfabético por título, sin distinguir mayúsculas ni acentos.
 * Delega en `localeCompare` con la configuración española.
 */
export class PorTitulo extends CriterioSimple {
  readonly nombre = "TÍTULO";

  protected compararAscendente(a: Tarea, b: Tarea): number {
    return normalizar(a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" }));
  }
}

/** Orden cronológico por fecha de creación. */
export class PorFechaCreacion extends CriterioSimple {
  readonly nombre = "FECHA DE CREACIÓN";

  protected compararAscendente(a: Tarea, b: Tarea): number {
    return normalizar(a.fechaCreacion.getTime() - b.fechaCreacion.getTime());
  }
}

/** Orden por dificultad (1 = fácil ... 5 = difícil). */
export class PorDificultad extends CriterioSimple {
  readonly nombre = "DIFICULTAD";

  protected compararAscendente(a: Tarea, b: Tarea): number {
    return normalizar(a.dificultad - b.dificultad);
  }
}

/**
 * Orden por fecha de vencimiento.
 *
 * Caso especial: las tareas SIN vencimiento (`null`) van SIEMPRE al final, en
 * los dos sentidos. Por eso NO hereda el método plantilla (que invertiría el
 * resultado y las mandaría al principio en descendente): sobreescribe
 * `comparar` y resuelve el caso nulo ANTES de aplicar el sentido.
 * Es un caso real de sobreescritura para cambiar un comportamiento heredado.
 */
export class PorFechaVencimiento extends CriterioSimple {
  readonly nombre = "FECHA DE VENCIMIENTO";

  protected compararAscendente(a: Tarea, b: Tarea): number {
    // Las dos tienen fecha: comparación cronológica normal.
    if (a.fechaprevista === null || b.fechaprevista === null) return 0;
    return normalizar(a.fechaprevista.getTime() - b.fechaprevista.getTime());
  }

  comparar(a: Tarea, b: Tarea, sentido: Sentido): number {
    // El caso nulo se resuelve antes y sin invertir: null siempre al final.
    if (a.fechaprevista === null && b.fechaprevista === null) return 0;
    if (a.fechaprevista === null) return 1;
    if (b.fechaprevista === null) return -1;

    return super.comparar(a, b, sentido);
  }
}
