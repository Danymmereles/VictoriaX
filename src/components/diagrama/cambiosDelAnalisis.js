// ===========================================================================
// Cambios del Análisis Previo editado desde el diagrama (15/12). Lógica pura.
//
// El Análisis Previo se puede editar en el panel derecho del editor. Esa
// edición NO modifica el diagrama (nodos y flechas quedan como están), pero
// el editor toma lo nuevo:
//
//   actualizarTablaConAnalisis(tabla, analisis)
//     - Control, Estado y Resultado nuevos: se suman a la tabla (valor 0),
//       después de los que ya vienen del análisis;
//     - los que siguen: toman el nombre, la categoría, la descripción y la
//       dimensión del análisis y conservan su valor inicial;
//     - los que el análisis ya no tiene: quedan como variables propias
//       (mismo nombre y valor; se pueden renombrar o borrar a mano), así
//       los nodos que los usan siguen funcionando;
//     - uno que pasó a Datos sale de la tabla: ahora es una fdp, con su
//       pestaña;
//     - siglas nuevas de Eventos Futuros: se suman como evento futuro (0 si
//       el evento se programa solo sin condición, si no HV, como la
//       generación); las que el análisis ya no tiene quedan como propias.
//     Las generadas, las propias y los Random no cambian.
//     Devuelve la misma lista si no hubo cambios.
//
//   fdpQueSeConservan({ antes, despues, tieneContenidoDe })
//     Las fdp que el análisis ya no tiene pero cuya pestaña tiene algo
//     dibujado: su pestaña se conserva (marcada como retirada) para no
//     perder ese trabajo. Las que solo tienen su inicio se van.
// ===========================================================================

import { VALOR_HV } from "./generacion/lectura.js";
import {
    CATEGORIAS_ANALISIS,
    ORIGEN_FUTURO,
    esVariableDeDatos,
    nuevaVariable,
    variablesDesdeAnalisis,
} from "./variables.js";

const delAnalisis = (fila) => Boolean(CATEGORIAS_ANALISIS[fila.origen]) && fila.origen !== "datos";

const nombre = (texto) => String(texto ?? "").trim();

// La fila deja de venir del análisis: queda como variable propia
function comoPropia(fila) {
    const { origen, ...resto } = fila;
    return resto;
}

const mismaFila = (a, b) =>
    a.nombre === b.nombre &&
    a.origen === b.origen &&
    (a.descripcion ?? "") === (b.descripcion ?? "") &&
    Boolean(a.esVector) === Boolean(b.esVector) &&
    JSON.stringify(a.dimension ?? null) === JSON.stringify(b.dimension ?? null);

// Siglas de Eventos Futuros del análisis: [{ nombre, evento, valorInicial, esVector, dimension }]
function futurosDelAnalisis(analisis) {
    const filas = analisis?.eventos?.filas || [];

    return (analisis?.eventosFuturos || [])
        .map((e) => ({ nombre: nombre(e.sigla), evento: nombre(e.eventoRef) }))
        .filter((e) => e.nombre)
        .map((e) => {
            const fila = filas.find((f) => nombre(f.evento?.nombre) === e.evento);
            const seProgramaSolo = filas.some(
                (f) => nombre(f.evento?.nombre) === e.evento && nombre(f.futuroNoCond) === e.evento
            );

            return {
                ...e,
                valorInicial: seProgramaSolo ? "0" : VALOR_HV,
                esVector: Boolean(fila?.evento?.esVector),
                dimension: fila?.evento?.esVector ? fila.evento.dimension ?? null : null,
            };
        });
}

export function actualizarTablaConAnalisis(tabla, analisis) {
    const desdeAnalisis = variablesDesdeAnalisis(analisis);
    const datos = new Set(desdeAnalisis.filter(esVariableDeDatos).map((v) => v.nombre));
    const delAP = desdeAnalisis.filter((v) => !esVariableDeDatos(v));
    const futuros = futurosDelAnalisis(analisis);
    const siglasFuturas = new Set(futuros.map((f) => f.nombre));

    const porId = new Map(delAP.map((v) => [v.id, v]));
    const porNombre = new Map(delAP.map((v) => [v.nombre, v]));
    const usadas = new Set();

    let cambio = false;
    const resultado = [];

    tabla.forEach((fila) => {
        // Control, Estado y Resultado: se ubican por id (o por nombre)
        if (delAnalisis(fila)) {
            const candidata = porId.get(fila.id) ?? porNombre.get(nombre(fila.nombre));
            const ap = candidata && !usadas.has(candidata.id) ? candidata : null;

            if (ap) {
                usadas.add(ap.id);
                const nueva = {
                    ...fila,
                    nombre: ap.nombre,
                    origen: ap.origen,
                    descripcion: ap.descripcion,
                    esVector: ap.esVector,
                    dimension: ap.dimension,
                };
                if (!mismaFila(fila, nueva)) cambio = true;
                resultado.push(mismaFila(fila, nueva) ? fila : nueva);
            } else if (datos.has(nombre(fila.nombre))) {
                cambio = true; // pasó a ser una fdp
            } else {
                cambio = true;
                resultado.push(comoPropia(fila));
            }
            return;
        }

        // Eventos futuros que el análisis ya no tiene: quedan como propios
        if (fila.origen === ORIGEN_FUTURO && !siglasFuturas.has(nombre(fila.nombre))) {
            cambio = true;
            resultado.push(comoPropia(fila));
            return;
        }

        resultado.push(fila);
    });

    // Nuevas de Control, Estado y Resultado: van después de las del
    // análisis. Si ya había una propia con ese nombre, pasa a ser la del
    // análisis (con su valor).
    let ultimaDelAP = resultado.reduce((ultima, fila, i) => (delAnalisis(fila) ? i : ultima), -1);

    delAP
        .filter((v) => !usadas.has(v.id))
        .forEach((v) => {
            cambio = true;
            const k = resultado.findIndex(
                (fila) => nombre(fila.nombre) === v.nombre && !fila.origen
            );

            if (k >= 0) {
                resultado[k] = { ...v, id: resultado[k].id, valorInicial: resultado[k].valorInicial };
                return;
            }

            if (resultado.some((fila) => nombre(fila.nombre) === v.nombre)) {
                return; // ya está con otro origen (p. ej. generada): no se duplica
            }

            resultado.splice(++ultimaDelAP, 0, { ...v, valorInicial: "0" });
        });

    // Siglas nuevas de Eventos Futuros
    futuros
        .filter((f) => !resultado.some((fila) => nombre(fila.nombre) === f.nombre))
        .forEach((f) => {
            cambio = true;
            resultado.push(
                nuevaVariable(`futuro_${f.nombre}`, {
                    nombre: f.nombre,
                    valorInicial: f.valorInicial,
                    origen: ORIGEN_FUTURO,
                    descripcion: f.evento ? `Tiempo del próximo evento "${f.evento}"` : "",
                    esVector: f.esVector,
                    dimension: f.dimension,
                })
            );
        });

    return cambio ? resultado : tabla;
}


/*
 *   antes, despues:    fdp del análisis [{ id, nombre, descripcion }]
 *   tieneContenidoDe:  (id) => la pestaña tiene algo dibujado
 * Devuelve las fdp que se fueron del análisis y conservan su pestaña:
 *   [{ id, nombre, descripcion, retirada: true }]
 */
export function fdpQueSeConservan({ antes, despues, tieneContenidoDe }) {
    const siguen = new Set(despues.map((f) => f.id));

    return antes
        .filter((f) => !siguen.has(f.id) && tieneContenidoDe(f.id))
        .map((f) => ({ ...f, retirada: true }));
}
