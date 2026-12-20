import { randomUUID } from "node:crypto";
import { Firestore } from "@google-cloud/firestore";

export interface RegistroCarta {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  creadaEn: string;
}

const COLLECTION_CARTAS = "cartas";
const MAX_CARTAS_RECIENTES = 50;
const DEFAULT_PROJECT_ID = "gdp-event-rzvo5m";

const globalStore = globalThis as typeof globalThis & {
  __correspondenciaSantaFirestore?: Firestore;
};

function getFirestoreClient(): Firestore {
  if (!globalStore.__correspondenciaSantaFirestore) {
    globalStore.__correspondenciaSantaFirestore = new Firestore({
      projectId: process.env.GOOGLE_CLOUD_PROJECT || DEFAULT_PROJECT_ID,
    });
  }
  return globalStore.__correspondenciaSantaFirestore;
}

/**
 * Devuelve las cartas recientes almacenadas en Firestore,
 * ordenadas de la más reciente a la más antigua.
 */
export async function obtenerCartasRecientes(): Promise<RegistroCarta[]> {
  const db = getFirestoreClient();
  const snapshot = await db
    .collection(COLLECTION_CARTAS)
    .orderBy("creadaEn", "desc")
    .limit(MAX_CARTAS_RECIENTES)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: typeof data.id === "string" && data.id ? data.id : doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      carta: typeof data.carta === "string" ? data.carta : "",
      respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
      creadaEn:
        typeof data.creadaEn === "string"
          ? data.creadaEn
          : new Date(0).toISOString(),
    };
  });
}

/**
 * Guarda una nueva carta procesada en la colección "cartas" de Firestore.
 */
export async function guardarCarta(
  datos: Omit<RegistroCarta, "id" | "creadaEn">,
): Promise<RegistroCarta> {
  const registro: RegistroCarta = {
    id: randomUUID(),
    ...datos,
    creadaEn: new Date().toISOString(),
  };

  const db = getFirestoreClient();
  await db.collection(COLLECTION_CARTAS).doc(registro.id).set(registro);

  return registro;
}
