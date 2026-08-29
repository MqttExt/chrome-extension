import { Badge, Space, Typography } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSatelliteDish } from "@fortawesome/free-solid-svg-icons";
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
}: {
  status: MqttStatus;
  brokerName: string;
  brokerUrl: string;
}) {
  return (
    <header className="topbar">
      <Space size={12}>
        <span className="brand-mark">
          <FontAwesomeIcon icon={faSatelliteDish} />
        </span>
        <div>
          <Typography.Title level={4}>MQTT Desk</Typography.Title>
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
      </div>
    </header>
  );
}
