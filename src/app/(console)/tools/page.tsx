import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ToolsClient } from "@/components/ToolsClient";
import type { ToolDTO } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ToolsPage() {
  const session = await auth();
  if (!session) return null;

  const tools = await prisma.tool.findMany({ orderBy: { name: "asc" }, include: { agentTools: true } });

  const toolDTOs: ToolDTO[] = tools.map((t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    description: t.description,
    agentCount: t.agentTools.length,
  }));

  return <ToolsClient tools={toolDTOs} />;
}
