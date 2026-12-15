import { ReactNode } from "react";
import { Space, Typography } from "antd";

export function SectionTitle({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Space align="start" size={12} className="section-title">
      <span className="section-icon">{icon}</span>
      <div>
        <Typography.Title level={5}>{title}</Typography.Title>
        <Typography.Text type="secondary">{description}</Typography.Text>
      </div>
    </Space>
  );
}
