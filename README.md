# Santo Rosario — Interactivo 3D (Three.js + PWA)

Aplicación web moderna e interactiva en 3D para rezar el **Santo Rosario**, construida con **React 19, TypeScript, Vite, Tailwind CSS v4 y Three.js**.

## Características principales

- **Rosario 3D interactivo (Three.js)**: 5 decenas, medalla central, colgante inicial y crucifijo con materiales físicos PBR, iluminación progresiva de cuentas rezadas, raycasting para tocar cualquier cuenta y modos de cámara **Enfoque** y **Panorámica**.
- **Selector de Temas y Efectos 3D**:
  - **Clásico (Original)** por defecto en Oro y Zafiro.
  - **Camino de Emaús (Lucas 24)** con el **Sagrado Corazón de Jesús en llamas 3D** animado y cuentas ámbar de atardecer.
  - **Catedral Luminosa, Perla Mariana, Tierra Santa (Madera de Olivo), Cristal Amatista y Plata y Ónix** con silueta estilizada de la **Virgen María en trazos dorados 3D**, post-procesado `UnrealBloomPass` y física suave de péndulo.
- **Identidad de Caminantes de Emaús**: Rincón de Emaús interactivo con saludo pascual, oración de Lucas 24, 29, distintivo personalizable (**R3 Hombres · Parroquia Santo Tomás de Villanueva**) y tarjetas PNG compartibles para WhatsApp.
- **Música en segundo plano (YouTube IFrame API)**: orden personalizado de canciones iniciales + álbum completo, búfer inteligente anti-cortes, atenuación automática (*audio ducking*) durante la lectura de voz guiada y soporte para guardar enlaces propios de YouTube.
- **Mi Camino, Intenciones y Modo Familia / TV**: calendario mensual, racha diaria, recordatorio opcional, vela votiva 3D para intenciones, vibración háptica, gestos táctiles (*swipe*) y modo proyección con letras grandes.
- **PWA Instalable**: manifiesto, íconos y Service Worker para instalar como aplicación en móvil o escritorio y rezar sin conexión.

## Desarrollo local

```bash
npm install
npm run dev
```

## Compilación de producción

```bash
npm run build
```
