import type { APIRoute } from "astro";
import { generationTemperature, getTextInferenceModel, maxPromptLength } from "../../lib/textInference";
import { getModelEndpoint } from "../../lib/textInferenceServer";

function failure(status: number, error: string) {
    return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

export const POST: APIRoute = async ({ request }) => {
    let input: { model?: unknown; prompt?: unknown; temperature?: unknown } | null;
    try {
        input = await request.json();
    } catch {
        return failure(400, "La solicitud debe contener un modelo y un texto.");
    }

    const model = getTextInferenceModel(input?.model);
    if (!model || typeof input?.prompt !== "string" ||
        !input.prompt.trim() || input.prompt.length > maxPromptLength) {
        return failure(400, "Selecciona un modelo válido y escribe un texto dentro del límite.");
    }

    const endpointConfig = getModelEndpoint(model.id);
    if (!endpointConfig) {
        return failure(503, `La generación con ${model.name} todavía no está disponible.`);
    }

    const temperature = input.temperature === undefined ? generationTemperature.defaultValue : input.temperature;
    if (typeof temperature !== "number" || !Number.isFinite(temperature) ||
        temperature < generationTemperature.min || temperature > generationTemperature.max) {
        return failure(400, "La temperatura debe estar entre 0,1 y 1,5.");
    }

    const headers = new Headers({ "Content-Type": "application/json" });
    if (endpointConfig.token) headers.set("Authorization", `Bearer ${endpointConfig.token}`);

    try {
        const endpoint = new URL(endpointConfig.endpointPath, endpointConfig.url);
        const submission = await fetch(endpoint, {
            method: "POST",
            headers,
            body: JSON.stringify({ data: [input.prompt, temperature] }),
            redirect: "error",
            signal: request.signal,
        });

        if (!submission.ok) {
            await submission.body?.cancel();
            return failure(502, "Gradio no pudo aceptar la solicitud de generación.");
        }

        const { event_id: eventId } = await submission.json();
        if (typeof eventId !== "string" || !eventId) {
            return failure(502, "Gradio no devolvió un identificador de generación.");
        }

        endpoint.pathname += `/${encodeURIComponent(eventId)}`;
        headers.delete("Content-Type");
        headers.set("Accept", "text/event-stream");
        const upstream = await fetch(endpoint, { headers, redirect: "error", signal: request.signal });
        const mediaType = upstream.headers.get("content-type")?.split(";")[0].trim();
        if (!upstream.ok || !upstream.body || mediaType !== "text/event-stream") {
            await upstream.body?.cancel();
            return failure(502, "El servicio de inferencia no devolvió una continuación válida.");
        }

        return new Response(upstream.body, {
            headers: {
                "Content-Type": "text/event-stream; charset=utf-8",
                "Cache-Control": "no-store, no-transform",
            },
        });
    } catch {
        return failure(502, "No se pudo conectar con el servicio de inferencia.");
    }
};
