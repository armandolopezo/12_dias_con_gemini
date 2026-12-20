import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  construirPromptCarta,
  MAX_CARTA_LENGTH,
  MAX_CIUDAD_LENGTH,
  MAX_NOMBRE_LENGTH,
  SANTA_SYSTEM_INSTRUCTION,
} from "@/lib/santa";
import { guardarCarta } from "@/lib/store";

export { GET } from "../cartas/route";

export const dynamic = "force-dynamic";

const GEMINI_MODEL = "gemini-3.8-flash";
const VERTEX_PROJECT = "gdp-event-rzvo5m";
const VERTEX_LOCATION = "global";

const ai = new GoogleGenAI({
  vertexai: true,
  project: VERTEX_PROJECT,
  location: VERTEX_LOCATION,
});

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

  let respuesta = "";
  try {
    const result = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: construirPromptCarta({
        nombre: nombreVal.valor,
        ciudad: ciudadVal.valor,
        carta: cartaVal.valor,
      }),
      config: {
        systemInstruction: SANTA_SYSTEM_INSTRUCTION,
        temperature: 0.85,
      },
    });
    respuesta = result.text?.trim() ?? "";
  } catch (error) {
    console.error("Error al generar la respuesta de Santa con Vertex AI:", error);
    return NextResponse.json(
      {
        error:
          "Los elfos tuvieron un problema comunicándose con el taller de Santa. Intenta de nuevo en unos instantes.",
      },
      { status: 502 },
    );
  }

  if (!respuesta) {
    return NextResponse.json(
      {
        error:
          "Santa no pudo redactar la postal en este momento. Intenta enviar tu carta nuevamente.",
      },
      { status: 502 },
    );
  }

  try {
    const registro = await guardarCarta({
      nombre: nombreVal.valor,
      ciudad: ciudadVal.valor,
      carta: cartaVal.valor,
      respuesta,
    });

    return NextResponse.json({ respuesta, carta: registro }, { status: 201 });
  } catch (error) {
    console.error("Error al guardar la carta en Firestore:", error);
    return NextResponse.json(
      {
        error:
          "Santa redactó su respuesta, pero no pudo guardarse en el buzón del Polo Norte. Intenta de nuevo.",
      },
      { status: 502 },
    );
  }
}
