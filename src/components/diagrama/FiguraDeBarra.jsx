import { FlowShape } from "./shapes";

/*
 * =====================================================
 * FIGURA DE LA BARRA LATERAL
 * -----------------------------------------------------
 * Vista previa de un elemento de la barra: la figura
 * (FlowShape) y, en el Conector, la letra de ejemplo y
 * el punto de conexión del lado que corresponde.
 *
 * La usan las figuras sueltas de la barra, el botón de
 * los grupos y las opciones de sus menús, así todas se
 * ven igual.
 *
 *   item: elemento de sidebarItems.js
 *   size: [ancho, alto]; por defecto, TAMANOS_BARRA
 *   className: clase del contenedor
 * =====================================================
 */

// Tamaño (px) de cada figura en la barra lateral
export const TAMANOS_BARRA = {
    input: [35, 35],
    process: [35, 35],
    decision: [38, 38],
    for: [36, 36],
    document: [46, 34],
    preparation: [46, 34],
    subroutine: [46, 34],
    random: [46, 34],
    connector: [34, 34],
    end: [44, 30],
};

export default function FiguraDeBarra({ item, size, className = "sidebar-preview" }) {
    const { type, data = {} } = item;
    const [width, height] = size ?? TAMANOS_BARRA[type];

    return (
        <span
            className={className}
            // Radio del círculo del Conector: ubica su punto de conexión
            style={type === "connector" ? { "--radio-conector": `${width / 2}px` } : undefined}
        >
            <FlowShape type={type} width={width} height={height} />

            {type === "connector" && (
                <>
                    <span className="sidebar-preview-letter">A</span>

                    {/* El grupo no tiene lado: lo eligen sus opciones */}
                    {data.handleSide && (
                        <span
                            className={`sidebar-preview-handle sidebar-preview-handle--${data.handleSide}`}
                            aria-hidden="true"
                        />
                    )}
                </>
            )}
        </span>
    );
}
