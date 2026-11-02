"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import mqtt, { MqttClient } from "mqtt";
import { DEFAULT_BROKER_URL, MAX_LOG_COUNT, MAX_MESSAGE_COUNT } from "@/constants/mqtt";
import type { BrokerSession, ConnectionValues, MqttLogLevel, MqttQos, PublishValues } from "@/types/mqtt";

const STORAGE_KEY = "mqtt-desk-workspace-v1";
const ACTIVE_SESSION_KEY = "mqtt-desk-active-broker-v1";

const createSession = (index: number): BrokerSession => ({
  id: `broker-${Date.now()}-${index}`,
  name: `Broker ${index}`,
  config: { brokerUrl: index === 1 ? DEFAULT_BROKER_URL : "", clientId: `mqtt-ext-${Date.now().toString(16)}-${index}`, protocolVersion: 4 },
  status: "offline",
  error: "",
  subscriptions: [],
  messages: [],
  logs: [],
});

const INITIAL_SESSION: BrokerSession = {
  id: "broker-initial",
  name: "Broker 1",
  config: { brokerUrl: DEFAULT_BROKER_URL, clientId: "mqtt-ext-client-1", protocolVersion: 4 },
  status: "offline",
  error: "",
  subscriptions: [],
  messages: [],
  logs: [],
};

