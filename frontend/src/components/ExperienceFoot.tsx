import { QrCode } from "./QrCode";
import { useKiosk } from "../kiosk/context";
import { useLanguage } from "../i18n/context";

export function ExperienceFoot() {
  const { boot } = useKiosk();
  const { t } = useLanguage();
  const showQr = boot?.settings.showQr !== false && Boolean(boot?.content.appUrl);

  if (!showQr || !boot) {
    return null;
  }

  const stores = [
    { id: "ios", href: boot.content.iosUrl, label: t.homePage.ios, icon: <AppleMark /> },
    { id: "android", href: boot.content.androidUrl, label: t.homePage.android, icon: <PlayMark /> },
  ].filter((store) => store.href);

  return (
    <div className="foot">
      <div className="download">
        <QrCode value={boot.content.appUrl} label={t.homePage.qr} />
        <div className="download-copy">
          <p className="download-title">{t.homePage.download}</p>
          {stores.length > 0 ? (
            <div className="stores">
              {stores.map((store) => (
                <a key={store.id} className="store" href={store.href}>
                  {store.icon}
                  {store.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function AppleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M16.37 1.43c0 1.14-.5 2.27-1.18 3.08-.74.9-1.99 1.57-2.99 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.57-2.27 1.2-2.98.81-.94 2.15-1.64 3.25-1.68.03.13.06.28.06.43Zm4.56 15.71c-.03.07-.46 1.58-1.52 3.12-.94 1.34-1.94 2.71-3.43 2.71-1.52 0-1.9-.88-3.63-.88-1.7 0-2.3.91-3.67.91-1.38 0-2.33-1.26-3.43-2.8-1.29-1.82-2.32-4.63-2.32-7.28 0-4.28 2.8-6.55 5.55-6.55 1.45 0 2.68.95 3.6.95.87 0 2.22-1.01 3.9-1.01.62 0 2.89.06 4.38 2.19-.13.09-2.39 1.37-2.39 4.19 0 3.26 2.86 4.42 2.96 4.45Z"
      />
    </svg>
  );
}

function PlayMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M22.02 13.3 18.1 15.52l-3.52-3.5 3.52-3.52 3.92 2.22c.78.44.78 1.13 0 1.58ZM1.34.92C.98 1.24.79 1.74.79 2.4v19.2c0 .66.19 1.16.55 1.48l.1.08 10.73-10.67v-.26L1.44.84l-.1.08Zm13.12 12.27-2.79 2.78L3.66 22.01c.45.24 1 .22 1.73-.19l9.07-5.15-2.79-2.78Zm0-2.47 2.79-2.78L5.39 2.18c-.73-.41-1.28-.43-1.73-.19l8.01 8 2.79 2.74Z"
      />
    </svg>
  );
}
