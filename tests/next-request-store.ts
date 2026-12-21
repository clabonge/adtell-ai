import { AsyncLocalStorage } from "node:async_hooks";

const target = globalThis as typeof globalThis & {
  AsyncLocalStorage?: typeof AsyncLocalStorage;
};

if (typeof target.AsyncLocalStorage !== "function") {
  target.AsyncLocalStorage = AsyncLocalStorage;
}
