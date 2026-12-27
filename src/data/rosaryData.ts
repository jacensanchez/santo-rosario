import { MysterySet, MysterySetId, PrayerStep } from '../types/rosary';

export const MYSTERY_SETS: Record<MysterySetId, MysterySet> = {
  gozosos: {
    id: 'gozosos',
    name: 'Misterios Gozosos',
    shortName: 'Gozosos',
    daysLabel: 'Lunes y Sábado',
    daysOfWeek: [1, 6],
    description: 'Contemplamos con alegría la encarnación y la infancia de Jesús junto a María y José.',
    symbol: '✦',
    palette: {
      primaryHex: '#f5c451',
      accentHex: '#ff9e44',
      glowHex: '#ffe394',
      completedBeadHex: '#f6c343',
      unprayedBeadHex: '#2c3554',
      backgroundTop: '#0b1026',
      backgroundBottom: '#1a1426',
      badgeClasses: 'bg-amber-400/15 text-amber-200 border-amber-400/30',
      ringClasses: 'ring-amber-400/40',
      gradientButton: 'from-amber-400 via-amber-500 to-orange-500 text-slate-950',
    },
    mysteries: [
      {
        number: 1,
        title: 'La Encarnación del Hijo de Dios',
        scripture: '«He aquí la esclava del Señor; hágase en mí según tu palabra.»',
        scriptureRef: 'Lucas 1, 38',
        fruit: 'Humildad y obediencia a la voluntad de Dios',
        reflection: 'Pidamos a María un corazón humilde y disponible para decir sí a Dios cada día.',
      },
      {
        number: 2,
        title: 'La Visitación de Nuestra Señora a Santa Isabel',
        scripture: '«¡Bendita tú entre las mujeres y bendito el fruto de tu vientre!»',
        scriptureRef: 'Lucas 1, 42',
        fruit: 'Caridad y servicio alegre al prójimo',
        reflection: 'Contemplemos a María que se apresura a servir llevando a Jesús en su seno.',
      },
      {
        number: 3,
        title: 'El Nacimiento del Hijo de Dios en Belén',
        scripture: '«Dio a luz a su hijo primogénito, lo envolvió en pañales y lo acostó en un pesebre.»',
        scriptureRef: 'Lucas 2, 7',
        fruit: 'Pobreza de espíritu y desprendimiento',
        reflection: 'Adoremos al Niño Jesús que nace en sencillez para enriquecernos con su amor.',
      },
      {
        number: 4,
        title: 'La Presentación de Jesús en el Templo',
        scripture: '«Porque han visto mis ojos tu salvación, la que has preparado ante todos los pueblos.»',
        scriptureRef: 'Lucas 2, 30-31',
        fruit: 'Pureza de corazón y entrega total',
        reflection: 'Ofrezcamos nuestra vida entera al Padre, junto con María y José en el Templo.',
      },
      {
        number: 5,
        title: 'El Niño Jesús perdido y hallado en el Templo',
        scripture: '«¿No sabíais que yo debía estar en las cosas de mi Padre?»',
        scriptureRef: 'Lucas 2, 49',
        fruit: 'Búsqueda perseverante de Jesús',
        reflection: 'Cuando sintamos oscuridad o distancia, busquemos siempre a Cristo en la oración y la Palabra.',
      },
    ],
  },
  dolorosos: {
    id: 'dolorosos',
    name: 'Misterios Dolorosos',
    shortName: 'Dolorosos',
    daysLabel: 'Martes y Viernes',
    daysOfWeek: [2, 5],
    description: 'Acompañamos a Jesús y a María en la Pasión redentora que nos abrió las puertas del Cielo.',
    symbol: '✝',
    palette: {
      primaryHex: '#e05a7a',
      accentHex: '#b83b5e',
      glowHex: '#ff9eb5',
      completedBeadHex: '#e85d75',
      unprayedBeadHex: '#2f263c',
      backgroundTop: '#140b1c',
      backgroundBottom: '#230d19',
      badgeClasses: 'bg-rose-400/15 text-rose-200 border-rose-400/30',
      ringClasses: 'ring-rose-400/40',
      gradientButton: 'from-rose-400 via-rose-500 to-pink-600 text-white',
    },
    mysteries: [
      {
        number: 1,
        title: 'La Oración de Jesús en el Huerto de Getsemaní',
        scripture: '«Padre, si quieres, aparta de mí este cáliz; pero no se haga mi voluntad, sino la tuya.»',
        scriptureRef: 'Lucas 22, 42',
        fruit: 'Dolor de los pecados y abandono en Dios',
        reflection: 'Acompañemos a Jesús en su angustia y aprendamos a velar y orar con Él.',
      },
      {
        number: 2,
        title: 'La Flagelación del Señor atado a la columna',
        scripture: '«Él fue traspasado por nuestras rebeliones, molido por nuestras culpas.»',
        scriptureRef: 'Isaías 53, 5',
        fruit: 'Pureza de los sentidos y dominio propio',
        reflection: 'Ofrezcamos a Jesús nuestros pequeños sacrificios cotidianos con amor reparador.',
      },
      {
        number: 3,
        title: 'La Coronación de Espinas',
        scripture: '«Trenzando una corona de espinas, se la pusieron sobre la cabeza.»',
        scriptureRef: 'Mateo 27, 29',
        fruit: 'Valentía moral y humildad frente a las humillaciones',
        reflection: 'Reconozcamos a Cristo como verdadero Rey de nuestros pensamientos y de nuestra vida.',
      },
      {
        number: 4,
        title: 'Jesús con la Cruz a cuestas camino del Calvario',
        scripture: '«Si alguno quiere venir en pos de mí, niéguese a sí mismo, tome su cruz y sígame.»',
        scriptureRef: 'Mateo 16, 24',
        fruit: 'Paciencia en las pruebas y fortaleza',
        reflection: 'Abracemos nuestra cruz de cada día confiando en que Jesús camina junto a nosotros.',
      },
      {
        number: 5,
        title: 'La Crucifixión y Muerte de Nuestro Señor Jesucristo',
        scripture: '«Padre, en tus manos encomiendo mi espíritu.»',
        scriptureRef: 'Lucas 23, 46',
        fruit: 'Amor a la Cruz, perdón y salvación de las almas',
        reflection: 'Al pie de la Cruz, recibamos a María como Madre y agradezcamos el amor sin medida de Jesús.',
      },
    ],
  },
  gloriosos: {
    id: 'gloriosos',
    name: 'Misterios Gloriosos',
    shortName: 'Gloriosos',
    daysLabel: 'Miércoles y Domingo',
    daysOfWeek: [3, 0],
    description: 'Celebramos el triunfo de Cristo sobre la muerte, el don del Espíritu Santo y la gloria de María.',
    symbol: '☀',
    palette: {
      primaryHex: '#ffd166',
      accentHex: '#60a5fa',
      glowHex: '#fef08a',
      completedBeadHex: '#fbbf24',
      unprayedBeadHex: '#253152',
      backgroundTop: '#081229',
      backgroundBottom: '#162044',
      badgeClasses: 'bg-sky-400/15 text-sky-200 border-sky-400/30',
      ringClasses: 'ring-sky-400/40',
      gradientButton: 'from-amber-300 via-yellow-400 to-sky-400 text-slate-950',
    },
    mysteries: [
      {
        number: 1,
        title: 'La Resurrección del Señor',
        scripture: '«¿Por qué buscáis entre los muertos al que vive? No está aquí, ha resucitado.»',
        scriptureRef: 'Lucas 24, 5-6',
        fruit: 'Fe viva y alegría pascual',
        reflection: 'Pidamos la gracia de vivir como resucitados, llenos de esperanza que vence todo temor.',
      },
      {
        number: 2,
        title: 'La Ascensión del Señor a los Cielos',
        scripture: '«Id por todo el mundo y proclamad la Buena Nueva a toda la creación.»',
        scriptureRef: 'Marcos 16, 15',
        fruit: 'Esperanza y deseo del Cielo',
        reflection: 'Elevemos el corazón hacia las cosas de arriba mientras testimoniamos el Evangelio en la tierra.',
      },
      {
        number: 3,
        title: 'La Venida del Espíritu Santo en Pentecostés',
        scripture: '«Se llenaron todos de Espíritu Santo y empezaron a hablar en otras lenguas.»',
        scriptureRef: 'Hechos 2, 4',
        fruit: 'Amor a Dios y docilidad al Espíritu Santo',
        reflection: 'Invoquemos al Espíritu Santo junto con María para que renueve nuestro corazón y a toda la Iglesia.',
      },
      {
        number: 4,
        title: 'La Asunción de la Santísima Virgen al Cielo',
        scripture: '«Ha hecho en mí maravillas el Poderoso; su nombre es santo.»',
        scriptureRef: 'Lucas 1, 49',
        fruit: 'Gracia de una buena muerte y devoción filial a María',
        reflection: 'Contemplemos a María elevada en cuerpo y alma al Cielo, signo de nuestra propia esperanza.',
      },
      {
        number: 5,
        title: 'La Coronación de María como Reina de todo lo creado',
        scripture: '«Una gran señal apareció en el cielo: una Mujer vestida del sol, y sobre su cabeza una corona de doce estrellas.»',
        scriptureRef: 'Apocalipsis 12, 1',
        fruit: 'Perseverancia final y confianza en la intercesión de María',
        reflection: 'Coronemos a María como Reina de nuestra familia y de nuestro corazón con cada Avemaría.',
      },
    ],
  },
  luminosos: {
    id: 'luminosos',
    name: 'Misterios Luminosos',
    shortName: 'Luminosos',
    daysLabel: 'Jueves',
    daysOfWeek: [4],
    description: 'Contemplamos la vida pública de Jesús, Luz del Mundo, desde el Jordán hasta la Eucaristía.',
    symbol: '✧',
    palette: {
      primaryHex: '#38bdf8',
      accentHex: '#a5f3fc',
      glowHex: '#7dd3fc',
      completedBeadHex: '#38bdf8',
      unprayedBeadHex: '#1f3347',
      backgroundTop: '#061524',
      backgroundBottom: '#0d253a',
      badgeClasses: 'bg-cyan-400/15 text-cyan-200 border-cyan-400/30',
      ringClasses: 'ring-cyan-400/40',
      gradientButton: 'from-cyan-300 via-sky-400 to-indigo-400 text-slate-950',
    },
    mysteries: [
      {
        number: 1,
        title: 'El Bautismo de Jesús en el río Jordán',
        scripture: '«Éste es mi Hijo amado, en quien me complazco.»',
        scriptureRef: 'Mateo 3, 17',
        fruit: 'Fidelidad a las promesas del Bautismo',
        reflection: 'Agradezcamos el don de ser hijos de Dios y pidamos vivir siempre en su gracia.',
      },
      {
        number: 2,
        title: 'La Autorrevelación de Jesús en las Bodas de Caná',
        scripture: '«Haced lo que Él os diga.»',
        scriptureRef: 'Juan 2, 5',
        fruit: 'Confianza en la intercesión materna de María',
        reflection: 'Escuchemos el consejo de María y entreguemos a Jesús nuestras carencias para que las transforme.',
      },
      {
        number: 3,
        title: 'El Anuncio del Reino de Dios invitando a la conversión',
        scripture: '«El tiempo se ha cumplido y el Reino de Dios está cerca; convertíos y creed en el Evangelio.»',
        scriptureRef: 'Marcos 1, 15',
        fruit: 'Conversión del corazón y amor al Evangelio',
        reflection: 'Acojamos con alegría el llamado de Jesús a cambiar de vida y construir su Reino de paz.',
      },
      {
        number: 4,
        title: 'La Transfiguración del Señor en el Monte Tabor',
        scripture: '«Su rostro se puso brillante como el sol y sus vestidos se volvieron blancos como la luz.»',
        scriptureRef: 'Mateo 17, 2',
        fruit: 'Deseo de santidad y contemplación',
        reflection: 'Dejémonos iluminar por el rostro glorioso de Cristo para ser luz en medio del mundo.',
      },
      {
        number: 5,
        title: 'La Institución de la Sagrada Eucaristía',
        scripture: '«Tomad y comed, esto es mi cuerpo... Haced esto en conmemoración mía.»',
        scriptureRef: 'Mateo 26, 26; Lucas 22, 19',
        fruit: 'Amor ardiente a la Eucaristía y unidad fraterna',
        reflection: 'Adoremos a Jesús realmente presente en el Pan de Vida, alimento de nuestra alma.',
      },
    ],
  },
};

