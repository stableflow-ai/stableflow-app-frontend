export const BASE_API_URL = import.meta.env.VITE_BASE_API_URL || "https://api.stableflow.ai";
export const IS_PRODUCTION = import.meta.env.VITE_BASE_API_URL === "https://api.stableflow.ai";
export const LAYERZERO_VT_API_URL = `${BASE_API_URL}/v1/layerzero`;
export const DB3_API_URL = "https://api.db3.app/api";
export const TRON_ENERGY_API_URL = "https://trxx-bridge.aidai524.workers.dev";

export const PROXY_RPC_URL = (import.meta.env.VITE_PRC_PROXY_URL || "https://rpcs.stableflow.ai").replace(/\/$/, "");
export const RHEA_API_URL = "https://api.rhea.finance";
export const RHEA_CCD_API_ACCESS_TOKEN = import.meta.env.VITE_RHEA_CCD_API_ACCESS_TOKEN || "";
