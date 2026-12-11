// ABOUTME: Creates announced in-memory sessions through the Session Store lifecycle.
// ABOUTME: Mirrors the real prepare, enter, and announce steps so tests observe live sessions.

import { randomUUID } from "node:crypto";
import type { Context } from "@deepseek-ai/cordis";
import {
  buildSessionHeader,
  checkSessionLog,
  SessionId,
  type Session,
  type SessionHeader,
  type SessionHeaderMeta,
  type SessionId as SessionIdType,
} from "@deepseek-ai/dsh-session";
import {
  appendInheritedSeedMarker,
  ArraySessionData,
  SessionDataService,
  type ReadonlySessionData,
  type SessionData,
  type SessionDataCreateOptions,
  type SessionDataReadOptions,
  type SessionDataWriteOptions,
} from "@deepseek-ai/dsh-session-data";

/**
 * In-memory `sessionData` provider. Session Store and the projection registry
 * both wait for this service, and array data stays bound to the instance that
 * created it.
 */
export class MemorySessionDataService extends SessionDataService {
  protected override createData(
    header: SessionHeader,
    options: SessionDataCreateOptions,
  ): Promise<SessionData> {
    return Promise.resolve().then(() => {
      const log = checkSessionLog(
        header.id,
        header,
        options.seed,
        options.inheritedEventCount,
        "snapshot",
      );
      if (options.parentSource !== undefined) appendInheritedSeedMarker(log);
      return new ArraySessionData(log, this);
    });
  }

  override open(id: SessionIdType, options: SessionDataWriteOptions): Promise<SessionData>;
  override open(id: SessionIdType, options: SessionDataReadOptions): Promise<ReadonlySessionData>;
  override open(
    id: SessionIdType,
    _options: SessionDataWriteOptions | SessionDataReadOptions,
  ): Promise<SessionData> {
    return Promise.reject(new Error(`session "${id}" is not stored`));
  }
}

/** Mount the memory provider before Session Store or the projection registry. */
export function mountMemorySessionData(ctx: Context) {
  return ctx.plugin(MemorySessionDataService);
}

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
  const session = ctx.sessions.prepare(new ArraySessionData(log, ctx.sessionData), {
    mode: "create",
  });
  const dispose = ctx.sessions.enter(session);
  ctx.sessions.announce(session);
  return { session, dispose };
}

/** Enter and announce one fresh in-memory Session; the owning context detaches it. */
export function createSession(ctx: Context, meta?: SessionHeaderMeta): Session {
  return prepareSession(ctx, meta).session;
}
