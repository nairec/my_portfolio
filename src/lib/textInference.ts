export const textInferenceModels = [
    {
        id: "lil-shakespeare",
        name: "lil-Shakespeare",
        envKey: "LIL_SHAKESPEARE",
        endpointPath: "/gradio_api/call/generate",
        placeholder: "Escribe el inicio de un texto en inglés…",
        notes: [
            "lil-Shakespeare es un modelo pequeño creado como experimento. Puede repetir frases, perder el hilo o generar texto sin sentido.",
            "La generación tiene un límite de longitud y puede cortarse a mitad de una frase o dejar el texto sin concluir.",
            "Se entrenó principalmente con diálogo teatral en inglés, así que las continuaciones pueden ser menos coherentes con otros idiomas o estilos.",
        ],
    },
    {
        id: "lil-becquer",
        name: "lil-Bécquer",
        envKey: "LIL_BECQUER",
        endpointPath: "/gradio_api/call/generate",
        placeholder: "Escribe el inicio de un texto en español…",
        notes: [
            "lil-Bécquer es un modelo pequeño creado como experimento. Puede repetir frases, perder el hilo o generar texto sin sentido.",
            "La generación tiene un límite de longitud y puede cortarse a mitad de una frase o dejar el texto sin concluir.",
            "Se entrenó con textos inspirados en la obra de Gustavo Adolfo Bécquer en español, así que las continuaciones funcionan mejor en ese idioma y estilo.",
        ],
    },
    {
        id: "lil-cervantes",
        name: "lil-Cervantes",
        envKey: "LIL_CERVANTES",
        endpointPath: "/gradio_api/call/generate",
        placeholder: "Escribe el inicio de un texto en español…",
        notes: [
            "lil-Cervantes es un modelo pequeño en preparación, inspirado en la obra de Miguel de Cervantes.",
            "Todavía no está disponible para inferencia.",
        ],
    },
] as const;

export type TextInferenceModel = (typeof textInferenceModels)[number];
export type TextInferenceModelId = TextInferenceModel["id"];

export function getTextInferenceModel(id: unknown): TextInferenceModel | undefined {
    if (typeof id !== "string") return undefined;
    return textInferenceModels.find((model) => model.id === id);
}

export const maxPromptLength = 4000;

export const generationTemperature = { min: 0.1, max: 1.5, defaultValue: 0.8 };
