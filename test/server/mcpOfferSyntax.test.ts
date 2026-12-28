import {describe, expect, it} from 'vitest';
import {z} from 'zod';
import buildMcpTools from '@/server/mcp/buildMcpTools';

describe('MCP tools for offers', () => {
    it.each(['create_offer', 'update_offer'])('explain the additional Markdown syntax in %s', (name) => {
        const tool = buildMcpTools().find((candidate) => candidate.name === name)!;
        const schema = JSON.parse(JSON.stringify(z.toJSONSchema(tool.inputSchema, {io: 'input'})));
        const {description} = (schema.properties.data ?? schema).properties.content;
        for (const syntax of ['\\pagebreak', '\\positions', '```steps', '```signature', '<small>', '> | | |']) {
            expect(description).toContain(syntax);
        }
    });
});
