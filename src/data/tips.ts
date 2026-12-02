import type { ThreatId } from '../types/game';

export const LOADING_TIPS = [
  'O relógio da parede marca a madrugada: o turno acaba às 06:00.',
  'Clientes esperando aumentam o caos. Passe no caixa sempre que puder.',
  'Pegue o rodo no balde (canto do caixa) antes de limpar sujeiras.',
  'Quando a luz cair, o quadro de energia fica no Depósito.',
  'Geladeira abriu sozinha? Feche antes que algo saia de lá.',
  'O boneco de posto só anda quando você NÃO está olhando.',
  'A Sombra do apagão odeia a sua lanterna. Encare-a.',
  'Telefone tocando? Às vezes quem liga sabe onde estão as chaves.',
  'Só dá para fechar a loja depois de cumprir as tarefas obrigatórias.',
  'No desafio diário todo mundo enfrenta a mesma sequência de eventos.',
];

/** Explicação da derrota + dica (ajuda o jogador a entender por que perdeu). */
export const THREAT_LOSS: Record<ThreatId, { name: string; explanation: string; tip: string }> = {
  mascot: {
    name: 'Seu Biruta, o boneco de posto',
    explanation: 'O boneco inflável te alcançou enquanto você estava de costas para ele.',
    tip: 'Mantenha o boneco no campo de visão da lanterna ou desligue o soprador perto da entrada.',
  },
  freezer: {
    name: 'Friozinho, a coisa do freezer',
    explanation: 'A geladeira ficou aberta tempo demais e o Friozinho te abraçou. Gelado.',
    tip: 'Quando uma geladeira abrir sozinha, feche-a rápido. Fechar a porta puxa o Friozinho de volta.',
  },
  shadow: {
    name: 'A Sombra do apagão',
    explanation: 'No escuro, a Sombra seguiu o barulho dos seus passos.',
    tip: 'Durante o apagão, aponte a lanterna para a Sombra (ela recua) e vá direto ao quadro de luz no Depósito.',
  },
  faceless: {
    name: 'O Freguês Sem Rosto',
    explanation: 'Você negou (ou ignorou) o pedido impossível e ele resolveu te acompanhar até o fim do turno.',
    tip: 'Aceite procurar o produto impossível na mesa de conferência do Estoque e entregue no caixa.',
  },
};

export const CHAOS_LOSS = {
  explanation: 'O caos chegou a 100%. A loja virou um evento paranormal com promoção.',
  tip: 'Atenda clientes antes que a paciência acabe, resolva eventos rápido e evite erros no caixa.',
};

export const TIME_LOSS = {
  explanation: 'Deu 06:00 e a loja não foi fechada. O gerente chegou e viu tudo.',
  tip: 'Acompanhe a lista de tarefas: o fechamento só libera depois das obrigatórias e leva cerca de 40 segundos.',
};
