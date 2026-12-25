import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  // voce di riserva (/api/tts): il file .wasm deve restare un file accanto al codice
  serverExternalPackages: ["espeak-ng"],
  outputFileTracingIncludes: { "/api/tts": ["./node_modules/espeak-ng/dist/**"] },
};
export default nextConfig;
