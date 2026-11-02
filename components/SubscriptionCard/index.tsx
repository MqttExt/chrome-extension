"use client";

import { Button, Card, Empty, Form, Input, List, Select, Space, Typography } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBell, faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";
import { DEFAULT_SUBSCRIPTION_TOPIC, QOS_OPTIONS } from "@/constants/mqtt";
import type { MqttQos, Subscription } from "@/types/mqtt";
import { SectionTitle } from "../SectionTitle";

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
    <Card className="control-card" variant="borderless">
      <SectionTitle
        icon={<FontAwesomeIcon icon={faBell} />}
        title="Subscriptions"
        description="Add the topics you want to monitor"
      />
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
          extra="Enter one topic per line or separate topics with commas."
          rules={[{ required: true, message: "At least one topic is required" }]}
        >
          <Input.TextArea autoSize={{ minRows: 2, maxRows: 5 }} placeholder={"sensor/+/temperature\ndevices/+/status"} />
        </Form.Item>
        <Space.Compact block>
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
        </Space.Compact>
      </Form>
      <div className="subscription-list">
        {subscriptions.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No active subscriptions"
          />
        ) : (
          <List
            size="small"
            dataSource={subscriptions}
            renderItem={(item) => (
              <List.Item
                actions={[<Button key="remove" type="text" danger aria-label={`Remove ${item.topic}`} icon={<FontAwesomeIcon icon={faXmark} />} onClick={() => onUnsubscribe(item.topic)} />]}
              >
                <List.Item.Meta
                  title={<Typography.Text code>{item.topic}</Typography.Text>}
                  description={`QoS ${item.qos} · ${connected ? "Active" : "Saved for next connection"}`}
                />
              </List.Item>
            )}
          />
        )}
      </div>
    </Card>
  );
}
