const C = window.CONSULTA;
const $ = (id) => document.getElementById(id);
const crear = (tag, clase, texto) => {
  const el = document.createElement(tag);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
};

document.querySelectorAll('[data-dato]').forEach((el) => {
  el.textContent = C[el.dataset.dato] || 'por confirmar';
});

if (C.fotoConsulta) {
  $('foto-consulta').style.backgroundImage = `url("${C.fotoConsulta}")`;
  $('foto-consulta').textContent = '';
}

// WhatsApp
document.querySelectorAll('[data-whatsapp]').forEach((a) => {
  if (C.whatsapp) {
    a.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(C.mensajeWhatsapp)}`;
    a.target = '_blank';
    a.rel = 'noopener';
  } else {
    a.addEventListener('click', () => { $('estado').textContent = 'El número de WhatsApp aún no está configurado.'; });
  }
});

// Ánimos
const animos = [
  ['Con ansiedad', 'Cuando la cabeza no para, podemos ayudarte a bajar el ritmo y entender qué la enciende.'],
  ['Con tristeza', 'No tienes que cargarla a solas. Hay espacio para ella aquí.'],
  ['Con agotamiento', 'Descansar también se aprende. Veamos juntas qué te está pesando.'],
  ['En conflicto con alguien', 'Las relaciones cuestan. Podemos mirarlo sin buscar culpables.'],
  ['No lo sé bien', 'Está perfecto. Descubrirlo puede ser el primer paso.']
];

function botones(contenedor, nombres, alElegir) {
  nombres.forEach((nombre, i) => {
    const b = crear('button', 'boton suave', nombre);
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      [...contenedor.children].forEach((x) => {
        x.classList.toggle('suave', x !== b);
        x.setAttribute('aria-pressed', String(x === b));
      });
      alElegir(i);
    });
    contenedor.append(b);
  });
}

botones($('animos'), animos.map((a) => a[0]), (i) => { $('respuesta').textContent = animos[i][1]; });

// Equipo
C.equipo.forEach((p) => {
  const ficha = crear('div');
  const foto = crear('div', 'arco retrato', p.foto ? '' : 'Foto');
  if (p.foto) foto.style.backgroundImage = `url("${p.foto}")`;
  ficha.append(foto, crear('h3', '', p.nombre), crear('p', '', p.detalle));
  $('lista-equipo').append(ficha);
});

// Reservas
botones($('elegir'), C.equipo.map((p) => p.nombre), (i) => {
  const p = C.equipo[i];
  $('agenda').hidden = !p.agenda;
  if (p.agenda) $('agenda').src = p.agenda;
  $('aviso-agenda').textContent = p.agenda ? '' : `La agenda de ${p.nombre} aún no está conectada.`;
});

// Formulario: usa Formspree si está configurado; si no, abre el correo de la persona.
$('formulario').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const datos = new FormData(form);
  const estado = $('estado');

  if (C.formspree) {
    const boton = form.querySelector('button');
    boton.disabled = true;
    estado.textContent = 'Enviando…';
    try {
      const r = await fetch(C.formspree, { method: 'POST', body: datos, headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      form.reset();
      estado.textContent = 'Gracias. Recibimos tu mensaje.';
    } catch {
      estado.textContent = 'No pudimos enviarlo. Inténtalo de nuevo o escríbenos por WhatsApp.';
    }
    boton.disabled = false;
  } else if (C.correo) {
    const cuerpo = `Nombre: ${datos.get('nombre')}\nContacto: ${datos.get('contacto')}\n\n${datos.get('mensaje')}`;
    location.href = `mailto:${C.correo}?subject=${encodeURIComponent('Consulta desde la web')}&body=${encodeURIComponent(cuerpo)}`;
    estado.textContent = 'Se abrirá tu programa de correo para terminar el envío.';
  } else {
    estado.textContent = 'El formulario aún no está conectado: tu mensaje no se envió.';
  }
});
