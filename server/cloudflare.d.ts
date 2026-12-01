// Type for the Workers runtime module used by worker.ts (provided by workerd, not npm).
declare module "cloudflare:node" {
    export function httpServerHandler(options: { port: number }): {
        fetch(request: Request, env: unknown, ctx: unknown): Promise<Response>;
    };
}
