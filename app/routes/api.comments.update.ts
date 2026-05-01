import type { ActionFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { prisma } from "~/utils/prisma.server";
import { CommentStatus } from "@prisma/client";

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const commentId = formData.get("commentId") as string;
  const status = formData.get("status") as string;
  const action = formData.get("action") as string;

  if (!commentId) {
    return json({ error: "缺少评论ID" }, { status: 400 });
  }

  try {
    if (action === "hide") {
      await prisma.comment.update({
        where: { id: commentId },
        data: { status: CommentStatus.HIDDEN },
      });
    } else if (status) {
      const newStatus = status as CommentStatus;
      if (!Object.values(CommentStatus).includes(newStatus)) {
        return json({ error: "无效的状态值" }, { status: 400 });
      }
      await prisma.comment.update({
        where: { id: commentId },
        data: { status: newStatus },
      });
    }

    return json({ success: true });
  } catch (error) {
    console.error("更新评论失败:", error);
    return json({ error: "更新失败" }, { status: 500 });
  }
}
