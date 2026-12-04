import type {
  BatchResponse,
  BeneishAnalysis,
  CompanyReportResponse,
  ManualAnalysisRequest,
  PresetInfo,
  StockDirectoryItem,
} from "./types";

async function handleJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) {
        detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export async function fetchPresets(): Promise<PresetInfo[]> {
  const res = await fetch("/api/presets");
  return handleJson<PresetInfo[]>(res);
}

export async function searchStocks(
  query: string,
  exchange: "NSE" | "BSE" = "NSE",
  limit = 8,
  signal?: AbortSignal
): Promise<StockDirectoryItem[]> {
  const params = new URLSearchParams({
    q: query,
    exchange,
    limit: String(limit),
  });
  const res = await fetch(`/api/search?${params.toString()}`, { signal });
  return handleJson<StockDirectoryItem[]>(res);
}

export async function analyzeCompany(
  symbol: string,
  options?: { exchange?: "NSE" | "BSE"; yearOffset?: number; classicAqi?: boolean }
): Promise<CompanyReportResponse> {
  const params = new URLSearchParams({
    exchange: options?.exchange ?? "NSE",
    year_offset: String(options?.yearOffset ?? 0),
    classic_aqi: String(options?.classicAqi ?? false),
  });
  const res = await fetch(`/api/analyze/${encodeURIComponent(symbol.trim())}?${params.toString()}`);
  return handleJson<CompanyReportResponse>(res);
}

export async function runBatchScreen(payload: {
  symbols?: string[];
  preset?: string | null;
  exchange?: "NSE" | "BSE";
  year_offset?: number;
  classic_aqi?: boolean;
}): Promise<BatchResponse> {
  const res = await fetch("/api/batch", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      symbols: payload.symbols ?? [],
      preset: payload.preset ?? null,
      exchange: payload.exchange ?? "NSE",
      year_offset: payload.year_offset ?? 0,
      classic_aqi: payload.classic_aqi ?? false,
    }),
  });
  return handleJson<BatchResponse>(res);
}

export async function calculateManual(payload: ManualAnalysisRequest): Promise<BeneishAnalysis> {
  const res = await fetch("/api/manual", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleJson<BeneishAnalysis>(res);
}

export async function uploadCsvFile(file: File, classicAqi = false): Promise<BatchResponse> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`/api/upload-csv?classic_aqi=${String(classicAqi)}`, {
    method: "POST",
    body: formData,
  });
  return handleJson<BatchResponse>(res);
}
