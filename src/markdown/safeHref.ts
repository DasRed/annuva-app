/**
 * Link target when it is harmless (web, e-mail, phone), otherwise null.
 */
export default function safeHref(href: string): string | null {
    return /^(?:https?:\/\/|mailto:|tel:)/i.test(href.trim()) ? href.trim() : null;
}
