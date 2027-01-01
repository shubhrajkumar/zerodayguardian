/**
 * The honest state of the 60-day program, in one place.
 *
 * /program and the home page both quote these numbers. They live here so the
 * two pages can never drift apart and start telling a visitor two different
 * stories about how much of the program exists.
 *
 * When a day is written, change WRITTEN_DAYS here and both pages follow.
 */
export const PROGRAM_TOTAL_DAYS = 60;
/** Days with completable tasks: Day 1 and Day 2. Days after this are outlines. */
export const WRITTEN_DAYS = 2;
/** Ports the free demo check tests, matching the backend's common-port set. */
export const PORT_CHECK_PORTS = 23;
