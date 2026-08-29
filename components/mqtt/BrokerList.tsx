"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Input,
  List,
  Popconfirm,
  Space,
  Typography,
} from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faPen,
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
  onRename,
}: {
  sessions: BrokerSession[];
  activeId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onRename: (id: string, name: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const startEditing = (session: BrokerSession) => {
    setEditingId(session.id);
    setDraftName(session.name);
  };
  const saveName = (session: BrokerSession) => {
    onRename(session.id, draftName);
    setEditingId(null);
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
        >
          Add
        </Button>
      }
    >
      <List
        dataSource={sessions}
        renderItem={(session) => (
          <List.Item
            className={`broker-row ${session.id === activeId ? "active" : ""}`}
            onClick={() => onSelect(session.id)}
            actions={[
              editingId === session.id ? (
                <Button
                  key="save"
                  type="text"
                  size="small"
                  aria-label="Save broker name"
                  onClick={(event) => {
                    event.stopPropagation();
                    saveName(session);
                  }}
                  icon={<FontAwesomeIcon icon={faCheck} />}
                />
              ) : (
                <Button
                  key="edit"
                  type="text"
                  size="small"
                  aria-label="Edit broker name"
                  onClick={(event) => {
                    event.stopPropagation();
                    startEditing(session);
                  }}
                  icon={<FontAwesomeIcon icon={faPen} />}
                />
              ),
              ...(sessions.length > 1
                ? [
                    <Popconfirm
                      key="remove"
                      title="Remove this broker?"
                      okText="Remove"
                      cancelText="Cancel"
                      onConfirm={(event) => {
                        event?.stopPropagation();
                        onRemove(session.id);
                      }}
                    >
                      <Button
                        type="text"
                        danger
                        size="small"
                        aria-label="Remove broker"
                        onClick={(event) => event.stopPropagation()}
                        icon={<FontAwesomeIcon icon={faTrash} />}
                      />
                    </Popconfirm>,
                  ]
                : []),
            ]}
          >
            <List.Item.Meta
              avatar={<Badge status={badgeStatus[session.status]} />}
              title={
                editingId === session.id ? (
                  <Input
                    size="small"
                    autoFocus
                    value={draftName}
                    onChange={(event) => setDraftName(event.target.value)}
                    onClick={(event) => event.stopPropagation()}
                    onPressEnter={() => saveName(session)}
                  />
                ) : (
                  session.name
                )
              }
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
