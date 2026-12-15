"use client";

import { useMemo, useState, type ReactNode } from "react";
import { App, Button, Empty, Input, Segmented, Tooltip } from "antd";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCopy } from "@fortawesome/free-regular-svg-icons";
import {
  faEraser,
  faHashtag,
  faInbox,
  faMagnifyingGlass,
  faTowerBroadcast,
  faTriangleExclamation,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import type { PayloadFormat, ReceivedMessage } from "@/types/mqtt";
import { formatPayload } from "@/utils/payload";

const FORMAT_OPTIONS: Array<{ label: string; value: PayloadFormat; title: string }> = [
  { label: "JSON", value: "json", title: "JSON" },
  { label: "TEXT", value: "plaintext", title: "Plain text" },
  { label: "HEX", value: "hex", title: "Hexadecimal" },
  { label: "B64", value: "base64", title: "Base64" },
  { label: "CBOR", value: "cbor", title: "CBOR" },
  { label: "MSGPACK", value: "msgpack", title: "MessagePack" },
];

const STRUCTURED_FORMATS: PayloadFormat[] = ["json", "cbor", "msgpack"];

const JSON_TOKEN = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

type Range = [start: number, end: number];

/** Case-insensitive, non-overlapping occurrences of `query` in `source`. */
function findMatches(source: string, query: string): Range[] {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return [];
  const haystack = source.toLocaleLowerCase();
  const ranges: Range[] = [];
  for (let index = haystack.indexOf(needle); index !== -1; index = haystack.indexOf(needle, index + needle.length)) {
    ranges.push([index, index + needle.length]);
  }
  return ranges;
}

/**
 * Renders source[start, end) and wraps the parts that fall inside `matches`
 * in <mark>, so a match can span several syntax tokens.
 */
function renderSlice(source: string, start: number, end: number, matches: Range[], className?: string): ReactNode {
  const parts: ReactNode[] = [];
  let cursor = start;
  for (const [matchStart, matchEnd] of matches) {
    if (matchEnd <= cursor || matchStart >= end) continue;
    const from = Math.max(matchStart, cursor);
    const to = Math.min(matchEnd, end);
    if (from > cursor) parts.push(source.slice(cursor, from));
    parts.push(<mark key={from} className="match">{source.slice(from, to)}</mark>);
    cursor = to;
  }
  if (cursor < end) parts.push(source.slice(cursor, end));
  const content = parts.length === 1 ? parts[0] : parts;
  return className ? <span key={start} className={className}>{content}</span> : <span key={start}>{content}</span>;
}

/** Plain text with filter matches marked. */
function highlightText(source: string, query: string): ReactNode {
  const matches = findMatches(source, query);
  return matches.length ? renderSlice(source, 0, source.length, matches) : source;
}

/**
 * Wraps keys, strings, numbers and literals of pretty-printed JSON in colored
 * spans and marks filter matches on top of the coloring.
 */
function highlightJson(source: string, query: string): ReactNode[] {
  const matches = findMatches(source, query);
  const nodes: ReactNode[] = [];
  let cursor = 0;
  for (const match of source.matchAll(JSON_TOKEN)) {
    const index = match.index ?? 0;
    if (index > cursor) nodes.push(renderSlice(source, cursor, index, matches));
    const [token, text, colon, literal] = match;
    if (text !== undefined) {
      nodes.push(renderSlice(source, index, index + text.length, matches, colon ? "tok-key" : "tok-string"));
      if (colon) nodes.push(renderSlice(source, index + text.length, index + token.length, matches));
    } else {
      nodes.push(renderSlice(source, index, index + token.length, matches, literal !== undefined ? "tok-literal" : "tok-number"));
    }
    cursor = index + token.length;
  }
  if (cursor < source.length) nodes.push(renderSlice(source, cursor, source.length, matches));
  return nodes;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
  const { message: toast } = App.useApp();
  const [format, setFormat] = useState<PayloadFormat>("json");
  const [topicFilter, setTopicFilter] = useState("");
  const [messageFilter, setMessageFilter] = useState("");
  const topicQuery = topicFilter.trim();
  const messageQuery = messageFilter.trim();
  // Each filter's own hit count (ignoring the other filter), shown in its input.
  const { filteredMessages, topicHits, messageHits } = useMemo(() => {
    const normalizedTopic = topicQuery.toLocaleLowerCase();
    const normalizedMessage = messageQuery.toLocaleLowerCase();
    const results = messages.map((message) => ({
      message,
      topic: !normalizedTopic || message.topic.toLocaleLowerCase().includes(normalizedTopic),
      payload: !normalizedMessage || formatPayload(message.payloadBytes, "plaintext").content.toLocaleLowerCase().includes(normalizedMessage),
    }));
    return {
      filteredMessages: results.filter((result) => result.topic && result.payload).map((result) => result.message),
      topicHits: results.filter((result) => result.topic).length,
      messageHits: results.filter((result) => result.payload).length,
    };
  }, [messageQuery, messages, topicQuery]);
  const filtering = Boolean(topicQuery || messageQuery);
  const formatLabel = FORMAT_OPTIONS.find((option) => option.value === format)?.label ?? format.toUpperCase();

  const copyPayload = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Payload copied");
    } catch {
      toast.error("Could not copy payload");
    }
  };

  return (
    <div className="feed">
      <div className="feed-head">
        <div className="feed-title">
          <FontAwesomeIcon icon={faTowerBroadcast} />
          <div>
            <h3>Incoming messages</h3>
            <p>
              {subscriptionCount} active subscriptions · {messages.length} messages
            </p>
          </div>
        </div>
        <div className="feed-actions">
          <Segmented<PayloadFormat>
            aria-label="Payload display format"
            className="format-switch"
            size="small"
            value={format}
            onChange={setFormat}
            options={FORMAT_OPTIONS.map((option) => ({
              value: option.value,
              label: <Tooltip title={option.title}>{option.label}</Tooltip>,
            }))}
          />
          <Button
            icon={<FontAwesomeIcon icon={faEraser} />}
            disabled={!messages.length}
            onClick={onClear}
          >
            Clear
          </Button>
        </div>
      </div>
      <div className="message-filter-bar">
        <Input
          allowClear
          className={`filter-input filter-topic ${topicQuery ? "is-active" : ""}`}
          value={topicFilter}
          prefix={<FontAwesomeIcon icon={faHashtag} />}
          suffix={topicQuery ? <span className="filter-hits">{topicHits}</span> : null}
          placeholder="Filter by topic"
          aria-label="Filter messages by topic"
          onChange={(event) => setTopicFilter(event.target.value)}
        />
        <Input
          allowClear
          className={`filter-input filter-message ${messageQuery ? "is-active" : ""}`}
          value={messageFilter}
          prefix={<FontAwesomeIcon icon={faMagnifyingGlass} />}
          suffix={messageQuery ? <span className="filter-hits">{messageHits}</span> : null}
          placeholder="Filter by message"
          aria-label="Filter messages by payload"
          onChange={(event) => setMessageFilter(event.target.value)}
        />
      </div>
      {filtering && (
        <div className="filter-summary" role="status">
          <div className="filter-progress" aria-hidden>
            <span style={{ width: `${messages.length ? (filteredMessages.length / messages.length) * 100 : 0}%` }} />
          </div>
          <span className="filter-count">
            <strong>{filteredMessages.length}</strong> of {messages.length} messages
          </span>
          <div className="filter-chips">
            {topicQuery && (
              <span className="filter-chip filter-chip-topic">
                <FontAwesomeIcon icon={faHashtag} />
                topic: <b>{topicQuery}</b>
                <button type="button" aria-label="Remove topic filter" onClick={() => setTopicFilter("")}>
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </span>
            )}
            {messageQuery && (
              <span className="filter-chip filter-chip-message">
                <FontAwesomeIcon icon={faMagnifyingGlass} />
                message: <b>{messageQuery}</b>
                <button type="button" aria-label="Remove message filter" onClick={() => setMessageFilter("")}>
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </span>
            )}
          </div>
          <button
            type="button"
            className="filter-reset"
            onClick={() => {
              setTopicFilter("");
              setMessageFilter("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      <div className="feed-scroll" tabIndex={0} aria-label="Incoming message list">
        {filteredMessages.length === 0 ? (
          <Empty
            className="feed-empty"
            image={<FontAwesomeIcon icon={faInbox} />}
            description={
              <>
                <strong>{messages.length === 0 ? "Waiting for messages" : "No matching messages"}</strong>
                <span>
                  {messages.length === 0
                    ? "Messages will appear here after you subscribe to a topic."
                    : "Try changing or clearing the topic and message filters."}
                </span>
              </>
            }
          />
        ) : (
          <ul className="message-list">
            {filteredMessages.map((item) => {
              const formatted = formatPayload(item.payloadBytes, format);
              const highlighted = !formatted.error && STRUCTURED_FORMATS.includes(format);
              return (
                <li key={item.id} className="message-item">
                  <div className="message-meta">
                    <div className="message-tags">
                      <span className="chip chip-topic">{highlightText(item.topic, topicQuery)}</span>
                      <span className="chip chip-red">{formatLabel}</span>
                      <span className="chip chip-blue">QoS {item.qos}</span>
                      <span className="chip chip-green">{formatSize(item.payloadBytes.length)}</span>
                      {item.retained && <span className="chip chip-amber">Retained</span>}
                    </div>
                    <div className="message-time">
                      <time>{item.receivedAt}</time>
                      <Tooltip title="Copy payload">
                        <Button
                          type="text"
                          size="small"
                          aria-label={`Copy payload from ${item.topic}`}
                          icon={<FontAwesomeIcon icon={faCopy} />}
                          onClick={() => void copyPayload(formatted.content)}
                        />
                      </Tooltip>
                    </div>
                  </div>
                  {formatted.error && (
                    <p className="decode-warning">
                      <FontAwesomeIcon icon={faTriangleExclamation} />
                      Could not decode as {formatLabel} ({formatted.error}). Showing plain text instead.
                    </p>
                  )}
                  <pre className="message-payload">
                    {highlighted
                      ? highlightJson(formatted.content, messageQuery)
                      : highlightText(formatted.content, messageQuery)}
                  </pre>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
