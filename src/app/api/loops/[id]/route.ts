import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sessionUser = await getSessionUser();

    const loop = await db.loop.findUnique({
      where: { id },
      include: {
        nodes: true,
        connections: true,
        author: { select: { username: true, avatarUrl: true } },
      },
    });

    if (!loop) {
      return NextResponse.json({ error: "Loop not found" }, { status: 404 });
    }

    if (loop.visibility === "PRIVATE" && (!sessionUser || loop.authorId !== sessionUser.id)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Format for React Flow
    const flowNodes = loop.nodes.map((n) => ({
      id: n.nodeId,
      type: n.type,
      position: { x: n.positionX, y: n.positionY },
      data: JSON.parse(n.data),
    }));

    const flowConnections = loop.connections.map((c) => ({
      id: c.id,
      source: c.sourceNodeId,
      target: c.targetNodeId,
      sourceHandle: c.sourceHandle || undefined,
      targetHandle: c.targetHandle || undefined,
    }));

    return NextResponse.json({
      ...loop,
      nodes: flowNodes,
      connections: flowConnections,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to query loop" }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const loop = await db.loop.findUnique({
      where: { id },
    });

    if (!loop) {
      return NextResponse.json({ error: "Loop not found" }, { status: 404 });
    }

    if (loop.authorId !== sessionUser.id && sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, visibility, nodes, connections } = body;

    // Transaction to replace loop structure safely
    await db.$transaction(async (tx) => {
      // Update basic fields
      await tx.loop.update({
        where: { id },
        data: {
          title: title !== undefined ? title : loop.title,
          description: description !== undefined ? description : loop.description,
          visibility: visibility !== undefined ? visibility : loop.visibility,
        },
      });

      if (nodes && Array.isArray(nodes)) {
        // Delete existing nodes
        await tx.loopNode.deleteMany({ where: { loopId: id } });
        // Insert new nodes
        for (const node of nodes) {
          await tx.loopNode.create({
            data: {
              loopId: id,
              nodeId: node.id,
              type: node.type,
              positionX: node.position.x,
              positionY: node.position.y,
              data: JSON.stringify(node.data || {}),
            },
          });
        }
      }

      if (connections && Array.isArray(connections)) {
        // Delete existing connections
        await tx.loopConnection.deleteMany({ where: { loopId: id } });
        // Insert new connections
        for (const conn of connections) {
          await tx.loopConnection.create({
            data: {
              loopId: id,
              sourceNodeId: conn.source,
              targetNodeId: conn.target,
              sourceHandle: conn.sourceHandle || "",
              targetHandle: conn.targetHandle || "",
            },
          });
        }
      }
    });

    return NextResponse.json({ success: true, message: "Loop updated successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update loop" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const loop = await db.loop.findUnique({
      where: { id },
    });

    if (!loop) {
      return NextResponse.json({ error: "Loop not found" }, { status: 404 });
    }

    if (loop.authorId !== sessionUser.id && sessionUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await db.loop.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Loop deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to delete loop" }, { status: 500 });
  }
}
