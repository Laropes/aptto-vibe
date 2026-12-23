import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/img/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = (params as { _splat?: string })._splat ?? "";
        if (!path || path.split("/").some((part) => !part || part === "..")) return new Response("Not found", { status: 404 });

        const { createPublicStorageClient } = await import("@/lib/public-storage.server");
        // RLS permits only files referenced by publicly readable products.
        const { data, error } = await createPublicStorageClient().storage.from("product-images").download(path);
        if (error || !data) return new Response("Not found", { status: 404 });

        return new Response(await data.arrayBuffer(), {
          headers: {
            "Content-Type": data.type || "image/jpeg",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
