"use client";

import { Button, Card, Empty, Form, Input, Select, Space, Tag } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBell, faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";
import { DEFAULT_SUBSCRIPTION_TOPIC, QOS_OPTIONS } from "@/constants/mqtt";
import type { MqttQos, Subscription } from "@/types/mqtt";
import { SectionTitle } from "./SectionTitle";

export function SubscriptionCard({
  connected,
  subscriptions,
  onSubscribe,
  onUnsubscribe,
}: {
  connected: boolean;
  subscriptions: Subscription[];
  onSubscribe: (topic: string, qos: MqttQos) => void;
  onUnsubscribe: (topic: string) => void;
}) {
  const [form] = Form.useForm<{ topic: string; qos: MqttQos }>();
  return (
    <Card className="control-card" variant="borderless">
      <SectionTitle
        icon={<FontAwesomeIcon icon={faBell} />}
        title="Subscriptions"
        description="Add the topics you want to monitor"
      />
      <Form
        form={form}
        layout="vertical"
        initialValues={{ topic: DEFAULT_SUBSCRIPTION_TOPIC, qos: 0 }}
        onFinish={({ topic, qos }) => onSubscribe(topic, qos)}
        requiredMark={false}
      >
        <Form.Item
          label="Topic"
          name="topic"
          rules={[{ required: true, message: "Topic is required" }]}
        >
          <Input placeholder="sensor/+/temperature" />
        </Form.Item>
        <Space.Compact block>
          <Form.Item name="qos" noStyle>
            <Select options={QOS_OPTIONS} className="qos-select" />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            disabled={!connected}
            icon={<FontAwesomeIcon icon={faPlus} />}
          >
            Subscribe
          </Button>
        </Space.Compact>
      </Form>
      <div className="subscription-list">
        {subscriptions.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No active subscriptions"
          />
        ) : (
          subscriptions.map((item) => (
            <Tag
              key={item.topic}
              color="green"
              closable
              closeIcon={<FontAwesomeIcon icon={faXmark} />}
              onClose={(event) => {
                event.preventDefault();
                onUnsubscribe(item.topic);
              }}
            >
              {item.topic} · QoS {item.qos}
            </Tag>
          ))
        )}
      </div>
    </Card>
  );
}
