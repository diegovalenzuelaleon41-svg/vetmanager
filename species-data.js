export const OTHER_SPECIES = 'otro';

export const speciesGroups = [
  {
    label: 'Mamíferos comunes',
    options: [
      ['Canina', 'Perro'], ['Felina', 'Gato'], ['conejo', 'Conejo'],
      ['hamster', 'Hámster'], ['cobayo', 'Cobayo (Cuy)'], ['huron', 'Hurón'],
      ['chinchilla', 'Chinchilla'], ['roedor', 'Rata / Ratón doméstico'],
    ],
  },
  {
    label: 'Aves',
    options: [
      ['loro', 'Loro / Cotorra'], ['periquito', 'Periquito'], ['canario', 'Canario'],
      ['tortolita', 'Tortolita'], ['gallina', 'Gallina (mascota)'],
    ],
  },
  {
    label: 'Reptiles y anfibios',
    options: [
      ['tortuga', 'Tortuga (terrestre/acuática)'], ['iguana', 'Iguana'],
      ['lagarto', 'Lagarto / Gecko'], ['serpiente', 'Serpiente'], ['rana', 'Rana / Sapo'],
    ],
  },
  {
    label: 'Otros',
    options: [['pez', 'Pez'], [OTHER_SPECIES, 'Otro (Especificar)']],
  },
];

export const speciesLabels = new Map(speciesGroups.flatMap(({ options }) => options));
