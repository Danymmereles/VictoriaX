// ===========================================================================
// Diagrama completo como JSON. Lógica pura.
//
// Todas las páginas (Main, una por variable de datos y una por
// subrutina), la tabla de variables, el tipo de flecha y, desde el 25/11,
// el Análisis Previo del que salió el diagrama (para leerlo o usar sus
// datos fuera de VictoriaX; Importar no lo usa). Los nodos y las flechas quedan en el
// formato de React Flow (lo que hace falta para volver a cargarlos), sin
// el estado de la pantalla (selección, tamaños medidos, puntas de flecha).
//
// {
//   formato: "victoriax-diagrama", version: 1, exportado: "<fecha ISO>",
//   edgeType: "smoothstep",
//   analisisPrevio: { metodologia, variables: { datos, control, estado,
//                     resultado }, eventos, eventosFuturos } | null
//                   tal como lo guarda la página del Análisis Previo
//                   (null si no había uno cargado)
//   paginas: [{ id, nombre, tipo, firma?, nodes: [...], edges: [...] }],
//            tipo: "main" | "fdp" | "subrutina"; firma: calcular(A, B);
//            parametros: ["A", "B"]
//   variables: [{ nombre, valorInicial, ... }]
// }
// ===========================================================================

export const FORMATO_JSON = "victoriax-diagrama";
export const VERSION_JSON = 1;

const CAMPOS_NODO = ["id", "type", "position", "origin", "deletable", "data"];
const CAMPOS_FLECHA = ["id", "source", "sourceHandle", "target", "targetHandle", "type", "data"];
// Los Random (origen "random") salen de sus nodos: se exportan para que la
// tabla quede completa, pero al importar no hace falta crearlos
const CAMPOS_VARIABLE = ["nombre", "valorInicial", "origen", "descripcion", "esVector", "dimension"];

function elegir(objeto, campos) {
    const limpio = {};

    campos.forEach((campo) => {
        if (objeto[campo] !== undefined && objeto[campo] !== null) {
            limpio[campo] = objeto[campo];
        }
    });

    return limpio;
}

/*
 *   paginas:   [{ id, nombre, nodes, edges }]
 *   variables: tabla de Main
 *   edgeType:  tipo de flecha global
 *   analisis:  el Análisis Previo cargado (o null)
 *   fecha:     opcional (para los tests)
 */
export function diagramaComoJson({ paginas, variables, edgeType, analisis = null, fecha = new Date() }) {
    return {
        formato: FORMATO_JSON,
        version: VERSION_JSON,
        exportado: fecha.toISOString(),
        edgeType,
        // Una copia: el archivo no comparte objetos con el editor
        analisisPrevio: analisis ? JSON.parse(JSON.stringify(analisis)) : null,
        paginas: paginas.map((pagina) => ({
            ...elegir(pagina, ["id", "nombre", "tipo", "firma", "parametros"]),
            nodes: pagina.nodes.map((nodo) => elegir(nodo, CAMPOS_NODO)),
            edges: pagina.edges.map((flecha) => elegir(flecha, CAMPOS_FLECHA)),
        })),
        variables: variables.map((variable) => elegir(variable, CAMPOS_VARIABLE)),
    };
}

export const jsonComoBlob = (datos) =>
    new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
