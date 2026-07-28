import type { IncomingMessage, ServerResponse } from 'node:http';
import app from './routes';
import { requestOrigin } from './request-origin';

type VercelRequest = IncomingMessage & { body?: unknown; localProtocol?: 'http' };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function formBody(body: Record<string, unknown>): string {
  const form = new URLSearchParams();

  for (const [key, value] of Object.entries(body)) {
    const values = Array.isArray(value) ? value : [value];
    for (const item of values) {
      if (typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') {
        form.append(key, String(item));
      }
    }
  }

  return form.toString();
}

function parsedBody(request: VercelRequest): string | undefined {
  const body = request.body;
  if (body === undefined || body === null) return undefined;
  if (typeof body === 'string') return body;
  if (body instanceof Uint8Array) return Buffer.from(body).toString();

  const contentType = String(request.headers['content-type'] ?? '');
  if (contentType.startsWith('application/x-www-form-urlencoded') && isRecord(body)) {
    return formBody(body);
  }

  return JSON.stringify(body);
}

async function streamBody(request: IncomingMessage): Promise<string> {
  const chunks: Uint8Array[] = [];
  for await (const chunk of request) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString();
}

async function requestBody(request: VercelRequest): Promise<string | undefined> {
  const body = parsedBody(request);
  if (body !== undefined) return body;
  return streamBody(request);
}

function requestHeaders(request: IncomingMessage): Headers {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (value !== undefined && name !== 'content-length') headers.set(name, Array.isArray(value) ? value.join(', ') : value);
  }
  return headers;
}

export default async function handler(request: VercelRequest, response: ServerResponse): Promise<void> {
  const method = request.method ?? 'GET';
  const init: RequestInit = { headers: requestHeaders(request), method };
  if (method !== 'GET' && method !== 'HEAD') init.body = await requestBody(request);

  const honoResponse = await app.fetch(new Request(new URL(request.url ?? '/', requestOrigin(request)), init));
  response.statusCode = honoResponse.status;
  honoResponse.headers.forEach((value, name) => response.setHeader(name, value));
  response.end(Buffer.from(await honoResponse.arrayBuffer()));
}
