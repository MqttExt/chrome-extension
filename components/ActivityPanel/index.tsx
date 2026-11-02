"use client";

import { Card, Tabs } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faList, faMessage } from "@fortawesome/free-solid-svg-icons";
import type { MqttLogEntry, ReceivedMessage } from "@/types/mqtt";
import { LogPanel } from "../LogPanel";
import { MessagePanel } from "../MessagePanel";

export function ActivityPanel({
  messages,
  logs,
  subscriptionCount,
  onClearMessages,
  onClearLogs,
}: {
  messages: ReceivedMessage[];
  logs: MqttLogEntry[];
  subscriptionCount: number;
  onClearMessages: () => void;
  onClearLogs: () => void;
}) {
  return (
    <Card className="activity-card" variant="borderless">
      <Tabs
        defaultActiveKey="messages"
        items={[
          {
            key: "messages",
            label: (
              <span>
                <FontAwesomeIcon icon={faMessage} /> Messages ({messages.length}
                )
              </span>
            ),
            children: (
              <MessagePanel
                messages={messages}
                subscriptionCount={subscriptionCount}
                onClear={onClearMessages}
              />
            ),
          },
          {
            key: "logs",
            label: (
              <span>
                <FontAwesomeIcon icon={faList} /> Logs ({logs.length})
              </span>
            ),
            children: <LogPanel logs={logs} onClear={onClearLogs} />,
          },
        ]}
      />
    </Card>
  );
}
