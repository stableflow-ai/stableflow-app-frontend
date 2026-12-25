export const SUI_WALLET_PRESETS = [
  {
    name: "Slush",
    icon: "/wallets/slush.svg",
    url: "https://slush.app",
  },
  {
    name: "OKX Wallet",
    icon: "/wallets/okx.png",
    url: "https://web3.okx.com/download",
  },
] as const;

/** Hosted Slush wallet registered by dApp Kit even when the extension is missing. */
export const SLUSH_WEB_WALLET_ID = "com.mystenlabs.suiwallet.web";
