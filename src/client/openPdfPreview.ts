import fetchPdfPreview from '@/client/fetchPdfPreview';

/**
 * Opens a PDF preview in a new tab – for small screens, where browsers cannot show
 * PDFs inline. The tab is opened right away so it is not blocked as a pop-up.
 */
export default async function openPdfPreview(endpoint: string, values: Record<string, unknown>): Promise<void> {
    const tab = window.open('', '_blank');
    try {
        const url = await fetchPdfPreview(endpoint, values);
        if (tab === null) {
            window.location.href = url;
            return;
        }
        tab.location.href = url;
    }
    catch (error) {
        tab?.close();
        throw error;
    }
}
