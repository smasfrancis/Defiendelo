# Cómo subir Evidence Review y la nueva portada a tu repo

> No pude leer el código fuente de `defiendelo/src` (GitHub bloquea la lectura automatizada más allá del README),
> así que estos archivos siguen la arquitectura que describe tu README (domain / ports / adapters / application / app)
> pero **no están probados contra tu código real**. Revisa los puntos marcados con ⚠️.

## Ramas y archivos

| Rama | Contenido | Copiar a |
| --- | --- | --- |
| `feature/evidence-review-core` | dominio, puerto, adaptadores demo y Claude, caso de uso, tests | `defiendelo/src/...` |
| `feature/evidence-review-ui` | ruta `/api/evidence-review` y `EvidenceReviewPanel` | `defiendelo/src/...` |
| `feature/landing-inicio` | nueva portada en `/inicio` | `defiendelo/src/...` |
| `docs/evidence-review` | documento de investigación | `docs/investigacion/` |

Cada carpeta `rama-N-...` ya tiene las rutas del repo: copia su contenido sobre la raíz de tu proyecto.

## Comandos (ejemplo con la rama 1)

```bash
git checkout main && git pull
git checkout -b feature/evidence-review-core
cp -r ../defiendelo-evidence-review/rama-1-evidence-review-core/* .
cd defiendelo && npm test && npm run lint && cd ..
git add . && git commit -m "feat: núcleo de Evidence Review (dominio, verificador, evaluador)"
git push -u origin feature/evidence-review-core
```

Repite con la 2 (debe ir después de la 1 o basada en ella), la 3 y la 4. Abre un Pull Request por rama.

## ⚠️ Puntos a revisar

1. **Alias `@/`**: los imports usan `@/domain/...`. Es el alias por defecto de Next.js; si tu `tsconfig.json` usa otro, ajústalos.
2. **Dependencias**: usa `zod` y `@anthropic-ai/sdk`, que ya están en tu stack. No hay paquetes nuevos.
3. **Modelo**: `claude-opus-5-5`, el mismo que indica tu README.
4. **Conexión con tu flujo**: pon el panel donde el docente revisa una entrega:
   ```tsx
   <EvidenceReviewPanel workText={entrega.texto} onPublish={(preguntas) => /* guardar con tu AssignmentStore */} />
   ```
   Las decisiones (aprobar / editar / rechazar) viven en el estado del panel hasta que `onPublish` las entrega. Persistirlas con tu `AssignmentStore` es el siguiente paso.
5. **Rutas de la portada**: los botones apuntan a `/docente` y `/entrar`. Cámbialas si tus rutas se llaman distinto.
6. **Portada**: está en `/inicio` para no pisar tu `page.tsx`, que hoy tiene el selector de tareas de ejemplo. Cuando la valides, mueve ese selector debajo del héroe o redirige `/` a `/inicio`.
7. **Tailwind 4**: la portada y el panel usan CSS Modules con tokens propios, así que no chocan con tus tokens.
