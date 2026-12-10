import { resolveRoomCode } from "@/lib/anidachi-auth/room-code";

export async function POST(request: Request) {
  return resolveRoomCode(request);
}
