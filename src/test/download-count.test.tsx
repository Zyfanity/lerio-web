import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DownloadButton } from "@/components/ui/lerio-website";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  insert: vi.fn(),
  track: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: mocks.from },
}));

describe("Download counting", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({ insert: mocks.insert });
    mocks.insert.mockResolvedValue({ error: null });
    window.__lovableEvents = { track: mocks.track };
  });

  it("adds exactly one download for each main-button or installer-menu click", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["download-count"], 0);
    render(
      <QueryClientProvider client={queryClient}>
        <DownloadButton hero />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Download for Windows" }));
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledTimes(1));
    expect(mocks.insert).toHaveBeenNthCalledWith(1, { platform: "windows" });
    expect(queryClient.getQueryData(["download-count"])).toBe(1);

    fireEvent.click(screen.getByRole("button", { name: "Choose download platform" }));
    fireEvent.click(screen.getByRole("link", { name: /macOS Apple Silicon/ }));
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledTimes(2));
    expect(mocks.insert).toHaveBeenNthCalledWith(2, { platform: "silicon" });
    expect(queryClient.getQueryData(["download-count"])).toBe(2);
    expect(mocks.track).toHaveBeenCalledTimes(2);
    expect(mocks.track).toHaveBeenNthCalledWith(1, "project.download_clicked", {
      platform: "windows",
    });
    expect(mocks.track).toHaveBeenNthCalledWith(2, "project.download_clicked", {
      platform: "silicon",
    });
  });

  it("does not change the saved total when the database write fails", async () => {
    mocks.insert.mockResolvedValue({ error: new Error("Unavailable") });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const queryClient = new QueryClient();
    queryClient.setQueryData(["download-count"], 4);
    render(
      <QueryClientProvider client={queryClient}>
        <DownloadButton />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("link", { name: "Download" }));
    await waitFor(() => expect(mocks.insert).toHaveBeenCalledOnce());
    expect(queryClient.getQueryData(["download-count"])).toBe(4);
    expect(mocks.track).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
