import {createTransport} from 'nodemailer';
import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest';
import MailService from '@/server/mail/MailService';

const {messages} = vi.hoisted(() => ({messages: [] as string[]}));

vi.mock('nodemailer', async (importOriginal) => {
    const original = await importOriginal<{ createTransport: typeof createTransport }>();
    return {
        ...original,
        createTransport: () => {
            const transport = original.createTransport({buffer: true, newline: 'unix', streamTransport: true});
            return {
                sendMail: async (mail: object) => {
                    messages.push(String((await transport.sendMail(mail)).message));
                },
            };
        },
    };
});

describe('MailService', () => {
    beforeAll(() => {
        vi.stubEnv('SMTP_HOST', 'smtp.example.com');
        vi.stubEnv('LOG_LEVEL', 'error');
    });

    afterAll(() => {
        vi.unstubAllEnvs();
    });

    it('separates attachments from the closing with an empty line', async () => {
        const mail = {subject: 'Test', to: 'to@example.com'};
        const attachments = [{content: Buffer.from('%PDF'), contentType: 'application/pdf', filename: 'a.pdf'}];
        await new MailService().send({...mail, attachments, text: 'Kind regards\nExample GmbH'});
        await new MailService().send({...mail, attachments, text: 'Kind regards\nExample GmbH\n\n\n'});
        await new MailService().send({...mail, text: 'Kind regards\nExample GmbH'});
        // the line break in front of the boundary belongs to the boundary
        expect(messages[0]).toMatch(/Kind regards\nExample GmbH\n\n\n--/);
        expect(messages[1]).toMatch(/Kind regards\nExample GmbH\n\n\n--/);
        expect(messages[2]).toMatch(/Kind regards\nExample GmbH\n?$/);
    });
});
