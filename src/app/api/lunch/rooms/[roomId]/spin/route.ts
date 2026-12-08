import { lunchDb } from "@/lib/lunch/server";
import { spinRoom } from "@/lib/lunch/store";
import { apiHandler, json } from "@/lib/server/http";

type Context = RouteContext<"/api/lunch/rooms/[roomId]/spin">;

export const POST = apiHandler<Context>(async (request, { params }) => {
  const { roomId } = await params;
  return json(spinRoom(lunchDb(), request, roomId));
});
