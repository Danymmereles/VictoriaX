import { useState } from "react";

import DiagramaTabs, { panelId, tabId } from "../DiagramaTabs";
import VariablesPanel from "../VariablesPanel";
import EditorDelAnalisis from "./EditorDelAnalisis";

import "./PanelDerecho.css";

/*
 * =====================================================
 * PANEL DERECHO DEL EDITOR (15/12)
 * -----------------------------------------------------
 * Dos pestañas, con el mismo componente que Diagrama /
 * Ejecución:
 *   - Variables: la tabla de valores iniciales
 *     (VariablesPanel), como antes;
 *   - Análisis Previo: el mismo formulario del Modo
 *     Libre, para cambiarlo sin salir del diagrama. El
 *     panel se ensancha mientras está abierta.
 *
 * Cambiar el Análisis Previo no modifica el diagrama:
 * Diagrama.jsx toma lo nuevo (pestañas de fdp y filas de
 * la tabla, ver cambiosDelAnalisis.js).
 *
 *   variablesProps: props de VariablesPanel
 *   analisis, onAnalisisChange (acepta una función, como
 *   un setState), errorGuardado
 * =====================================================
 */

export const PESTANAS_PANEL = {
    variables: "variables",
    analisis: "analisis",
};

const PREFIJO = "panel-derecho";

const TABS = [
    {
        id: PESTANAS_PANEL.variables,
        label: "Variables",
        icon: (
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M3 10 H21" />
                <path d="M10 10 V20" />
            </svg>
        ),
    },
    {
        id: PESTANAS_PANEL.analisis,
        label: "Análisis Previo",
        icon: (
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="5" y="4" width="14" height="17" rx="2" />
                <path d="M9 4 V2.5 H15 V4" />
                <path d="M8.5 10 H15.5" />
                <path d="M8.5 14 H15.5" />
            </svg>
        ),
    },
];

export default function PanelDerecho({ variablesProps, analisis, onAnalisisChange, errorGuardado }) {
    const [pestana, setPestana] = useState(PESTANAS_PANEL.variables);
    const esAnalisis = pestana === PESTANAS_PANEL.analisis;

    return (
        <aside
            className={`panel-derecho ${esAnalisis ? "is-ancho" : ""}`}
            aria-label="Variables y Análisis Previo"
        >
            <div className="panel-derecho__pestanas">
                <DiagramaTabs
                    tabs={TABS}
                    value={pestana}
                    onChange={setPestana}
                    label="Panel derecho"
                    idPrefix={PREFIJO}
                    compactas
                />
            </div>

            <div
                className="panel-derecho__contenido"
                role="tabpanel"
                id={panelId(pestana, PREFIJO)}
                aria-labelledby={tabId(pestana, PREFIJO)}
            >
                {esAnalisis ? (
                    <EditorDelAnalisis
                        analisis={analisis}
                        onChange={onAnalisisChange}
                        errorGuardado={errorGuardado}
                    />
                ) : (
                    <VariablesPanel {...variablesProps} />
                )}
            </div>
        </aside>
    );
}
