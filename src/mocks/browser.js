// The worker runs in the browser (npm run dev) and intercepts fetch/axios calls.
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);
