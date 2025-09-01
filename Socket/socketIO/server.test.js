import { createServer } from "./server.js";
import { io as Client } from "socket.io-client";

let io, server, client1, client2;
let port;

beforeAll((done) => {
  ({ io, server } = createServer());
  server.listen(() => {
    port = server.address().port;
    done();
  });
});

afterAll(() => {
  io.close();
  server.close();
});

beforeEach((done) => {
  client1 = Client(`http://localhost:${port}`);
  client2 = Client(`http://localhost:${port}`);

  let connected = 0;
  const onConnect = () => {
    connected++;
    if (connected === 2) done();
  };

  client1.on("connect", onConnect);
  client2.on("connect", onConnect);
});

afterEach(() => {
  client1.close();
  client2.close();
});

test("server responds with pong", (done) => {
  client1.emit("ping");
  client1.on("pong", (msg) => {
    expect(msg).toBe("PONG!");
    done();
  });
});

test("server responds with modified name in ack", (done) => {
  client1.emit("withAck", { name: "Hamid Shehzad" }, (user) => {
    expect(user.name).toBe("Hamid");
    done();
  });
});

test("room messages are delivered only to room members", (done) => {
  // Step 1: client2 joins room1
  client2.emit("joinRoom", "room1");

  // Step 2: client2 listens for messages
  client2.on("roomMessage", (msg) => {
    expect(msg).toMatch(/Hello room1!/);
    done();
  });

  // Step 3: client1 sends to room1 (client1 is NOT in the room)
  client1.emit("roomMsg", { room: "room1", msg: "Hello room1!" });

  // Extra: fail if client1 hears the message (since not joined)
  client1.on("roomMessage", () => {
    throw new Error("Client1 should not receive roomMessage if not joined");
  });
});