export const MYSTERY_SET_ORDER: MysterySetId[] = [
  'gozosos',
  'luminosos',
  'dolorosos',
  'gloriosos',
];

export function getRecommendedMysterySetId(date: Date = new Date()): MysterySetId {
  const day = date.getDay();
  switch (day) {
    case 1:
    case 6:
      return 'gozosos';
    case 2:
    case 5:
      return 'dolorosos';
    case 4:
      return 'luminosos';
    case 3:
    case 0:
    default:
      return 'gloriosos';
  }
}

export function getDayNameEs(date: Date = new Date()): string {
  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  return days[date.getDay()];
}

const PRAYERS = {
  signOfCross: {
    guia: 'Por la señal de la Santa Cruz, de nuestros enemigos líbranos Señor, Dios nuestro.',
    respuesta: 'En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.',
  },
  openingInvocation: {
    guia: 'Señor, ábreme los labios.',
    respuesta: 'Y mi boca proclamará tu alabanza. Dios mío, ven en mi auxilio. Señor, date prisa en socorrerme.',
  },
  creed: {
    todos:
      'Creo en Dios, Padre Todopoderoso, Creador del cielo y de la tierra. Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de Santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios, Padre Todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos. Creo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén.',
  },
  ourFather: {
    guia: 'Padre nuestro que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu Reino; hágase tu voluntad en la tierra como en el cielo.',
    respuesta:
      'Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.',
  },
  hailMary: {
    guia: 'Dios te salve, María, llena eres de gracia; el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús.',
    respuesta:
      'Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.',
  },
  gloryBe: {
    guia: 'Gloria al Padre, y al Hijo, y al Espíritu Santo.',
    respuesta: 'Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.',
  },
  fatima: {
    todos:
      'Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu divina misericordia. Amén.',
  },
  salve: {
    todos:
      'Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A ti llamamos los desterrados hijos de Eva; a ti suspiramos, gimiendo y llorando, en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clementísima, oh piadosa, oh dulce Virgen María! Ruega por nosotros, Santa Madre de Dios, para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo. Amén.',
  },
  closingPrayer: {
    todos:
      'Oh Dios, cuyo unigénito Hijo, con su vida, muerte y resurrección, nos alcanzó el premio de la vida eterna: concédenos a los que recordamos estos misterios del Santo Rosario imitar lo que contienen y alcanzar lo que prometen. Por el mismo Jesucristo, nuestro Señor. Amén.',
  },
};

