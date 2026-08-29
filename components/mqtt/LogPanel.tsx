"use client";

import { useMemo, useState } from "react";
import { Button, Empty, List, Segmented, Space, Tag, Typography } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBroom,
  faBug,
  faCircleExclamation,
  faCircleInfo,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import type { MqttLogEntry, MqttLogLevel } from "@/types/mqtt";

const levelMeta: Record<MqttLogLevel, { color: string; icon: typeof faBug }> = {
  debug: { color: "default", icon: faBug },
  info: { color: "blue", icon: faCircleInfo },
  warning: { color: "gold", icon: faTriangleExclamation },
  error: { color: "red", icon: faCircleExclamation },
};

export function LogPanel({
  logs,
  onClear,
}: {
  logs: MqttLogEntry[];
  onClear: () => void;
}) {
  const [level, setLevel] = useState<"all" | MqttLogLevel>("all");
  const filteredLogs = useMemo(
    () =>
      level === "all" ? logs : logs.filter((entry) => entry.level === level),
    [level, logs],
  );

  return (
    <div className="log-panel">
      <div className="log-toolbar">
        <Segmented
          value={level}
          onChange={(value) => setLevel(value as "all" | MqttLogLevel)}
          options={[
            { label: "ALL", value: "all" },
            { label: "DEBUG", value: "debug" },
            { label: "INFO", value: "info" },
            { label: "WARNING", value: "warning" },
            { label: "ERROR", value: "error" },
          ]}
        />
        <Button
          icon={<FontAwesomeIcon icon={faBroom} />}
          disabled={!logs.length}
          onClick={onClear}
        >
          Clear logs
        </Button>
      </div>
      {filteredLogs.length === 0 ? (
        <Empty
          className="log-empty"
          description={
            logs.length ? `No ${level.toUpperCase()} logs` : "No MQTT logs yet"
          }
        />
      ) : (
        <List
          dataSource={filteredLogs}
          renderItem={(entry) => (
            <List.Item key={entry.id} className={`log-item log-${entry.level}`}>
              <div className="log-content">
                <span className="log-icon"><FontAwesomeIcon icon={levelMeta[entry.level].icon} /></span>
                <div className="log-body">
                  <Space size={8} wrap>
                    <Tag color={levelMeta[entry.level].color}>
                      {entry.level.toUpperCase()}
                    </Tag>
                    <Typography.Text strong>{entry.message}</Typography.Text>
                    <Typography.Text type="secondary" className="log-time">
                      {entry.createdAt}
                    </Typography.Text>
                  </Space>
                  {entry.details && (
                    <Typography.Paragraph copyable className="log-details">
                      {entry.details}
                    </Typography.Paragraph>
                  )}
                </div>
              </div>
            </List.Item>
          )}
        />
      )}
    </div>
  );
}
