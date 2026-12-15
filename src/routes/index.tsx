import { createFileRoute } from "@tanstack/react-router";
import { LerioWebsite } from "@/components/ui/lerio-website";
import { downloadCountQueryOptions } from "@/lib/downloads.functions";
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(downloadCountQueryOptions),
  head: () => ({
    meta: [
      { title: "Lerio: Desktop Music Player for Windows & Mac" },
      {
        name: "description",
        content:
          "All your music. One space. Stream your favorites and play local files in a free, ad-free desktop player with synced lyrics, crossfade, and Rooms.",
      },
      { property: "og:title", content: "Lerio: Desktop Music Player for Windows & Mac" },
      {
        property: "og:description",
        content:
          "Your streaming favorites and local music, together. Discover Lerio, the free desktop music player for Windows and macOS.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LerioWebsite,
});
