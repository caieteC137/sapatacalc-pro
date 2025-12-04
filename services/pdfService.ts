import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { CalculationInput, CalculationResult } from "../types";

interface UserInfo {
    email: string;
}

export const generatePDF = (
    user: UserInfo | null,
    input: CalculationInput,
    results: CalculationResult,
    projectName: string
) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    // Helper to handle ESM default export differences
    const runAutoTable = (autoTable as any).default || (autoTable as any);

    // -- Colors & Fonts --
    const brandColor = "#0D6EFD"; // Primary Blue
    const grayColor = "#6c757d";
    const lightGray = "#f8f9fa";

    // -- Helper: Header --
    const drawHeader = () => {
        doc.setFillColor(brandColor);
        doc.rect(0, 0, pageWidth, 25, 'F');

        doc.setFontSize(20);
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.text("SapataCalc Pro", 14, 16);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text("Relatório Técnico de Dimensionamento", 14, 22);

        // User info right aligned
        doc.setFontSize(9);
        doc.text(`Gerado por: ${user?.email || 'Visitante'}`, pageWidth - 14, 12, { align: "right" });
        doc.text(`Data: ${new Date().toLocaleDateString()} - ${new Date().toLocaleTimeString()}`, pageWidth - 14, 18, { align: "right" });
    };

    // -- Helper: Footer --
    const drawFooter = (pageNumber: number) => {
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text("SapataCalc Pro - Software de Engenharia Estrutural", 14, pageHeight - 10);
        doc.text(`Página ${pageNumber}`, pageWidth - 14, pageHeight - 10, { align: "right" });
    };

    drawHeader();

    let currentY = 35;

    // -- Project Title --
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.text(`Projeto: ${projectName}`, 14, currentY);
    currentY += 8;

    // --- SEÇÃO 1: DADOS DE ENTRADA ---
    doc.setFontSize(11);
    doc.setTextColor(brandColor);
    doc.text("1. DADOS DE ENTRADA", 14, currentY);
    currentY += 2;

    // Calculate some intermediates for display (Ton -> Kg)
    const P_kg = input.P_ton * 1000;

    runAutoTable(doc, {
        startY: currentY,
        head: [['Parâmetro', 'Valor', 'Unidade', 'Descrição']],
        body: [
            ['Carga (P)', `${input.P_ton} ton`, 'Ton / Kg', `Carga axial (${P_kg} kg)`],
            ['Cobrimento (e)', input.cobrimento_e, 'cm', 'Proteção da armadura'],
            ['Tipo de Solo', input.tipo_solo.toUpperCase(), '-', 'Classificação geotécnica'],
            ['SPT', input.SPT, '-', 'Sondagem à percussão'],
            ['N do Solo', input.N_solo, '-', 'Divisor de resistência'],
            ['Fck', input.Fck, 'kgf/cm²', 'Resistência do concreto'],
            ['Dimensões Pilar', `a=${input.a} / b=${input.b}`, 'cm', 'Seção transversal'],
            ['Altura bloco (hb)', input.hb, 'cm', 'Altura da base da sapata'],
        ],
        theme: 'grid',
        headStyles: { fillColor: brandColor, textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 3 },
        columnStyles: { 0: { fontStyle: 'bold', width: 40 } }
    });

    currentY = (doc as any).lastAutoTable.finalY + 10;

    // --- SEÇÃO 2: CÁLCULOS (MEMÓRIA DE CÁLCULO DETALHADA) ---
    doc.setFontSize(11);
    doc.setTextColor(brandColor);
    doc.text("2. MEMÓRIA DE CÁLCULO", 14, currentY);
    currentY += 2;

    // Local calculations for "Values" column reconstruction
    const sigma_s = input.SPT / input.N_solo;
    const area_req = P_kg / sigma_s;

    runAutoTable(doc, {
        startY: currentY,
        head: [['Passo', 'Fórmula', 'Valores Inseridos', 'Resultado']],
        body: [
            [
                '1. Tensão Solo (σs)',
                'σs = SPT / N',
                `${input.SPT} / ${input.N_solo}`,
                `${sigma_s.toFixed(2)} kgf/cm²`
            ],
            [
                '2. Área Necessária',
                'As² = P_kg / σs',
                `${P_kg} / ${sigma_s.toFixed(2)}`,
                `${area_req.toFixed(2)} cm²`
            ],
            [
                '3. Lado Sapata (SS)',
                'SS = √As²',
                `√${area_req.toFixed(2)}`,
                `${results.SS_bruto} cm (Adotado: ${results.SS} cm)`
            ],
            [
                '4. Altura Total (h)',
                'h ≥ 0.3 * SS',
                `0.3 * ${results.SS}`,
                `${results.h} cm`
            ],
            [
                '5. Altura Útil (d)',
                'd = h - e',
                `${results.h} - ${input.cobrimento_e}`,
                `${results.d} cm`
            ],
            [
                '6. Punção (Ap)',
                '2 * [(a+h)+(b+h)] * h',
                `2 * [(${input.a}+${results.h})+(${input.b}+${results.h})] * ${results.h}`,
                `${results.Ap} cm²`
            ],
            [
                '7. Tensão Máx (σmax)',
                'P / Ap',
                `${P_kg} / ${results.Ap}`,
                `${results.sigma_max.toFixed(2)} kgf/cm²`
            ],
            [
                '8. Momentos (Ma/Mb)',
                'M = (P/4) * (SS/3 - dim/2)',
                `Ma (dir a): ${results.Ma.toFixed(0)}\nMb (dir b): ${results.Mb.toFixed(0)}`,
                `${results.Ma.toFixed(0)} / ${results.Mb.toFixed(0)} kgf.cm`
            ],
            [
                '9. Compressão (Ca/Cb)',
                'C = M / (dim * d²)',
                `Ca: ${results.Ma.toFixed(0)} / (${input.b}*${results.d}²)\nCb: ${results.Mb.toFixed(0)} / (${input.a}*${results.d}²)`,
                `Ca: ${results.Ca.toFixed(2)}\nCb: ${results.Cb.toFixed(2)}`
            ],
            [
                '10. Armadura (As)',
                'Q = As / 0.785',
                `AsA: ${results.AsA.toFixed(2)} cm²\nAsB: ${results.AsB.toFixed(2)} cm²`,
                `Q1: ${results.Q1} barras\nQ2: ${results.Q2} barras`
            ],
            [
                '11. Volume (Vc)',
                'Vol. Pirâmide + Vol. Base',
                `Base (hb): ${input.hb} cm`,
                `${results.vc} m³`
            ]
        ],
        theme: 'grid',
        headStyles: { fillColor: grayColor, textColor: 255 },
        styles: { fontSize: 8, cellPadding: 3, valign: 'middle' },
        columnStyles: {
            0: { fontStyle: 'bold', width: 35 },
            1: { fontStyle: 'italic', width: 40 },
            3: { fontStyle: 'bold', width: 40 }
        }
    });

    currentY = (doc as any).lastAutoTable.finalY + 10;

    // --- SEÇÃO 3: VERIFICAÇÕES ---
    doc.setFontSize(11);
    doc.setTextColor(brandColor);
    doc.text("3. VERIFICAÇÕES DE SEGURANÇA", 14, currentY);
    currentY += 2;

    const isPunchingValid = results.punchingStatus === 'OK';
    const isCompressionValid = results.compressionStatus === 'OK';

    runAutoTable(doc, {
        startY: currentY,
        head: [['Verificação', 'Critério', 'Atuante', 'Limite', 'Status']],
        body: [
            [
                'Punção',
                'σmax < σmin',
                results.sigma_max,
                results.sigma_min,
                isPunchingValid ? 'VÁLIDO' : 'REVISAR'
            ],
            [
                'Compressão',
                'Ci < Clim',
                `Ca:${results.Ca} / Cb:${results.Cb}`,
                results.Clim,
                isCompressionValid ? 'VÁLIDO' : 'REVISAR'
            ]
        ],
        theme: 'grid',
        headStyles: { fillColor: brandColor },
        styles: { fontSize: 9, halign: 'center' },
        columnStyles: {
            4: {
                fontStyle: 'bold',
                textColor: 255,
                fillColor: (data: any) => data.cell.raw === 'VÁLIDO' ? [22, 163, 74] : [220, 38, 38]
            }
        }
    });

    currentY = (doc as any).lastAutoTable.finalY + 10;

    // --- SEÇÃO 4: RESULTADO FINAL ---
    doc.setFontSize(11);
    doc.setTextColor(brandColor);
    doc.text("4. RESULTADO FINAL DA SAPATA", 14, currentY);
    currentY += 2;

    runAutoTable(doc, {
        startY: currentY,
        head: [['Parâmetro', 'Resultado Final']],
        body: [
            ['Dimensões (Lado x Lado)', `${results.SS} x ${results.SS} cm`],
            ['Altura Total (h)', `${results.h} cm`],
            ['Altura Útil (d)', `${results.d} cm`],
            ['Altura Bloco Inferior (hb)', `${input.hb} cm`],
            ['Volume Concreto', `${results.vc} m³`],
            ['Armadura A (Dir. a)', `${results.Q1} barras Ø10mm c/ ${results.spacingA} cm`],
            ['Armadura B (Dir. b)', `${results.Q2} barras Ø10mm c/ ${results.spacingB} cm`],
        ],
        theme: 'striped',
        headStyles: { fillColor: brandColor },
        styles: { fontSize: 10, cellPadding: 4 },
        columnStyles: { 0: { fontStyle: 'bold', width: 80 } }
    });

    // Check if we need a new page for the footer status
    if (currentY > pageHeight - 40) {
        doc.addPage();
        currentY = 20;
    }

    // --- SEÇÃO 5: RODAPÉ / STATUS FINAL ---
    currentY = (doc as any).lastAutoTable.finalY + 15;
    const isSafe = isPunchingValid && isCompressionValid;

    doc.setDrawColor(isSafe ? 22 : 220, isSafe ? 163 : 38, isSafe ? 74 : 38);
    doc.setFillColor(isSafe ? 240 : 254, isSafe ? 253 : 242, isSafe ? 244 : 242);
    doc.roundedRect(14, currentY, pageWidth - 28, 20, 3, 3, 'FD');

    doc.setFontSize(12);
    doc.setTextColor(isSafe ? 22 : 220, isSafe ? 101 : 38, isSafe ? 52 : 38);
    doc.setFont("helvetica", "bold");
    doc.text(
        isSafe ? "CONCLUSÃO: ESTRUTURA SEGURA E VALIDADA" : "CONCLUSÃO: PARÂMETROS INSUFICIENTES - REVISAR",
        pageWidth / 2,
        currentY + 12,
        { align: "center" }
    );

    // Add page numbers
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        drawFooter(i);
        // Redraw header on subsequent pages if needed (optional, keeping simple here)
    }

    // Save
    const safeName = projectName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    doc.save(`relatorio_sapata_${safeName}.pdf`);
};