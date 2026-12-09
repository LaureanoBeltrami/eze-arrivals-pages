import { Search, X } from "lucide-react";
export default function FlightSearch({
    value,
    onChange,
    departures = false,
}: {
    value: string;
    departures?: boolean;
    onChange: (value: string) => void;
}) {
    const label = departures ? "Buscar vuelo, aerolínea o destino" : "Buscar vuelo, aerolínea u origen";
    return (
        <div className="flight-search">
            <Search size={22} aria-hidden="true" />
            <input
                aria-label={label}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={`${label}...`}
            />
            {value && (
                <button
                    aria-label="Limpiar búsqueda"
                    onClick={() => onChange("")}
                >
                    <X size={20} />
                </button>
            )}
        </div>
    );
}
