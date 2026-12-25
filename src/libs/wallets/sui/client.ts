import { PROXY_RPC_URL } from "@/config/api";
import { getChainRpcUrl } from "@/config/chains";
import { generateRpcSignature } from "@/libs/signature";
import { GrpcWebFetchTransport, SuiGrpcClient, type SuiGrpcClientOptions } from "@mysten/sui/grpc";

const HMAC_HEADER_NAMES = ["x-hmac-signature", "x-timestamp"] as const;

function isProxyRpcUrl(url: string): boolean {
  return url.includes(PROXY_RPC_URL);
}

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.toString();
  return input.url;
}

function rewriteRpcUrl(originalUrl: string, fromBase: string, toBase: string): string {
  const source = new URL(originalUrl);
  const from = new URL(fromBase);
  const to = new URL(toBase);
  const fromPath = from.pathname.replace(/\/$/, "");
  const suffix = source.pathname.startsWith(fromPath)
    ? source.pathname.slice(fromPath.length)
    : source.pathname;
  const toPath = to.pathname.replace(/\/$/, "");
  return `${to.origin}${toPath}${suffix}${source.search}`;
}

function headersForTarget(targetUrl: string, init?: RequestInit): Headers {
  const headers = new Headers(init?.headers);
  if (isProxyRpcUrl(targetUrl)) {
    const signed = generateRpcSignature("sui").headers;
    headers.set("x-hmac-signature", signed["x-hmac-signature"]);
    headers.set("x-timestamp", signed["x-timestamp"]);
    return headers;
  }

  for (const name of HMAC_HEADER_NAMES) {
    headers.delete(name);
  }
  return headers;
}

async function fetchWithSuiFallback(
  primaryBase: string,
  fallbackBases: string[],
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const originalUrl = requestUrl(input);
  const bases = [primaryBase, ...fallbackBases.filter((url) => url && url !== primaryBase)];
  let lastResponse: Response | undefined;
  let lastError: unknown;

  for (const base of bases) {
    const targetUrl = base === primaryBase
      ? originalUrl
      : rewriteRpcUrl(originalUrl, primaryBase, base);

    try {
      const response = await fetch(targetUrl, {
        ...init,
        headers: headersForTarget(targetUrl, init),
      });
      if (response.ok) return response;
      lastResponse = response;
    } catch (error) {
      lastError = error;
    }
  }

  if (lastResponse) return lastResponse;
  throw lastError instanceof Error ? lastError : new Error("Sui RPC request failed");
}

/** Build a Sui gRPC-Web client. Proxy calls refresh HMAC on every request. */
export function createSuiGrpcClient(
  network: SuiGrpcClientOptions["network"] = "mainnet",
): SuiGrpcClient {
  const { rpcUrl, rpcUrls } = getChainRpcUrl("Sui");
  const fallbackBases = (rpcUrls ?? []).slice(1);
  const transport = new GrpcWebFetchTransport({
    baseUrl: rpcUrl,
    format: "binary",
    fetch: ((input: RequestInfo | URL, init?: RequestInit) =>
      fetchWithSuiFallback(rpcUrl, fallbackBases, input, init)) as typeof fetch,
  });

  return new SuiGrpcClient({
    network,
    transport,
  });
}
