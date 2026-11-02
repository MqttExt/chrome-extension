"use client";

import {
  App,
  Badge,
  Button,
  Card,
  Dropdown,
  List,
  Space,
  Typography,
} from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faClone,
  faCopy,
  faEllipsis,
  faLink,
  faPlus,
  faServer,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import type { BrokerSession } from "@/types/mqtt";

const badgeStatus = {
  offline: "default",
  connecting: "processing",
  online: "success",
  error: "error",
} as const;

export function BrokerList({
  sessions,
  activeId,
  onSelect,
  onAdd,
  onRemove,
  onDuplicate,
}: {
  sessions: BrokerSession[];
  activeId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onDuplicate: (id: string) => void;
}) {
  const { message, modal } = App.useApp();

  const copyToClipboard = async (value: string, label: string) => {
    if (!value) {
      message.warning(`${label} is not configured`);
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      message.success(`${label} copied`);
    } catch {
      message.error(`Could not copy ${label.toLowerCase()}`);
    }
  };

  const getHost = (brokerUrl: string) => {
    try {
      return new URL(brokerUrl).hostname;
    } catch {
      return brokerUrl;
    }
  };

  return (
    <Card
      className="broker-list-card"
      variant="borderless"
      title={
        <Space>
          <FontAwesomeIcon icon={faServer} /> Brokers
        </Space>
      }
      extra={
        <Button
          type="primary"
          size="small"
          icon={<FontAwesomeIcon icon={faPlus} />}
          onClick={onAdd}
        />
      }
    >
      <List
        dataSource={sessions}
        renderItem={(session) => (
          <List.Item
            className={`broker-row ${session.id === activeId ? "active" : ""}`}
            onClick={() => onSelect(session.id)}
            actions={[
              <Dropdown
                key="actions"
                trigger={["click"]}
                menu={{
                  items: [
                    { key: "copy-host", icon: <FontAwesomeIcon icon={faCopy} />, label: "Copy host" },
                    { key: "copy-broker", icon: <FontAwesomeIcon icon={faLink} />, label: "Copy broker URL" },
                    { key: "duplicate", icon: <FontAwesomeIcon icon={faClone} />, label: "Duplicate broker" },
                    { type: "divider" },
                    {
                      key: "delete",
                      icon: <FontAwesomeIcon icon={faTrash} />,
                      label: session.status === "offline" ? "Delete broker" : "Disconnect before deleting",
                      danger: true,
                      disabled: sessions.length === 1 || session.status !== "offline",
                    },
                  ],
                  onClick: ({ key, domEvent }) => {
                    domEvent.stopPropagation();
                    if (key === "copy-host") void copyToClipboard(getHost(session.config.brokerUrl), "Host");
                    if (key === "copy-broker") void copyToClipboard(session.config.brokerUrl, "Broker URL");
                    if (key === "duplicate") onDuplicate(session.id);
                    if (key === "delete") {
                      modal.confirm({
                        title: `Delete ${session.name}?`,
                        content: "The saved broker configuration, subscriptions, messages, and logs will be removed.",
                        okText: "Delete",
                        okButtonProps: { danger: true },
                        cancelText: "Cancel",
                        onOk: () => onRemove(session.id),
                      });
                    }
                  },
                }}
              >
                <Button
                  type="text"
                  size="small"
                  aria-label={`Actions for ${session.name}`}
                  onClick={(event) => event.stopPropagation()}
                  icon={<FontAwesomeIcon icon={faEllipsis} />}
                />
              </Dropdown>,
            ]}
          >
            <List.Item.Meta
              avatar={<Badge status={badgeStatus[session.status]} />}
              title={session.name}
              description={
                <Typography.Text ellipsis>
                  {session.config.brokerUrl || "Broker URL not configured"}
                </Typography.Text>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  );
}
