// ===========================================================================
// Elementos de la barra lateral. Cada uno crea un tipo de nodo.
//
// Algunos son grupos (tienen `opciones`): no se arrastran; al hacer clic
// abren un menú con sus variantes, y lo que se arrastra es la opción del
// menú (ver MenuDeFiguras.jsx).
//   - Función Generada (22/11): fdp, Subrutina y Random.
//   - Conector (15/12): punto de conexión a la izquierda o a la derecha.
//     Las dos opciones crean el mismo tipo de nodo; solo cambia
//     data.handleSide, que no se cambia después (el doble clic edita la
//     etiqueta).
// ===========================================================================

import { FUNCION_GENERADA, NODE_NAMES } from "./nodeNames";

const conDefectos = (item) => ({ data: {}, label: NODE_NAMES[item.type], ...item });

// Opciones del menú de Función Generada, en orden
export const OPCIONES_FUNCION_GENERADA = [
    {
        id: "fg-fdp",
        type: "preparation",
        detalle: "Variable de datos",
        ayuda: "Llama a una variable de datos del Análisis Previo (función de probabilidad), p. ej. IA.",
    },
    {
        id: "fg-subrutina",
        type: "subroutine",
        detalle: "Crea su pestaña",
        ayuda: "Función propia del algoritmo: calcular() o calcular(A, B). La primera vez que se nombra crea su pestaña; con el mismo nombre, la llama.",
    },
    {
        id: "fg-random",
        type: "random",
        detalle: "Real entre 0 y 1",
        ayuda: "R1, R2…: toma un valor nuevo entre 0 y 1 cada vez que pasa por el nodo. Aparece en la tabla de variables.",
    },
].map(conDefectos);

// Opciones del menú de Conector, en orden
export const OPCIONES_CONECTOR = [
    {
        id: "connector-left",
        type: "connector",
        data: { handleSide: "left" },
        label: "Izquierda",
        detalle: "Punto a la izquierda",
        ayuda: "Conector con el punto de conexión del lado izquierdo. Dos conectores con la misma etiqueta quedan vinculados.",
    },
    {
        id: "connector-right",
        type: "connector",
        data: { handleSide: "right" },
        label: "Derecha",
        detalle: "Punto a la derecha",
        ayuda: "Conector con el punto de conexión del lado derecho. Dos conectores con la misma etiqueta quedan vinculados.",
    },
].map(conDefectos);

// En orden (el Contexto no: es fijo en Main)
export const SIDEBAR_ITEMS = [
    { id: "input", type: "input" },
    { id: "process", type: "process" },
    { id: "decision", type: "decision" },
    // Para (for): variable, valor inicial y valor final (ver para/)
    { id: "for", type: "for", data: { desde: "", hasta: "" }, label: "Para (for)" },
    { id: "document", type: "document" },
    // Entrada / Salida: eliminada el 23/11 (no tiene comportamiento). La
    // figura sigue existiendo para los diagramas viejos (ver armarPrograma)
    {
        id: "funcion-generada",
        type: "preparation",
        label: FUNCION_GENERADA,
        opciones: OPCIONES_FUNCION_GENERADA,
        eleccion: "fdp, Subrutina o Random",
    },
    {
        id: "conector",
        type: "connector",
        opciones: OPCIONES_CONECTOR,
        eleccion: "el punto a la izquierda o a la derecha",
    },
    { id: "end", type: "end" },
].map(conDefectos);

// Todo lo que se puede arrastrar: los elementos sueltos y las opciones de
// los grupos (los grupos en sí no se arrastran)
const ARRASTRABLES = SIDEBAR_ITEMS.flatMap((item) => item.opciones ?? [item]);

// Elemento que se está arrastrando (ver DnDContext), o null
export const itemDeBarra = (id) =>
    ARRASTRABLES.find((item) => item.id === id) ?? null;
