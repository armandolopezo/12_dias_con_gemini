export const MAX_NOMBRE_LENGTH = 80;
export const MAX_CIUDAD_LENGTH = 80;
export const MAX_CARTA_LENGTH = 500;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

type PlantillaSanta = (datos: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre}, muchas gracias por tu hermosa carta desde ${ciudad}. Hoy la leímos junto a la chimenea mientras los elfos terminaban de envolver los paquetes y Rodolfo ensayaba su ruta iluminando la nieve. Tu mensaje llenó el taller de alegría, y ya anoté a ${ciudad} en el mapa principal del trineo para la gran noche. ¡Sigue manteniendo viva la magia de la Navidad!`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre}, ¡qué alegría recibir tu carta enviada desde ${ciudad}! Agradezco de todo corazón tus palabras; incluso los elfos dejaron un momento sus martillos de juguetería para escucharla con una sonrisa. Rodolfo ya está lustrando su nariz roja y revisando los arneses del trineo para asegurarnos de volar puntual sobre ${ciudad}. ¡Te mando un abrazo enorme lleno de espíritu navideño!`,

  ({ nombre, ciudad }) =>
    `¡Saludos nevados desde el Polo Norte, ${nombre}! Gracias por tomarte el tiempo de escribirme desde ${ciudad} y compartir tus deseos con tanto cariño. Aquí los elfos ya guardaron tu carta en el archivo dorado del taller mientras preparamos el trineo con galletas de jengibre para el viaje. Rodolfo promete guiar la travesía con luz brillante rumbo a ${ciudad}. ¡Felices fiestas y dulces sueños!`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre}, tu carta desde ${ciudad} llegó volando directo a mi escritorio y quiero agradecerte por enviarla con tanta ilusión. Los elfos se pusieron muy contentos al leerla, y la Señora Claus preparó chocolate caliente para celebrar otra hermosa correspondencia del sur. Muy pronto alistaremos el trineo y, con Rodolfo al frente, pasaremos sobre los tejados de ${ciudad}.`,

  ({ nombre, ciudad }) =>
    `¡Ho, ho, ho! Qué maravilla saber de ti, ${nombre}, hasta aquí en el Polo Norte desde ${ciudad}. Muchas gracias por tu carta tan especial; cada línea nos recuerda por qué trabajamos con tanto entusiasmo todo el año. Los elfos están revisando la lista de deseos con esmero y el trineo ya brilla listo para despegar junto a Rodolfo rumbo a ${ciudad}. ¡Nunca dejes de creer en la magia!`,
];

/**
 * Genera la carta de respuesta de Santa Claus a partir de los datos del remitente.
 * Para integrar un modelo de IA en el futuro, basta con reemplazar la selección de plantilla
 * en esta función manteniendo la firma asíncrona y el retorno de texto.
 */
export async function generarRespuesta({
  nombre,
  ciudad,
  carta,
}: CartaInput): Promise<string> {
  const indice =
    (nombre.length + ciudad.length + carta.length + Math.floor(Math.random() * PLANTILLAS_SANTA.length)) %
    PLANTILLAS_SANTA.length;

  return PLANTILLAS_SANTA[indice]({ nombre, ciudad, carta });
}
