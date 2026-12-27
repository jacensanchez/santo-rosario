import { EmausProfile, MysterySet } from '../types/rosary';

interface ShareCardOptions {
  mysterySet: MysterySet;
  completedCount: number;
  streakDays: number;
  emausProfile: EmausProfile;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';

  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Generates a high-resolution (1080x1350) luminous WhatsApp / Social shareable card PNG
 * celebrating the completed Holy Rosary with Emaús community identity.
 */
export async function generateRosaryShareCardBlob(options: ShareCardOptions): Promise<Blob> {
  const { mysterySet, completedCount, streakDays, emausProfile } = options;
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // 1. Deep nocturnal cathedral gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, mysterySet.palette.backgroundTop);
  bg.addColorStop(0.55, '#0b1026');
  bg.addColorStop(1, mysterySet.palette.backgroundBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Soft celestial glow halos
  const aura1 = ctx.createRadialGradient(W * 0.5, H * 0.34, 20, W * 0.5, H * 0.34, 480);
  aura1.addColorStop(0, `${mysterySet.palette.primaryHex}55`);
  aura1.addColorStop(0.55, `${mysterySet.palette.accentHex}18`);
  aura1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura1;
  ctx.fillRect(0, 0, W, H);

  // Subtle starfield motes
  for (let i = 0; i < 85; i++) {
    const sx = ((i * 197.3) % W);
    const sy = ((i * 313.7) % H);
    const sr = 1 + (i % 3) * 0.9;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 236, 179, ${0.18 + (i % 5) * 0.1})`;
    ctx.fill();
  }

  // 3. Delicate golden frame
  ctx.strokeStyle = 'rgba(245, 196, 81, 0.32)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // 4. Stylized Golden Rosary Crown & Cross Emblem at upper center
  const cx = W / 2;
  const cy = 355;
  const crownR = 165;

  // 20 luminous rosary beads around the crown
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
    const bx = cx + Math.cos(a) * crownR;
    const by = cy + Math.sin(a) * crownR;
    const isLarge = i % 4 === 0;
    ctx.beginPath();
    ctx.arc(bx, by, isLarge ? 10 : 6.5, 0, Math.PI * 2);
    ctx.fillStyle = isLarge ? '#ffe8a3' : mysterySet.palette.primaryHex;
    ctx.fill();
  }

  // Central luminous cross inside crown
  const goldGrad = ctx.createLinearGradient(cx - 50, cy - 80, cx + 50, cy + 90);
  goldGrad.addColorStop(0, '#fff2c2');
  goldGrad.addColorStop(0.5, '#f5c451');
  goldGrad.addColorStop(1, '#d98a2b');
  ctx.fillStyle = goldGrad;
  ctx.fillRect(cx - 10, cy - 78, 20, 156);
  ctx.fillRect(cx - 52, cy - 34, 104, 20);

  // 5. Header title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = '600 32px Cinzel, Georgia, serif';
  ctx.fillText('S A N T O   R O S A R I O', cx, 138);

  // Date subtitle
  const todayStr = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(todayStr.charAt(0).toUpperCase() + todayStr.slice(1), cx, 595);

  // Main headline
  ctx.fillStyle = '#fffbeb';
  ctx.font = '700 54px Cinzel, Georgia, serif';
  ctx.fillText('Rosario Completado', cx, 672);

  // Mystery pill
  ctx.fillStyle = mysterySet.palette.primaryHex;
  ctx.font = '600 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${mysterySet.symbol}  ${mysterySet.name}  ${mysterySet.symbol}`, cx, 735);

  // 6. Scripture Quote
  const quote = emausProfile.enabled
    ? '«¿No ardía nuestro corazón mientras nos hablaba por el camino y nos explicaba las Escrituras?»'
    : '«El Rosario es la oración que acompaña siempre mi vida; es la oración de mi corazón.»';
  const ref = emausProfile.enabled ? '— Lucas 24, 32' : '— Santo Rosario';

  ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.font = 'italic 36px "Cormorant Garamond", Georgia, serif';
  const quoteLines = wrapLines(ctx, quote, W - 210);
  let qy = 835;
  for (const l of quoteLines) {
    ctx.fillText(l, cx, qy);
    qy += 48;
  }
  ctx.fillStyle = '#fcd34d';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(ref, cx, qy + 12);

  // 7. Stats pill
  const statsY = 1045;
  const statsText =
    streakDays > 1
      ? `${completedCount} ${completedCount === 1 ? 'Rosario rezado' : 'Rosarios rezados'}  ·  Racha de ${streakDays} días`
      : `${completedCount} ${completedCount === 1 ? 'Rosario rezado' : 'Rosarios rezados'}`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.roundRect(cx - 320, statsY - 38, 640, 62, 31);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.font = '600 25px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(statsText, cx, statsY + 2);

  // 8. Emaús Easter Greeting & Community Seal at footer
  if (emausProfile.enabled) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 28px Cinzel, Georgia, serif';
    ctx.fillText('¡Jesucristo ha Resucitado! ¡En verdad ha Resucitado!', cx, 1170);

    if (emausProfile.communityLabel.trim()) {
      ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
      ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(`🔥  ${emausProfile.communityLabel.trim()}`, cx, 1222);
    }
  } else {
    ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Rezando juntos el Santo Rosario', cx, 1210);
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('No se pudo generar la tarjeta'));
    }, 'image/png');
  });
}

export async function shareOrDownloadRosaryCard(
  options: ShareCardOptions,
  forceDownload = false
): Promise<'shared' | 'downloaded'> {
  const blob = await generateRosaryShareCardBlob(options);
  const fileName = `santo-rosario-${new Date().toISOString().slice(0, 10)}.png`;
  const file = new File([blob], fileName, { type: 'image/png' });

  const shareText = options.emausProfile.enabled
    ? `Hoy recé el Santo Rosario (${options.mysterySet.name}). ¡Jesucristo ha Resucitado! ¡En verdad ha Resucitado! ${options.emausProfile.communityLabel}`
    : `Hoy recé el Santo Rosario (${options.mysterySet.name}).`;

  if (
    !forceDownload &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] })
  ) {
    await navigator.share({
      title: 'Santo Rosario Completado',
      text: shareText,
      files: [file],
    });
    return 'shared';
  }

  // Fallback: direct PNG download (and easy to attach to WhatsApp Web/Desktop)
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
