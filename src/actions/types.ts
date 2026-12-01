// Server actions can't send an Error across the boundary; return a key the client translates.
export type ActionResult = { error?: 'invalid' | 'failed' };
