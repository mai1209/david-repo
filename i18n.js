/* Idioma: español por defecto; inglés se aplica antes de que arranquen las animaciones.
   El botón ES/EN guarda la elección y recarga. */
(function () {
  var lang = 'es';
  try { lang = localStorage.getItem('lang') || 'es'; } catch (e) {}
  if (lang !== 'en') lang = 'es';
  window.LANG = lang;
  document.documentElement.lang = lang;

  document.querySelectorAll('.lang-btn').forEach(function (b) {
    b.setAttribute('aria-label', lang === 'en' ? 'Cambiar a español' : 'Switch to English');
    b.addEventListener('click', function () {
      try { localStorage.setItem('lang', lang === 'en' ? 'es' : 'en'); } catch (e) {}
      location.reload();
    });
  });
  if (lang !== 'en') return;

  var T = {
    'Saltar al contenido': 'Skip to content',
    'Sobre mí': 'About',
    'Contacto': 'Contact',
    '3 cupos': '3 spots',
    'Reels y edición': 'Reels and editing',
    'Casos de estudio': 'Case studies',
    'Quién está detrás': 'Who is behind it',
    'Solo 3 cupos disponibles': 'Only 3 spots available',
    'Disponible para proyectos': 'Available for projects',
    'Bienvenido,': 'Welcome,',
    'soy David': "I'm David",
    'Editor de video · Diseño UX/UI de apps y webs': 'Video editor · UX/UI design for apps and websites',
    'MÚS': 'MUS',
    'Edito videos que frenan el scroll y diseño apps que se usan sin manual.': 'I edit videos that stop the scroll and design apps you can use without a manual.',
    'Trabajos': 'Selected',
    'seleccionados': 'work',
    'Reels, shorts y contenido para redes': 'Reels, shorts and social content',
    '¿Querés videos así para tu marca?': 'Want videos like these for your brand?',
    '¿Cuántos videos necesitás?': 'How many videos do you need?',
    'Cotizar': 'Quote',
    'Precio': 'Price',
    'Apps reales': 'Real apps',
    'Hablemos por WhatsApp': "Let's talk on WhatsApp",
    'Idioma': 'Language',
    'Diseño UX/UI': 'UX/UI Design',
    'De la idea a la pantalla': 'From idea to screen',
    'Productos reales, no maquetas': 'Real products, not mockups',
    'Ideo y diseño mis propias apps, y las construyo junto a mi equipo.': 'I come up with and design my own apps, and build them with my team.',
    'Cada app de ese teléfono nació de un problema concreto: barberías que perdían turnos, locales desbordados de citas, buzos anotando inmersiones en papel y mi propia pelea con la procrastinación.': 'Every app on that phone started from a real problem: barbershops losing bookings, businesses swamped with appointments, divers logging dives on paper, and my own fight with procrastination.',
    'Flujos cortos.': 'Short flows.',
    'Menos toques para llegar a lo importante.': 'Fewer taps to reach what matters.',
    'Pantallas claras.': 'Clear screens.',
    'Se entienden solas, sin manual.': 'They explain themselves, no manual needed.',
    'Pensadas para vender.': 'Built to sell.',
    'Diseño con cabeza de negocio, no solo para que quede lindo.': 'Design with a business mindset, not just to look good.',
    'Hablemos de tu app': "Let's talk about your app",
    'Sistema de gestión completo para barberías: turnos, caja, sueldos y membresías.': 'Complete management system for barbershops: bookings, cash register, payroll and memberships.',
    'ahora': 'now',
    'Gestión completa para locales que trabajan con citas: agenda, clientes y equipo en orden.': 'Complete management for appointment-based businesses: calendar, clients and team in order.',
    'Calculadora y registro de buceo: aire, profundidad y tiempos de cada inmersión.': 'Dive calculator and log: air, depth and times for every dive.',
    'TDAH killer: enfoque, tareas y hábitos para dejar de postergar y cumplir lo que te proponés.': 'ADHD killer: focus, tasks and habits to stop procrastinating and do what you set out to do.',
    'Inicio': 'Home',
    'Tocá una notificación para abrir la app · «Inicio» para volver': 'Tap a notification to open the app · “Home” to go back',
    'Tres disciplinas': 'Three disciplines',
    'una sola mirada': 'one single vision',
    'Años de edad': 'Years old',
    'Autodidacta y eterno aprendiz': 'Self-taught, lifelong learner',
    'Años emprendiendo': 'Years in business',
    'Marketing, ventas y persuasión': 'Marketing, sales and persuasion',
    'Empresas fundadas': 'Companies founded',
    'Sé lo que cuesta vender: lo viví en negocios propios': 'I know what selling takes: I lived it in my own businesses',
    'Idiomas': 'Languages',
    'Español e inglés': 'Spanish and English',
    'Tengo': "I'm",
    'años': 'years',
    'Emprendo hace': 'In business for',
    'Fundé': 'Founded',
    'empresas': 'companies',
    'Hablo': 'I speak',
    'idiomas': 'languages',
    'Edición de video': 'Video editing',
    'Reels y contenido que frenan el scroll: ritmo, gancho y una idea clara en segundos.': 'Reels and content that stop the scroll: rhythm, hook and one clear idea in seconds.',
    'Apps y webs que se entienden solas. Las ideo, las diseño y las construyo con mi equipo.': 'Apps and websites that explain themselves. I come up with them, design them and build them with my team.',
    'hace 2 min': '2 min ago',
    'Negocios': 'Business',
    'Marketing, ventas y persuasión aprendidos en la cancha, con 3 empresas propias. Lo aplico en cada proyecto de mis clientes.': 'Marketing, sales and persuasion learned in the field, with 3 companies of my own. I apply it to every client project.',
    'hace 10 años': '10 years ago',
    'Las ideas y el diseño son míos; hacerlos realidad es trabajo de equipo. Detrás de cada app hay colegas y un equipo que la hacen posible.': 'The ideas and the design are mine; making them real is teamwork. Behind every app there are colleagues and a team that make it possible.',
    'Soy autodidacta y eterno aprendiz: siempre estoy aprendiendo y mejorando lo que ofrezco. Me adapto rápido, aprendo lo que haga falta y, sobre todo, hago lo que me propongo.': 'I am self-taught and a lifelong learner: always learning and improving what I offer. I adapt fast, learn whatever it takes and, above all, do what I set out to do.',
    'Junto las tres cosas en cada proyecto: el video que vende, el diseño que se usa y la cabeza de negocio para que el resultado se note.': 'I bring the three together in every project: video that sells, design people actually use, and the business mindset that makes the result show.',
    'La frase que me define': 'The quote that defines me',
    '“La mayoría de las grandes personas alcanzaron su mayor éxito apenas un paso después de su mayor fracaso.”': '“Most great people have attained their greatest success just one step beyond their greatest failure.”',
    '¿Hablamos?': "Let's talk",
    'Contame tu proyecto.': 'Tell me your idea.',
    'o escribime a hola@tudominio.com': 'or email me at hola@tudominio.com',
    'Diseñado y editado con intención.': 'Designed and edited with intention.'
  };
  var A = {
    'David Menendez, ir al inicio': 'David Menendez, go to top',
    'Principal': 'Main',
    'Abrir menú': 'Open menu',
    'Menú móvil': 'Mobile menu',
    'Repetir la intro': 'Replay the intro',
    'Activar sonido': 'Unmute',
    'Elegir reel': 'Choose reel',
    'Mis apps': 'My apps',
    'Abrir Barber App': 'Open Barber App',
    'Abrir Shift Hub': 'Open Shift Hub',
    'Abrir Dive Air Calc': 'Open Dive Air Calc',
    'Abrir Growth Manager': 'Open Growth Manager',
    'Volver a las notificaciones': 'Back to notifications',
    'Volver a la pantalla bloqueada': 'Back to the lock screen',
    'En números': 'In numbers'
  };

  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  var n, nodes = [];
  while ((n = walker.nextNode())) nodes.push(n);
  nodes.forEach(function (node) {
    var p = node.parentNode && node.parentNode.nodeName;
    if (p === 'SCRIPT' || p === 'STYLE') return;
    var raw = node.nodeValue, key = raw.replace(/\s+/g, ' ').trim();
    if (!key || !T.hasOwnProperty(key)) return;
    node.nodeValue = raw.replace(/^(\s*)[\s\S]*?(\s*)$/, function (_, a, b) { return a + T[key] + b; });
  });
  document.querySelectorAll('[aria-label]').forEach(function (el) {
    var v = el.getAttribute('aria-label');
    if (A.hasOwnProperty(v)) el.setAttribute('aria-label', A[v]);
  });

  // casos donde la misma palabra cambia según el lugar
  var set = function (sel, txt) { var e = document.querySelector(sel); if (e) e.textContent = txt; };
  document.querySelectorAll('.lang-btn').forEach(function (b) { b.setAttribute('aria-label', 'Cambiar a español'); });

  var wa = function (msg) { return 'https://wa.me/5493425543308?text=' + encodeURIComponent(msg); };
  var ux = document.querySelector('.ux-wa');
  if (ux) ux.href = wa("Hi David, I was looking at your portfolio and I'd like to talk about an app or website");
  var mm = document.querySelector('.mm-wa');
  if (mm) mm.href = wa("Hi David, I was looking at your portfolio and I'd like to talk about a project");
  document.querySelectorAll('.quote .wa-btn').forEach(function (b) {
    b.href = wa('Hi David, I was looking at your portfolio and I would like a quote for 3 videos');
  });

  document.title = 'David Menendez — Video editing and UX/UI design';
  var md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', 'Video editor and UX/UI designer. Stories in motion and clear digital experiences.');
})();
