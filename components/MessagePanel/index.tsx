"use client";

import { useMemo, useState, type CSSProperties } from "react";
import {
  Alert,
  Button,
  Card,
  Empty,
  Input,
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
  faMagnifyingGlass,
  faTowerBroadcast,
} from "@fortawesome/free-solid-svg-icons";
import { PAYLOAD_FORMAT_OPTIONS } from "@/constants/mqtt";
import type { PayloadFormat, ReceivedMessage } from "@/types/mqtt";
import { formatPayload } from "@/utils/payload";

const MESSAGE_ACCENTS = ["#d74c4c", "#3578e5", "#239b7b", "#9b59b6", "#d9822b", "#607d8b"];

function topicAccent(topic: string) {
  const hash = [...topic].reduce((value, character) => ((value * 31) + character.charCodeAt(0)) >>> 0, 0);
  return MESSAGE_ACCENTS[hash % MESSAGE_ACCENTS.length];
}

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
  const [topicFilter, setTopicFilter] = useState("");
  const [messageFilter, setMessageFilter] = useState("");
  const filteredMessages = useMemo(() => {
    const normalizedTopic = topicFilter.trim().toLocaleLowerCase();
    const normalizedMessage = messageFilter.trim().toLocaleLowerCase();
    return messages.filter((message) => {
      const topicMatches = !normalizedTopic || message.topic.toLocaleLowerCase().includes(normalizedTopic);
      const payloadMatches = !normalizedMessage || formatPayload(message.payloadBytes, "plaintext").content.toLocaleLowerCase().includes(normalizedMessage);
      return topicMatches && payloadMatches;
    });
  }, [messageFilter, messages, topicFilter]);
  const filtering = Boolean(topicFilter.trim() || messageFilter.trim());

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
              messages{filtering ? ` · ${filteredMessages.length} shown` : ""}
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
      <div className="message-panel-body">
        <div className="message-filter-bar">
          <Input
            allowClear
            value={topicFilter}
            prefix={<FontAwesomeIcon icon={faMagnifyingGlass} />}
            placeholder="Filter by topic"
            aria-label="Filter messages by topic"
            onChange={(event) => setTopicFilter(event.target.value)}
          />
          <Input
            allowClear
            value={messageFilter}
            prefix={<FontAwesomeIcon icon={faMagnifyingGlass} />}
            placeholder="Filter by message"
            aria-label="Filter messages by payload"
            onChange={(event) => setMessageFilter(event.target.value)}
          />
        </div>
        <div className="message-scroll-area" tabIndex={0} aria-label="Incoming message list">
          {messages.length === 0 || filteredMessages.length === 0 ? (
            <Empty
              className="message-empty"
              image={<FontAwesomeIcon icon={faInbox} />}
              description={
                <div>
                  <Typography.Title level={5}>
                    {messages.length === 0 ? "Waiting for messages" : "No matching messages"}
                  </Typography.Title>
                  <Typography.Text type="secondary">
                    {messages.length === 0
                      ? "Messages will appear here after you subscribe to a topic."
                      : "Try changing or clearing the topic and message filters."}
                  </Typography.Text>
                </div>
              }
            />
          ) : <List
          className="message-list"
          dataSource={filteredMessages}
          renderItem={(item) => {
            const formatted = formatPayload(item.payloadBytes, format);
            return (
              <List.Item
                key={item.id}
                className="message-item"
                style={{ "--message-accent": topicAccent(item.topic) } as CSSProperties}
              >
                <div className="message-content">
                  <div className="message-meta">
                    <Typography.Text code className="message-topic">{item.topic}</Typography.Text>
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
                    <Tag color="red">{format.toUpperCase()}</Tag>
                    <Tag color="blue">QoS {item.qos}</Tag>
                    <Tag color="cyan">{item.payloadBytes.length} bytes</Tag>
                    {item.retained && <Tag color="gold">Retained</Tag>}
                  </Space>
                </div>
              </List.Item>
            );
          }}
        />}
        </div>
      </div>
    </Card>
  );
}
