import fisicos from "./dadosRiscos/fisicos";
import quimicos from "./dadosRiscos/quimicos";
import biologicos from "./dadosRiscos/biologicos";
import acidentes from "./dadosRiscos/acidentes";
import ergonomicos from "./dadosRiscos/ergonomicos";

export const categoriasRisco = [
    { id: "fisicos", plural: "Físicos", singular: "Físico" },
    { id: "quimicos", plural: "Químicos", singular: "Químico" },
    { id: "biologicos", plural: "Biológicos", singular: "Biológico" },
    { id: "acidente", plural: "Acidentes", singular: "Acidente" },
    { id: "ergonomico", plural: "Ergonômicos", singular: "Ergonômico" }
];

export function listarRiscosPorCategoria(categoria) {
    switch (categoria) {
        case "fisicos":
            return fisicos;
        case "quimicos":
            return quimicos;
        case "biologicos":
            return biologicos;
        case "acidente":
            return acidentes;
        case "ergonomico":
            return ergonomicos;
        default:
            return [];
    }
}