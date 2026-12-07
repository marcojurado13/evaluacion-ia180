export type PublicField = {
  id: string;
  label: string;
  placeholder?: string;
};

export type PublicQuestion = {
  id: string;
  type: "text" | "pair";
  topic: string;
  prompt: string;
  placeholder?: string;
  hint?: string;
  fields?: PublicField[];
};

export type PublicQuiz = {
  id: string;
  title: string;
  team: string;
  intro: string;
  questions: PublicQuestion[];
};

/**
 * Solo los textos que ve el vendedor. Las respuestas esperadas viven en el Apps Script.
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
      type: "text",
      topic: "Después de la venta",
      prompt: "¿Qué pasa después de la venta y por qué es importante confirmar el correo del cliente?",
      placeholder: "Cuéntalo como se lo explicarías a un compañero.",
      hint: "Di qué ocurre al cerrar y por qué el correo importa.",
    },
    {
      id: "q5",
      type: "pair",
      topic: "Preguntas para cada perfil",
      prompt:
        "Un prospecto es dueño de su negocio y otro es un empleado que quiere crecer en otras áreas. ¿Qué pregunta le harías a cada uno para detectar su perfil?",
      hint: "Una pregunta para cada persona, con tus palabras.",
      fields: [
        { id: "empresario", label: "Empresario", placeholder: "La pregunta para quien es dueño del negocio" },
        { id: "empleado", label: "Empleado", placeholder: "La pregunta para quien quiere crecer en otra área" },
      ],
    },
  ],
};
