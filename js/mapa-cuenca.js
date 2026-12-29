// Fundación Cuenca Viva: mapa interactivo de la cuenca del río Molino.
// Uso: <div class="mapa-cuenca" data-base=""></div>, después de cargar js/leaflet/leaflet.js.
// data-base es la ruta hasta la raíz del sitio ("../" si la página está en una subcarpeta).

(() => {
  const LIMITES = [[2.338, -76.655], [2.489, -76.482]]; // esquinas de las imágenes de fondo
  const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const num = (n, d = 0) => n.toFixed(d).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const INICIO = {
    titulo: 'La cuenca del río Molino',
    dato: '5.722 ha',
    detalle: 'Toda la lluvia que cae dentro de la línea amarilla y escurre termina en el río Molino, y de ahí pasa al río Cauca.',
    textos: ['En la parte baja está buena parte de Popayán. En la parte alta están las montañas donde se junta el agua.', 'Activa o quita las capas con los botones para ver qué hay en cada zona.'],
  };

  const CAPAS = {
    rios: {
      nombre: 'Ríos y quebradas', color: '#1C7ED6', activa: true,
      dato: '19,5 km', detalle: 'mide el tramo del río Molino que aparece en el mapa abierto',
      textos: ['El Molino baja de las montañas del suroriente, cruza la ciudad y entrega sus aguas al Cauca. El trazo grueso empieza donde lo hace el mapa abierto, que puede no llegar hasta el nacimiento.', 'Las líneas delgadas son drenajes calculados a partir del relieve: muestran por dónde tiende a correr el agua, aunque no todos llevan agua todo el año.'],
    },
    interes: {
      nombre: 'Interés hídrico', color: '#19C2B0', activa: true,
      titulo: 'Área de interés del recurso hídrico',
      dato: '42 %', detalle: 'de la cuenca está en esta área, que mide cerca de 2.440 ha',
      textos: ['Es la zona alta que se prioriza para cuidar el agua. La ley pide a municipios y departamentos destinar al menos el 1 % de sus ingresos corrientes a conservar áreas que surten a los acueductos.', 'Aquí corren los primeros 10 km del tramo mapeado del río y está casi toda la superficie de las 20 reservas naturales.'],
    },
    reservas: {
      nombre: 'Reservas naturales', color: '#C6E03A', activa: true,
      dato: '20 reservas', detalle: 'suman cerca de 347 ha, el 6 % de la cuenca',
      textos: ['Son reservas naturales de la sociedad civil: predios cuyos dueños deciden destinar a la conservación.', 'Toca una para ver su nombre y su tamaño.'],
    },
    ciudad: {
      nombre: 'Ciudad', color: '#FF8A4C', activa: false,
      dato: '20 %', detalle: 'de la cuenca está dentro de las comunas de Popayán, cerca de 1.157 ha',
      textos: ['La ciudad ocupa la parte baja, justo antes de que el río llegue al Cauca.', 'Lo que pasa con el agua montaña arriba se siente en estos barrios.'],
    },
  };

  const ROTULOS = [
    [2.4448, -76.6085, 'Popayán', 'grande'], [2.3952, -76.5482, 'Poblazón', ''],
    [2.4335, -76.5655, 'Río Molino', 'agua'], [2.4185, -76.5880, 'Río Ejido', 'agua'], [2.4705, -76.6060, 'Río Cauca', 'agua'],
  ];

  const plantilla = () => `
    <div class="mc-cifras">
      <div><strong>5.722 ha</strong><span>tiene la cuenca</span></div>
      <div><strong>1.680 a 2.900 m</strong><span>de altura sobre el mar, aprox.</span></div>
      <div><strong>41 %</strong><span>está por encima de 2.000 m</span></div>
      <div><strong>3,13 m³/s</strong><span>es el caudal medio estimado</span></div>
    </div>
    <div class="mc-barra">
      <div class="mc-capas" role="group" aria-label="Capas del mapa">
        ${Object.entries(CAPAS).map(([id, c]) => `<button type="button" class="mc-capa" data-capa="${id}" aria-pressed="${c.activa}"><span class="mc-muestra" style="background:${c.color}"></span>${c.nombre}</button>`).join('')}
      </div>
      <div class="mc-fondos" role="group" aria-label="Fondo del mapa">
        <button type="button" data-fondo="satelite" aria-pressed="true">Satélite</button><button type="button" data-fondo="relieve" aria-pressed="false">Relieve</button>
      </div>
    </div>
    <div class="mc-cuerpo">
      <div class="mc-marco">
        <div class="mc-lienzo" role="application" aria-label="Mapa de la cuenca del río Molino"></div>
        <button type="button" class="mc-ampliar">Ampliar mapa</button>
      </div>
      <div class="mc-panel">
        <div class="mc-ficha" aria-live="polite"></div>
        <ul class="mc-leyenda">
          <li><i style="border-top:4px solid #FFD84A"></i>Límite de la cuenca</li>
          <li><i style="border-top:4px solid #7CC4FF"></i>Río Cauca</li>
          <li><i style="border-top:2px solid #7CC4FF"></i>Drenajes calculados</li>
          <li><i class="punto"></i>Tu punto en el recorrido</li>
        </ul>
      </div>
    </div>
    <div class="mc-graficas">
      <div class="mc-grafica">
        <h3>El río baja más de 500 metros hasta el Cauca</h3>
        <p>Mueve el control para recorrer el río y ver el punto en el mapa.</p>
        <svg class="mc-perfil" role="img" aria-label="Perfil del río Molino: baja de 2.224 a 1.687 metros en 19,5 kilómetros"></svg>
        <input type="range" class="mc-recorrido" min="0" max="160" value="0" aria-label="Posición en el río">
        <div class="mc-recorrer"><output></output><button type="button" class="btn btn-primario">Recorrer el río</button></div>
      </div>
      <div class="mc-grafica">
        <h3>Septiembre es el mes con menos agua</h3>
        <p>Caudal medio estimado de cada mes, en metros cúbicos por segundo.</p>
        <div class="mc-meses"></div>
      </div>
    </div>
    <details class="mc-notas">
      <summary>Fuentes y cómo leer este mapa</summary>
      <ul>
        <li>El límite, el área y los caudales vienen de la capa de cuencas del POMCA Alto Río Cauca. Los caudales son estimaciones del estudio, no mediciones del día.</li>
        <li>El área de interés del recurso hídrico viene de la capa AIERH de Popayán, suministrada por la Corporación Autónoma Regional del Cauca (CRC) en 2026. Una pequeña parte queda fuera del límite de la cuenca.</li>
        <li>Ríos, reservas y comunas vienen de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>, distribuidos por Overture Maps (diciembre de 2026). Son datos colaborativos y pueden estar incompletos.</li>
        <li>La imagen satelital es del 10 de agosto de 2026. Contiene datos modificados de Copernicus Sentinel 2026.</li>
        <li>El relieve, las alturas y los drenajes se calcularon con el modelo de elevación Copernicus DEM de 30 m, que incluye la altura de árboles y edificios. © DLR e.V. 2010-2014 y © Airbus Defence and Space GmbH 2014-2018, suministrado por COPERNICUS, Unión Europea y ESA.</li>
        <li>El mapa es informativo. No sirve para definir linderos ni reemplaza la cartografía oficial.</li>
      </ul>
    </details>`;

  const iniciar = async (raiz) => {
    const base = raiz.dataset.base || '';
    const resp = await fetch(base + 'datos/rio-molino.json');
    if (!resp.ok) throw new Error('datos ' + resp.status);
    const datos = await resp.json();
    raiz.innerHTML = plantilla();
    const $ = (s) => raiz.querySelector(s);
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // --- Mapa ---
    const tactil = window.matchMedia('(pointer: coarse)').matches;
    const mapa = L.map($('.mc-lienzo'), {
      zoomControl: false, zoomSnap: 0.25, maxZoom: 16, maxBounds: LIMITES, maxBoundsViscosity: 1,
      scrollWheelZoom: false, dragging: !tactil, zoomAnimation: !quieto, fadeAnimation: !quieto,
    });
    L.control.zoom({ position: 'bottomright', zoomInTitle: 'Acercar', zoomOutTitle: 'Alejar' }).addTo(mapa);
    L.control.scale({ imperial: false }).addTo(mapa);
    mapa.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution('Copernicus · © OpenStreetMap');
    // La rueda solo acerca después de hacer clic, para no atrapar el desplazamiento de la página
    mapa.on('click', () => mapa.scrollWheelZoom.enable());
    mapa.on('mouseout', () => { if (!$('.mc-marco').classList.contains('ampliado')) mapa.scrollWheelZoom.disable(); });

    const fondos = {
      satelite: L.imageOverlay(base + 'images/mapa/satelite.webp', LIMITES),
      relieve: L.imageOverlay(base + 'images/mapa/relieve.webp', LIMITES, { className: 'mc-relieve' }),
    };
    const encuadrar = () => {
      mapa.invalidateSize({ animate: false });
      mapa.setMinZoom(0);
      mapa.setMinZoom(mapa.getBoundsZoom(LIMITES, true));
      mapa.fitBounds(limite.getBounds(), { padding: [18, 18], animate: false });
    };

    const forma = datos.cuenca.features[0].geometry;
    const anillo = (forma.type === 'MultiPolygon' ? forma.coordinates[0] : forma.coordinates)[0].map(([x, y]) => [y, x]);
    const mascara = L.polygon([[[2.2, -76.8], [2.2, -76.3], [2.6, -76.3], [2.6, -76.8]], anillo], { stroke: false, fillColor: '#0A1712', fillOpacity: 0.55, interactive: false }).addTo(mapa);
    const geo = (nombre, style, extra = {}) => L.geoJSON(datos[nombre], { style, interactive: false, ...extra });
    const zona = (id) => ({ color: CAPAS[id].color, weight: 2, fillColor: CAPAS[id].color, fillOpacity: 0.38 });

    const drenajes = geo('drenajes', { color: '#7CC4FF', weight: 1.4, opacity: 0.85 });
    const grupos = {
      ciudad: L.layerGroup([geo('ciudad', zona('ciudad'))]),
      interes: L.layerGroup([geo('interes', { ...zona('interes'), fillOpacity: 0.3, weight: 2.5, dashArray: '7 5' })]),
      reservas: L.layerGroup([geo('reservas', zona('reservas'), {
        interactive: true,
        onEachFeature: (f, capa) => {
          const nota = document.createElement('div');
          const fuerte = document.createElement('strong');
          fuerte.textContent = f.properties.nombre.replace('Reserva Natural de la Sociedad Civil', 'Reserva');
          nota.append(fuerte, document.createElement('br'), num(f.properties.ha, 1) + ' ha');
          capa.bindPopup(nota);
        },
      })]),
      rios: L.layerGroup([
        drenajes,
        geo('rios', { color: '#fff', weight: 6, opacity: 0.75 }),
        geo('rios', (f) => ({ color: '#1C7ED6', weight: f.properties.nombre === 'Río Molino' ? 4 : 2.6 })),
      ]),
    };
    geo('cauca', { color: '#7CC4FF', weight: 5, opacity: 0.9 }).addTo(mapa);
    const limite = geo('cuenca', { color: '#FFD84A', weight: 3, fill: false }).addTo(mapa);
    const ordenar = () => ['ciudad', 'interes', 'reservas', 'rios'].forEach((id) => {
      if (id === 'rios') limite.bringToFront();
      if (mapa.hasLayer(grupos[id])) grupos[id].eachLayer((c) => c.bringToFront());
    });
    ROTULOS.forEach(([lat, lon, texto, clase]) => L.marker([lat, lon], {
      interactive: false, keyboard: false, icon: L.divIcon({ className: 'mc-rotulo ' + clase, html: `<span>${texto}</span>`, iconSize: [0, 0] }),
    }).addTo(mapa));

    const panel = (c) => {
      $('.mc-ficha').innerHTML = `<h3>${c.titulo || c.nombre}</h3><div class="mc-dato">${c.dato}<small>${c.detalle}</small></div>${c.textos.map((t) => `<p>${t}</p>`).join('')}`;
    };
    const verCapa = (id, activa) => {
      grupos[id][activa ? 'addTo' : 'removeFrom'](mapa);
      raiz.querySelector(`[data-capa="${id}"]`).setAttribute('aria-pressed', String(activa));
      ordenar();
    };
    Object.entries(CAPAS).forEach(([id, c]) => verCapa(id, c.activa));
    raiz.querySelectorAll('[data-capa]').forEach((b) => b.addEventListener('click', () => {
      const activa = b.getAttribute('aria-pressed') !== 'true';
      verCapa(b.dataset.capa, activa);
      panel(activa ? CAPAS[b.dataset.capa] : INICIO);
    }));

    const verFondo = (id) => {
      Object.entries(fondos).forEach(([k, f]) => (k === id ? f.addTo(mapa).bringToBack() : f.remove()));
      drenajes.setStyle({ color: id === 'relieve' ? '#2F7FC4' : '#7CC4FF' });
      mascara.setStyle({ fillOpacity: id === 'relieve' ? 0.4 : 0.55 });
      raiz.querySelectorAll('[data-fondo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fondo === id)));
    };
    raiz.querySelectorAll('[data-fondo]').forEach((b) => b.addEventListener('click', () => verFondo(b.dataset.fondo)));
    encuadrar();
    verFondo('satelite');
    panel(INICIO);

    const ampliar = (si) => {
      $('.mc-marco').classList.toggle('ampliado', si);
      $('.mc-ampliar').textContent = si ? 'Cerrar' : 'Ampliar mapa';
      document.body.style.overflow = si ? 'hidden' : '';
      if (tactil) mapa.dragging[si ? 'enable' : 'disable']();
      mapa.scrollWheelZoom[si ? 'enable' : 'disable']();
      encuadrar();
    };
    $('.mc-ampliar').addEventListener('click', () => ampliar(!$('.mc-marco').classList.contains('ampliado')));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && $('.mc-marco').classList.contains('ampliado')) ampliar(false);
    });

    // --- Perfil del río: [km, altura, longitud, latitud] ---
    const perfil = datos.perfil;
    const svg = $('.mc-perfil');
    const control = $('.mc-recorrido');
    const punto = L.circleMarker([perfil[0][3], perfil[0][2]], { radius: 8, color: '#1A2A1A', weight: 2, fillColor: '#FFC93C', fillOpacity: 1, interactive: false }).addTo(mapa);
    control.max = perfil.length - 1;
    const kmTotal = perfil[perfil.length - 1][0];
    let escala;
    const mover = () => {
      const [km, alt, lon, lat] = perfil[control.value];
      punto.setLatLng([lat, lon]).bringToFront();
      const x = escala.x(km), y = escala.y(alt);
      svg.querySelector('.guia').setAttribute('d', `M${x},${y}V${escala.piso}`);
      const p = svg.querySelector('.punto');
      p.setAttribute('cx', x); p.setAttribute('cy', y);
      $('.mc-recorrer output').textContent = `Kilómetro ${num(km, 1)}, a ${num(alt)} m de altura`;
      control.setAttribute('aria-valuetext', $('.mc-recorrer output').textContent);
    };
    const dibujar = () => {
      const an = svg.clientWidth || 600, piso = 164;
      const x = (km) => 48 + (km / kmTotal) * (an - 60);
      const y = (m) => piso - ((m - 1600) / 700) * 150;
      escala = { x, y, piso };
      svg.setAttribute('viewBox', `0 0 ${an} 190`);
      const trazo = perfil.map(([km, m]) => `${x(km).toFixed(1)},${y(m).toFixed(1)}`).join('L');
      svg.innerHTML = `<path class="suelo" d="M${trazo}V${piso}H${x(0)}Z"/><path class="linea" d="M${trazo}"/>
        ${[1700, 1900, 2100].map((m) => `<text x="0" y="${y(m) + 4}">${num(m)} m</text>`).join('')}
        <text x="${x(0)}" y="184">Montaña</text><text x="${an - 12}" y="184" text-anchor="end">Río Cauca</text>
        <path class="guia"/><circle class="punto" r="7"/>`;
      mover();
    };
    new ResizeObserver(dibujar).observe(svg);
    dibujar();

    const boton = $('.mc-recorrer button');
    let marcha = 0;
    const parar = () => { cancelAnimationFrame(marcha); marcha = 0; boton.textContent = 'Recorrer el río'; };
    control.addEventListener('input', () => { parar(); mover(); });
    boton.addEventListener('click', () => {
      if (marcha) return parar();
      if (Number(control.value) >= perfil.length - 1) control.value = 0;
      if (!mapa.hasLayer(grupos.rios)) verCapa('rios', true);
      if (raiz.querySelector('.mc-lienzo').getBoundingClientRect().bottom < 200) $('.mc-marco').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' });
      const desde = Number(control.value), t0 = performance.now();
      boton.textContent = 'Pausar';
      const paso = (t) => {
        control.value = Math.min(perfil.length - 1, desde + Math.floor((t - t0) / 90));
        mover();
        if (Number(control.value) >= perfil.length - 1) return parar();
        marcha = requestAnimationFrame(paso);
      };
      marcha = requestAnimationFrame(paso);
    });

    // --- Caudal por mes ---
    const caudal = datos.caudal.medio, max = Math.max(...caudal), min = Math.min(...caudal);
    $('.mc-meses').innerHTML = caudal.map((q, i) => `<div${q === max || q === min ? ' class="extremo"' : ''}>${num(q, 2)}<i style="height:${(q / max) * 78}%"></i>${MESES[i]}</div>`).join('');
  };

  document.querySelectorAll('.mapa-cuenca').forEach((raiz) => iniciar(raiz).catch((e) => {
    console.error(e);
    raiz.innerHTML = '<p class="mc-aviso">No pudimos cargar el mapa. Revisa tu conexión y vuelve a abrir la página.</p>';
  }));
})();
