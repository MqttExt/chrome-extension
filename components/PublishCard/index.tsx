"use client";

import { Button, Checkbox, Form, Input, Select } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPaperPlane } from "@fortawesome/free-regular-svg-icons";
import { DEFAULT_PUBLISH_TOPIC, QOS_OPTIONS } from "@/constants/mqtt";
import type { PublishValues } from "@/types/mqtt";
import { CollapsibleCard } from "../CollapsibleCard";

export function PublishCard({
  connected,
  onPublish,
}: {
  connected: boolean;
  onPublish: (values: PublishValues) => void;
}) {
  return (
    <CollapsibleCard
      icon={<FontAwesomeIcon icon={faPaperPlane} />}
      title="Publish message"
      description="Send a payload to the broker"
    >
      <Form<PublishValues>
        layout="vertical"
        initialValues={{
          topic: DEFAULT_PUBLISH_TOPIC,
          payload: '{"message":"Hello MQTT"}',
          qos: 0,
          retain: false,
        }}
        onFinish={onPublish}
        requiredMark={false}
      >
        <Form.Item
          label="Topic"
          name="topic"
          rules={[{ required: true, message: "Topic is required" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Payload" name="payload">
          <Input.TextArea rows={4} />
        </Form.Item>
        <div className="publish-row">
          <Form.Item name="qos" noStyle>
            <Select options={QOS_OPTIONS} className="qos-select" />
          </Form.Item>
          <Form.Item name="retain" valuePropName="checked" noStyle>
            <Checkbox>Retain</Checkbox>
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            disabled={!connected}
            icon={<FontAwesomeIcon icon={faPaperPlane} />}
          >
            Publish
          </Button>
        </div>
      </Form>
    </CollapsibleCard>
  );
}
