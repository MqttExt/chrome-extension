"use client";

import { Alert, App, ConfigProvider, Space, Typography } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleNodes, faSliders } from "@fortawesome/free-solid-svg-icons";
import enUS from "antd/locale/en_US";
import { useMqttClient } from "@/hooks/useMqttClient";
import { AppHeader } from "./AppHeader";
import { ActivityPanel } from "./ActivityPanel";
import { BrokerList } from "./BrokerList";
import { ConnectionCard } from "./ConnectionCard";
import { PublishCard } from "./PublishCard";
import { SubscriptionCard } from "./SubscriptionCard";

function DashboardContent() {
  const mqttClient = useMqttClient();
  const session = mqttClient.activeSession;
  return (
    <main className="app-shell">
      <AppHeader
        status={session.status}
        brokerName={session.name}
        brokerUrl={session.config.brokerUrl}
      />
      <div className="workbench">
        <aside className="broker-sidebar">
          <BrokerList
            sessions={mqttClient.sessions}
            activeId={session.id}
            onSelect={mqttClient.setActiveSessionId}
            onAdd={mqttClient.addSession}
            onRemove={mqttClient.removeSession}
            onRename={mqttClient.renameSession}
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
          <div className="pane-heading">
            <Space>
              <span className="pane-icon">
                <FontAwesomeIcon icon={faSliders} />
              </span>
              <div>
                <Typography.Text type="secondary">
                  BROKER WORKSPACE
                </Typography.Text>
                <Typography.Title level={3}>{session.name}</Typography.Title>
              </div>
            </Space>
          </div>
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
  return (
    <ConfigProvider
      locale={enUS}
      theme={{
        token: {
          colorPrimary: "#d74c4c",
          borderRadius: 8,
          colorText: "#20212b",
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
        <DashboardContent />
      </App>
    </ConfigProvider>
  );
}
