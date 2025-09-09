import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/lib/generated/prisma";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const groupId = searchParams.get("groupId");
    const userAddress = searchParams.get("userAddress");

    let whereClause: any = {};

    // Filter by groupId if provided
    if (groupId) {
      whereClause.groupId = groupId;
    }

    // Filter by userAddress if provided
    if (userAddress) {
      whereClause.userAddress = userAddress;
    }

    const transactions = await prisma.transactionHistory.findMany({
      where: whereClause,
      orderBy: {
        date: "desc",
      },
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json(
      { error: "Failed to fetch transactions" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, name, paidBy, type, groupId, userAddress } = body;

    // Validate required fields
    if (!amount || !name || !paidBy || !type || !groupId || !userAddress) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Create transaction
    const transaction = await prisma.transactionHistory.create({
      data: {
        id: crypto.randomUUID(),
        amount,
        name,
        paidBy,
        type,
        groupId,
        userAddress,
        date: new Date(),
      },
    });

    return NextResponse.json(transaction);
  } catch (error) {
    console.error("Error creating transaction:", error);
    return NextResponse.json(
      { error: "Failed to create transaction" },
      { status: 500 }
    );
  }
}
