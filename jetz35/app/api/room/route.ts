import { env } from "cloudflare:workers";
import { z } from "zod";

const key = z.string().uuid();
const session = z.object({room:key, token:key});
const input = z.discriminatedUnion("action", [
  z.object({action:z.literal("create"), capacity:z.number().int().min(1).max(500), groups:z.number().int().min(1).max(50)}),
  session.extend({action:z.literal("host")}),
  session.extend({action:z.literal("player")}),
  session.extend({action:z.literal("change"), id:z.number().int().positive(), team:z.number().int().min(0).max(50)}),
]);
const colors = "Amber Blue Coral Emerald Gold Jade Lilac Mint Olive Pink Red Silver Sunny Teal Violet".split(" ");
const animals = "Badger Bear Cat Deer Dolphin Duck Falcon Fox Koala Lion Lynx Otter Owl Panda Penguin Rabbit Seal Tiger Turtle Wolf".split(" ");
const pick = (a:string[]) => a[Math.floor(Math.random()*a.length)];
const fail = (error:string, status=400) => Response.json({error}, {status});

export async function POST(request:Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail("Expected JSON.");
  const data = input.safeParse(await request.json().catch(()=>null));
  if (!data.success) return fail("Check the group and player details.");
  const body = data.data;
  const db = env.DB!;
  const now = Date.now();
  if (body.action === "create") {
    if (body.groups > body.capacity) return fail("Use at most one group per person.");
    const room = crypto.randomUUID(), token = crypto.randomUUID();
    await db.batch([
      db.prepare("DELETE FROM rooms WHERE id IN (SELECT id FROM rooms WHERE expires <= ? LIMIT 10)").bind(now),
      db.prepare("INSERT INTO rooms VALUES (?, ?, ?, ?, ?)").bind(room,token,body.capacity,body.groups,now+86400000)
    ]);
    return Response.json({room,token});
  }
  const {room,token} = body;
  const info = await db.prepare("SELECT host, capacity, groups FROM rooms WHERE id=? AND expires>?")
    .bind(room,now).first<{host:string,capacity:number,groups:number}>();
  if (!info) return fail("This room is closed or has expired.",404);

  if (body.action === "player") {
    const lookup = db.prepare("SELECT name, team, moves FROM players WHERE room=? AND token=?").bind(room,token);
    const existing = await lookup.first();
    if (existing) return Response.json(existing);
    // Count and insert in one statement so simultaneous scans can't overfill a team or room.
    await db.prepare(`WITH RECURSIVE teams(n) AS (
      SELECT 1 UNION ALL SELECT n+1 FROM teams WHERE n < ?
    ), counts AS (
      SELECT team, count(*) AS size FROM players WHERE room=? GROUP BY team
    )
    INSERT OR IGNORE INTO players(room,token,name,team)
      SELECT ?, ?, ? || (1 + (SELECT count(*) FROM players WHERE room=?)), n
      FROM teams LEFT JOIN counts ON team=n
      WHERE (SELECT count(*) FROM players WHERE room=? AND team>0) < ?
      ORDER BY coalesce(size,0), random() LIMIT 1`)
      .bind(info.groups,room,room,token,pick(colors)+" "+pick(animals)+" ",room,room,info.capacity).run();
    const player = await lookup.first();
    return player ? Response.json(player) : fail("This room is full. Ask the host for a space.",409);
  }

  if (token !== info.host) return fail("Open this room in the original host browser.",403);
  if (body.action === "change") {
    if (body.team > info.groups) return fail("Unknown group.");
    // A zero team marks a removed player so a polling phone can't join again.
    const update = await db.prepare("UPDATE players SET team=?, moves=moves+1 WHERE room=? AND id=? AND team>0")
      .bind(body.team,room,body.id).run();
    if (!update.meta.changes) return fail("This player has already left.",409);
  }
  const {results} = await db.prepare("SELECT id,name,team FROM players WHERE room=? AND team>0 ORDER BY id").bind(room).all();
  return Response.json({capacity:info.capacity,groups:info.groups,players:results});
}
