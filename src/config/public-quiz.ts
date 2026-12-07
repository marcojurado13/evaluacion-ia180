export type PublicQuestion = {
  id: string;
  type: "text" | "order";
  topic: string;
  prompt: string;
  placeholder?: string;
  hint?: string;
  steps?: { id: string; label: string }[];
};

export type PublicQuiz = {
  id: string;
  title: string;
  team: string;
  intro: string;
  questions: PublicQuestion[];
};

/**
 * Solo los textos que ve el vendedor. El orden de los pasos no es el de la venta:
 * la respuesta correcta vive en el Apps Script.
 */
export const publicQuiz: PublicQuiz = {
  id: "ia180",
  title: "Evaluación Inteligencia 180",
  team: "Ventas180",
  intro:
    "Esta ficha comprueba si puedes explicar Inteligencia 180 y venderlo sin prometer lo que no es. Responde con tus palabras, como se lo dirías a un prospecto. Al enviar verás el puntaje, la respuesta esperada y si estás listo para aplicar o qué tema reforzar.",
  questions: [
    {
      id: "q1",
      type: "text",
      topic: "Perfiles de IA180",
      prompt: "Nombra los tres perfiles a los que ayuda IA180.",
      placeholder: "Escríbelos como se los dirías a un prospecto.",
      hint: "Son tres. Cada uno cuenta.",
    },
    {
      id: "q2",
      type: "text",
      topic: "Qué recibe el cliente",
      prompt: "¿Qué recibe el cliente? Menciona al menos 5 cosas.",
      placeholder: "Una cosa por línea.",
      hint: "Escribe al menos cinco. Una por línea, para contarlas bien.",
    },
    {
      id: "q3",
      type: "text",
      topic: "Precio, promoción y vigencia",
      prompt: "¿Cuál es el costo regular, cuál el de la promoción y qué confirmas antes de decir «24 horas»?",
      placeholder: "Precio regular, promoción y qué confirmas antes de hablar de 24 horas.",
      hint: "Incluye las dos cifras de cada precio y qué confirmas antes de mencionar las 24 horas.",
    },
    {
      id: "q4",
      type: "order",
      topic: "Los seis pasos de la venta",
      prompt: "Ordena los seis pasos de la venta.",
      hint: "El de arriba es el primer paso. Arrastra en computador o usa las flechas en el celular.",
      steps: [
        { id: "descubrir", label: "Descubrir" },
        { id: "cerrar", label: "Cerrar" },
        { id: "presentar", label: "Presentar" },
        { id: "abrir", label: "Abrir" },
        { id: "valor-precio", label: "Valor y precio" },
        { id: "visualizar", label: "Visualizar" },
      ],
    },
    {
      id: "q5",
      type: "text",
      topic: "Financiamiento: qué decir y qué no prometer",
      prompt:
        "El prospecto dice: «No tengo capital, ¿cómo me apoyan con financiamiento?». ¿Qué respondes y qué NO prometes?",
      placeholder: "Escribe tu respuesta y, con claridad, qué no le prometes.",
      hint: "Di cómo respondes y nombra, sin rodeos, lo que no prometes.",
    },
  ],
};
