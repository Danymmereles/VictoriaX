import { useDnD } from "./DnDContext";
import EdgeTypeSelector from "./EdgeTypeSelector";
import HistoryControls from "./HistoryControls";
import { SIDEBAR_ITEMS } from "./sidebarItems";
import BackToAnalysisLink from "./BackToAnalysisLink";
import ImportarBoton from "./importar/ImportarBoton";
import FiguraDeBarra from "./FiguraDeBarra";
import MenuDeFiguras from "./MenuDeFiguras";
import ExportMenu from "./exportar/ExportMenu";
import "./Sidebar.css";

function SidebarItem({ item }) {
    const { id, label } = item;
    const [, setType] = useDnD();

    // Grupos (Función Generada, Conector): abren un menú con sus
    // opciones y no se arrastran
    if (item.opciones) {
        return <MenuDeFiguras item={item} />;
    }

    const onDragStart = (event) => {
        // Se arrastra el elemento (p. ej. "for"), no solo el tipo
        setType(id);
        event.dataTransfer.effectAllowed = "move";
    };

    return (
        <div
            className={`sidebar-item sidebar-${id}`}
            draggable
            onDragStart={onDragStart}
            title={label}
            aria-label={label}
        >
            <FiguraDeBarra item={item} />
        </div>
    );
}

export default function Sidebar({ edgeType, onEdgeTypeChange, onRun, onExport, onImport, hasDiagram }) {
    return (
        <aside className="sidebar">
            <BackToAnalysisLink hasDiagram={hasDiagram} />

            <HistoryControls />

            <EdgeTypeSelector
                value={edgeType}
                onChange={onEdgeTypeChange}
            />

            <div className="sidebar-items">
                {SIDEBAR_ITEMS.map((item) => (
                    <SidebarItem key={item.id} item={item} />
                ))}
            </div>

            {/* Importar / Exportar (en la misma fila) y Ejecutar */}
            <div className="sidebar-footer">
                {(onImport || onExport) && (
                    <div className="sidebar-archivos">
                        {onImport && <ImportarBoton onImport={onImport} />}
                        {onExport && <ExportMenu onExport={onExport} />}
                    </div>
                )}

                <button
                    type="button"
                    className="run-button"
                    onClick={onRun}
                    aria-label="Ejecutar diagrama"
                    title="Ejecutar"
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8 5.5 V18.5 L18.5 12 Z" />
                    </svg>
                </button>
            </div>
        </aside>
    );
}