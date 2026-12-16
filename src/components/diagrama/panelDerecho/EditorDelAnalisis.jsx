import { useState } from "react";

import AnalisisPrevioPanel from "@/components/analisis/AnalisisPrevioPanel";
import { analisisVacio } from "@/lib/analisisPrevio";

/*
 * =====================================================
 * ANÁLISIS PREVIO EN EL PANEL DERECHO (15/12)
 * -----------------------------------------------------
 * El formulario del Análisis Previo (AnalisisPrevioPanel,
 * el mismo del Modo Estudio) en su versión compacta.
 * Edita el mismo análisis que el Modo Libre.
 *
 *   analisis: el Análisis Previo (null si no hay ninguno)
 *   onChange: recibe el análisis nuevo o una función
 *   errorGuardado: si no se pudo guardar en la cuenta
 * =====================================================
 */
export default function EditorDelAnalisis({ analisis, onChange, errorGuardado }) {
    // Sin Análisis Previo, se arranca uno vacío (se guarda al primer cambio)
    const [vacio] = useState(analisisVacio);

    return (
        <div className="editor-analisis">
            <p className="editor-analisis__nota">
                Es el mismo Análisis Previo del Modo Libre. Los cambios no modifican el diagrama: las fdp
                nuevas suman su pestaña y las variables nuevas, su fila en la tabla.
            </p>

            {errorGuardado && (
                <p className="editor-analisis__error" role="alert">
                    No se pudo guardar en tu cuenta: {errorGuardado} Queda guardado en este navegador.
                </p>
            )}

            <AnalisisPrevioPanel analisis={analisis ?? vacio} setAnalisis={onChange} compacto />
        </div>
    );
}
