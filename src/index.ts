#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { deflateSync, inflateSync } from 'zlib';

const server = new Server(
  {
    name: 'multi-tool-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const TOOLS: Tool[] = [
  {
    name: 'base64_encode',
    description: 'Encode text to Base64 format',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to encode',
        },
      },
      required: ['text'],
    },
  },
  {
    name: 'base64_decode',
    description: 'Decode Base64 encoded text',
    inputSchema: {
      type: 'object',
      properties: {
        encoded: {
          type: 'string',
          description: 'The Base64 encoded text to decode',
        },
      },
      required: ['encoded'],
    },
  },
  {
    name: 'deflate_base64_encode',
    description: 'Compress text using deflate and encode to Base64',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to compress and encode',
        },
      },
      required: ['text'],
    },
  },
  {
    name: 'base64_decode_inflate',
    description: 'Decode Base64 and decompress using inflate',
    inputSchema: {
      type: 'object',
      properties: {
        encoded: {
          type: 'string',
          description: 'The Base64 encoded compressed text',
        },
      },
      required: ['encoded'],
    },
  },
];

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: TOOLS,
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case 'base64_encode': {
      const text = args?.text as string;
      if (!text) {
        throw new Error('Text parameter is required');
      }
      
      const encoded = Buffer.from(text).toString('base64');
      return {
        content: [
          {
            type: 'text',
            text: encoded,
          },
        ],
      };
    }

    case 'base64_decode': {
      const encoded = args?.encoded as string;
      if (!encoded) {
        throw new Error('Encoded parameter is required');
      }
      
      try {
        const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
        return {
          content: [
            {
              type: 'text',
              text: decoded,
            },
          ],
        };
      } catch (error) {
        throw new Error(`Failed to decode Base64: ${error}`);
      }
    }

    case 'deflate_base64_encode': {
      const text = args?.text as string;
      if (!text) {
        throw new Error('Text parameter is required');
      }
      
      try {
        const compressed = deflateSync(Buffer.from(text, 'utf-8'));
        const encoded = compressed.toString('base64');
        return {
          content: [
            {
              type: 'text',
              text: encoded,
            },
          ],
        };
      } catch (error) {
        throw new Error(`Failed to compress and encode: ${error}`);
      }
    }

    case 'base64_decode_inflate': {
      const encoded = args?.encoded as string;
      if (!encoded) {
        throw new Error('Encoded parameter is required');
      }
      
      try {
        const compressed = Buffer.from(encoded, 'base64');
        const decompressed = inflateSync(compressed);
        const text = decompressed.toString('utf-8');
        return {
          content: [
            {
              type: 'text',
              text: text,
            },
          ],
        };
      } catch (error) {
        throw new Error(`Failed to decode and decompress: ${error}`);
      }
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  process.stderr.write('Multi-tool MCP server started\n');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});