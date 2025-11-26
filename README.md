## Resilient Chat Client

Small React + TypeScript + Redux Toolkit app that simulates a WebSocket-like chat with optimistic sends, offline queue, retries, and random acks/errors/incoming messages. Tailwind is used for simple styling.

### Getting started
- Install: `npm install`
- Run dev server: `npm run dev`
- Lint: `npm run lint`
- Tests (Vitest): `npm test` or `npm run test:ui`

### Approach
- **State**: `chat` slice holds connectionStatus, messages, and outgoingQueue (clientIds to retry). Actions cover optimistic `sendMessage`, `handleAck`, `handleError`, `handleIncoming`, and `updateConnectionStatus`.
- **Socket integration**: `useSocket` initializes a fake socket, subscribes to status/events, dispatches Redux updates, and whenever status is `connected` it sends all pending messages still in the queue. A small in-memory set prevents duplicate sends within the same connection; it is cleared on disconnect so queued items retry after reconnection.
- **UI**: Header shows status + connect/disconnect button, message list with statuses/errors, debug panel for the outgoingQueue, and an input that stays enabled so messages can be queued while offline.

### Dev toggles for fake socket
- `VITE_SOCKET_ERROR_PROB` (number): override probability of error responses (default 0.05).
- `VITE_SOCKET_DISCONNECT_PROB` (number): override probability of random disconnects (default 0.1).

### Fake socket & randomness
- Implemented as a simple factory (`createFakeSocket`) returning an `ISocket` (no classes). It tracks status, randomly disconnects, auto-reconnects after a short delay, emits canned incoming messages on a timer, and for each send emits either an ack or an error after a random delay.

### Tests added
- Reducer tests: pending → ack turns sent and leaves queue; pending → error turns failed and leaves queue; sending queues a pending message.
- Retry helper test: when status becomes connected, pending queued messages are collected once per connection and will be collected again after the cache is cleared (simulates reconnect).

### Notes & future work
- Approx time: ~3h.
- Possible next steps: exponential backoff for reconnect attempts, manual “Retry” button on failed messages, timestamp formatting, light/dark theme toggle, and persisting state (e.g., localStorage) to survive reloads.
