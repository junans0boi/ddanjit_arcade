/** 요청 제한에 쓰는 IP 해시. 원문은 저장하지 않는다. */
import { createHmac } from "node:crypto";

function ipSecret(): string {
  const secret = process.env.IP_HASH_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("IP_HASH_SECRET must be set (16+ characters)");
  }
  return "development-only-ip-secret";
}

/** Caddy가 덮어쓰는 X-Real-IP만 믿는다. 없으면 모두 같은 "unknown"으로 묶인다. */
export function clientIp(request: Request): string {
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function hashIp(ip: string): string {
  return createHmac("sha256", ipSecret()).update(ip).digest("hex");
}

/** DB에는 IP 원문 대신 이 값만 저장한다. */
export function clientIpHash(request: Request): string {
  return hashIp(clientIp(request));
}
