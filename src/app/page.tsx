"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { SnowfallCanvas } from "@/components/SnowfallCanvas";
import type { RegistroCarta } from "@/lib/store";

const MAX_CARTA = 500;

interface SugerenciaRapida {
  etiqueta: string;
  texto: string;
}

const SUGERENCIAS_RAPIDAS: SugerenciaRapida[] = [
  {
    etiqueta: "Paz y unión familiar",
    texto:
      "Querido Santa, este año quiero agradecer por mi familia y pedir salud, alegría y momentos juntos alrededor del árbol.",
  },
  {
    etiqueta: "Un deseo especial",
    texto:
      "Hola Santa, me he esforzado mucho este año y me haría mucha ilusión recibir un libro de aventuras o un juego para compartir en casa.",
  },
  {
    etiqueta: "Saludo a Rodolfo y los elfos",
    texto:
      "Querido Santa, les envío un abrazo enorme a ti, a los elfos y a Rodolfo. ¡Dejaré galletas y leche junto a la ventana!",
  },
  {
    etiqueta: "Magia para mi ciudad",
    texto:
      "Querido Santa, deseo que esta Navidad llegue llena de esperanza, sonrisas y luces bonitas a todos los hogares de mi ciudad.",
  },
];

type PestanaBuzon = "postal" | "recientes";

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "Hoy";
  }
}

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [pestana, setPestana] = useState<PestanaBuzon>("postal");
  const [postalActiva, setPostalActiva] = useState<RegistroCarta | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<RegistroCarta[]>([]);

  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [errorForm, setErrorForm] = useState<string | null>(null);

  const cargarCartasRecientes = useCallback(async () => {
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: RegistroCarta[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso al cargar historial inicial; el usuario puede reintentar cambiando de pestaña.
    } finally {
      setCargandoRecientes(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;
    fetch("/api/cartas", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: RegistroCarta[] };
        if (activo && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      })
      .catch(() => {
        // Silencioso al cargar historial inicial; el usuario puede reintentar cambiando de pestaña.
      })
      .finally(() => {
        if (activo) {
          setCargandoRecientes(false);
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  const handleSeleccionarSugerencia = (texto: string) => {
    setCarta(texto.slice(0, MAX_CARTA));
    if (errorForm) setErrorForm(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorForm(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setErrorForm("Por favor completa tu nombre, tu ciudad y tu carta para Santa.");
      return;
    }

    if (cartaLimpia.length > MAX_CARTA) {
      setErrorForm(`Tu carta no puede superar los ${MAX_CARTA} caracteres.`);
      return;
    }

    setEnviando(true);
    setPestana("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: RegistroCarta;
        error?: string;
      };

      if (!res.ok || !data.respuesta) {
        setErrorForm(
          data.error ?? "No se pudo entregar tu carta en este momento. Intenta nuevamente.",
        );
        return;
      }

      const postalNueva: RegistroCarta = data.carta
        ? { ...data.carta, respuesta: data.respuesta }
        : {
            id: crypto.randomUUID(),
            nombre: nombreLimpio,
            ciudad: ciudadLimpia,
            carta: cartaLimpia,
            respuesta: data.respuesta,
            creadaEn: new Date().toISOString(),
          };

      setPostalActiva(postalNueva);
      setCartasRecientes((prev) => [
        postalNueva,
        ...prev.filter((item) => item.id !== postalNueva.id),
      ]);
      setCarta("");
    } catch {
      setErrorForm("Ocurrió un problema de conexión con el Polo Norte. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  };

  const abrirPostalDesdeHistorial = (item: RegistroCarta) => {
    setPostalActiva(item);
    setPestana("postal");
  };

  const caracteresUsados = carta.length;
  const cercaDelLimite = caracteresUsados >= 450;

  return (
    <div className="relative min-h-screen px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <SnowfallCanvas />
      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Encabezado festivo */}
        <header className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#c59532] bg-[#faf1dc] px-4 py-1.5 text-xs font-bold tracking-wider text-[#7a1320] uppercase shadow-xs">
            <span aria-hidden="true" className="text-[#133d2b]">
              ★
            </span>
            Servicio Postal Ártico · Polo Norte
            <span aria-hidden="true" className="text-[#735112]">
              ★
            </span>
          </div>
          <h1 className="font-editorial text-3xl font-bold tracking-tight text-[#221812] sm:text-4xl lg:text-5xl">
            La Correspondencia de Santa
          </h1>
          <div
            aria-hidden="true"
            className="mx-auto mt-3 h-0.5 w-32 rounded-full bg-gradient-to-r from-[#7a1320] via-[#c59532] to-[#133d2b]"
          />
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#4e3d31] sm:text-base">
            Envía tu carta directo al taller de Santa Claus y recibe una postal
            navideña sellada por los elfos.
          </p>
        </header>

        {/* Diseño principal en dos paneles */}
        <main className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Panel Izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="vintage-paper rounded-2xl border-2 border-[#c59532]/65 p-5 sm:p-7 lg:col-span-5"
          >
            <div className="mb-5 flex items-center justify-between border-b border-[#c59532]/40 pb-4">
              <div>
                <h2
                  id="titulo-formulario"
                  className="font-editorial text-xl font-bold text-[#221812] sm:text-2xl"
                >
                  Escribe tu carta
                </h2>
                <p className="mt-0.5 text-xs text-[#4e3d31] sm:text-sm">
                  Todos los campos son necesarios para el envío postal.
                </p>
              </div>
              <div
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#c59532]/70 bg-[#7a1320] text-[#f9e5aa] shadow-xs"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-semibold text-[#221812]"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  maxLength={80}
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (errorForm) setErrorForm(null);
                  }}
                  placeholder="Ej. Sofía Martínez"
                  className="w-full rounded-xl border border-[#bfa270] bg-[#fffcf5] px-3.5 py-2.5 text-sm text-[#221812] placeholder-[#786352] transition focus:border-[#7a1320] focus:ring-2 focus:ring-[#c59532]/35 focus:outline-none sm:text-base"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-semibold text-[#221812]"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  required
                  maxLength={80}
                  value={ciudad}
                  onChange={(e) => {
                    setCiudad(e.target.value);
                    if (errorForm) setErrorForm(null);
                  }}
                  placeholder="Ej. Guadalajara"
                  className="w-full rounded-xl border border-[#bfa270] bg-[#fffcf5] px-3.5 py-2.5 text-sm text-[#221812] placeholder-[#786352] transition focus:border-[#7a1320] focus:ring-2 focus:ring-[#c59532]/35 focus:outline-none sm:text-base"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#221812]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-semibold ${
                      cercaDelLimite ? "text-[#7a1320]" : "text-[#4e3d31]"
                    }`}
                  >
                    {caracteresUsados}/{MAX_CARTA}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  required
                  rows={5}
                  maxLength={MAX_CARTA}
                  value={carta}
                  onChange={(e) => {
                    setCarta(e.target.value);
                    if (errorForm) setErrorForm(null);
                  }}
                  placeholder="Cuéntale a Santa cómo ha sido tu año, tus deseos navideños o un saludo para Rodolfo y los elfos..."
                  className="w-full resize-y rounded-xl border border-[#bfa270] bg-[#fffcf5] px-3.5 py-2.5 text-sm leading-relaxed text-[#221812] placeholder-[#786352] transition focus:border-[#7a1320] focus:ring-2 focus:ring-[#c59532]/35 focus:outline-none sm:text-base"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-bold tracking-wide text-[#735112] uppercase">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sug) => (
                    <button
                      key={sug.etiqueta}
                      type="button"
                      onClick={() => handleSeleccionarSugerencia(sug.texto)}
                      className="cursor-pointer rounded-full border border-[#133d2b]/35 bg-[#133d2b]/10 px-3 py-1.5 text-xs font-semibold text-[#133d2b] transition hover:border-[#c59532] hover:bg-[#133d2b] hover:text-[#faf1dc] focus-visible:ring-2 focus-visible:ring-[#133d2b] focus-visible:outline-none"
                    >
                      + {sug.etiqueta}
                    </button>
                  ))}
                </div>
              </div>

              {errorForm && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#7a1320]/40 bg-[#7a1320]/10 px-3.5 py-2.5 text-sm font-semibold text-[#5c0d17]"
                >
                  {errorForm}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#c59532]/75 bg-[#7a1320] px-5 py-3 text-sm font-bold text-[#fff9ee] shadow-sm transition hover:bg-[#5c0d17] focus-visible:ring-2 focus-visible:ring-[#c59532] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf1dc] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
              >
                {enviando ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 animate-spin rounded-full border-2 border-[#fff9ee]/30 border-t-[#f9e5aa]"
                    />
                    Los elfos están entregando tu carta...
                  </>
                ) : (
                  <>
                    <span aria-hidden="true" className="text-[#f9e5aa]">
                      ✉
                    </span>
                    Enviar carta al Polo Norte
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Panel Derecho: Buzón Postal Navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="vintage-paper overflow-hidden rounded-2xl border-2 border-[#c59532]/65 lg:col-span-7"
          >
            {/* Cabecera del buzón con pestañas */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#c59532]/60 bg-[#133d2b] px-4 py-3.5 text-[#faf1dc] sm:px-6">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#c59532]/70 bg-[#7a1320] text-sm text-[#f9e5aa]"
                >
                  ✦
                </span>
                <h2 className="font-editorial text-lg font-bold text-[#faf1dc] sm:text-xl">
                  Buzón Postal Navideño
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Vistas del buzón"
                className="flex gap-1.5 rounded-xl border border-[#c59532]/40 bg-[#0d2c1f] p-1"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={pestana === "postal"}
                  onClick={() => setPestana("postal")}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    pestana === "postal"
                      ? "border border-[#c59532]/65 bg-[#7a1320] text-[#fff9ee] shadow-xs"
                      : "text-[#f2e4c7] hover:bg-white/10"
                  }`}
                >
                  Postal de Santa
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={pestana === "recientes"}
                  onClick={() => {
                    setPestana("recientes");
                    void cargarCartasRecientes();
                  }}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    pestana === "recientes"
                      ? "bg-[#c59532] text-[#1d140d] shadow-xs"
                      : "text-[#f2e4c7] hover:bg-white/10"
                  }`}
                >
                  <span>Cartas recientes</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                      pestana === "recientes"
                        ? "bg-[#1d140d]/15 text-[#1d140d]"
                        : "bg-[#c59532]/25 text-[#f9e5aa]"
                    }`}
                  >
                    {cartasRecientes.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Contenido de las pestañas */}
            <div className="p-5 sm:p-7">
              {enviando ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#c59532] bg-[#f3e4c3]/65 p-6 text-center"
                >
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#c59532]/70 bg-[#7a1320] text-[#f9e5aa]">
                    <svg
                      className="h-8 w-8 animate-bounce"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.8}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                      />
                    </svg>
                  </div>
                  <p className="font-editorial text-xl font-bold text-[#7a1320]">
                    Los elfos están entregando tu carta...
                  </p>
                  <p className="mt-2 max-w-sm text-sm text-[#4e3d31]">
                    Rodolfo ilumina el camino hacia el escritorio de Santa para
                    sellar tu respuesta.
                  </p>
                </div>
              ) : pestana === "postal" ? (
                postalActiva ? (
                  <div className="postcard-stamp-border">
                    <article className="overflow-hidden border border-[#b98d3c]/80 bg-[#fcf5e3]">
                      {/* Borde superior tipo correo aéreo */}
                      <div className="airmail-stripe h-2.5 w-full" />

                      <div className="p-5 sm:p-7">
                        {/* Cabecera de la postal */}
                        <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-[#c59532]/45 pb-5">
                          <div>
                            <p className="text-[11px] font-bold tracking-[0.2em] text-[#133d2b] uppercase">
                              Tarjeta Postal · Correo Aéreo del Ártico
                            </p>
                            <h3 className="font-editorial mt-1.5 text-2xl font-bold text-[#221812]">
                              Para {postalActiva.nombre}
                            </h3>
                            <p className="text-sm font-medium text-[#4e3d31]">
                              Destino: {postalActiva.ciudad} · {formatearFecha(postalActiva.creadaEn)}
                            </p>
                          </div>

                          {/* Matasellos circular + sello postal dentado */}
                          <div className="flex items-center gap-2.5">
                            <div
                              aria-hidden="true"
                              className="hidden h-16 w-16 -rotate-6 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#7a1320]/60 bg-[#fcf5e3]/70 text-center text-[8px] font-bold leading-tight tracking-wider text-[#7a1320] sm:flex"
                            >
                              <span>POLO NORTE</span>
                              <span className="my-0.5 h-px w-8 bg-[#7a1320]/45" />
                              <span>25 DIC</span>
                            </div>
                            <div className="mini-stamp-border">
                              <div className="flex h-16 w-14 flex-col items-center justify-center border border-[#c59532] bg-[#7a1320] p-1 text-center">
                                <span aria-hidden="true" className="text-lg text-[#f9e5aa]">
                                  ❄
                                </span>
                                <span className="mt-0.5 text-[8px] font-bold tracking-wider text-[#fff9ee] uppercase">
                                  POLO NORTE
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Cuerpo manuscrito sobre líneas de postal */}
                        <div className="space-y-4">
                          <p className="font-handwriting postcard-ruled whitespace-pre-line pb-1 text-xl leading-[32px] text-[#221812] sm:text-[23px]">
                            {postalActiva.respuesta}
                          </p>

                          <div className="rounded-lg border border-dashed border-[#c59532]/65 bg-[#efe0bf]/65 p-3.5 text-xs text-[#3c2e24] sm:text-sm">
                            <span className="font-bold text-[#221812]">Tu carta original: </span>
                            “{postalActiva.carta}”
                          </div>
                        </div>

                        {/* Firma manuscrita y sello inferior */}
                        <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-[#c59532]/45 pt-4">
                          <div>
                            <p className="font-signature text-2xl font-bold text-[#7a1320] sm:text-3xl">
                              Santa Claus, Polo Norte
                            </p>
                            <p className="mt-0.5 text-xs text-[#4e3d31]">
                              Taller Central del Ártico · Con los elfos y Rodolfo
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c59532]/65 bg-[#133d2b] px-3 py-1 text-xs font-semibold text-[#faf1dc]">
                            ✓ Sellada y entregada
                          </span>
                        </div>
                      </div>

                      <div className="airmail-stripe h-2.5 w-full" />
                    </article>
                  </div>
                ) : (
                  <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border border-dashed border-[#c59532]/75 bg-[#f3e4c3]/55 p-6 text-center">
                    <div
                      aria-hidden="true"
                      className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#c59532]/70 bg-[#133d2b] text-2xl text-[#f9e5aa]"
                    >
                      ✉
                    </div>
                    <h3 className="font-editorial text-xl font-bold text-[#221812]">
                      Tu postal aparecerá aquí
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4e3d31]">
                      Completa el formulario de la izquierda con tu nombre, tu
                      ciudad y tu carta para Santa. En cuanto la envíes, los elfos
                      traerán tu postal de respuesta.
                    </p>
                  </div>
                )
              ) : (
                /* Pestaña: Cartas recientes */
                <div className="min-h-[340px]">
                  {cargandoRecientes ? (
                    <p className="py-12 text-center text-sm text-[#4e3d31]">
                      Abriendo el archivo postal del taller...
                    </p>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-[#c59532]/75 bg-[#f3e4c3]/55 p-6 text-center">
                      <p className="font-editorial text-lg font-bold text-[#221812]">
                        Aún no hay cartas en el buzón
                      </p>
                      <p className="mt-1.5 max-w-sm text-sm text-[#4e3d31]">
                        Sé la primera persona en enviar una carta al Polo Norte hoy.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {cartasRecientes.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl border border-[#c59532]/55 bg-[#fcf5e3] p-4 transition hover:border-[#7a1320]/60"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-editorial text-base font-bold text-[#221812]">
                                {item.nombre}{" "}
                                <span className="font-sans text-xs font-semibold text-[#133d2b]">
                                  · {item.ciudad}
                                </span>
                              </p>
                              <p className="text-xs text-[#4e3d31]">
                                {formatearFecha(item.creadaEn)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => abrirPostalDesdeHistorial(item)}
                              className="cursor-pointer rounded-lg border border-[#7a1320]/45 bg-[#7a1320]/10 px-3 py-1 text-xs font-semibold text-[#7a1320] transition hover:bg-[#7a1320] hover:text-[#fff9ee]"
                            >
                              Ver postal
                            </button>
                          </div>
                          <p className="mt-2.5 line-clamp-2 text-sm text-[#3c2e24]">
                            “{item.carta}”
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
