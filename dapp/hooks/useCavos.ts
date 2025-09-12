import { CavosAuth } from "cavos-service-sdk";

const APP_ID = "app-3b35b8860b9ef249f74b13b1254f761b";

export default function useCavos() {
  const cavosAuth = new CavosAuth("mainnet", APP_ID);

  return { cavosAuth };
}
