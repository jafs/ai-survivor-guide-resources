// La ficha de decisión, delante del programa. Se ejecuta con: node ficha.ts
type Ficha = {
  decision: string;
  afectados: string;
  haceLaMaquina: string;
  noHaceLaMaquina: string;
  errorPeor: string;
  comoSeReclama: string;
  comoSePara: string;
  firma: string;
  revisar: string; // Fecha, año-mes-día.
};

function pegas(ficha: Ficha, hoy: string): string[] {
  const lista = Object.entries(ficha)
    .filter(([, valor]) => valor.trim() === "")
    .map(([linea]) => `falta: ${linea}`);
  if (/\b(sistema|equipo|departamento|IA)\b/i.test(ficha.firma)) {
    lista.push("la firma no es de una persona");
  }
  if (ficha.revisar !== "" && ficha.revisar <= hoy) {
    lista.push(`caducó el ${ficha.revisar}`);
  }
  return lista;
}

const comedor: Ficha = {
  decision: "A quién se le da beca de comedor",
  afectados: "340 familias que la han pedido",
  haceLaMaquina: "Lee los papeles, avisa de lo que falta y ordena",
  noHaceLaMaquina: "Denegar",
  errorPeor: "Dejar sin comedor a quien le tocaba",
  comoSeReclama: "",
  comoSePara: "Quien tramita vuelve a la lista a mano",
  firma: "El departamento de Educación",
  revisar: "2026-12-01",
};

console.log(pegas(comedor, "2026-12-24"));
console.log(
  pegas(
    {
      ...comedor,
      comoSeReclama: "En diez días, y la mira otra persona",
      firma: "Carmen Ruiz Soler",
      revisar: "2027-06-01",
    },
    "2026-12-24",
  ),
);
