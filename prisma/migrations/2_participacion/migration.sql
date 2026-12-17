-- CreateTable
CREATE TABLE "Respuesta" (
    "id" SERIAL NOT NULL,
    "clase" TEXT NOT NULL DEFAULT 'concurso-jtp-2026',
    "actividad" TEXT NOT NULL,
    "participante" TEXT NOT NULL,
    "autor" TEXT NOT NULL,
    "valor" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Respuesta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EstadoClase" (
    "clase" TEXT NOT NULL,
    "actividad" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EstadoClase_pkey" PRIMARY KEY ("clase")
);

-- CreateIndex
CREATE UNIQUE INDEX "Respuesta_clase_actividad_participante_key" ON "Respuesta"("clase", "actividad", "participante");
