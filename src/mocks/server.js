// The server runs in Node (Vitest tests) with the same handlers as the browser.
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);
