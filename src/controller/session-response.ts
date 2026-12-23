import type { Request, Response } from 'express';
import type { HandDetailsDto, SessionGameDto } from '#db/types.js';

/** Values of `?include=`, given comma-separated or as repeated parameters. */
const parseInclude = (req: Request): Set<string> =>
  new Set(
    [req.query?.include ?? []]
      .flat()
      .join(',')
      .split(',')
      .map((name) => name.trim()),
  );

type Loaders = {
  session?: () => Promise<SessionGameDto | null>;
  hand?: () => Promise<HandDetailsDto>;
};

/**
 * Sends a write response, adding what the caller opts into with `?include=`:
 * each requested name that has a loader is read after the write and added to
 * the body under that name. Without `include` the body is unchanged.
 */
export const sendWithIncludes = async (
  req: Request,
  res: Response,
  status: number,
  body: object,
  loaders: Loaders,
): Promise<void> => {
  const include = parseInclude(req);
  const extras = await Promise.all(
    Object.entries(loaders)
      .filter(([name]) => include.has(name))
      .map(async ([name, load]) => [name, await load()] as const),
  );
  res.status(status).json({ ...body, ...Object.fromEntries(extras) });
};

/**
 * `?include=session` only: the body also carries the post-write `session`
 * (SessionGameDto, or null once the game is completed/deleted) so clients can
 * refresh their cached session without a follow-up GET /players/current-game.
 */
export const sendWithSession = (
  req: Request,
  res: Response,
  status: number,
  body: object,
  loadSession: () => Promise<SessionGameDto | null>,
): Promise<void> =>
  sendWithIncludes(req, res, status, body, { session: loadSession });
