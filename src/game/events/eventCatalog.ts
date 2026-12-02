import type { DifficultyId, ThreatId, WeatherCondition } from '../../types/game';

/**
 * Catálogo de eventos aleatórios. Para criar um novo evento:
 *  1) adicione a definição aqui (dados: peso, restrições, caos por segundo);
 *  2) implemente start/resolve no EventRuntime (efeito no mundo).
 * O EventDirector só conhece estes dados — é independente do Phaser e testável.
 */
export type EventId =
  | 'blackout'
  | 'fridge_open'
  | 'ghost_customer'
  | 'phone_call'
  | 'products_fall'
  | 'mascot_moves'
  | 'stock_noise'
  | 'impossible_product'
  | 'storm_door'
  | 'card_machine'
  | 'radio'
  | 'flicker';

export type EventKind = 'threat' | 'decision' | 'task' | 'ambience';

export interface WeatherBoost {
  conditions?: Partial<Record<WeatherCondition, number>>;
  /** Multiplicador quando a temperatura real passa de 28 °C. */
  hot?: number;
}

export interface EventDef {
  id: EventId;
  title: string;
  emoji: string;
  /** Descrição para o jogador/documentação. */
  description: string;
  /** O que fazer (exibido no HUD enquanto ativo). */
  hint: string;
  kind: EventKind;
  weight: number;
  minDifficulty: DifficultyId;
  /** Não acontece antes desta fração do turno. */
  minProgress: number;
  maxPerShift: number;
  threat?: ThreatId;
  weather?: WeatherBoost;
  /** Caos gerado por segundo enquanto não resolvido. */
  chaosPerSecond: number;
  /** Eventos de ambientação expiram sozinhos. */
  timeoutSeconds?: number;
}

