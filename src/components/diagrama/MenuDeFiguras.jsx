import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useDnD } from "./DnDContext";
import FiguraDeBarra from "./FiguraDeBarra";

import "./MenuDeFiguras.css";

/*
 * =====================================================
 * MENÚ DE FIGURAS (barra lateral)
 * -----------------------------------------------------
 * Botón de un grupo de la barra (un elemento de
 * sidebarItems.js con `opciones`): Función Generada
 * (fdp, Subrutina, Random) y Conector (izquierda o
 * derecha). El botón no se arrastra: un clic abre un
 * menú con las opciones, igual que el botón Exportar.
 * Lo que se arrastra al lienzo es una opción.
 *
 * El menú se dibuja encima de las figuras de abajo. Si
 * no entra debajo del botón (el Conector está en la
 * última fila), se abre hacia arriba.
 *
 * Al arrastrar, la imagen que acompaña al mouse es solo
 * la figura de esa opción (setDragImage), así nunca se
 * arrastran varias figuras.
 *
 *   item: elemento de sidebarItems.js con `opciones`
 *         (y `eleccion`, el texto de ayuda del botón)
 * =====================================================
 */

// Tamaño de la figura de cada opción
const TAMANO_OPCION = { connector: [28, 28] };
const TAMANO_OPCION_POR_DEFECTO = [38, 28];

const SEPARACION = 6;

export default function MenuDeFiguras({ item }) {
    const [abierto, setAbierto] = useState(false);
    const [top, setTop] = useState(0);
    const [, setDragItemId] = useDnD();

    const botonRef = useRef(null);
    const menuRef = useRef(null);
    const previews = useRef({});

    // El menú se ubica debajo del botón, a lo ancho de la grilla de
    // figuras (ver .sidebar-items en Sidebar.css). Si se saldría de la
    // parte visible de la barra y arriba hay lugar, va arriba del botón.
    useLayoutEffect(() => {
        const boton = botonRef.current;
        const menu = menuRef.current;
        if (!abierto || !boton || !menu) return;

        const abajo = boton.offsetTop + boton.offsetHeight + SEPARACION;
        const arriba = boton.offsetTop - menu.offsetHeight - SEPARACION;

        const barra = boton.closest(".sidebar")?.getBoundingClientRect();
        const rectBoton = boton.getBoundingClientRect();
        const finDelMenu = rectBoton.bottom + SEPARACION + menu.offsetHeight;
        const inicioArriba = rectBoton.top - SEPARACION - menu.offsetHeight;

        const noEntraAbajo = barra && finDelMenu > barra.bottom;
        const entraArriba = barra && inicioArriba >= barra.top;

        setTop(noEntraAbajo && entraArriba ? arriba : abajo);
    }, [abierto]);

    // Cerrar con un clic afuera o con Escape
    useEffect(() => {
        if (!abierto) return undefined;

        const dentro = (target) =>
            botonRef.current?.contains(target) || menuRef.current?.contains(target);

        const alClic = (event) => {
            if (!dentro(event.target)) setAbierto(false);
        };
        const alTeclado = (event) => {
            if (event.key === "Escape") {
                setAbierto(false);
                botonRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", alClic);
        document.addEventListener("keydown", alTeclado);

        return () => {
            document.removeEventListener("pointerdown", alClic);
            document.removeEventListener("keydown", alTeclado);
        };
    }, [abierto]);

    const alEmpezarArrastre = (event, opcion) => {
        // Solo esta opción: no las figuras que quedan debajo del menú
        event.stopPropagation();

        setDragItemId(opcion.id);
        event.dataTransfer.effectAllowed = "move";
        // Firefox no empieza el arrastre sin datos
        event.dataTransfer.setData("text/plain", opcion.id);

        const preview = previews.current[opcion.id];
        if (preview && event.dataTransfer.setDragImage) {
            event.dataTransfer.setDragImage(
                preview,
                preview.offsetWidth / 2,
                preview.offsetHeight / 2
            );
        }
    };

    // Al soltar (o cancelar), el menú se cierra
    const alTerminarArrastre = () => setAbierto(false);

    const ayuda = item.eleccion ? `${item.label}: elegí ${item.eleccion}` : item.label;

    return (
        <>
            <button
                ref={botonRef}
                type="button"
                className={`sidebar-item sidebar-${item.id} mf-trigger`}
                onClick={() => setAbierto((valor) => !valor)}
                aria-haspopup="menu"
                aria-expanded={abierto}
                aria-label={ayuda}
                title={`${ayuda} (hacé clic)`}
            >
                <FiguraDeBarra item={item} />

                {/* Indica que abre un menú */}
                <svg className="mf-trigger__caret" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M3 4.5 L6 7.5 L9 4.5" />
                </svg>
            </button>

            {abierto && (
                <div
                    ref={menuRef}
                    className="mf-menu"
                    style={{ top }}
                    role="menu"
                    aria-label={item.label}
                >
                    <p className="mf-menu__title">{item.label}</p>

                    {item.opciones.map((opcion) => (
                        <div
                            key={opcion.id}
                            role="menuitem"
                            className={`mf-menu__option mf-${opcion.id}`}
                            draggable
                            onDragStart={(event) => alEmpezarArrastre(event, opcion)}
                            onDragEnd={alTerminarArrastre}
                            title={`${opcion.ayuda}\nArrastrala al lienzo.`}
                        >
                            <span
                                className="mf-menu__preview"
                                ref={(el) => {
                                    previews.current[opcion.id] = el;
                                }}
                            >
                                <FiguraDeBarra
                                    item={opcion}
                                    size={TAMANO_OPCION[opcion.type] ?? TAMANO_OPCION_POR_DEFECTO}
                                />
                            </span>

                            <span className="mf-menu__text">
                                <span className="mf-menu__name">{opcion.label}</span>
                                <span className="mf-menu__detail">{opcion.detalle}</span>
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}