const INTRO_VIRTUES = [
  'Por el aumento de la Fe',
  'Por el aumento de la Esperanza',
  'Por el aumento de la Caridad',
];

const ORDINALS = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto'];

export function buildRosarySteps(setId: MysterySetId): PrayerStep[] {
  const mysterySet = MYSTERY_SETS[setId];
  const steps: PrayerStep[] = [];
  let idx = 0;

  const pushStep = (step: Omit<PrayerStep, 'index'>) => {
    steps.push({ ...step, index: idx++ });
  };

  // 1. Señal de la Cruz (Crucifijo)
  pushStep({
    beadId: 'crucifix',
    beadKind: 'crucifix',
    category: 'opening',
    title: 'Señal de la Cruz e Inicio',
    subtitle: `${mysterySet.name} · Crucifijo`,
    decadeIndex: 0,
    hailMaryNumber: null,
    isMajorTransition: true,
    sections: [
      { role: 'guia', label: 'Guía', text: PRAYERS.signOfCross.guia },
      { role: 'respuesta', label: 'Respuesta', text: PRAYERS.signOfCross.respuesta },
      { role: 'guia', label: 'Invocación', text: PRAYERS.openingInvocation.guia },
      { role: 'respuesta', label: 'Respuesta', text: PRAYERS.openingInvocation.respuesta },
    ],
    spokenText: `${PRAYERS.signOfCross.guia} ${PRAYERS.signOfCross.respuesta}`,
  });

  // 2. Credo (Crucifijo)
  pushStep({
    beadId: 'crucifix',
    beadKind: 'crucifix',
    category: 'creed',
    title: 'Credo de los Apóstoles',
    subtitle: 'Profesión de Fe · Crucifijo',
    decadeIndex: 0,
    hailMaryNumber: null,
    sections: [{ role: 'todos', label: 'Todos', text: PRAYERS.creed.todos }],
    spokenText: PRAYERS.creed.todos,
  });

  // 3. Padre Nuestro inicial
  pushStep({
    beadId: 'intro-of',
    beadKind: 'large',
    category: 'our_father',
    title: 'Padre Nuestro',
    subtitle: 'Por las intenciones del Santo Padre',
    decadeIndex: 0,
    hailMaryNumber: null,
    sections: [
      { role: 'guia', label: 'Guía', text: PRAYERS.ourFather.guia },
      { role: 'respuesta', label: 'Respuesta', text: PRAYERS.ourFather.respuesta },
    ],
    spokenText: `${PRAYERS.ourFather.guia} ${PRAYERS.ourFather.respuesta}`,
  });

  // 4-6. 3 Avemarías iniciales
  for (let i = 0; i < 3; i++) {
    pushStep({
      beadId: `intro-hm-${i + 1}`,
      beadKind: 'small',
      category: 'hail_mary',
      title: `Avemaría ${i + 1} de 3`,
      subtitle: INTRO_VIRTUES[i],
      decadeIndex: 0,
      hailMaryNumber: i + 1,
      sections: [
        { role: 'guia', label: 'Guía', text: PRAYERS.hailMary.guia },
        { role: 'respuesta', label: 'Respuesta', text: PRAYERS.hailMary.respuesta },
      ],
      spokenText: `${INTRO_VIRTUES[i]}. ${PRAYERS.hailMary.guia} ${PRAYERS.hailMary.respuesta}`,
    });
  }

  // 7. Gloria inicial (antes de la primera decena)
  pushStep({
    beadId: 'intro-glory',
    beadKind: 'large',
    category: 'glory_be',
    title: 'Gloria al Padre',
    subtitle: 'Preparación para los Misterios',
    decadeIndex: 0,
    hailMaryNumber: null,
    sections: [
      { role: 'guia', label: 'Guía', text: PRAYERS.gloryBe.guia },
      { role: 'respuesta', label: 'Respuesta', text: PRAYERS.gloryBe.respuesta },
    ],
    spokenText: `${PRAYERS.gloryBe.guia} ${PRAYERS.gloryBe.respuesta}`,
  });

  // 5 Decenas
  for (let d = 0; d < 5; d++) {
    const decadeNum = d + 1;
    const mystery = mysterySet.mysteries[d];
    const mysteryBeadId = `d${decadeNum}-of`;

    // Anuncio del Misterio + Padre Nuestro
    pushStep({
      beadId: mysteryBeadId,
      beadKind: 'large',
      category: 'mystery',
      title: `${ORDINALS[d]} Misterio: ${mystery.title}`,
      subtitle: `${mysterySet.shortName} · Padre Nuestro`,
      decadeIndex: decadeNum,
      hailMaryNumber: null,
      mystery,
      isMajorTransition: true,
      sections: [
        {
          role: 'meditacion',
          label: `Meditación · Fruto: ${mystery.fruit}`,
          text: `${mystery.scripture} (${mystery.scriptureRef}) — ${mystery.reflection}`,
        },
        { role: 'guia', label: 'Padre Nuestro · Guía', text: PRAYERS.ourFather.guia },
        { role: 'respuesta', label: 'Respuesta', text: PRAYERS.ourFather.respuesta },
      ],
      spokenText: `${ORDINALS[d]} Misterio ${mysterySet.shortName}: ${mystery.title}. ${mystery.reflection} ${PRAYERS.ourFather.guia} ${PRAYERS.ourFather.respuesta}`,
    });

    // 10 Avemarías
    for (let h = 1; h <= 10; h++) {
      pushStep({
        beadId: `d${decadeNum}-hm-${h}`,
        beadKind: 'small',
        category: 'hail_mary',
        title: `Avemaría ${h} de 10`,
        subtitle: `${ORDINALS[d]} Misterio · ${mystery.title}`,
        decadeIndex: decadeNum,
        hailMaryNumber: h,
        mystery,
        sections: [
          { role: 'guia', label: 'Guía', text: PRAYERS.hailMary.guia },
          { role: 'respuesta', label: 'Respuesta', text: PRAYERS.hailMary.respuesta },
        ],
        spokenText: `${PRAYERS.hailMary.guia} ${PRAYERS.hailMary.respuesta}`,
      });
    }

    // Gloria + Oración de Fátima (al cerrar la decena)
    pushStep({
      beadId: `d${decadeNum}-hm-10`,
      beadKind: 'small',
      category: 'glory_be',
      title: 'Gloria y Jaculatoria de Fátima',
      subtitle: `Cierre del ${ORDINALS[d]} Misterio`,
      decadeIndex: decadeNum,
      hailMaryNumber: null,
      mystery,
      sections: [
        { role: 'guia', label: 'Gloria · Guía', text: PRAYERS.gloryBe.guia },
        { role: 'respuesta', label: 'Respuesta', text: PRAYERS.gloryBe.respuesta },
        { role: 'todos', label: 'Jaculatoria de Fátima', text: PRAYERS.fatima.todos },
      ],
      spokenText: `${PRAYERS.gloryBe.guia} ${PRAYERS.gloryBe.respuesta} ${PRAYERS.fatima.todos}`,
    });
  }

  // Salve Regina (Medalla Central)
  pushStep({
    beadId: 'medallion',
    beadKind: 'medallion',
    category: 'salve',
    title: 'La Salve',
    subtitle: 'Medalla Central · Oración a la Reina del Cielo',
    decadeIndex: 6,
    hailMaryNumber: null,
    isMajorTransition: true,
    sections: [{ role: 'todos', label: 'Todos', text: PRAYERS.salve.todos }],
    spokenText: PRAYERS.salve.todos,
  });

  // Oración Final + Señal de la Cruz
  pushStep({
    beadId: 'medallion',
    beadKind: 'medallion',
    category: 'closing',
    title: 'Oración Final y Despedida',
    subtitle: 'Conclusión del Santo Rosario',
    decadeIndex: 6,
    hailMaryNumber: null,
    sections: [
      { role: 'todos', label: 'Oración Final', text: PRAYERS.closingPrayer.todos },
      {
        role: 'todos',
        label: 'Señal de la Cruz',
        text: 'En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.',
      },
    ],
    spokenText: `${PRAYERS.closingPrayer.todos} En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.`,
  });

  return steps;
}
