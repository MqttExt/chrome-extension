"use client";

import { Button, Card, Col, Form, Input, Row, Select, Space } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLink, faPlug, faPowerOff } from "@fortawesome/free-solid-svg-icons";
import type { ConnectionValues, MqttStatus } from "@/types/mqtt";
import { SectionTitle } from "./SectionTitle";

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
  type ConnectionFormValues = Omit<ConnectionValues, "brokerUrl"> & {
    protocol: "ws://" | "wss://";
    brokerAddress: string;
  };
  const protocolMatch = initialValues.brokerUrl.match(/^(wss?:\/\/)(.*)$/i);
  const formInitialValues: ConnectionFormValues = {
    ...initialValues,
    protocol:
      (protocolMatch?.[1].toLowerCase() as "ws://" | "wss://") || "wss://",
    brokerAddress: protocolMatch?.[2] || initialValues.brokerUrl,
  };
  const handleFinish = (values: ConnectionFormValues) => {
    if (!connected)
      onConnect({
        clientId: values.clientId,
        username: values.username,
        password: values.password,
        brokerUrl: `${values.protocol}${values.brokerAddress.trim()}`,
      });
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
        <Form.Item label="Broker URL" required>
          <Space.Compact block>
            <Form.Item name="protocol" noStyle>
              <Select
                className="protocol-select"
                options={[
                  { label: "wss://", value: "wss://" },
                  { label: "ws://", value: "ws://" },
                ]}
              />
            </Form.Item>
            <Form.Item
              name="brokerAddress"
              noStyle
              rules={[
                { required: true, message: "Broker address is required" },
              ]}
            >
              <Input
                prefix={<FontAwesomeIcon icon={faPlug} />}
                placeholder="broker.example.com:8084/mqtt"
              />
            </Form.Item>
          </Space.Compact>
        </Form.Item>
        <Form.Item label="Client ID" name="clientId">
          <Input placeholder="Generated automatically when left blank" />
        </Form.Item>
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
