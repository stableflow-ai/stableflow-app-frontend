import { createDAppKit } from "@mysten/dapp-kit-react";
import { createSuiGrpcClient } from "./client";

export const SUI_DAPP_KIT_STORAGE_KEY = "stableflow.ai_sui_dapp_kit";

export const suiDAppKit = createDAppKit({
  networks: ["mainnet"],
  defaultNetwork: "mainnet",
  createClient: (network) => createSuiGrpcClient(network),
  // The kit's autoConnect retries forever when the saved address is missing
  // from the wallet, and each silent connect makes OKX emit a wallet change.
  // Restore the session once from the provider instead.
  autoConnect: false,
  enableBurnerWallet: false,
  walletInitializers: [],
  // Keep the hosted Slush wallet off. It registers without the extension, so the
  // picker would mark Slush as detected and a click would open my.slush.app.
  slushWalletConfig: null,
  storage: typeof window !== "undefined" ? localStorage : undefined,
  storageKey: SUI_DAPP_KIT_STORAGE_KEY,
});

declare module "@mysten/dapp-kit-react" {
  interface Register {
    dAppKit: typeof suiDAppKit;
  }
}
