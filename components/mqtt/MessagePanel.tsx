"use client";

import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Empty,
  List,
  Select,
  Space,
  Tag,
  Typography,
} from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBroom,
  faCode,
  faInbox,
  faTowerBroadcast,
} from "@fortawesome/free-solid-svg-icons";
import { PAYLOAD_FORMAT_OPTIONS } from "@/constants/mqtt";
import type { PayloadFormat, ReceivedMessage } from "@/types/mqtt";
import { formatPayload } from "@/utils/payload";

export function MessagePanel({
  messages,
  subscriptionCount,
  onClear,
}: {
  messages: ReceivedMessage[];
  subscriptionCount: number;
  onClear: () => void;
}) {
  const [format, setFormat] = useState<PayloadFormat>("json");

  return (
    <Card
      className="message-card"
      variant="borderless"
      title={
        <Space>
          <FontAwesomeIcon icon={faTowerBroadcast} />
          <div>
            <Typography.Title level={4}>Incoming messages</Typography.Title>
            <Typography.Text type="secondary">
              {subscriptionCount} active subscriptions · {messages.length}{" "}
              messages
            </Typography.Text>
          </div>
        </Space>
      }
      extra={
        <Space wrap>
          <Select
            aria-label="Payload display format"
            value={format}
            options={PAYLOAD_FORMAT_OPTIONS}
            onChange={setFormat}
            suffixIcon={<FontAwesomeIcon icon={faCode} />}
            className="format-select"
          />
          <Button
            icon={<FontAwesomeIcon icon={faBroom} />}
            disabled={!messages.length}
            onClick={onClear}
          >
            Clear
          </Button>
        </Space>
      }
    >
      {messages.length === 0 ? (
        <Empty
          className="message-empty"
          image={<FontAwesomeIcon icon={faInbox} />}
          description={
            <div>
              <Typography.Title level={5}>
                Waiting for messages
              </Typography.Title>
              <Typography.Text type="secondary">
                Messages will appear here after you subscribe to a topic.
              </Typography.Text>
            </div>
          }
        />
      ) : (
        <List
          dataSource={messages}
          renderItem={(item) => {
            const formatted = formatPayload(item.payloadBytes, format);
            return (
              <List.Item key={item.id} className="message-item">
                <div className="message-content">
                  <div className="message-meta">
                    <Typography.Text code>{item.topic}</Typography.Text>
                    <Typography.Text type="secondary">
                      {item.receivedAt}
                    </Typography.Text>
                  </div>
                  {formatted.error && (
                    <Alert
                      className="decode-alert"
                      type="warning"
                      showIcon
                      message={`Could not decode as ${PAYLOAD_FORMAT_OPTIONS.find((option) => option.value === format)?.label}. Showing plain text instead.`}
                      description={formatted.error}
                    />
                  )}
                  <pre>{formatted.content}</pre>
                  <Space size={6} wrap>
                    <Tag>{format.toUpperCase()}</Tag>
                    <Tag>QoS {item.qos}</Tag>
                    <Tag>{item.payloadBytes.length} bytes</Tag>
                    {item.retained && <Tag color="gold">Retained</Tag>}
                  </Space>
                </div>
              </List.Item>
            );
          }}
        />
      )}
    </Card>
  );
}