export const EVENT_CATALOG: Record<EventId, EventDef> = {
  blackout: {
    id: 'blackout',
    title: 'Apagão!',
    emoji: '⚡',
    description: 'A energia cai. Só a lanterna funciona e algo se move no escuro.',
    hint: 'Vá ao quadro de luz no Depósito e religue os disjuntores.',
    kind: 'threat',
    weight: 1,
    minDifficulty: 1,
    minProgress: 0.2,
    maxPerShift: 1,
    threat: 'shadow',
    weather: { conditions: { storm: 1.8, rain: 1.2 } },
    chaosPerSecond: 0.45,
  },
  fridge_open: {
    id: 'fridge_open',
    title: 'Geladeira abriu sozinha',
    emoji: '🧊',
    description: 'Uma porta de geladeira se abre sozinha e uma névoa gelada escapa.',
    hint: 'Feche a geladeira antes que o Friozinho saia.',
    kind: 'threat',
    weight: 1.2,
    minDifficulty: 1,
    minProgress: 0.1,
    maxPerShift: 3,
    threat: 'freezer',
    weather: { hot: 1.6 },
    chaosPerSecond: 0.3,
  },
  ghost_customer: {
    id: 'ghost_customer',
    title: 'Cliente que sumiu',
    emoji: '👻',
    description: 'O sininho toca, alguém entra, anda até um corredor... e desaparece, deixando um produto no chão.',
    hint: 'Leve o produto abandonado de volta à gôndola certa.',
    kind: 'task',
    weight: 1,
    minDifficulty: 1,
    minProgress: 0.05,
    maxPerShift: 2,
    chaosPerSecond: 0.12,
  },
  phone_call: {
    id: 'phone_call',
    title: 'Telefone tocando',
    emoji: '📞',
    description: 'O telefone da área de funcionários toca. Ninguém deveria ligar a essa hora.',
    hint: 'Atenda o telefone na Área de Funcionários.',
    kind: 'decision',
    weight: 1,
    minDifficulty: 1,
    minProgress: 0.05,
    maxPerShift: 2,
    chaosPerSecond: 0.25,
    timeoutSeconds: 28,
  },
  products_fall: {
    id: 'products_fall',
    title: 'Produtos caindo',
    emoji: '🫙',
    description: 'Uma gôndola inteira resolve derrubar produtos sozinha.',
    hint: 'Limpe a bagunça no corredor (precisa do rodo).',
    kind: 'task',
    weight: 1.1,
    minDifficulty: 1,
    minProgress: 0.05,
    maxPerShift: 3,
    chaosPerSecond: 0,
  },
  mascot_moves: {
    id: 'mascot_moves',
    title: 'O boneco mudou de lugar',
    emoji: '🎈',
    description: 'Seu Biruta, o boneco inflável da promoção, não está onde estava.',
    hint: 'Não dê as costas para o boneco. Desligue o soprador na entrada.',
    kind: 'threat',
    weight: 1,
    minDifficulty: 1,
    minProgress: 0.15,
    maxPerShift: 2,
    threat: 'mascot',
    chaosPerSecond: 0.2,
    timeoutSeconds: 40,
  },
  stock_noise: {
    id: 'stock_noise',
    title: 'Barulho no estoque',
    emoji: '📦',
    description: 'Uma caixa no fundo do estoque está tremendo e fazendo barulho.',
    hint: 'Investigue a caixa barulhenta no Estoque.',
    kind: 'decision',
    weight: 0.9,
    minDifficulty: 1,
    minProgress: 0.1,
    maxPerShift: 2,
    chaosPerSecond: 0.15,
  },
  impossible_product: {
    id: 'impossible_product',
    title: 'Pedido impossível',
    emoji: '❔',
    description: 'O Freguês Sem Rosto quer comprar um produto que não existe. E insiste.',
    hint: 'Vá ao caixa e responda ao Freguês Sem Rosto.',
    kind: 'threat',
    weight: 0.9,
    minDifficulty: 2,
    minProgress: 0.25,
    maxPerShift: 1,
    threat: 'faceless',
    chaosPerSecond: 0.3,
  },
  storm_door: {
    id: 'storm_door',
    title: 'Chuva forte na entrada',
    emoji: '🌧️',
    description: 'O vento escancara a porta da frente e a chuva entra na loja.',
    hint: 'Feche a porta da frente e seque as poças da entrada.',
    kind: 'task',
    weight: 0.5,
    minDifficulty: 1,
    minProgress: 0.1,
    maxPerShift: 1,
    weather: { conditions: { rain: 3, storm: 4, drizzle: 2 } },
    chaosPerSecond: 0.35,
  },
  card_machine: {
    id: 'card_machine',
    title: 'Maquininha travou',
    emoji: '💳',
    description: 'A maquininha de cartão exibe "ERRO 0317" e ninguém consegue pagar.',
    hint: 'Reinicie a maquininha no caixa.',
    kind: 'task',
    weight: 0.9,
    minDifficulty: 1,
    minProgress: 0.1,
    maxPerShift: 1,
    chaosPerSecond: 0.2,
  },
  radio: {
    id: 'radio',
    title: 'Rádio ligou sozinho',
    emoji: '📻',
    description: 'O rádio da copa liga sozinho tocando forró ao contrário.',
    hint: 'Desligue o rádio na Área de Funcionários.',
    kind: 'task',
    weight: 0.8,
    minDifficulty: 1,
    minProgress: 0.05,
    maxPerShift: 1,
    chaosPerSecond: 0.3,
  },
  flicker: {
    id: 'flicker',
    title: 'Lâmpadas piscando',
    emoji: '💡',
    description: 'As lâmpadas piscam. Por um instante, tem gente demais no corredor.',
    hint: 'Só um susto. Continue trabalhando.',
    kind: 'ambience',
    weight: 0.8,
    minDifficulty: 1,
    minProgress: 0,
    maxPerShift: 2,
    weather: { conditions: { storm: 2 } },
    chaosPerSecond: 0,
    timeoutSeconds: 6,
  },
};

export const EVENT_IDS = Object.keys(EVENT_CATALOG) as EventId[];
