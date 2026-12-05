"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type InstallWindow = Window & {
  __haddirInstallPrompt?: InstallPromptEvent | null;
};

export function PwaRegistration() {
  const [updateReady, setUpdateReady] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [showIosInstallHelp, setShowIosInstallHelp] = useState(false);
  const [installingUpdate, setInstallingUpdate] = useState(false);
  const [installingApp, setInstallingApp] = useState(false);
  const [pwaDiagnostic, setPwaDiagnostic] = useState<{ displayMode: string; standalone: string }>({ displayMode: "غير مفحوص", standalone: "غير مفحوص" });
  const [showPwaDiagnostic, setShowPwaDiagnostic] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("pwa-diagnostic") !== "1") return;
    const modes = ["standalone", "minimal-ui", "fullscreen", "browser"];
    const activeMode = modes.find((mode) => window.matchMedia(`(display-mode: ${mode})`).matches) || "غير معروف";
    const legacyStandalone = (navigator as Navigator & { standalone?: boolean }).standalone;
    setPwaDiagnostic({
      displayMode: activeMode,
      standalone: typeof legacyStandalone === "boolean" ? String(legacyStandalone) : "غير مدعوم",
    });
    setShowPwaDiagnostic(true);
  }, []);

  useEffect(() => {
    const isStandalone = () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

    const installWindow = window as InstallWindow;
    const syncCapturedPrompt = () => {
      if (!isStandalone() && installWindow.__haddirInstallPrompt) {
        setInstallPrompt(installWindow.__haddirInstallPrompt);
      }
    };

    const onAppInstalled = () => {
      installWindow.__haddirInstallPrompt = null;
      setInstallPrompt(null);
      setShowIosInstallHelp(false);
    };

    // The prompt event is captured in the document head, before React hydrates.
    syncCapturedPrompt();
    window.addEventListener("haddir:beforeinstallprompt", syncCapturedPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    if (!isStandalone()) {
      const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent);
      if (isAppleMobile) setShowIosInstallHelp(true);
    }

    return () => {
      window.removeEventListener("haddir:beforeinstallprompt", syncCapturedPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    let registration: ServiceWorkerRegistration | undefined;
    let disposed = false;
    let hasReloaded = false;
    const pageWasAlreadyControlled = Boolean(navigator.serviceWorker.controller);

    const showWaitingWorker = () => {
      if (registration?.waiting && navigator.serviceWorker.controller) {
        setUpdateReady(true);
      }
    };

    const watchInstallingWorker = () => {
      const worker = registration?.installing;
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed" && navigator.serviceWorker.controller) {
          setUpdateReady(true);
        }
      });
    };

    const register = async () => {
      try {
        const result = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        if (disposed) return;
        registration = result;
        showWaitingWorker();
        registration.addEventListener("updatefound", watchInstallingWorker);
        watchInstallingWorker();
        await registration.update();
        showWaitingWorker();
      } catch (error) {
        console.warn("تعذر تفعيل تحديثات تطبيق حاضر.", error);
      }
    };

    const checkForUpdate = () => {
      if (document.visibilityState === "visible" && registration) {
        void registration.update().then(showWaitingWorker).catch((error) => {
          console.warn("تعذر فحص تحديث تطبيق حاضر.", error);
        });
      }
    };

    const onControllerChange = () => {
      if (pageWasAlreadyControlled && !hasReloaded) {
        hasReloaded = true;
        window.location.reload();
      }
    };

    void register();
    window.addEventListener("focus", checkForUpdate);
    document.addEventListener("visibilitychange", checkForUpdate);
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    return () => {
      disposed = true;
      window.removeEventListener("focus", checkForUpdate);
      document.removeEventListener("visibilitychange", checkForUpdate);
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  const dismissInstall = () => {
    setShowIosInstallHelp(false);
    setInstallPrompt(null);
  };

  const installApp = async () => {
    if (!installPrompt) {
      setShowIosInstallHelp(true);
      return;
    }
    setInstallingApp(true);
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      (window as InstallWindow).__haddirInstallPrompt = null;
      setInstallPrompt(null);
    } catch (error) {
      console.warn("تعذر بدء تثبيت حاضر.", error);
    } finally {
      setInstallingApp(false);
    }
  };

  const applyUpdate = async () => {
    setInstallingUpdate(true);
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      if (!registration?.waiting) {
        setInstallingUpdate(false);
        setUpdateReady(false);
        await registration?.update();
        return;
      }
      registration.waiting.postMessage({ type: "SKIP_WAITING" });
    } catch (error) {
      console.warn("تعذر تطبيق تحديث حاضر.", error);
      setInstallingUpdate(false);
    }
  };

  return (
    <>
      {showPwaDiagnostic && (
        <aside dir="rtl" role="status" aria-live="polite" style={{
          position: "fixed", zIndex: 10001, top: "calc(12px + env(safe-area-inset-top))",
          insetInline: 12, maxWidth: 360, marginInline: "auto", padding: 12,
          border: "1px solid var(--haddir-accent)", borderRadius: 12, background: "var(--surface)", color: "var(--fg)",
          boxShadow: "0 8px 28px rgba(0,0,0,.2)", fontFamily: "sans-serif", fontSize: 13,
        }}>
          <strong style={{ display: "block", marginBottom: 7 }}>فحص وضع تثبيت حاضر</strong>
          <div>display-mode: <b>{pwaDiagnostic.displayMode}</b></div>
          <div>navigator.standalone: <b>{pwaDiagnostic.standalone}</b></div>
          <button type="button" onClick={() => setShowPwaDiagnostic(false)} style={{
            marginTop: 8, border: 0, borderRadius: 7, padding: "6px 10px",
            background: "var(--haddir-accent)", color: "#fff", font: "inherit",
          }}>إغلاق</button>
        </aside>
      )}
      {(installPrompt || showIosInstallHelp) && (
        <aside
          dir="rtl"
          role="region"
          aria-label="تثبيت تطبيق حاضر"
          style={{
            position: "fixed", zIndex: 9998, insetInline: 12,
            bottom: "calc(158px + env(safe-area-inset-bottom))",
            maxWidth: 520, marginInline: "auto", padding: 14,
            display: "flex", alignItems: "center", gap: 11,
            border: "1px solid color-mix(in srgb, var(--haddir-accent) 20%, transparent)", borderRadius: 17,
            background: "var(--surface)", color: "var(--fg)",
            boxShadow: "0 12px 36px var(--haddir-shadow)",
            fontFamily: "var(--font-sans, sans-serif)",
          }}
        >
          <span aria-hidden="true" style={{
            display: "grid", placeItems: "center", flex: "0 0 40px",
            width: 40, height: 40, borderRadius: 12,
            background: "color-mix(in srgb, var(--haddir-accent) 11%, transparent)", color: "var(--haddir-accent)", fontSize: 21,
          }}>↥</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong style={{ display: "block", fontSize: 13 }}>ثبّت حاضر على جهازك</strong>
            <span style={{ display: "block", marginTop: 4, fontSize: 11, opacity: .75, lineHeight: 1.7 }}>
              {showIosInstallHelp && !installPrompt
                ? "اضغط مشاركة في المتصفح ثم اختر «إضافة إلى الشاشة الرئيسية»."
                : "وصول أسرع لفعالياتك وتذاكرك، مباشرة من الشاشة الرئيسية."}
            </span>
          </div>
          {installPrompt ? (
            <button type="button" onClick={installApp} disabled={installingApp} style={{
              flex: "0 0 auto", border: 0, borderRadius: 10, padding: "10px 13px",
              background: "var(--haddir-accent)", color: "#fff", font: "inherit",
              fontSize: 11, fontWeight: 800, opacity: installingApp ? .65 : 1,
            }}>{installingApp ? "لحظة..." : "تثبيت"}</button>
          ) : (
            <button type="button" onClick={() => setShowIosInstallHelp(false)} style={{
              flex: "0 0 auto", border: 0, borderRadius: 10, padding: "9px 11px",
              background: "color-mix(in srgb, var(--haddir-accent) 10%, transparent)", color: "var(--haddir-accent)", font: "inherit",
              fontSize: 11, fontWeight: 800,
            }}>حسناً</button>
          )}
          <button type="button" aria-label="إخفاء اقتراح التثبيت" onClick={dismissInstall} style={{
            flex: "0 0 auto", border: 0, padding: 4, background: "transparent",
            color: "inherit", opacity: .55, fontSize: 18,
          }}>×</button>
        </aside>
      )}

      {updateReady && (
        <aside
          dir="rtl"
          role="status"
          aria-live="polite"
          style={{
            position: "fixed", zIndex: 9999, insetInline: 12,
            bottom: "calc(86px + env(safe-area-inset-bottom))",
            maxWidth: 520, marginInline: "auto", padding: 15,
            display: "flex", alignItems: "center", gap: 12,
            border: "1px solid color-mix(in srgb, var(--haddir-accent) 22%, transparent)", borderRadius: 17,
            background: "var(--surface)", color: "var(--fg)",
            boxShadow: "0 12px 36px var(--haddir-shadow)",
            fontFamily: "var(--font-sans, sans-serif)",
          }}
        >
          <span aria-hidden="true" style={{
            display: "grid", placeItems: "center", flex: "0 0 38px",
            width: 38, height: 38, borderRadius: 12,
            background: "color-mix(in srgb, var(--haddir-accent) 11%, transparent)", color: "var(--haddir-accent)", fontSize: 20,
          }}>↻</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong style={{ display: "block", fontSize: 13 }}>تحديث جديد لحاضر جاهز</strong>
            <span style={{ display: "block", marginTop: 4, fontSize: 11, opacity: .75, lineHeight: 1.7 }}>
              حدّث التطبيق للحصول على آخر التحسينات والميزات.
            </span>
          </div>
          <button type="button" onClick={applyUpdate} disabled={installingUpdate} style={{
            flex: "0 0 auto", border: 0, borderRadius: 10, padding: "10px 13px",
            background: "var(--haddir-accent)", color: "#fff", font: "inherit",
            fontSize: 11, fontWeight: 800, opacity: installingUpdate ? .65 : 1,
          }}>{installingUpdate ? "جارٍ التحديث..." : "حدّث الآن"}</button>
          <button type="button" aria-label="لاحقاً" onClick={() => setUpdateReady(false)} style={{
            flex: "0 0 auto", border: 0, padding: 4, background: "transparent",
            color: "inherit", opacity: .55, fontSize: 18,
          }}>×</button>
        </aside>
      )}
    </>
  );
}
