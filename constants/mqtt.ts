import type { MqttQos, MqttStatus, PayloadFormat } from "@/types/mqtt";

export const DEFAULT_BROKER_URL = "wss://broker.emqx.io:8084/mqtt";
export const DEFAULT_SUBSCRIPTION_TOPIC = "test/mqtt-ext/#";
export const DEFAULT_PUBLISH_TOPIC = "test/mqtt-ext/demo";
export const MAX_MESSAGE_COUNT = 250;
export const MAX_LOG_COUNT = 500;

export const QOS_OPTIONS: Array<{ label: string; value: MqttQos }> = [
  { label: "QoS 0", value: 0 },
  { label: "QoS 1", value: 1 },
  { label: "QoS 2", value: 2 },
];

export const STATUS_LABELS: Record<MqttStatus, string> = {
  offline: "Disconnected",
  connecting: "Connecting",
  online: "Connected",
  error: "Connection error",
};

export const PAYLOAD_FORMAT_OPTIONS: Array<{ label: string; value: PayloadFormat }> = [
  { label: "JSON", value: "json" },
  { label: "Plain text", value: "plaintext" },
  { label: "Base64", value: "base64" },
  { label: "Hex", value: "hex" },
  { label: "CBOR", value: "cbor" },
  { label: "MessagePack", value: "msgpack" },
];
