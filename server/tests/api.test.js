const { spawn, spawnSync } = require("child_process");
const net = require("net");
const path = require("path");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");
const { assertTestDatabaseName, databaseNameFromUri } = require("./database-guard");

const TEST_DATABASE_NAME = "jobtracker_test";
const clearScript = path.join(__dirname, "clear-test-db.js");
const serverScript = path.join(__dirname, "..", "server.js");
let mongoServer;
let mongoUri;
let serverProcess;
let baseUrl;

jest.setTimeout(120000);

function availablePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close((error) => (error ? reject(error) : resolve(port)));
    });
  });
}

function waitForServer(child) {
  return new Promise((resolve, reject) => {
    let output = "";
    const timeout = setTimeout(() => reject(new Error("Timed out waiting for the API server")), 30000);
    const finish = (error) => {
      clearTimeout(timeout);
      if (error) reject(error);
      else resolve();
    };

    child.stdout.on("data", (chunk) => {
      output += chunk.toString();
      if (output.includes("Server running on port")) finish();
    });
    child.stderr.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.once("error", finish);
    child.once("exit", (code) => {
      finish(new Error(`API server exited before starting (${code}): ${output}`));
    });
  });
}

function clearTestData(uri = mongoUri) {
  const result = spawnSync(process.execPath, [clearScript], {
    encoding: "utf8",
    env: { ...process.env, TEST_MONGO_URI: uri },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(result.stderr || `Test database cleanup failed with code ${result.status}`);
  }
}

describe("API", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create({
      binary: { version: "8.0.12" },
      instance: { dbName: TEST_DATABASE_NAME },
    });
    mongoUri = mongoServer.getUri(TEST_DATABASE_NAME);
    assertTestDatabaseName(databaseNameFromUri(mongoUri));

    const port = await availablePort();
    baseUrl = `http://127.0.0.1:${port}`;
    serverProcess = spawn(process.execPath, [serverScript], {
      env: {
        ...process.env,
        JWT_SECRET: "jobtracker-test-secret",
        MONGO_URI: mongoUri,
        PORT: String(port),
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    await waitForServer(serverProcess);
  });

  beforeEach(() => clearTestData());

  afterAll(async () => {
    if (serverProcess && serverProcess.exitCode === null) {
      serverProcess.kill();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  async function register(name, email, password = "password123") {
    return request(baseUrl).post("/api/auth/register").send({ name, email, password });
  }

  async function createApplication(token, values = {}) {
    return request(baseUrl)
      .post("/api/applications")
      .set("Authorization", `Bearer ${token}`)
      .send({ company: "Acme", role: "Engineer", ...values });
  }

  test("registers a user and rejects a duplicate email", async () => {
    const first = await register("Taylor", "taylor@example.com");
    expect(first.status).toBe(201);
    expect(first.body).toEqual(expect.objectContaining({ name: "Taylor", token: expect.any(String) }));

    const duplicate = await register("Taylor Two", "TAYLOR@example.com");
    expect(duplicate.status).toBe(409);
  });

  test("rejects a wrong password", async () => {
    await register("Taylor", "taylor@example.com");
    const response = await request(baseUrl)
      .post("/api/auth/login")
      .send({ email: "taylor@example.com", password: "incorrect" });

    expect(response.status).toBe(401);
  });

  test("rejects application requests without a token", async () => {
    const [list, create] = await Promise.all([
      request(baseUrl).get("/api/applications"),
      request(baseUrl).post("/api/applications").send({ company: "Acme", role: "Engineer" }),
    ]);

    expect(list.status).toBe(401);
    expect(create.status).toBe(401);
  });

  test("creates, reads, updates, and deletes an application", async () => {
    const user = await register("Taylor", "taylor@example.com");
    const created = await createApplication(user.body.token);
    expect(created.status).toBe(201);
    expect(created.body.company).toBe("Acme");

    const listed = await request(baseUrl)
      .get("/api/applications")
      .set("Authorization", `Bearer ${user.body.token}`);
    expect(listed.status).toBe(200);
    expect(listed.body).toHaveLength(1);

    const updated = await request(baseUrl)
      .put(`/api/applications/${created.body._id}`)
      .set("Authorization", `Bearer ${user.body.token}`)
      .send({ status: "Interview", notes: "Follow up" });
    expect(updated.status).toBe(200);
    expect(updated.body).toEqual(expect.objectContaining({ status: "Interview", notes: "Follow up" }));

    const deleted = await request(baseUrl)
      .delete(`/api/applications/${created.body._id}`)
      .set("Authorization", `Bearer ${user.body.token}`);
    expect(deleted.status).toBe(200);
    expect(deleted.body.message).toBe("Deleted");
  });

  test("rejects an invalid application status", async () => {
    const user = await register("Taylor", "taylor@example.com");
    const response = await createApplication(user.body.token, { status: "In progress" });

    expect(response.status).toBe(400);
  });

  test("prevents another user from editing or deleting an application", async () => {
    const owner = await register("Owner", "owner@example.com");
    const other = await register("Other", "other@example.com");
    const created = await createApplication(owner.body.token);

    const edited = await request(baseUrl)
      .put(`/api/applications/${created.body._id}`)
      .set("Authorization", `Bearer ${other.body.token}`)
      .send({ company: "Changed" });
    const deleted = await request(baseUrl)
      .delete(`/api/applications/${created.body._id}`)
      .set("Authorization", `Bearer ${other.body.token}`);

    expect(edited.status).toBe(404);
    expect(deleted.status).toBe(404);
    const stillOwned = await request(baseUrl)
      .get("/api/applications")
      .set("Authorization", `Bearer ${owner.body.token}`);
    expect(stillOwned.body).toHaveLength(1);
    expect(stillOwned.body[0].company).toBe("Acme");
  });

  test("refuses to clear a database other than jobtracker_test", () => {
    expect(() => assertTestDatabaseName("jobtracker")).toThrow(/Refusing to use database/);

    const result = spawnSync(process.execPath, [clearScript], {
      encoding: "utf8",
      env: { ...process.env, TEST_MONGO_URI: "mongodb://127.0.0.1:27017/jobtracker" },
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/Refusing to use database/);
  });
});
