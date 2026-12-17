-- CreateTable
CREATE TABLE "Asistente" (
    "id" SERIAL NOT NULL,
    "clase" TEXT NOT NULL DEFAULT 'concurso-jtp-2026',
    "nombre" TEXT NOT NULL,
    "rol" TEXT,
    "origen" TEXT NOT NULL DEFAULT 'qr',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Asistente_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Asistente_clase_createdAt_idx" ON "Asistente"("clase", "createdAt");
