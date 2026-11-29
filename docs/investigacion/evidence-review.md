# Defiéndelo Evidence Review

**Evidence-Based Question Generation and Evaluation**

Extensión de IA generativa para Defiéndelo que mejora la calidad y confiabilidad de las preguntas de defensa mediante generación fundamentada, verificación de evidencias y evaluación multicriterio con supervisión docente.

## Pregunta de investigación

¿En qué medida la vinculación explícita de evidencias y la evaluación multicriterio mejoran la calidad de las preguntas de defensa generadas por modelos de lenguaje?

## Hipótesis de trabajo

Incorporar trazabilidad de evidencias y evaluación multicriterio podría reducir las preguntas genéricas o insuficientemente fundamentadas frente al flujo original de generación.

## Componentes

| Componente | Qué hace | Quién decide |
| --- | --- | --- |
| Generador | Crea preguntas con competencia, razonamiento esperado y fragmentos que las justifican. | Modelo |
| Verificador técnico | Comprueba que el fragmento existe y que la cita aparece en él. | Código |
| Verificador semántico | Juzga si el fragmento respalda la pregunta (respalda / parcial / no respalda). | Modelo, con revisión docente |
| Evaluador de calidad | Rúbrica de 5 criterios (1 a 4) sobre la pregunta. | Modelo, corregido por el docente |
| Panel docente | Aprobar, editar o rechazar cada pregunta antes de publicarla. | Docente |

La rúbrica **evalúa a la IA** (¿qué tan buena es la pregunta?). No sustituye los criterios con los que Defiéndelo evalúa el trabajo del alumno.

## Rúbrica de calidad de preguntas

| Criterio | Pregunta que responde |
| --- | --- |
| Relevancia | ¿Evalúa la competencia propuesta? |
| Fundamentación | ¿Está respaldada por el contenido del trabajo? |
| Claridad | ¿Es comprensible? |
| Profundidad | ¿Exige explicar, analizar o justificar? |
| Verificabilidad | ¿Evita asumir hechos que no están en el trabajo? |

## Diseño del piloto

- **Condición A:** generador original de Defiéndelo. **Condición B:** generador con Evidence Review.
- Mismos 12 trabajos sintéticos y misma rúbrica humana en ambas condiciones.
- Evaluadores a ciegas: no saben qué versión generó cada pregunta.
- Métricas: puntaje medio por criterio, % de preguntas con referencia inexistente o no coincidente, % de preguntas rechazadas por el docente.
- Fiabilidad del evaluador automático: acuerdo exacto, acuerdo ±1 y error medio absoluto frente a la corrección docente (`evaluatorAgreement` en `domain/evidence-review.ts`).

## Limitaciones

- Con 12 trabajos y dos evaluadores los resultados son **exploratorios**, no generalizables.
- El verificador técnico comprueba existencia y coincidencia textual, no comprensión.
- La relación semántica la juzga un modelo y puede fallar; por eso el docente tiene la última palabra.

## Fuera del alcance del MVP

Búsqueda vectorial avanzada, comparación de múltiples LLM y analítica de aprendizaje a largo plazo.
