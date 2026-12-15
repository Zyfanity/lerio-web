import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const getDownloadCount = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;

  const publicClient = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });

  const { count, error } = await publicClient
    .from("download_events")
    .select("*", { count: "exact", head: true });
  if (error) {
    console.error("Could not read the public download count", error);
    return null;
  }
  return count ?? 0;
});

export const downloadCountQueryOptions = queryOptions({
  queryKey: ["download-count"],
  queryFn: () => getDownloadCount(),
  staleTime: 10_000,
});
