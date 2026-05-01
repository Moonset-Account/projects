import type { ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { prisma } from "~/utils/prisma.server";

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const type = formData.get("type") as string;
  const value = formData.get("value") as string;
  const reason = formData.get("reason") as string | null;

  if (!type || !value) {
    return json({ error: "缺少必要参数" }, { status: 400 });
  }

  try {
    await prisma.blacklist.create({
      data: {
        type,
        value,
        reason: reason || "手动添加",
      },
    });

    return json({ success: true });
  } catch (error) {
    console.error("添加黑名单失败:", error);
    return json({ error: "添加失败" }, { status: 500 });
  }
}
