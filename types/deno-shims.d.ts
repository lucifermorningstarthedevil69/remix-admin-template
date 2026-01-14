declare const Deno: {
  serve: (handler: (req: Request) => Promise<Response> | Response) => void;
  env: {
    get: (key: string) => string | undefined;
  };
};

// Allow imports using the `npm:` specifier used by Deno/npm interoperability
declare module "npm:*" {
  export const createClient: any;
  const _default: any;
  export default _default;
}
