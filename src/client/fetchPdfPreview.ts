/**
 * Renders unsaved values as PDF through a preview endpoint and returns it as object URL.
 */
export default async function fetchPdfPreview(endpoint: string, values: Record<string, unknown>, signal?: AbortSignal): Promise<string> {
    const response = await fetch(endpoint, {
        body:        JSON.stringify(values),
        credentials: 'same-origin',
        headers:     {'Content-Type': 'application/json'},
        method:      'POST',
        signal,
    });
    if (!response.ok) {
        throw new Error(`Preview failed with status ${response.status}`);
    }
    return URL.createObjectURL(await response.blob());
}
