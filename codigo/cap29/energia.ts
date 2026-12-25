// Cuentas de energía y agua del capítulo 29. Se ejecuta con: node energia.ts
// Datos: AIE, "Key Questions on Energy and AI" (abril de 2026), figura 2.1,
// solo tarjeta gráfica; "Energy and AI" (abril de 2025) para el agua;
// Google (agosto de 2025), servicio entero; Mistral (julio de 2025),
// ciclo de vida; Red Eléctrica (marzo de 2026), demanda de 2025.
const WH = {
  modeloMediano: 0.05,
  modeloGrande: 0.31,
  agente: 1.14,
  razonando: 7.6,
  agenteRazonando: 50,
};
const GEMINI_WH = 0.24;
const GEMINI_ML = 0.26;
const MISTRAL_ML = 45;

// Calentar un litro de agua de 15 a 100 grados.
const litroHervido = (4.186 * (100 - 15)) / 3.6;

const redondear = (n: number, d = 1) => Number(n.toFixed(d));

console.log("litro de 15 a 100 °C (Wh):", redondear(litroHervido));
console.log("consultas por litro:", Math.round(litroHervido / GEMINI_WH));
console.log(
  "30 consultas al día, un año (kWh):",
  redondear((30 * 365 * GEMINI_WH) / 1000),
);
console.log(
  "de modelo mediano a razonando (veces):",
  Math.round(WH.razonando / WH.modeloMediano),
);
console.log(
  "de modelo mediano a agente razonando (veces):",
  Math.round(WH.agenteRazonando / WH.modeloMediano),
);
console.log(
  "agua, Mistral entre Google (veces):",
  Math.round(MISTRAL_ML / GEMINI_ML),
);
console.log(
  "centros de datos en 2025, en Españas:",
  redondear(485 / 256.086),
);
