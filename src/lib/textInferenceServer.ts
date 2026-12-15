export function getInferenceUrl() {
    return (process.env.TEXT_INFERENCE_URL ??
        (import.meta.env.DEV ? import.meta.env.TEXT_INFERENCE_URL : undefined))?.trim();
}

export function getInferenceToken() {
    return (process.env.TEXT_INFERENCE_TOKEN ??
        (import.meta.env.DEV ? import.meta.env.TEXT_INFERENCE_TOKEN : undefined))?.trim();
}
