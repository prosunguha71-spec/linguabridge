import { createHash } from "node:crypto";

const DAILY = "https://api.daily.co/v1";

async function daily(path, options = {}) {
  const res = await fetch(`${DAILY}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.DAILY_API_KEY}`,
      "Content-Type": "application/json",
    },
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

// One private room per pair of users. Only the two of them can get a token for it.
export async function getCallAccess(userA, userB, userName) {
  const [a, b] = [userA, userB].sort();
  const name = "lb-" + createHash("sha256").update(`${a}:${b}`).digest("hex").slice(0, 24);
  const now = Math.floor(Date.now() / 1000);

  let room = await daily(`/rooms/${name}`);
  if (room.status === 404) {
    room = await daily("/rooms", {
      method: "POST",
      body: JSON.stringify({
        name,
        privacy: "private",
        properties: { exp: now + 24 * 3600, start_video_off: true },
      }),
    });
  }
  if (!room.ok) throw new Error(`Daily room error ${room.status}`);

  const token = await daily("/meeting-tokens", {
    method: "POST",
    body: JSON.stringify({
      properties: { room_name: name, user_name: userName.slice(0, 40), exp: now + 3600 },
    }),
  });
  if (!token.ok) throw new Error(`Daily token error ${token.status}`);

  return { url: room.body.url, token: token.body.token };
}
