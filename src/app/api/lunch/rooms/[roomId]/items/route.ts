import { lunchDb } from "@/lib/lunch/server";
import { addMenu, clearMenus } from "@/lib/lunch/store";
import { apiHandler, json, readJsonObject } from "@/lib/server/http";

type Context = RouteContext<"/api/lunch/rooms/[roomId]/items">;

export const POST = apiHandler<Context>(async (request, { params }) => {
  const { roomId } = await params;
  const body = await readJsonObject(request, 512);
  return json(addMenu(lunchDb(), request, roomId, body), 201);
});

export const DELETE = apiHandler<Context>(async (request, { params }) => {
  const { roomId } = await params;
  return json(clearMenus(lunchDb(), request, roomId));
});
