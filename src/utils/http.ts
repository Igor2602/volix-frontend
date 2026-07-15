export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly url: string,
  ) {
    super(`HTTP ${status} ${statusText} em ${url}`);
    this.name = "HttpError";
  }
}

/**
 * Wrapper tipado em torno de `fetch` que retorna JSON já tipado
 * e lança `HttpError` em respostas não-OK.
 */
export async function httpGet<TResponse>(
  url: string,
  init?: RequestInit,
): Promise<TResponse> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new HttpError(response.status, response.statusText, url);
  }

  return response.json() as Promise<TResponse>;
}
