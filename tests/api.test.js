import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../api/app.js";
import { escapeRegex, intParam, safeSort } from "../api/utility/query.js";

// The API end to end against a throwaway in-memory MongoDB: no .env or Atlas account needed.
let mongo;
let app;

before(async () => {
  process.env.JWT_SECRET = "test-secret";
  delete process.env.FIREBASE_PROJECT_ID;
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();
});

after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

/** Signs a new user up and in; returns an agent that keeps their session cookie, and their id. */
async function user(name) {
  const agent = request.agent(app);
  await agent
    .post("/api/auth/signup")
    .send({ username: name, email: `${name}@example.com`, password: "secret123" })
    .expect(201);
  const res = await agent
    .post("/api/auth/signin")
    .send({ email: `${name}@example.com`, password: "secret123" })
    .expect(200);
  assert.equal(res.body.password, undefined, "sign-in never returns the password hash");
  return { agent, id: res.body._id };
}

const listing = {
  name: "Sea view flat",
  description: "Two bedrooms near the harbour",
  address: "Kyrenia",
  standardPrice: 900,
  discountedPrice: 850,
  bedrooms: 2,
  bathrooms: 1,
  type: "rent",
  furnished: true,
  offer: false,
  parking: true,
  imageUrls: ["https://example.com/a.jpg"],
};

describe("query helpers", () => {
  it("escapes regex characters so a search is literal", () => {
    assert.equal(escapeRegex("a.b*(c)"), "a\\.b\\*\\(c\\)");
    assert.ok(new RegExp(escapeRegex("(a+)+$")).test("x(a+)+$"));
  });
  it("only sorts on known fields", () => {
    assert.deepEqual(safeSort("standardPrice", "ascending"), { standardPrice: 1 });
    assert.deepEqual(safeSort("password", "asc"), { createdAt: 1 });
    assert.deepEqual(safeSort(undefined, undefined), { createdAt: -1 });
  });
  it("bounds numeric query params", () => {
    assert.equal(intParam("5", 9, 50), 5);
    assert.equal(intParam("500", 9, 50), 50);
    assert.equal(intParam("-1", 9, 50), 9);
    assert.equal(intParam("abc", 9, 50), 9);
  });
});

describe("auth and users", () => {
  it("never returns a password hash for a user's public card", async () => {
    const { id } = await user("alice");
    const res = await request(app).get(`/api/user/${id}`).expect(200);
    assert.equal(res.body.username, "alice");
    assert.equal(res.body.password, undefined);
  });

  it("refuses a duplicate signup with 409", async () => {
    await user("bob");
    await request(app)
      .post("/api/auth/signup")
      .send({ username: "bob", email: "bob@example.com", password: "secret123" })
      .expect(409);
  });

  it("refuses Google sign-in without a verifiable token (no email-only login)", async () => {
    const res = await request(app).post("/api/auth/google").send({ email: "alice@example.com" });
    assert.notEqual(res.status, 200);
    assert.equal(res.headers["set-cookie"], undefined);
  });

  it("sets an httpOnly session cookie that expires", async () => {
    const agent = request.agent(app);
    await agent.post("/api/auth/signup").send({ username: "cookie", email: "cookie@example.com", password: "secret123" });
    const res = await agent.post("/api/auth/signin").send({ email: "cookie@example.com", password: "secret123" });
    const cookie = res.headers["set-cookie"][0];
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /Max-Age=/);
    assert.match(cookie, /SameSite=Lax/);
  });
});

