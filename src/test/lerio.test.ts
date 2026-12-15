import { describe, expect, it } from "vitest";
import {
  RELEASES_URL,
  androidPlatform,
  clampCrossfade,
  detectPlatform,
  downloadUrl,
  platforms,
  VERSION,
} from "../lib/lerio";

const ASSETS = "https://github.com/Zyfanity/lerio-releases/releases/latest/download";

const platform = (id: string) => platforms.find((p) => p.id === id);

describe("Lerio download and playback rules", () => {
  it("offers macOS on a Mac", () => expect(detectPlatform("MacIntel")).toBe("macOS"));
  it("defaults to Windows elsewhere", () => expect(detectPlatform("Linux x86_64")).toBe("Windows"));
  it("detects Android browsers and uses the Android installer", () => {
    expect(detectPlatform("Linux armv8l", "Mozilla/5.0 (Linux; Android 15)")).toBe("Android");
    expect(downloadUrl(androidPlatform)).toBe(
      "https://github.com/Zyfanity/lerio-releases/releases/download/v1.2.1/Lerio.apk",
    );
  });
  it("limits crossfade to 0–12 seconds", () => {
    expect(clampCrossfade(-1)).toBe(0);
    expect(clampCrossfade(6)).toBe(6);
    expect(clampCrossfade(13)).toBe(12);
  });
  it("provides the three requested installer platforms", () =>
    expect(platforms.map((p) => p.id)).toEqual(["windows", "silicon", "intel"]));
  it("uses release 1.2.1", () => expect(VERSION).toBe("1.2.1"));
  it("shares the all-downloads page as the best link", () =>
    expect(RELEASES_URL).toBe("https://github.com/Zyfanity/lerio-releases/releases/latest"));
  it("links Apple Silicon Macs to the arm64 dmg and zip", () => {
    expect(downloadUrl(platform("silicon") ?? { url: "" })).toBe(`${ASSETS}/Lerio-arm64.dmg`);
    expect(platform("silicon")?.archive).toBe(`${ASSETS}/Lerio-arm64.zip`);
  });
  it("links Intel Macs to the x64 dmg and zip", () => {
    expect(downloadUrl(platform("intel") ?? { url: "" })).toBe(`${ASSETS}/Lerio-x64.dmg`);
    expect(platform("intel")?.archive).toBe(`${ASSETS}/Lerio-x64.zip`);
  });
  it("links Windows to the setup .exe", () => {
    const url = "https://github.com/Zyfanity/lerio-releases/releases/download/v1.2.1/Lerio-Setup.exe";
    expect(platform("windows")?.url).toBe(url);
    expect(downloadUrl(platform("windows") ?? { url: "" })).toBe(url);
  });
});
