"use client";

import { App, Button, Dropdown, Tooltip } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faClone,
  faCopy,
  faEllipsis,
  faLink,
  faPlus,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import type { BrokerSession } from "@/types/mqtt";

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
    <div className="broker-list">
      <div className="broker-list-head">
        <span className="eyebrow">Brokers</span>
        <Tooltip title="Add broker">
          <Button
            type="primary"
            size="small"
            className="broker-add"
            aria-label="Add broker"
            icon={<FontAwesomeIcon icon={faPlus} />}
            onClick={onAdd}
          />
        </Tooltip>
      </div>
      <ul className="broker-rows">
        {sessions.map((session) => (
          <li key={session.id}>
            <div
              role="button"
              tabIndex={0}
              className={`broker-row ${session.id === activeId ? "active" : ""}`}
              aria-current={session.id === activeId}
              onClick={() => onSelect(session.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(session.id);
                }
              }}
            >
              <span className={`broker-dot status-${session.status}`} aria-label={session.status} />
              <span className="broker-row-text">
                <span className="broker-row-name">{session.name}</span>
                <span className="broker-row-url">
                  {session.config.brokerUrl || "Broker URL not configured"}
                </span>
              </span>
              <Dropdown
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
                  className="broker-row-menu"
                  aria-label={`Actions for ${session.name}`}
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => event.stopPropagation()}
                  icon={<FontAwesomeIcon icon={faEllipsis} />}
                />
              </Dropdown>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
