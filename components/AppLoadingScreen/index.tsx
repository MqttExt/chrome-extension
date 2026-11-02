import Image from "next/image";

export function AppLoadingScreen() {
  return (
    <main className="app-loading" role="status" aria-label="Loading MQTT Ext">
      <div className="app-loading-brand">
        <div className="app-loading-logo">
          <Image src="/mqtt-ext-logo.png" alt="" width={82} height={82} priority />
        </div>
        <h1>MQTT Ext</h1>
        <p>Preparing your MQTT workspace</p>
        <div className="app-loading-progress" aria-hidden="true"><span /></div>
      </div>
    </main>
  );
}
