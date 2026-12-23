import { getTally, postExit } from "@/lib/kaltoe/server";
import { apiHandler } from "@/lib/server/http";

export const GET = apiHandler((request) => getTally(request));
export const POST = apiHandler((request) => postExit(request));
