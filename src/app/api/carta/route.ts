import { NextRequest, NextResponse } from "next/server";
import {
  generarRespuesta,
  MAX_CARTA_LENGTH,
  MAX_CIUDAD_LENGTH,
  MAX_NOMBRE_LENGTH,
} from "@/lib/santa";
import { guardarCarta, obtenerCartasRecientes } from "@/lib/store";

export const dynamic = "force-dynamic";

type ValidacionCampo =
  | { ok: true; valor: string }
  | { ok: false; error: string };

function validarCampoTexto(
  raw: unknown,
  etiqueta: string,
  maxLength: number,
): ValidacionCampo {
  if (typeof raw !== "string") {
    return { ok: false, error: `El campo "${etiqueta}" es obligatorio.` };
  }

  const limpio = raw.trim();
  if (!limpio) {
    return { ok: false, error: `El campo "${etiqueta}" no puede estar vacío.` };
  }

  if (limpio.length > maxLength) {
    return {
      ok: false,
      error: `El campo "${etiqueta}" no puede superar los ${maxLength} caracteres.`,
    };
  }

  return { ok: true, valor: limpio };
}

export async function GET() {
  return NextResponse.json(
    { cartas: obtenerCartasRecientes() },
    { status: 200 },
  );
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "El cuerpo de la petición debe ser un objeto JSON." },
        { status: 400 },
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "No se pudo interpretar el JSON enviado." },
      { status: 400 },
    );
  }

  const nombreVal = validarCampoTexto(body.nombre, "Tu nombre", MAX_NOMBRE_LENGTH);
  if (!nombreVal.ok) {
    return NextResponse.json({ error: nombreVal.error }, { status: 400 });
  }

  const ciudadVal = validarCampoTexto(body.ciudad, "Tu ciudad", MAX_CIUDAD_LENGTH);
  if (!ciudadVal.ok) {
    return NextResponse.json({ error: ciudadVal.error }, { status: 400 });
  }

  const cartaVal = validarCampoTexto(
    body.carta,
    "Tu carta para Santa",
    MAX_CARTA_LENGTH,
  );
  if (!cartaVal.ok) {
    return NextResponse.json({ error: cartaVal.error }, { status: 400 });
  }

  const respuesta = await generarRespuesta({
    nombre: nombreVal.valor,
    ciudad: ciudadVal.valor,
    carta: cartaVal.valor,
  });

  const registro = guardarCarta({
    nombre: nombreVal.valor,
    ciudad: ciudadVal.valor,
    carta: cartaVal.valor,
    respuesta,
  });

  return NextResponse.json({ carta: registro }, { status: 201 });
}
