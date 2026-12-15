"use client";

import { useEffect, useState } from "react";
import { Alert, App, ConfigProvider, theme as antdTheme } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTowerBroadcast } from "@fortawesome/free-solid-svg-icons";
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

const SANS_FONT = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const DARK_TOKENS = {
  colorBgBase: "#0e0f13",
  colorBgContainer: "#0f1014",
  colorBgElevated: "#17181d",
  colorBgLayout: "#0e0f13",
  colorBorder: "#2a2b33",
  colorBorderSecondary: "#22232a",
  colorText: "#ececf0",
  colorTextSecondary: "#8a8c96",
  colorTextTertiary: "#6b6d77",
  colorTextPlaceholder: "#5d5f69",
};

const LIGHT_TOKENS = {
  colorBgContainer: "#ffffff",
  colorBgLayout: "#f5f6f8",
  colorBorder: "#dcdde3",
  colorBorderSecondary: "#e8e9ee",
  colorText: "#17181d",
  colorTextSecondary: "#6b6d77",
};

function DashboardContent({ themeMode, onToggleTheme }: { themeMode: ThemeMode; onToggleTheme: () => void }) {
  const mqttClient = useMqttClient();
  const session = mqttClient.activeSession;
  const [sidebarOpen, setSidebarOpen] = useState(true);
  return (
    <main className="app-shell">
      <AppHeader
        status={session.status}
        brokerName={session.name}
        brokerUrl={session.config.brokerUrl}
        darkMode={themeMode === "dark"}
        sidebarOpen={sidebarOpen}
        onToggleTheme={onToggleTheme}
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
      />
      <div className={`workbench ${sidebarOpen ? "" : "sidebar-hidden"}`}>
        <aside className="broker-sidebar" hidden={!sidebarOpen}>
          <BrokerList
            sessions={mqttClient.sessions}
            activeId={session.id}
            onSelect={mqttClient.setActiveSessionId}
            onAdd={mqttClient.addSession}
            onRemove={mqttClient.removeSession}
            onDuplicate={mqttClient.duplicateSession}
          />
          <div className="sidebar-foot">
            <FontAwesomeIcon icon={faTowerBroadcast} />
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
  const [themeMode, setThemeMode] = useState<ThemeMode>("dark");
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("mqtt-desk-theme") as ThemeMode | null;
    const initialTheme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : "dark";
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
          ...(themeMode === "dark" ? DARK_TOKENS : LIGHT_TOKENS),
          colorPrimary: "#ef4452",
          colorError: "#ef4452",
          borderRadius: 6,
          fontFamily: SANS_FONT,
          controlHeight: 34,
          fontSize: 13,
        },
        components: {
          Button: { fontWeight: 600, primaryShadow: "none", defaultShadow: "none", dangerShadow: "none" },
          Segmented: { itemSelectedBg: themeMode === "dark" ? "#24252d" : "#ffffff" },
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
