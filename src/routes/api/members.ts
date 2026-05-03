import { APIEvent, json } from "@solidjs/start/server";
import prisma from "~/lib/prisma";

export async function GET({ request }: APIEvent) {
  const url = new URL(request.url);
  const search = url.searchParams.get("search") || "";
  const consultantId = url.searchParams.get("consultantId") || "";
  const skinTag = url.searchParams.get("skinTag") || "";
  const sortBy = url.searchParams.get("sortBy") || "lastVisitDate";
  const sortOrder = url.searchParams.get("sortOrder") || "desc";

  try {
    const members = await prisma.member.findMany({
      where: {
        AND: [
          search ? {
            OR: [
              { name: { contains: search } },
              { phone: { contains: search } },
              { email: { contains: search } },
            ],
          } : {},
          consultantId ? { consultantId } : {},
          skinTag ? { skinTags: { contains: skinTag } } : {},
        ],
      },
      include: {
        consultant: true,
        treatmentPackages: true,
        careRecords: {
          orderBy: { date: "desc" },
          take: 1,
        },
        followUps: {
          where: { status: "pending" },
          orderBy: { scheduledAt: "asc" },
          take: 1,
        },
      },
      orderBy: {
        [sortBy]: sortOrder as "asc" | "desc",
      },
    });

    return json({ members });
  } catch (error) {
    console.error("Error fetching members:", error);
    return json({ error: "Failed to fetch members" }, { status: 500 });
  }
}
