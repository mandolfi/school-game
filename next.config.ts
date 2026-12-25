import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  // voce (/api/tts): libreria nativa e modelli restano file accanto al codice
  serverExternalPackages: ["sherpa-onnx-node"],
  outputFileTracingIncludes: { "/api/tts": ["./voices/**", "./node_modules/sherpa-onnx-node/**", "./node_modules/sherpa-onnx-linux-x64/**"] },
};
export default nextConfig;
