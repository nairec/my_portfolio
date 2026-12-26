import { getTextInferenceModel, type TextInferenceModelId } from "./textInference";

export interface ModelEndpointConfig {
    url: string;
    token?: string;
    endpointPath: string;
}

function readServerEnv(key: string): string | undefined {
    const raw =
        process.env[key] ??
        (import.meta.env.DEV ? (import.meta.env as Record<string, unknown>)[key] : undefined);
    const trimmed = typeof raw === "string" ? raw.trim() : "";
    return trimmed || undefined;
}

export function getModelEndpoint(modelId: TextInferenceModelId): ModelEndpointConfig | null {
    const model = getTextInferenceModel(modelId);
    if (!model) return null;

    const url =
        readServerEnv(`TEXT_INFERENCE_URL_${model.envKey}`) ??
        (model.id === "lil-shakespeare" ? readServerEnv("TEXT_INFERENCE_URL") : undefined);

    if (!url) return null;

    const token =
        readServerEnv(`TEXT_INFERENCE_TOKEN_${model.envKey}`) ??
        readServerEnv("TEXT_INFERENCE_TOKEN");

    return {
        url,
        token,
        endpointPath: model.endpointPath,
    };
}

export function isModelAvailable(modelId: TextInferenceModelId): boolean {
    return Boolean(getModelEndpoint(modelId));
}
