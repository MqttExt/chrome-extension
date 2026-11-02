"use client";

import { Button, Card, Col, Form, Input, Row, Select, Space } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLink, faPlug, faPowerOff } from "@fortawesome/free-solid-svg-icons";
import type { ConnectionValues, MqttStatus } from "@/types/mqtt";
import { SectionTitle } from "../SectionTitle";

type ConnectionFormValues = Omit<ConnectionValues, "brokerUrl"> & {
  protocol: "ws://" | "wss://";
  brokerHost: string;
  port: string;
  path: string;
};

function splitBrokerUrl(brokerUrl: string): Pick<ConnectionFormValues, "protocol" | "brokerHost" | "port" | "path"> {
  try {
    const parsed = new URL(brokerUrl);
    const rawAuthority = brokerUrl.match(/^wss?:\/\/([^/]+)/i)?.[1] ?? "";
    const explicitlyEnteredPort = rawAuthority.match(/:(\d+)$/)?.[1];
    return {
      protocol: parsed.protocol === "ws:" ? "ws://" : "wss://",
      brokerHost: parsed.hostname,
      // URL normalizes default ports (wss:443 and ws:80) to an empty string.
      // Read the raw authority as well so an explicitly entered port stays visible.
      port: explicitlyEnteredPort ?? parsed.port,
      path: `${parsed.pathname}${parsed.search}` || "/mqtt",
    };
  } catch {
    return { protocol: "wss://", brokerHost: brokerUrl, port: "", path: "/mqtt" };
  }
}

export function ConnectionCard({
  status,
  connected,
  initialValues,
  onConnect,
  onDisconnect,
}: {
  status: MqttStatus;
  connected: boolean;
  initialValues: ConnectionValues;
  onConnect: (values: ConnectionValues) => void;
  onDisconnect: () => void;
}) {
  const endpoint = splitBrokerUrl(initialValues.brokerUrl);
  const formInitialValues: ConnectionFormValues = {
    ...initialValues,
    ...endpoint,
  };
  const handleFinish = (values: ConnectionFormValues) => {
    if (!connected) {
      const normalizedPath = values.path.trim()
        ? `/${values.path.trim().replace(/^\/+/, "")}`
        : "";
      const port = values.port.trim() ? `:${values.port.trim()}` : "";
      onConnect({
        clientId: values.clientId,
        username: values.username,
        password: values.password,
        protocolVersion: values.protocolVersion,
        brokerUrl: `${values.protocol}${values.brokerHost.trim()}${port}${normalizedPath}`,
      });
    }
  };

  return (
    <Card className="control-card" variant="borderless">
      <SectionTitle
        icon={<FontAwesomeIcon icon={faLink} />}
        title="Broker connection"
        description="Configure the WebSocket endpoint"
      />
      <Form<ConnectionFormValues>
        layout="vertical"
        onFinish={handleFinish}
        initialValues={formInitialValues}
        requiredMark={false}
      >
        <Row gutter={12}>
          <Col xs={24} sm={24}>
            <Form.Item label="Broker host" required>
              <Space.Compact block>
                <Form.Item name="protocol" noStyle>
                  <Select
                    style={{ width: 100 }}
                    options={[
                      { label: "wss://", value: "wss://" },
                      { label: "ws://", value: "ws://" },
                    ]}
                  />
                </Form.Item>
                <Form.Item
                  name="brokerHost"
                  noStyle
                  rules={[
                    { required: true, message: "Broker host is required" },
                    {
                      validator: (_, value: string) =>
                        !value || (!value.includes("://") && !value.includes("/"))
                          ? Promise.resolve()
                          : Promise.reject(new Error("Enter only the hostname without protocol, port, or path")),
                    },
                  ]}
                >
                  <Input placeholder="broker.example.com" />
                </Form.Item>
              </Space.Compact>
            </Form.Item>
          </Col>
          <Col xs={12} sm={12}>
            <Form.Item
              label="Port"
              name="port"
              rules={[
                {
                  validator: (_, value: string) => {
                    if (!value) return Promise.resolve();
                    const port = Number(value);
                    return /^\d+$/.test(value) && port >= 1 && port <= 65535
                      ? Promise.resolve()
                      : Promise.reject(new Error("Use a port between 1 and 65535"));
                  },
                },
              ]}
            >
              <Input inputMode="numeric" maxLength={5} />
            </Form.Item>
          </Col>
          <Col xs={12} sm={12}>
            <Form.Item label="Path" name="path">
              <Input placeholder="/mqtt" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={12}>
          <Col xs={24} sm={16}>
            <Form.Item label="Client ID" name="clientId">
              <Input placeholder="Generated automatically when left blank" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item label="MQTT version" name="protocolVersion">
              <Select
                options={[
                  { label: "3.1", value: 3 },
                  { label: "3.1.1", value: 4 },
                  { label: "5.0", value: 5 },
                ]}
              />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Username" name="username">
              <Input placeholder="Optional" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Password" name="password">
              <Input.Password placeholder="Optional" />
            </Form.Item>
          </Col>
        </Row>
        {connected ? (
          <Button
            danger
            block
            htmlType="button"
            icon={<FontAwesomeIcon icon={faPowerOff} />}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onDisconnect();
            }}
          >
            Disconnect
          </Button>
        ) : (
          <Button
            type="primary"
            block
            htmlType="submit"
            loading={status === "connecting"}
            icon={<FontAwesomeIcon icon={faPlug} />}
          >
            Connect to broker
          </Button>
        )}
      </Form>
    </Card>
  );
}
