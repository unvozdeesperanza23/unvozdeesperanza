# Una Voz de Esperanza — Panel de Gestión

App interna para gestionar el plan evangelístico ADOSE 2026–2027: fechas, presupuesto, eventos, invitados, programa y publicidad. Módulo actual: **Fechas**.

## Stack

Next.js 15 (App Router) + Tailwind + Supabase (Postgres + tabla de PINs de acceso), desplegado en Vercel.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # completar con las credenciales de Supabase
npm run dev
```

## Acceso

Login por PIN de 6 dígitos (tabla `access_pins` en Supabase). Los PINs se administran directamente en Supabase por ahora.

## Módulos

- [x] Fechas — línea de tiempo del proyecto (tabla `hitos`)
- [ ] Presupuesto
- [ ] Eventos
- [ ] Invitados
- [ ] Programa
- [ ] Publicidad
