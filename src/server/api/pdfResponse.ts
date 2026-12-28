/**
 * PDF as response, shown in the browser or – with `download` – as attachment.
 */
export default function pdfResponse(content: Buffer, filename: string, download = false): Response {
    return new Response(new Uint8Array(content), {
        headers: {
            'Cache-Control':       'private, no-store',
            'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(filename)}`,
            'Content-Type':        'application/pdf',
        },
    });
}
