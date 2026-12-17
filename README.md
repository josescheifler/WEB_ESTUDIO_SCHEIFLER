# Estudio Scheifler & Asoc. — sitio web

Next.js 16 (App Router) + Tailwind CSS 3 + Prisma (PostgreSQL). Desplegado en Vercel.

## Variables de entorno

| Variable            | Para qué                                                                  |
| ------------------- | ------------------------------------------------------------------------- |
| `DATABASE_URL`      | Conexión a PostgreSQL (notas de prensa).                                  |
| `ADMIN_PASSWORD`    | Clave del panel `/admin`. Usar una larga (16+ caracteres).                |

## Deploy en Vercel

1. En [vercel.com](https://vercel.com) → **Add New… → Project** → importar el repo `josescheifler/WEB_ESTUDIO_SCHEIFLER`.
2. Vercel detecta Next.js solo. No tocar los comandos: el `build` ya corre `prisma generate`.
3. En **Settings → Environment Variables** cargar las variables de la tabla de arriba (las mismas que había en Netlify), para *Production* y *Preview*.
4. **Deploy.** Cada push a `main` publica; cada rama/PR genera un link de vista previa.
5. **Dominio:** en **Settings → Domains** agregar `estudioscheifler.com.ar` y `www.estudioscheifler.com.ar`, y cambiar los DNS donde esté registrado el dominio según lo que indique Vercel (registro `A` a `76.76.21.21` para el raíz y `CNAME` a `cname.vercel-dns.com` para `www`, o los valores que muestre el panel).
6. Cuando el sitio ande en Vercel, borrar el sitio de Netlify para que no queden dos publicados.

> La base de datos PostgreSQL no cambia: se usa la misma `DATABASE_URL`. Si el proveedor da una URL con *pooling* (por ejemplo, la de puerto 6543 en Supabase o la `-pooler` en Neon), conviene usar esa en serverless.

## Desarrollo

```bash
npm install
npm run dev
```

## Base de datos

Las migraciones están en `prisma/migrations` (PostgreSQL).

- **Base nueva:** `npx prisma migrate deploy`
- **Base que ya existe en producción** (creada antes con `db push`): marcar la migración inicial como aplicada, una sola vez:

```bash
npx prisma migrate resolve --applied 0_init
```

## Estructura

- `app/page.tsx` — inicio
- `app/prensa` — sala de prensa y notas (`/prensa/[id]`)
- `app/admin` — editor de notas (protegido con `ADMIN_PASSWORD`, con límite de intentos)
- `app/clase-publica` — ruta oculta (sin enlaces, `noindex`) para la clase pública del concurso JTP: registro de asistencia por QR (`/clase-publica/registro`) y presentador de diapositivas con vista del orador. El panel usa la misma `ADMIN_PASSWORD` que `/admin`. Necesita la tabla de la migración `1_asistentes`: en producción (Neon, proyecto `estudio-scheifler`) se creó a mano con ese mismo SQL el 16/12/2026, porque la base viene de `db push` y no tiene `_prisma_migrations`. Lo mismo con `2_participacion` (respuestas desde los celulares: `/clase-publica/sala`). Si algún día se adoptan migraciones allí, marcar `0_init`, `1_asistentes` y `2_participacion` como aplicadas con `prisma migrate resolve --applied`.
- `lib/site.ts` — datos de contacto (WhatsApp, email, agenda) en un solo lugar
- `tailwind.config.mjs` — paleta de marca, tipografías y animaciones
