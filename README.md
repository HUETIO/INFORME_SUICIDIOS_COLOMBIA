# Informe sobre conducta suicida en Colombia

Sitio estático en React, TypeScript y Vite. No utiliza backend, API propia ni base de datos.

## Desarrollo local

```bash
npm ci
npm run dev
```

## Build de producción

```bash
npm run build
npm run preview
```

El build se genera en `dist/`. El workflow de GitHub Actions publica automáticamente ese directorio en GitHub Pages al hacer push a `main`.

## Publicación

El proyecto usa la ruta base `/INFORME_SUICIDIOS_COLOMBIA/`, correspondiente a GitHub Pages para este repositorio. La publicación puede tardar unos minutos después de un push.
