import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "it.quaderno.app",
  appName: "Quaderno",
  webDir: "www",
  android: {
    backgroundColor: "#f3eee4",
    adjustMarginsForEdgeToEdge: "force",
  },
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
