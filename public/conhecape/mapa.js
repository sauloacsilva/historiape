const zoomSteps = [1, 1.6, 2.5, 4, 6];

export function createZoomControls(element, onChange) {
  const reset = element.querySelector('[data-reset]');
  const out = element.querySelector('[data-out]');
  const label = element.querySelector('[data-level]');
  const zoomIn = element.querySelector('[data-in]');
  let level = 0;

  function setLevel(next) {
    level = next;
    label.value = `${level + 1} de ${zoomSteps.length}`;
    reset.disabled = out.disabled = level === 0;
    zoomIn.disabled = level === zoomSteps.length - 1;
    onChange(level / (zoomSteps.length - 1), zoomSteps[level]);
  }

  reset.addEventListener('click', () => setLevel(0));
  out.addEventListener('click', () => setLevel(level - 1));
  zoomIn.addEventListener('click', () => setLevel(level + 1));
  setLevel(0);
  return () => setLevel(0);
}

export function createMap(canvas, places, getTarget) {
  const context = canvas.getContext('2d');
  const mainland = places.filter(place => !place.district);
  const island = places.find(place => place.district);

  function bounds(items) {
    let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity;
    for (const item of items) {
      for (const polygon of item.polygons) for (const ring of polygon) for (const [x, y] of ring) {
        left = Math.min(left, x); right = Math.max(right, x);
        bottom = Math.min(bottom, y); top = Math.max(top, y);
      }
    }
    return [left, bottom, right, top];
  }

  const mainlandBounds = bounds(mainland);
  const islandBounds = bounds([island]);
  let zoom = 0;

  function paint(items, extent, rect, target) {
    const [left, bottom, right, top] = extent;
    const [x, y, width, height] = rect;
    const correction = Math.cos((top + bottom) * Math.PI / 360);
    const scale = Math.min(width / Math.max(.025, (right - left) * correction), height / Math.max(.025, top - bottom));
    const offsetX = x + width / 2 - (right + left) / 2 * scale * correction;
    const offsetY = y + height / 2 + (top + bottom) / 2 * scale;

    function shape(place, highlighted) {
      context.beginPath();
      for (const polygon of place.polygons) for (const ring of polygon) {
        ring.forEach(([lon, lat], index) => {
          const px = offsetX + lon * scale * correction;
          const py = offsetY - lat * scale;
          if (index === 0) context.moveTo(px, py); else context.lineTo(px, py);
        });
        context.closePath();
      }
      context.fillStyle = highlighted ? '#ac4927' : '#c9d8c2';
      context.strokeStyle = highlighted ? '#71331b' : '#789081';
      context.lineWidth = highlighted ? 1.25 : .55;
      context.fill('evenodd');
      context.stroke();
      if (highlighted && (scale * (bounds([place])[2] - bounds([place])[0])) < 9) {
        context.beginPath();
        context.arc(offsetX + place.point[0] * scale * correction, offsetY - place.point[1] * scale, 3, 0, 2 * Math.PI);
        context.fill();
      }
    }

    for (const place of items) if (place.id !== target.id) shape(place, false);
    if (items.includes(target)) shape(target, true);
  }

  function draw() {
    if (!context) return;
    const target = getTarget();
    const {width, height} = canvas.getBoundingClientRect();
    if (!target || !width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.fillStyle = '#edf1e8';
    context.fillRect(0, 0, width, height);
    if (zoom > 0) {
      const extent = bounds([target]);
      const targetWidth = extent[2] - extent[0];
      const targetHeight = extent[3] - extent[1];
      const fitWidth = targetWidth + 2 * Math.max(targetWidth * .3, .015);
      const fitHeight = targetHeight + 2 * Math.max(targetHeight * .3, .015);
      const baseWidth = target.district ? fitWidth * 6 : mainlandBounds[2] - mainlandBounds[0];
      const baseHeight = target.district ? fitHeight * 6 : mainlandBounds[3] - mainlandBounds[1];
      const halfWidth = baseWidth * (fitWidth / baseWidth) ** zoom / 2;
      const halfHeight = baseHeight * (fitHeight / baseHeight) ** zoom / 2;
      const x = (extent[0] + extent[2]) / 2;
      const y = (extent[1] + extent[3]) / 2;
      context.save();
      context.beginPath();
      context.rect(7, 28, width - 14, height - 35);
      context.clip();
      paint(target.district ? [island] : mainland,
        [x - halfWidth, y - halfHeight, x + halfWidth, y + halfHeight],
        [7, 28, width - 14, height - 35], target);
      context.restore();
    } else {
      const insetWidth = width < 420 ? 87 : 110;
      const insetHeight = width < 420 ? 63 : 78;
      const top = 10;
      const left = width - insetWidth - 10;
      const mapTop = top + insetHeight + 5;
      paint(mainland, mainlandBounds, [7, mapTop, width - 14, height - mapTop - 7], target);
      context.fillStyle = '#f8faf3';
      context.fillRect(left, top, insetWidth, insetHeight);
      context.strokeStyle = '#8c9f90';
      context.lineWidth = .8;
      context.strokeRect(left, top, insetWidth, insetHeight);
      context.save();
      context.beginPath();
      context.rect(left, top, insetWidth, insetHeight);
      context.clip();
      paint([island], islandBounds, [left + 8, top + 5, insetWidth - 16, insetHeight - 22], target);
      context.restore();
      context.font = '10px system-ui';
      context.textAlign = 'center';
      context.fillStyle = '#42554a';
      context.fillText('Recorte insular', left + insetWidth / 2, top + insetHeight - 6);
      context.textAlign = 'start';
    }
    context.fillStyle = '#42554a';
    context.font = 'bold 12px system-ui';
    context.fillText('↑ N', 13, 22);
  }

  new ResizeObserver(draw).observe(canvas);
  return {
    draw,
    setZoom(value) {
      zoom = value;
      draw();
    },
  };
}