describe("properties", () => {
  it("owns a listing by the session, not by a userRef in the body", async () => {
    const landlord = await user("landlord1");
    const res = await landlord.agent
      .post("/api/property/create")
      .send({ ...listing, userRef: "000000000000000000000000" })
      .expect(201);
    assert.equal(res.body.userRef, landlord.id);
  });

  it("can't be handed to another user through an update", async () => {
    const landlord = await user("landlord2");
    const created = await landlord.agent.post("/api/property/create").send(listing).expect(201);
    const res = await landlord.agent
      .post(`/api/property/update/${created.body._id}`)
      .send({ name: "Renamed", userRef: "000000000000000000000000" })
      .expect(200);
    assert.equal(res.body.name, "Renamed");
    assert.equal(res.body.userRef, landlord.id);
  });

  it("answers 404, not a crash, for a malformed id", async () => {
    await request(app).get("/api/property/get/not-an-id").expect(404);
    const someone = await user("malformed");
    await someone.agent.delete("/api/property/delete/not-an-id").expect(404);
  });

  it("treats the search term literally", async () => {
    const res = await request(app).get("/api/property/get").query({ searchTerm: "(a+)+$", sort: "password" }).expect(200);
    assert.deepEqual(res.body, []);
  });
});

describe("comments", () => {
  it("lets one user comment more than once, with the author taken from the session", async () => {
    const tenant = await user("commenter");
    for (const message of ["First", "Second"]) {
      const res = await tenant.agent
        .post("/api/comment/create")
        .send({ propertyRef: "p1", message, username: "someone-else", userRef: "x" })
        .expect(201);
      assert.equal(res.body.username, "commenter");
      assert.equal(res.body.userRef, tenant.id);
    }
    const list = await request(app).get("/api/comment/property/p1").expect(200);
    assert.equal(list.body.length, 2);
  });

  it("returns an empty list for a property with no comments", async () => {
    const res = await request(app).get("/api/comment/property/none").expect(200);
    assert.deepEqual(res.body, []);
  });
});

describe("private chat with the landlord", () => {
  it("runs a conversation between tenant and landlord, and keeps others out", async () => {
    const landlord = await user("owner");
    const tenant = await user("tenant");
    const stranger = await user("stranger");
    const property = (await landlord.agent.post("/api/property/create").send(listing).expect(201)).body;

    // The landlord can't open a chat with themselves.
    await landlord.agent.post("/api/chat/start").send({ propertyId: property._id }).expect(400);

    const chat = (await tenant.agent.post("/api/chat/start").send({ propertyId: property._id }).expect(201)).body;
    // Starting again reopens the same chat.
    const again = (await tenant.agent.post("/api/chat/start").send({ propertyId: property._id })).body;
    assert.equal(again._id, chat._id);

    const sent = await tenant.agent.post(`/api/chat/${chat._id}/message`).send({ content: "Is it available?" }).expect(201);
    assert.equal(sent.body.messages.length, 1);
    assert.equal(sent.body.messages[0].sender, tenant.id);
    assert.equal(sent.body.messages[0].receiver, landlord.id);

    await landlord.agent.post(`/api/chat/${chat._id}/message`).send({ content: "Yes, from March." }).expect(201);

    const seen = await landlord.agent.get(`/api/chat/${chat._id}`).expect(200);
    assert.deepEqual(
      seen.body.messages.map((m) => m.content),
      ["Is it available?", "Yes, from March."]
    );
    assert.deepEqual(seen.body.participants.map((p) => p.username).sort(), ["owner", "tenant"]);
    assert.equal(seen.body.participants[0].password, undefined);

    const list = await landlord.agent.get("/api/chat").expect(200);
    assert.equal(list.body.length, 1);
    assert.equal(list.body[0].messages.length, 1, "the list carries only the last message");
    assert.equal(list.body[0].messages[0].content, "Yes, from March.");

    // Someone outside the chat can neither read nor post, and isn't told it exists.
    await stranger.agent.get(`/api/chat/${chat._id}`).expect(404);
    await stranger.agent.post(`/api/chat/${chat._id}/message`).send({ content: "hi" }).expect(404);
    // Signed out: no chat routes at all.
    await request(app).get(`/api/chat/${chat._id}`).expect(401);
    // Empty messages are refused.
    await tenant.agent.post(`/api/chat/${chat._id}/message`).send({ content: "   " }).expect(400);
  });
});
