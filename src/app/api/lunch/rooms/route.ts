import { lunchDb } from "@/lib/lunch/server";
import { createRoom } from "@/lib/lunch/store";
import { apiHandler, json, readJsonObject } from "@/lib/server/http";

export const POST = apiHandler(async (request) => {
  const body = await readJsonObject(request, 512);
  return json(createRoom(lunchDb(), request, body), 201);
});
