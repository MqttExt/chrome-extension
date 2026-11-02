import { Badge, Button, Space, Tooltip, Typography } from "antd";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMoon, faSun } from "@fortawesome/free-solid-svg-icons";
import { STATUS_LABELS } from "@/constants/mqtt";
import type { MqttStatus } from "@/types/mqtt";

const badgeStatus = {
  offline: "default",
  connecting: "processing",
  online: "success",
  error: "error",
} as const;

export function AppHeader({
  status,
  brokerName,
  brokerUrl,
  darkMode,
  onToggleTheme,
}: {
  status: MqttStatus;
  brokerName: string;
  brokerUrl: string;
  darkMode: boolean;
  onToggleTheme: () => void;
}) {
  return (
    <header className="topbar">
      <Space size={12}>
        <span className="brand-mark">
          <Image src="/mqtt-ext-logo.png" alt="MQTT Ext" width={38} height={38} priority />
        </span>
        <div>
          <Typography.Title level={4}>MQTT Ext</Typography.Title>
          <Typography.Text type="secondary">
            MQTT client for Chrome
          </Typography.Text>
        </div>
      </Space>
      <div className="active-broker-summary">
        <div>
          <Typography.Text type="secondary">ACTIVE WORKSPACE</Typography.Text>
          <Typography.Text strong>{brokerName}</Typography.Text>
          <Typography.Text code>
            {brokerUrl || "Not configured"}
          </Typography.Text>
        </div>
        <Badge
          className="status-badge"
          status={badgeStatus[status]}
          text={STATUS_LABELS[status]}
        />
        <Tooltip title={darkMode ? "Switch to light mode" : "Switch to dark mode"}>
          <Button
            className="theme-toggle"
            type="text"
            shape="circle"
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            icon={<FontAwesomeIcon icon={darkMode ? faSun : faMoon} />}
            onClick={onToggleTheme}
          />
        </Tooltip>
      </div>
    </header>
  );
}
