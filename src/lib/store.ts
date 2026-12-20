import { randomUUID } from "node:crypto";

export interface RegistroCarta {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: string;
  creadaEn: string;
}

const MAX_CARTAS_EN_MEMORIA = 50;

const globalStore = globalThis as typeof globalThis & {
  __correspondenciaSantaCartas?: RegistroCarta[];
};

function getCartasRef(): RegistroCarta[] {
  if (!globalStore.__correspondenciaSantaCartas) {
    globalStore.__correspondenciaSantaCartas = [];
  }
  return globalStore.__correspondenciaSantaCartas;
}

/**
 * Devuelve una copia de las cartas recientes almacenadas en memoria,
 * ordenadas de la más reciente a la más antigua.
 */
export function obtenerCartasRecientes(): RegistroCarta[] {
  return [...getCartasRef()];
}

/**
 * Guarda una nueva carta procesada en la lista en memoria del servidor.
 */
export function guardarCarta(
  datos: Omit<RegistroCarta, "id" | "creadaEn">,
): RegistroCarta {
  const registro: RegistroCarta = {
    id: randomUUID(),
    ...datos,
    creadaEn: new Date().toISOString(),
  };

  const cartas = getCartasRef();
  cartas.unshift(registro);
  if (cartas.length > MAX_CARTAS_EN_MEMORIA) {
    cartas.length = MAX_CARTAS_EN_MEMORIA;
  }

  return registro;
}
