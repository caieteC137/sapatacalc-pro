
import { CalculationPayload, CalculationResult } from '../types';

export const calculateSapata = (payload: CalculationPayload): CalculationResult => {
    // Validate inputs
    if (payload.P_ton <= 0) throw new Error("A carga P deve ser maior que zero.");
    if (payload.SPT <= 0) throw new Error("O SPT deve ser maior que zero.");
    if (payload.a <= 0 || payload.b <= 0) throw new Error("As dimensões do pilar devem ser maiores que zero.");
    if (payload.hb <= 0) throw new Error("A altura do bloco inferior (hb) deve ser maior que zero.");

    // Input Extraction
    const {
        P_ton,
        cobrimento_e: e,
        SPT,
        N_solo,
        Fck,
        a,
        b,
        hb
    } = payload;

    // --- PASSO 2 (Conversion) ---
    // Converter P_ton -> P_kg
    const P_kg = P_ton * 1000;

    // --- PASSO 1 – Resistência do solo ---
    // σs = SPT / N_solo
    const sigma_s = SPT / N_solo;

    // --- PASSO 2 – Área necessária ---
    // As² = P_kg / σs
    // (As² here represents Area, not side squared in nomenclature, but context implies Required Area)
    const Area_req = P_kg / sigma_s;

    // --- PASSO 3 – Lado e altura da sapata ---
    // SS = √(Area_req)
    const SS_bruto = Math.sqrt(Area_req);

    // Arredondar para cima (Assuming practical rounding to nearest 5cm is preferred in engineering, 
    // but generic 'ceil' to next integer is safer if not specified. Let's use nearest 5cm for practical construction).
    const SS = Math.ceil(SS_bruto / 5) * 5;

    // h = 0.3 * SS
    let h = 0.3 * SS;
    // Arredondar para um valor prático (nearest 5cm)
    h = Math.ceil(h / 5) * 5;

    // Ensure h is at least hb
    if (h < hb) {
        h = hb;
    }
    // Ensure min height 30cm (construction standard)
    if (h < 30) h = 30;

    // d = h - e
    const d = h - e;

    // --- PASSO 4 – Punção ---
    // Ap = 2 * [(a + h) + (b + h)] * h
    const Ap = 2 * ((a + h) + (b + h)) * h;

    // σmax = P_kg / Ap
    const sigma_max = P_kg / Ap;

    // σmin = fck / 25
    const sigma_min = Fck / 25;

    // Comparar
    const punchingStatus = sigma_max < sigma_min ? 'OK' : 'CRITICAL';

    // --- PASSO 5 – Momentos Fletores ---
    // Ma = (P_kg / 4) * (SS/3 - a/2)
    const Ma = (P_kg / 4) * ((SS / 3) - (a / 2));

    // Mb = (P_kg / 4) * (SS/3 - b/2)
    const Mb = (P_kg / 4) * ((SS / 3) - (b / 2));

    // --- PASSO 6 – Taxa de Compressão ---
    // Ca = Ma / (b * d²)
    const Ca = Ma / (b * Math.pow(d, 2));

    // Cb = Mb / (a * d²)
    const Cb = Mb / (a * Math.pow(d, 2));

    // Clim = 0.14 * fck
    const Clim = 0.14 * Fck;

    const compressionStatus = (Ca < Clim && Cb < Clim) ? 'OK' : 'CRITICAL';

    // --- PASSO 7 – Armadura ---
    // Need Steel Area first to get Q. 
    // Using standard formula: As = M / (0.9 * d * fyd)
    // fyd = 5000 / 1.15 (CA-50) = 4347.8
    const fyd = 4347.8;

    // Note: The prompt jumps to Q1 = AsA / 0.785. We infer AsA calculation is needed.
    const AsA = Math.max(0, Ma / (0.9 * d * fyd));
    const AsB = Math.max(0, Mb / (0.9 * d * fyd));

    // Área barra Ø10 = 0.785 cm²
    const areaBarra10 = 0.785;

    // Q1 = AsA / 0.785
    const Q1 = Math.ceil(AsA / areaBarra10);

    // Q2 = AsB / 0.785
    const Q2 = Math.ceil(AsB / areaBarra10);

    // Espaçamento: esp = (L - (n * Ø)) / (n - 1)
    // L here is SS. Ø = 1.0 cm (10mm).
    const diametro = 1.0;

    let spacingA = 0;
    if (Q1 > 1) {
        spacingA = (SS - (Q1 * diametro)) / (Q1 - 1);
    }

    let spacingB = 0;
    if (Q2 > 1) {
        spacingB = (SS - (Q2 * diametro)) / (Q2 - 1);
    }

    // --- PASSO 8 – Volume de concreto ---
    // Htp (Altura Tronco Pirâmide) = h - hb
    const Htp = h - hb;

    if (Htp < 0) {
        // Should catch this, technically h should be >= hb
        throw new Error("Erro geométrico: Altura total (h) menor que altura da base (hb).");
    }

    // Areas for formula
    // Base Area (Sapata)
    const AB_area = SS * SS; // "A*B" in formula (assuming square SS)
    // Top Area (Pilar)
    const ab_area = a * b;   // "a*b" in formula

    // Volume Formula from prompt:
    // vc = (Htp / 3) * (A*B + a*b + √(A*B*a*b) + A*B*hb)
    // NOTE: The prompt likely implies Volume Pyramid + Volume Base
    // Volume Base (prism) = AB_area * hb
    // Volume Pyramid (truncated) = (Htp / 3) * (AB_area + ab_area + sqrt(AB_area * ab_area))

    // Calculating strictly as components to match engineering reality:
    const volPyramid = (Htp / 3) * (AB_area + ab_area + Math.sqrt(AB_area * ab_area));
    const volBase = AB_area * hb;

    const vc_cm3 = volPyramid + volBase;

    // Converter cm³ → m³ dividindo por 1.000.000
    const vc = vc_cm3 / 1000000;

    return {
        SS_bruto: Number(SS_bruto.toFixed(2)),
        SS,
        h,
        d,
        Ap: Number(Ap.toFixed(2)),
        sigma_max: Number(sigma_max.toFixed(4)),
        sigma_min: Number(sigma_min.toFixed(4)),
        punchingStatus,
        Ma: Number(Ma.toFixed(2)),
        Mb: Number(Mb.toFixed(2)),
        Ca: Number(Ca.toFixed(4)),
        Cb: Number(Cb.toFixed(4)),
        Clim: Number(Clim.toFixed(4)),
        compressionStatus,
        AsA: Number(AsA.toFixed(2)),
        AsB: Number(AsB.toFixed(2)),
        Q1,
        Q2,
        spacingA: Number(spacingA.toFixed(1)),
        spacingB: Number(spacingB.toFixed(1)),
        vc: Number(vc.toFixed(4))
    };
};
