// Adaptador OpenNext para Cloudflare Workers.
// Todas as páginas com dados são pré-renderizadas no build; o cache incremental fica nos static assets
// (sem R2/KV), já que o app não usa revalidação.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
