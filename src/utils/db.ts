import { promises as dns } from "node:dns";
import { MongoClient, ObjectId } from "mongodb";

export type EventFields = {
  title: string;
  description: string;
  contacts: { name: string; phone: string }[];
  link: string;
  width: number;
  height: number;
  show: boolean;
  popup: boolean;
  start?: Date;
  end?: Date;
  poster: string; // where the picture is served from
  posterId: string; // its name in Cloudinary
  auto?: boolean; // the poster was made from the title
};
export type EventItem = EventFields & { id: string };

// Some PCs run a local DNS service that refuses the SRV lookup "mongodb+srv://" addresses need
// The driver looks up through dns.promises, which has its own server list inside Next
if (dns.getServers().every((s) => s === "127.0.0.1" || s === "::1")) dns.setServers(["8.8.8.8", "1.1.1.1"]);

// One connection, reused across requests and dev reloads
const cache = globalThis as { mongo?: Promise<MongoClient> };

export async function events() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set (see .env)");
  cache.mongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 5000 }).connect().catch((error) => {
    cache.mongo = undefined;
    throw error;
  });
  return (await cache.mongo).db(process.env.MONGODB_DB || "hultprize").collection<EventFields>("events");
}

export const toId = (id: unknown) => (typeof id === "string" && /^[a-f0-9]{24}$/i.test(id) ? new ObjectId(id) : null);

/** Newest first. `live` leaves out events that have ended. */
export async function listEvents({ live, ...filter }: { show?: true; popup?: true; live?: true } = {}, limit = 0): Promise<EventItem[]> {
  const running = live ? { $or: [{ end: { $exists: false } }, { end: { $gt: new Date() } }] } : {};
  const docs = await (await events()).find({ ...filter, ...running }).sort({ _id: -1 }).limit(limit).toArray();
  return docs.map(({ _id, ...rest }) => ({ ...rest, id: _id.toString() }));
}

export async function getEvent(id: string): Promise<EventItem | null> {
  const _id = toId(id);
  if (!_id) return null;
  const doc = await (await events()).findOne({ _id }, { projection: { _id: 0 } });
  return doc && { ...doc, id };
}
