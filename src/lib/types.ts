export type Contest = {
  id: string;
  time: string;
  name: string;
};

export type AnimalGroup = {
  group: number;
  animal: string;
  numbers: string[];
};

export type BetType = 
  | 'milhar'
  | 'centena'
  | 'dezena'
  | 'grupo'
  | 'duque_de_grupo'
  | 'terno_de_grupo'
  | 'passe';
