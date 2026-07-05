import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const personal = searchParams.get("personal") === "true";
    const sessionUser = await getSessionUser();

    const where: any = {};
    if (personal) {
      if (!sessionUser) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      where.authorId = sessionUser.id;
    } else {
      where.visibility = "PUBLIC";
    }

    const loops = await db.loop.findMany({
      where,
      include: {
        author: {
          select: { username: true, avatarUrl: true },
        },
        likes: true,
        ratings: true,
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json(loops);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch loops" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, visibility, nodes, connections } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    // Create loop
    const loop = await db.loop.create({
      data: {
        title,
        description: description || "",
        visibility: visibility || "PUBLIC",
        authorId: sessionUser.id,
      },
    });

    // Create nodes
    if (nodes && Array.isArray(nodes)) {
      for (const node of nodes) {
        await db.loopNode.create({
          data: {
            loopId: loop.id,
            nodeId: node.id,
            type: node.type,
            positionX: node.position.x,
            positionY: node.position.y,
            data: JSON.stringify(node.data || {}),
          },
        });
      }
    }

    // Create connections
    if (connections && Array.isArray(connections)) {
      for (const conn of connections) {
        await db.loopConnection.create({
          data: {
            loopId: loop.id,
            sourceNodeId: conn.source,
            targetNodeId: conn.target,
            sourceHandle: conn.sourceHandle || "",
            targetHandle: conn.targetHandle || "",
          },
        });
      }
    }

    await db.activityLog.create({
      data: {
        userId: sessionUser.id,
        action: "CREATE_LOOP",
        details: `Created Loop Workflow: ${title}`,
      },
    });

    return NextResponse.json(loop);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Server Error" }, { status: 500 });
  }
}
