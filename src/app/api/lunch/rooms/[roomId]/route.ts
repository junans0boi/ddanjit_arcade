import { lunchDb } from "@/lib/lunch/server";
import { deleteRoom, getRoom } from "@/lib/lunch/store";
import { apiHandler, json } from "@/lib/server/http";

type Context = RouteContext<"/api/lunch/rooms/[roomId]">;

export const GET = apiHandler<Context>(async (request, { params }) => {
  const { roomId } = await params;
  return json(getRoom(lunchDb(), request, roomId));
});

export const DELETE = apiHandler<Context>(async (request, { params }) => {
  const { roomId } = await params;
  deleteRoom(lunchDb(), request, roomId);
  return new Response(null, { status: 204 });
});
