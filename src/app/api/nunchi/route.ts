import { getResult, postVote } from "@/lib/nunchi/server";
import { apiHandler } from "@/lib/server/http";

export const GET = apiHandler((request) => getResult(request));
export const POST = apiHandler((request) => postVote(request));