export function useMqttClient() {
  const clientsRef = useRef(new Map<string, MqttClient>());
  const manualDisconnectsRef = useRef(new Set<string>());
  const [sessions, setSessions] = useState<BrokerSession[]>([INITIAL_SESSION]);
  const sessionsRef = useRef<BrokerSession[]>([INITIAL_SESSION]);
  const [activeSessionId, setActiveSessionId] = useState(INITIAL_SESSION.id);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) as BrokerSession[] : [];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const restored = parsed.map((session) => ({
          ...session,
          status: "offline" as const,
          error: "",
          messages: session.messages ?? [],
          logs: session.logs ?? [],
          config: { ...session.config, protocolVersion: session.config.protocolVersion ?? 4 },
        }));
        const savedActiveId = localStorage.getItem(ACTIVE_SESSION_KEY);
        const restoredActiveId = restored.some((item) => item.id === savedActiveId) ? savedActiveId! : restored[0].id;
        sessionsRef.current = restored;
        queueMicrotask(() => {
          setSessions(restored);
          setActiveSessionId(restoredActiveId);
          setHydrated(true);
        });
        return;
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      queueMicrotask(() => setHydrated(true));
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
      localStorage.setItem(ACTIVE_SESSION_KEY, activeSessionId);
    } catch {
      // Keep the live workspace usable if the browser storage quota is full.
    }
  }, [activeSessionId, hydrated, sessions]);

  const updateSession = useCallback((id: string, updater: (session: BrokerSession) => BrokerSession) => {
    setSessions((current) => {
      const next = current.map((session) => session.id === id ? updater(session) : session);
      sessionsRef.current = next;
      return next;
    });
  }, []);

  const addLog = useCallback((id: string, level: MqttLogLevel, message: string, details?: string) => {
    updateSession(id, (session) => ({
      ...session,
      logs: [{ id: `${Date.now()}-${Math.random()}`, level, message, details, createdAt: new Date().toLocaleTimeString("en-GB") }, ...session.logs].slice(0, MAX_LOG_COUNT),
    }));
  }, [updateSession]);

  const terminateClient = useCallback((id: string) => {
    const target = clientsRef.current.get(id);
    clientsRef.current.delete(id);
    if (!target) return;
    target.options.reconnectPeriod = 0;
    void target.endAsync(true).catch(() => undefined).finally(() => target.removeAllListeners());
  }, []);

  useEffect(() => () => {
    for (const [id] of clientsRef.current) terminateClient(id);
  }, [terminateClient]);

  const addSession = useCallback(() => {
    setSessions((current) => {
      const session = createSession(current.length + 1);
      setActiveSessionId(session.id);
      const next = [...current, session];
      sessionsRef.current = next;
      return next;
    });
  }, []);

  const removeSession = useCallback((id: string) => {
    setSessions((current) => {
      if (current.length === 1) return current;
      const target = current.find((session) => session.id === id);
      if (!target || target.status !== "offline" || clientsRef.current.has(id)) return current;
      const remaining = current.filter((session) => session.id !== id);
      setActiveSessionId((active) => active === id ? remaining[0].id : active);
      sessionsRef.current = remaining;
      return remaining;
    });
  }, []);

  const duplicateSession = useCallback((id: string) => {
    setSessions((current) => {
      const source = current.find((session) => session.id === id);
      if (!source) return current;
      const baseName = `${source.name} Copy`;
      let name = baseName;
      let suffix = 2;
      while (current.some((session) => session.name === name)) name = `${baseName} ${suffix++}`;
      const timestamp = Date.now();
      const duplicate: BrokerSession = {
        ...source,
        id: `broker-${timestamp}-copy`,
        name,
        config: {
          ...source.config,
          clientId: `mqtt-ext-${timestamp.toString(16)}`,
        },
        status: "offline",
        error: "",
        subscriptions: source.subscriptions.map((subscription) => ({ ...subscription })),
        messages: [],
        logs: [],
      };
      const sourceIndex = current.findIndex((session) => session.id === id);
      const next = [...current];
      next.splice(sourceIndex + 1, 0, duplicate);
      sessionsRef.current = next;
      setActiveSessionId(duplicate.id);
      return next;
    });
  }, []);

  const renameSession = useCallback((id: string, name: string) => {
    const normalizedName = name.trim();
    if (!normalizedName) return;
    updateSession(id, (session) => ({ ...session, name: normalizedName }));
  }, [updateSession]);

  const connect = useCallback((id: string, values: ConnectionValues) => {
    if (!/^wss?:\/\//i.test(values.brokerUrl)) {
      updateSession(id, (session) => ({ ...session, config: values, status: "error", error: "Only ws:// or wss:// endpoints are supported." }));
      addLog(id, "error", "Connection rejected", "Only ws:// or wss:// endpoints are supported.");
      return;
    }
    manualDisconnectsRef.current.delete(id);
    terminateClient(id);
    updateSession(id, (session) => ({ ...session, config: values, status: "connecting", error: "" }));
    addLog(id, "info", "Connecting to broker", values.brokerUrl);
    const client = mqtt.connect(values.brokerUrl, { clientId: values.clientId.trim() || `mqtt-ext-${Date.now().toString(16)}`, username: values.username || undefined, password: values.password || undefined, protocolId: values.protocolVersion === 3 ? "MQIsdp" : "MQTT", protocolVersion: values.protocolVersion, clean: true, connectTimeout: 10_000, reconnectPeriod: 2_000 });
    clientsRef.current.set(id, client);
    const isActiveClient = () => clientsRef.current.get(id) === client && !manualDisconnectsRef.current.has(id);

    client.on("connect", () => {
      if (!isActiveClient()) return terminateClient(id);
      updateSession(id, (session) => ({ ...session, status: "online", error: "" }));
      addLog(id, "info", "Connected to broker", values.brokerUrl);
      const storedSubscriptions = sessionsRef.current.find((session) => session.id === id)?.subscriptions ?? [];
      for (const subscription of storedSubscriptions) {
        client.subscribe(subscription.topic, { qos: subscription.qos }, (cause) => {
          if (cause && isActiveClient()) {
            updateSession(id, (session) => ({ ...session, error: `Could not resubscribe to "${subscription.topic}": ${cause.message}` }));
            addLog(id, "error", `Could not resubscribe to ${subscription.topic}`, cause.message);
          } else if (isActiveClient()) {
            addLog(id, "debug", `Resubscribed to ${subscription.topic}`, `QoS ${subscription.qos}`);
          }
        });
      }
    });
    client.on("reconnect", () => {
      if (!isActiveClient()) return terminateClient(id);
      updateSession(id, (session) => ({ ...session, status: "connecting" }));
      addLog(id, "warning", "Reconnecting to broker", values.brokerUrl);
    });
    client.on("close", () => {
      if (isActiveClient()) {
        updateSession(id, (session) => ({ ...session, status: "offline" }));
        addLog(id, "warning", "Broker connection closed");
      }
    });
    client.on("error", (cause) => {
      if (isActiveClient()) {
        updateSession(id, (session) => ({ ...session, status: "error", error: cause.message }));
        addLog(id, "error", "MQTT client error", cause.message);
      }
    });
    client.on("message", (topic, body, packet) => {
      if (!isActiveClient()) return;
      updateSession(id, (session) => ({ ...session, messages: [{ id: `${Date.now()}-${Math.random()}`, topic, payloadBytes: Array.from(body), qos: packet.qos as MqttQos, retained: packet.retain, receivedAt: new Date().toLocaleTimeString("en-GB") }, ...session.messages].slice(0, MAX_MESSAGE_COUNT) }));
      addLog(id, "debug", `Message received on ${topic}`, `${body.length} bytes · QoS ${packet.qos}`);
    });
  }, [addLog, terminateClient, updateSession]);

  const disconnect = useCallback((id: string) => {
    manualDisconnectsRef.current.add(id);
    terminateClient(id);
    updateSession(id, (session) => ({ ...session, status: "offline", error: "" }));
    addLog(id, "info", "Disconnected from broker");
  }, [addLog, terminateClient, updateSession]);

  const subscribe = useCallback((id: string, topic: string, qos: MqttQos) => {
    const client = clientsRef.current.get(id); const normalized = topic.trim();
    if (!normalized) return;
    updateSession(id, (session) => ({ ...session, subscriptions: session.subscriptions.some((item) => item.topic === normalized) ? session.subscriptions.map((item) => item.topic === normalized ? { ...item, qos } : item) : [...session.subscriptions, { topic: normalized, qos }] }));
    if (!client?.connected) {
      addLog(id, "info", `Saved subscription to ${normalized}`, `QoS ${qos} · will subscribe on connect`);
      return;
    }
    client.subscribe(normalized, { qos }, (cause) => {
      if (cause) {
        updateSession(id, (session) => ({ ...session, error: cause.message }));
        addLog(id, "error", `Could not subscribe to ${normalized}`, cause.message);
        return;
      }
      addLog(id, "info", `Subscribed to ${normalized}`, `QoS ${qos}`);
    });
  }, [addLog, updateSession]);

  const unsubscribe = useCallback((id: string, topic: string) => {
    const client = clientsRef.current.get(id);
    if (!client?.connected) {
      updateSession(id, (session) => ({ ...session, subscriptions: session.subscriptions.filter((item) => item.topic !== topic) }));
      addLog(id, "info", `Removed saved subscription ${topic}`);
      return;
    }
    client.unsubscribe(topic, (cause) => {
      updateSession(id, (session) => cause ? { ...session, error: cause.message } : { ...session, subscriptions: session.subscriptions.filter((item) => item.topic !== topic) });
      addLog(id, cause ? "error" : "info", cause ? `Could not unsubscribe from ${topic}` : `Unsubscribed from ${topic}`, cause?.message);
    });
  }, [addLog, updateSession]);

  const publish = useCallback((id: string, values: PublishValues) => {
    const client = clientsRef.current.get(id); if (!client?.connected) return;
    client.publish(values.topic.trim(), values.payload, { qos: values.qos, retain: values.retain }, (cause) => {
      if (cause) updateSession(id, (session) => ({ ...session, error: cause.message }));
      addLog(id, cause ? "error" : "info", cause ? `Could not publish to ${values.topic}` : `Published to ${values.topic}`, cause?.message ?? `QoS ${values.qos} · ${new TextEncoder().encode(values.payload).length} bytes`);
    });
  }, [addLog, updateSession]);

  const activeSession = sessions.find((session) => session.id === activeSessionId) ?? sessions[0];
  return { sessions, activeSession, activeSessionId, setActiveSessionId, addSession, removeSession, duplicateSession, renameSession, connect, disconnect, subscribe, unsubscribe, publish, clearError: (id: string) => updateSession(id, (session) => ({ ...session, error: "" })), clearMessages: (id: string) => updateSession(id, (session) => ({ ...session, messages: [] })), clearLogs: (id: string) => updateSession(id, (session) => ({ ...session, logs: [] })) };
}
