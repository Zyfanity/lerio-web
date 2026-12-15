export const VERSION = "1.2.1";
export const RELEASES_URL = "https://github.com/Zyfanity/lerio-releases/releases/latest";
const ASSETS = "https://github.com/Zyfanity/lerio-releases/releases/latest/download";
export const androidPlatform = {
  id: "android",
  name: "Android",
  detail: "Android · .apk",
  url: "https://github.com/Zyfanity/lerio-releases/releases/download/v1.2.1/Lerio.apk",
  archive: "",
} as const;

export const platforms = [
  {
    id: "windows",
    name: "Windows",
    detail: "Windows 10 / 11 · .exe",
    url: "https://github.com/Zyfanity/lerio-releases/releases/download/v1.2.1/Lerio-Setup.exe",
    archive: "",
  },
  {
    id: "silicon",
    name: "macOS Apple Silicon",
    detail: "macOS 13+ · .dmg",
    url: `${ASSETS}/Lerio-arm64.dmg`,
    archive: `${ASSETS}/Lerio-arm64.zip`,
  },
  {
    id: "intel",
    name: "macOS Intel",
    detail: "macOS 13+ · .dmg",
    url: `${ASSETS}/Lerio-x64.dmg`,
    archive: `${ASSETS}/Lerio-x64.zip`,
  },
] as const;

export function downloadUrl(platform: { url: string }) {
  return platform.url || RELEASES_URL;
}

export function detectPlatform(platform: string, userAgent = "") {
  if (/Android/i.test(userAgent)) return "Android";
  return /Mac|iPhone|iPad/i.test(platform) ? "macOS" : "Windows";
}

export function clampCrossfade(value: number) {
  return Math.max(0, Math.min(12, value));
}

export const leveling = { Off: null, Quiet: -18, Normal: -14, Loud: -11 } as const;

export const presets = {
  Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  Bass: [7, 6, 4, 2, 0, -1, -1, 0, 1, 2],
  Treble: [-2, -1, 0, 0, 1, 2, 3, 5, 6, 7],
  Vocal: [-3, -2, 0, 3, 5, 5, 3, 0, -1, -2],
  Loudness: [5, 4, 2, 0, -2, -2, 0, 2, 4, 5],
} as const;
