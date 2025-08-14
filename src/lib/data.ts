import type { Contest, AnimalGroup } from './types';

export const contests: Contest[] = [
  { id: 'ptm', time: '11:20', name: 'PTM' },
  { id: 'pt', time: '14:20', name: 'PT' },
  { id: 'ptv', time: '16:20', name: 'PTV' },
  { id: 'ptn', time: '18:20', name: 'PTN' },
  { id: 'cor', time: '21:20', name: 'COR' },
];

export const animalGroups: AnimalGroup[] = [
  { group: 1, animal: 'Avestruz', numbers: ['01', '02', '03', '04'] },
  { group: 2, animal: 'Águia', numbers: ['05', '06', '07', '08'] },
  { group: 3, animal: 'Burro', numbers: ['09', '10', '11', '12'] },
  { group: 4, animal: 'Borboleta', numbers: ['13', '14', '15', '16'] },
  { group: 5, animal: 'Cachorro', numbers: ['17', '18', '19', '20'] },
  { group: 6, animal: 'Cabra', numbers: ['21', '22', '23', '24'] },
  { group: 7, animal: 'Carneiro', numbers: ['25', '26', '27', '28'] },
  { group: 8, animal: 'Camelo', numbers: ['29', '30', '31', '32'] },
  { group: 9, animal: 'Cobra', numbers: ['33', '34', '35', '36'] },
  { group: 10, animal: 'Coelho', numbers: ['37', '38', '39', '40'] },
  { group: 11, animal: 'Cavalo', numbers: ['41', '42', '43', '44'] },
  { group: 12, animal: 'Elefante', numbers: ['45', '46', '47', '48'] },
  { group: 13, animal: 'Galo', numbers: ['49', '50', '51', '52'] },
  { group: 14, animal: 'Gato', numbers: ['53', '54', '55', '56'] },
  { group: 15, animal: 'Jacaré', numbers: ['57', '58', '59', '60'] },
  { group: 16, animal: 'Leão', numbers: ['61', '62', '63', '64'] },
  { group: 17, animal: 'Macaco', numbers: ['65', '66', '67', '68'] },
  { group: 18, animal: 'Porco', numbers: ['69', '70', '71', '72'] },
  { group: 19, animal: 'Pavão', numbers: ['73', '74', '75', '76'] },
  { group: 20, animal: 'Peru', numbers: ['77', '78', '79', '80'] },
  { group: 21, animal: 'Touro', numbers: ['81', '82', '83', '84'] },
  { group: 22, animal: 'Tigre', numbers: ['85', '86', '87', '88'] },
  { group: 23, animal: 'Urso', numbers: ['89', '90', '91', '92'] },
  { group: 24, animal: 'Veado', numbers: ['93', '94', '95', '96'] },
  { group: 25, animal: 'Vaca', numbers: ['97', '98', '99', '00'] },
];

export const betTypes = [
    { value: 'milhar', label: 'Milhar' },
    { value: 'centena', label: 'Centena' },
    { value: 'dezena', label: 'Dezena' },
    { value: 'grupo', label: 'Grupo' },
    { value: 'duque_de_grupo', label: 'Duque de Grupo' },
    { value: 'terno_de_grupo', label: 'Terno de Grupo' },
    { value: 'passe', label: 'Passe' },
]
