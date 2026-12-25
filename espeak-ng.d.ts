declare module "espeak-ng" {
  const ESpeakNg: (opts: {
    arguments: string[]; print?: (s: string) => void; printErr?: (s: string) => void;
  }) => Promise<{ FS: { readFile(path: string): Uint8Array } }>;
  export default ESpeakNg;
}
