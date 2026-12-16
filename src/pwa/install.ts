import { create } from "zustand";
import { profile } from "@/content/profile";
import { useOS } from "@/os/store";
import { t } from "@/lib/i18n";

/** Chrome and Edge hand this over when the site can be installed. */
export interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface InstallState {
  prompt: InstallPrompt | null;
  /** iPhone and iPad have no prompt: installing is done from the Share menu. */
  manual: boolean;
}

export const useInstall = create<InstallState>()(() => ({ prompt: null, manual: false }));

export const isInstalled = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

export const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/** Whether to offer "Install" in the menus. */
export const useCanInstall = () => useInstall((s) => s.prompt !== null || s.manual);

export async function install() {
  const { prompt, manual } = useInstall.getState();
  if (prompt) {
    await prompt.prompt();
    await prompt.userChoice;
    // A prompt can be used only once.
    useInstall.setState({ prompt: null });
  } else if (manual) {
    useOS.getState().notify({ app: "system", title: `Install ${profile.osName}`, body: t("Tap the Share button in your browser, then “Add to Home Screen”.", "Ketuk tombol Bagikan di browser Anda, lalu “Tambah ke Layar Utama”.") });
  }
}
