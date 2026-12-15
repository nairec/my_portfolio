import type { APIRoute } from "astro";
import { maxPromptLength, shakespeareModel } from "../../lib/textInference";
import { getInferenceToken, getInferenceUrl } from "../../lib/textInferenceServer";

function failure(status: number, error: string) {
    return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

export const POST: APIRoute = async ({ request }) => {
    const url = getInferenceUrl();
    if (!url) return failure(503, "La generación de texto todavía no está disponible.");

    let input: { model?: unknown; prompt?: unknown } | null;
    try {
        input = await request.json();
    } catch {
        return failure(400, "La solicitud debe contener un modelo y un texto.");
    }

    if (input?.model !== shakespeareModel.id || typeof input.prompt !== "string" ||
        !input.prompt.trim() || input.prompt.length > maxPromptLength) {
        return failure(400, "Selecciona un modelo válido y escribe un texto dentro del límite.");
    }

    const headers = new Headers({
        "Content-Type": "application/json",
        "Accept": "text/plain",
    });
    const token = getInferenceToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    try {
        const upstream = await fetch(url, {
            method: "POST",
            headers,
            body: JSON.stringify({ model: input.model, prompt: input.prompt }),
            redirect: "error",
            signal: request.signal,
        });

        const mediaType = upstream.headers.get("content-type")?.split(";")[0].trim();
        if (!upstream.ok || !upstream.body || mediaType !== "text/plain") {
            await upstream.body?.cancel();
            return failure(502, "El servicio de inferencia no devolvió una continuación válida.");
        }

        return new Response(upstream.body, {
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "no-store, no-transform",
            },
        });
    } catch {
        return failure(502, "No se pudo conectar con el servicio de inferencia.");
    }
};
