export type MqttStatus = "offline" | "connecting" | "online" | "error";
export type MqttQos = 0 | 1 | 2;
export type MqttProtocolVersion = 3 | 4 | 5;

export interface ConnectionValues {
  brokerUrl: string;
  clientId: string;
  username?: string;
  password?: string;
  protocolVersion: MqttProtocolVersion;
}

export interface Subscription {
  topic: string;
  qos: MqttQos;
}

export interface ReceivedMessage {
  id: string;
  topic: string;
  payloadBytes: number[];
  qos: MqttQos;
  retained: boolean;
  receivedAt: string;
}

export type PayloadFormat = "json" | "plaintext" | "base64" | "hex" | "cbor" | "msgpack";
export type MqttLogLevel = "debug" | "info" | "warning" | "error";

export interface MqttLogEntry {
  id: string;
  level: MqttLogLevel;
  message: string;
  details?: string;
  createdAt: string;
}

export interface PublishValues {
  topic: string;
  payload: string;
  qos: MqttQos;
  retain: boolean;
}

export interface BrokerSession {
  id: string;
  name: string;
  config: ConnectionValues;
  status: MqttStatus;
  error: string;
  subscriptions: Subscription[];
  messages: ReceivedMessage[];
  logs: MqttLogEntry[];
}
