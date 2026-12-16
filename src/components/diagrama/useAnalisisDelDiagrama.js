import { useEffect, useRef, useState } from "react";

import { resolucionesClient } from "@/api/resolucionesClient";
import { analisisVacio } from "@/lib/analisisPrevio";
import { cargarAnalisis, guardarAnalisis } from "@/lib/analisisPrevioStorage";
import { useGuardadoResolucion } from "@/lib/useGuardadoResolucion";
import { useSesionUsuario } from "@/lib/sesionUsuario";

/*
 * =====================================================
 * ANÁLISIS PREVIO DEL EDITOR (15/12)
 * -----------------------------------------------------
 * El mismo Análisis Previo del Modo Libre, que ahora se
 * puede cambiar desde el diagrama (panel derecho) y desde
 * Importar. Se guarda igual que en el Modo Libre:
 *   - siempre en el navegador (vx-analisis-previo);
 *   - con sesión, también en la cuenta (la última
 *     resolución del Modo Libre), así al volver al Modo
 *     Libre se ve lo editado acá.
 *
 * En la cuenta solo se guardan los cambios hechos desde
 * que se abrió el editor: al entrar no se pisa lo que
 * haya en el servidor.
 *
 * Devuelve { analisis, setAnalisis, errorGuardado }.
 * =====================================================
 */
export function useAnalisisDelDiagrama() {
    const [analisis, setAnalisis] = useState(cargarAnalisis);
    const alEntrar = useRef(analisis);

    const { usuario } = useSesionUsuario();
    const idUsuario = usuario?.id;

    // Sin análisis todavía, cuenta como uno vacío (no se guarda nada)
    const [vacio] = useState(analisisVacio);
    const { error, iniciar, detener } = useGuardadoResolucion(analisis ?? vacio);

    // En el navegador, en cada cambio (como el Modo Libre)
    useEffect(() => {
        if (analisis) guardarAnalisis(analisis);
    }, [analisis]);

    // En la cuenta: se sigue sobre la última resolución del Modo Libre,
    // tomando como ya guardado el análisis con el que se entró
    useEffect(() => {
        detener();
        if (!idUsuario) return undefined;

        let cancelado = false;

        resolucionesClient
            .ultimaLibre()
            .then((ultima) => {
                if (cancelado) return;
                iniciar({
                    resolucion: ultima ? { ...ultima, analisis: alEntrar.current ?? vacio } : null,
                });
            })
            .catch(() => {
                // Sin servidor: queda guardado solo en el navegador
            });

        return () => {
            cancelado = true;
        };
    }, [idUsuario, iniciar, detener, vacio]);

    return { analisis, setAnalisis, errorGuardado: error };
}
