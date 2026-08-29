import { decode as decodeCbor } from "cbor-x";
import { decode as decodeMessagePack } from "@msgpack/msgpack";
import type { PayloadFormat } from "@/types/mqtt";

const textDecoder = new TextDecoder("utf-8", { fatal: false });

function stringify(value: unknown) {
  if (typeof value === "string") return value;
  return JSON.stringify(value, (_key, item) => typeof item === "bigint" ? `${item}n` : item, 2);
}

export function formatPayload(payloadBytes: number[], format: PayloadFormat): { content: string; error?: string } {
  const bytes = Uint8Array.from(payloadBytes);

  try {
    switch (format) {
      case "plaintext":
        return { content: textDecoder.decode(bytes) };
      case "json":
        return { content: stringify(JSON.parse(textDecoder.decode(bytes))) };
      case "base64": {
        let binary = "";
        for (const byte of bytes) binary += String.fromCharCode(byte);
        return { content: btoa(binary) };
      }
      case "hex":
        return { content: Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(" ") };
      case "cbor":
        return { content: stringify(decodeCbor(bytes)) };
      case "msgpack":
        return { content: stringify(decodeMessagePack(bytes)) };
    }
  } catch (cause) {
    return {
      content: textDecoder.decode(bytes),
      error: cause instanceof Error ? cause.message : "Payload could not be decoded.",
    };
  }
}
