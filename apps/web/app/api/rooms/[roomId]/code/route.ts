import { issueRoomCode } from "@/lib/anidachi-auth/room-code";

export async function POST(request: Request, context: { params: Promise<{ roomId: string }> }) {
  return issueRoomCode(request, (await context.params).roomId);
}
