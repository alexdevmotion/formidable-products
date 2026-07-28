type OriginRequest = {
  headers: { host?: string };
  localProtocol?: 'http';
};

export function requestOrigin(request: OriginRequest): string {
  const host = request.headers.host ?? 'localhost';
  return `${request.localProtocol ?? 'https'}://${host}`;
}
