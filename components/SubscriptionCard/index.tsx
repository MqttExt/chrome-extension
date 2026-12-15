"use client";

import { Button, Form, Input, Select, Space, Tooltip } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBell } from "@fortawesome/free-regular-svg-icons";
import { faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";
import { DEFAULT_SUBSCRIPTION_TOPIC, QOS_OPTIONS } from "@/constants/mqtt";
import type { MqttQos, Subscription } from "@/types/mqtt";
import { CollapsibleCard } from "../CollapsibleCard";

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
  const [form] = Form.useForm<{ topics: string; qos: MqttQos }>();
  const handleSubscribe = ({ topics, qos }: { topics: string; qos: MqttQos }) => {
    const uniqueTopics = [...new Set(topics.split(/[\n,]/).map((topic) => topic.trim()).filter(Boolean))];
    uniqueTopics.forEach((topic) => onSubscribe(topic, qos));
    form.setFieldValue("topics", "");
  };
  return (
    <CollapsibleCard
      icon={<FontAwesomeIcon icon={faBell} />}
      title="Subscriptions"
      description="Topics to monitor"
      count={subscriptions.length}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ topics: DEFAULT_SUBSCRIPTION_TOPIC, qos: 0 }}
        onFinish={handleSubscribe}
        requiredMark={false}
      >
        <Form.Item
          label="Topics"
          name="topics"
          extra="One topic per line or separated by commas."
          rules={[{ required: true, message: "At least one topic is required" }]}
        >
          <Input.TextArea autoSize={{ minRows: 2, maxRows: 5 }} placeholder={"sensor/+/temperature\ndevices/+/status"} />
        </Form.Item>
        <div className="subscribe-row">
          <Form.Item name="qos" noStyle>
            <Select options={QOS_OPTIONS} className="qos-select" />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            icon={<FontAwesomeIcon icon={faPlus} />}
          >
            Add topics
          </Button>
        </div>
      </Form>
      {subscriptions.length === 0 ? (
        <p className="subscription-empty">No subscriptions yet.</p>
      ) : (
        <ul className="subscription-list">
          {subscriptions.map((item) => (
            <li key={item.topic} className="subscription-row">
              <Tooltip title={connected ? "Active" : "Saved for next connection"} placement="topLeft">
                <span className="subscription-topic">{item.topic}</span>
              </Tooltip>
              <Space size={6}>
                <span className="chip chip-blue">QoS {item.qos}</span>
                <Button
                  type="text"
                  size="small"
                  className="subscription-remove"
                  aria-label={`Remove ${item.topic}`}
                  icon={<FontAwesomeIcon icon={faXmark} />}
                  onClick={() => onUnsubscribe(item.topic)}
                />
              </Space>
            </li>
          ))}
        </ul>
      )}
    </CollapsibleCard>
  );
}
