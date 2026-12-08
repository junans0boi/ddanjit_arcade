import { lunchDb } from "@/lib/lunch/server";
import { deleteMenu } from "@/lib/lunch/store";
import { apiHandler, json } from "@/lib/server/http";

type Context = RouteContext<"/api/lunch/rooms/[roomId]/items/[itemId]">;

export const DELETE = apiHandler<Context>(async (request, { params }) => {
  const { roomId, itemId } = await params;
  return json(deleteMenu(lunchDb(), request, roomId, Number(itemId) || 0));
});
