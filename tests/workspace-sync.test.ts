import test from "node:test";
import assert from "node:assert/strict";
import { ProductSync } from "../src/lib/workspace/product-sync";
import { AppProfileLibrary } from "../src/lib/app-profile-library";
import { cleanAppProfile } from "../src/lib/app-profile";
import { scopedStorage } from "../src/lib/workspace/local-storage";
const memory = (): Storage => {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    key: (i) => [...values.keys()][i] ?? null,
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => {
      values.set(k, v);
    },
    removeItem: (k) => {
      values.delete(k);
    },
    clear: () => values.clear(),
  };
};
const product = (id = "app", name = "App") =>
  cleanAppProfile({
    id,
    name,
    listings: [],
    updatedAt: new Date().toISOString(),
  });
const json = (data: object, status = 200) =>
  Promise.resolve(Response.json(data, { status }));
const pause = () => {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => (resolve = r));
  return { promise, resolve };
};

test("offline product edits survive reload and a closed account cannot receive an in-flight response", async () => {
  const storage = memory(),
    lib = new AppProfileLibrary(storage);
  const sync = new ProductSync(
    lib,
    storage,
    () => Promise.reject(new Error("Offline")),
    () => {},
  );
  sync.changed("app", product());
  await sync.refresh();
  const reopened = new ProductSync(
    lib,
    storage,
    (_url, init) =>
      init ? json({ product: { version: 1 } }) : json({ products: [] }),
    () => {},
  );
  await reopened.refresh();
  assert.equal(lib.getSnapshot().profiles[0].name, "App");
  assert.equal(storage.getItem("sauce.pending.v1.app"), null);
  const wait = pause();
  const late = new ProductSync(
    lib,
    storage,
    async () => {
      await wait.promise;
      return Response.json({ products: [] });
    },
    () => {},
  );
  const request = late.refresh();
  late.closed = true;
  wait.resolve();
  await request;
  assert.equal(lib.getSnapshot().profiles.length, 1);
});

test("a newer edit during save is sent at the returned revision instead of being dropped", async () => {
  const storage = memory(),
    lib = new AppProfileLibrary(storage),
    gate = pause(),
    started = pause();
  const versions: number[] = [];
  const names: string[] = [];
  const sync = new ProductSync(
    lib,
    storage,
    async (_url, init) => {
      if (!init) return Response.json({ products: [] });
      const body = JSON.parse(String(init.body));
      versions.push(body.version);
      names.push(body.profile.name);
      if (versions.length === 1) {
        started.resolve();
        await gate.promise;
      }
      return Response.json({ product: { version: versions.length } });
    },
    () => {},
  );
  await sync.refresh();
  sync.changed("app", product("app", "First"));
  await started.promise;
  sync.changed("app", product("app", "Second"));
  gate.resolve();
  while (sync.busy) await new Promise((r) => setImmediate(r));
  assert.deepEqual(versions, [0, 1]);
  assert.deepEqual(names, ["First", "Second"]);
  assert.equal(storage.getItem("sauce.pending.v1.app"), null);
});

test("remote conflicts preserve local work and keep-copy retains both versions", async () => {
  const storage = memory(),
    lib = new AppProfileLibrary(storage),
    writes: unknown[] = [];
  storage.setItem("sauce.version.v1.app", "1");
  const sync = new ProductSync(
    lib,
    storage,
    (_url, init) => {
      if (init) {
        writes.push(JSON.parse(String(init.body)));
        return json({ product: { version: 1 } });
      }
      return json({
        products: [
          {
            id: "app",
            profile: product("app", "Cloud"),
            version: 2,
            deleted_at: null,
          },
        ],
      });
    },
    () => {},
  );
  sync.changed("app", product("app", "Local"));
  await sync.refresh();
  assert.equal(sync.conflicts.has("app"), true);
  assert.equal(lib.getSnapshot().profiles[0].name, "Local");
  assert.equal(writes.length, 0);
  await sync.resolve("app", true);
  assert.deepEqual(
    lib
      .getSnapshot()
      .profiles.map((p) => p.name)
      .sort(),
    ["Cloud", "Local (local copy)"],
  );
  assert.equal(writes.length, 1);
});

test("separate tabs keep unrelated pending products and account storage is isolated", async () => {
  const storage = memory(),
    a = scopedStorage(storage, "a"),
    b = scopedStorage(storage, "b"),
    lib = new AppProfileLibrary(a);
  const first = new ProductSync(
      lib,
      a,
      () => json({ products: [] }),
      () => {},
    ),
    second = new ProductSync(
      lib,
      a,
      () => json({ products: [] }),
      () => {},
    );
  first.changed("one", product("one", "One"));
  second.changed("two", product("two", "Two"));
  assert.ok(a.getItem("sauce.pending.v1.one"));
  assert.ok(a.getItem("sauce.pending.v1.two"));
  assert.equal(b.length, 0);
  b.setItem("private", "B");
  a.clear();
  assert.equal(b.getItem("private"), "B");
});

test("an older open editor cannot overwrite a refreshed product and failed pending storage keeps its draft unsaved", () => {
  const storage = memory();
  let changes = 0;
  const library = new AppProfileLibrary(storage, () => {
    changes++;
  });
  const old = { ...product(), updatedAt: "2020-01-01T00:00:00.000Z" };
  library.replaceFromCloud([old]);
  library.replaceFromCloud([
    {
      ...old,
      name: "Changed elsewhere",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  ]);
  assert.throws(() => library.save(old), /changed while you were editing/);
  assert.equal(changes, 0);
  const failed = new AppProfileLibrary(storage, () => {
    throw new Error("Storage full");
  });
  assert.throws(() => failed.save(product("new")), /Storage full/);
  assert.equal(failed.getSnapshot().profiles.length, 1);
  assert.equal(storage.getItem("sauce.app.v1.new"), null);
});
