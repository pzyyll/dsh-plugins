// ABOUTME: Creates announced in-memory sessions through the Session Store lifecycle.
// ABOUTME: Mirrors the real prepare, enter, and announce steps so tests observe live sessions.

import { randomUUID } from "node:crypto";
import type { Context } from "@deepseek-ai/cordis";
import {
  buildSessionHeader,
  checkSessionLog,
  SessionId,
  type Session,
  type SessionHeaderMeta,
} from "@deepseek-ai/dsh-session";
import { ArraySessionData } from "@deepseek-ai/dsh-session-data";

/**
 * Enter and announce one fresh in-memory Session, as the Session Store does for
 * a real conversation, and return it with its detach disposer.
 */
export function prepareSession(
  ctx: Context,
  meta: SessionHeaderMeta = {},
): { session: Session; dispose: () => void } {
  const id = SessionId(randomUUID());
  const log = checkSessionLog(id, buildSessionHeader(id, meta), [], undefined, "snapshot");
  const session = ctx.sessions.prepare(new ArraySessionData(log), { mode: "create" });
  const dispose = ctx.sessions.enter(session);
  ctx.sessions.announce(session);
  return { session, dispose };
}

/** Enter and announce one fresh in-memory Session; the owning context detaches it. */
export function createSession(ctx: Context, meta?: SessionHeaderMeta): Session {
  return prepareSession(ctx, meta).session;
}
