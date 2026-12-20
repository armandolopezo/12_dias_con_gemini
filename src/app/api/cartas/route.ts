import { NextResponse } from "next/server";
import { obtenerCartasRecientes } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cartas = await obtenerCartasRecientes();
    return NextResponse.json({ cartas }, { status: 200 });
  } catch (error) {
    console.error("Error al listar cartas desde Firestore:", error);
    return NextResponse.json(
      { error: "No se pudieron consultar las cartas recientes en el taller." },
      { status: 502 },
    );
  }
}
