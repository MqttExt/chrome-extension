"use client";

import { useEffect, useState } from "react";
import { Alert, App, ConfigProvider, theme as antdTheme } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleNodes } from "@fortawesome/free-solid-svg-icons";
import enUS from "antd/locale/en_US";
import { useMqttClient } from "@/hooks/useMqttClient";
import { AppHeader } from "@/components/AppHeader";
import { ActivityPanel } from "@/components/ActivityPanel";
import { BrokerList } from "@/components/BrokerList";
import { ConnectionCard } from "@/components/ConnectionCard";
import { PublishCard } from "@/components/PublishCard";
import { SubscriptionCard } from "@/components/SubscriptionCard";
import { BrokerWorkspaceHeader } from "@/components/BrokerWorkspaceHeader";
import { AppLoadingScreen } from "@/components/AppLoadingScreen";

type ThemeMode = "light" | "dark";

function DashboardContent({ themeMode, onToggleTheme }: { themeMode: ThemeMode; onToggleTheme: () => void }) {
  const mqttClient = useMqttClient();
  const session = mqttClient.activeSession;
  return (
    <main className="app-shell">
      <AppHeader
        status={session.status}
        brokerName={session.name}
        brokerUrl={session.config.brokerUrl}
        darkMode={themeMode === "dark"}
        onToggleTheme={onToggleTheme}
      />
      <div className="workbench">
        <aside className="broker-sidebar">
          <BrokerList
            sessions={mqttClient.sessions}
            activeId={session.id}
            onSelect={mqttClient.setActiveSessionId}
            onAdd={mqttClient.addSession}
            onRemove={mqttClient.removeSession}
            onDuplicate={mqttClient.duplicateSession}
          />
          <div className="sidebar-foot">
            <FontAwesomeIcon icon={faCircleNodes} />
            <span>
              {
                mqttClient.sessions.filter((item) => item.status === "online")
                  .length
              }{" "}
              of {mqttClient.sessions.length} connected
            </span>
          </div>
        </aside>
        <section className="request-pane">
          <BrokerWorkspaceHeader
            key={session.id}
            brokerId={session.id}
            brokerName={session.name}
            onRename={(name) => mqttClient.renameSession(session.id, name)}
          />
          {session.error && (
            <Alert
              className="error-alert"
              type="error"
              showIcon
              closable
              onClose={() => mqttClient.clearError(session.id)}
              message={`${session.name} connection issue`}
              description={session.error}
            />
          )}
          <div className="control-column">
            <ConnectionCard
              key={session.id}
              status={session.status}
              connected={session.status === "online"}
              initialValues={session.config}
              onConnect={(values) => mqttClient.connect(session.id, values)}
              onDisconnect={() => mqttClient.disconnect(session.id)}
            />
            <SubscriptionCard
              connected={session.status === "online"}
              subscriptions={session.subscriptions}
              onSubscribe={(topic, qos) =>
                mqttClient.subscribe(session.id, topic, qos)
              }
              onUnsubscribe={(topic) =>
                mqttClient.unsubscribe(session.id, topic)
              }
            />
            <PublishCard
              connected={session.status === "online"}
              onPublish={(values) => mqttClient.publish(session.id, values)}
            />
          </div>
        </section>
        <section className="console-pane">
          <ActivityPanel
            messages={session.messages}
            logs={session.logs}
            subscriptionCount={session.subscriptions.length}
            onClearMessages={() => mqttClient.clearMessages(session.id)}
            onClearLogs={() => mqttClient.clearLogs(session.id)}
          />
        </section>
      </div>
    </main>
  );
}

export function MqttDashboard() {
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("mqtt-desk-theme") as ThemeMode | null;
    const preferredTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const initialTheme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : preferredTheme;
    queueMicrotask(() => setThemeMode(initialTheme));
    const loadingTimer = window.setTimeout(() => setAppReady(true), 550);
    return () => window.clearTimeout(loadingTimer);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
    localStorage.setItem("mqtt-desk-theme", themeMode);
  }, [themeMode]);

  const toggleTheme = () => setThemeMode((current) => current === "dark" ? "light" : "dark");

  return (
    <ConfigProvider
      locale={enUS}
      theme={{
        algorithm: themeMode === "dark" ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: "#d74c4c",
          borderRadius: 8,
          fontFamily:
            "Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
          controlHeight: 38,
        },
        components: {
          Card: { headerBg: "transparent" },
          Button: { fontWeight: 650 },
          Input: { activeBorderColor: "#d74c4c", hoverBorderColor: "#e27373" },
          Tabs: {
            inkBarColor: "#d74c4c",
            itemSelectedColor: "#d74c4c",
            itemHoverColor: "#d74c4c",
          },
        },
      }}
    >
      <App>
        {appReady
          ? <DashboardContent themeMode={themeMode} onToggleTheme={toggleTheme} />
          : <AppLoadingScreen />}
      </App>
    </ConfigProvider>
  );
}
