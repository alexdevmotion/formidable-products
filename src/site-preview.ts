import { lookup } from 'node:dns/promises';
import { request as httpRequest, type IncomingMessage } from 'node:http';
import { isIP } from 'node:net';
import { request as httpsRequest } from 'node:https';

export type SitePreview = {
  readonly imageUrl: string;
  readonly faviconUrl: string;
};

const MAX_PREVIEW_BYTES = 1_500_000;
const REQUEST_TIMEOUT_MS = 6_000;
const MAX_REDIRECTS = 3;

type PublicAddress = {
  readonly address: string;
  readonly family: 4 | 6;
};

function isPrivateIpv4(address: string): boolean {
  const octets = address.split('.').map(Number);
  const [first, second] = octets;
  return first === 0 || first === 10 || first === 127 || first !== undefined && first >= 224 ||
    (first === 100 && second !== undefined && second >= 64 && second <= 127) ||
    (first === 169 && second === 254) ||
    (first === 172 && second !== undefined && second >= 16 && second <= 31) ||
    (first === 192 && second === 168) ||
    (first === 198 && (second === 18 || second === 19));
}

function isPrivateAddress(address: string): boolean {
  const normalized = address.replace(/^\[|\]$/g, '').toLowerCase();
  if (isIP(normalized) === 4) return isPrivateIpv4(normalized);
  if (isIP(normalized) !== 6) return false;
  if (normalized === '::1' || normalized === '::') return true;
  if (normalized.startsWith('fc') || normalized.startsWith('fd') || normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb')) return true;
  const mappedV4 = normalized.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)?.[1];
  return mappedV4 ? isPrivateIpv4(mappedV4) : false;
}

export function externalHttpUrl(value: string, base?: string): URL | null {
  try {
    const url = new URL(value, base);
    if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.username || url.password || isPrivateAddress(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

async function publicAddress(url: URL): Promise<PublicAddress | null> {
  const family = isIP(url.hostname);
  if (family === 4 || family === 6) {
    return isPrivateAddress(url.hostname) ? null : { address: url.hostname, family };
  }
  try {
    const addresses = await lookup(url.hostname, { all: true, verbatim: true });
    if (addresses.length === 0 || addresses.some((address) => isPrivateAddress(address.address))) return null;
    const address = addresses[0];
    if (!address || (address.family !== 4 && address.family !== 6)) return null;
    return { address: address.address, family: address.family };
  } catch {
    return null;
  }
}

function requestDocument(url: URL, address: PublicAddress): Promise<IncomingMessage> {
  const request = url.protocol === 'https:' ? httpsRequest : httpRequest;
  return new Promise((resolve, reject) => {
    const client = request(
      url,
      {
        lookup: (_hostname, options, callback) => {
          if (options.all) callback(null, [address]);
          else callback(null, address.address, address.family);
        },
      },
      resolve
    );
    client.setTimeout(REQUEST_TIMEOUT_MS, () => client.destroy(new Error('Preview request timed out')));
    client.once('error', reject);
    client.end();
  });
}

async function responseText(response: IncomingMessage): Promise<string | null> {
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  for await (const chunk of response) {
    const value = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    bytes += value.byteLength;
    if (bytes > MAX_PREVIEW_BYTES) {
      response.destroy();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function responseHeader(response: IncomingMessage, name: string): string {
  const value = response.headers[name];
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

async function fetchDocument(rawUrl: string): Promise<{ readonly document: string; readonly url: URL } | null> {
  let nextUrl: URL | null = externalHttpUrl(rawUrl);
  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
    if (!nextUrl) return null;
    const url: URL = nextUrl;
    const address = await publicAddress(url);
    if (!address) return null;
    try {
      const response = await requestDocument(url, address);
      const status = response.statusCode ?? 0;
      if (status >= 300 && status < 400) {
        const location = responseHeader(response, 'location');
        nextUrl = location ? externalHttpUrl(location, url.toString()) : null;
        response.resume();
        continue;
      }
      const contentLength = Number(responseHeader(response, 'content-length'));
      if (status < 200 || status >= 300 || !responseHeader(response, 'content-type').includes('text/html') || contentLength > MAX_PREVIEW_BYTES) {
        response.resume();
        return null;
      }
      const document = await responseText(response);
      return document ? { document, url } : null;
    } catch {
      return null;
    }
  }
  return null;
}

function attribute(tag: string, name: string): string {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? '';
}

function metaContent(document: string, property: string): string {
  for (const tag of document.match(/<meta\b[^>]*>/gi) ?? []) {
    if (attribute(tag, 'property').toLowerCase() === property || attribute(tag, 'name').toLowerCase() === property) return attribute(tag, 'content');
  }
  return '';
}

function iconHref(document: string): string {
  for (const tag of document.match(/<link\b[^>]*>/gi) ?? []) {
    if (attribute(tag, 'rel').toLowerCase().split(/\s+/).includes('icon')) return attribute(tag, 'href');
  }
  return '/favicon.ico';
}

function mediaUrl(value: string, base: URL): string {
  return externalHttpUrl(value, base.toString())?.toString() ?? '';
}

export async function getSitePreview(rawUrl: string): Promise<SitePreview> {
  const page = await fetchDocument(rawUrl);
  if (!page) return { imageUrl: '', faviconUrl: '' };
  const image = metaContent(page.document, 'og:image') || metaContent(page.document, 'twitter:image');
  return { imageUrl: mediaUrl(image, page.url), faviconUrl: mediaUrl(iconHref(page.document), page.url) };
}
