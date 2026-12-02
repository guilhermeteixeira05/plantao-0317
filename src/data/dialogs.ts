import type { DecisionDialog } from '../game/minigames/types';

// Diálogos de decisão. As consequências de cada opção são aplicadas pela cena
// (ShiftScene) de acordo com o `id` da opção escolhida.

export function phoneDialog(variant: number, keyHint: string): DecisionDialog {
  const texts = [
    'Alô? ...aqui é você. Às 05:59. Não esquece a porta dos fundos. E as chaves estão ' + keyHint + '.',
    '*chiado* ...Mercadinho? Vocês têm pilha? Eu vejo vocês daqui. Bonito o seu crachá.',
    'Boa noite, é da pizzaria? ...Não? Então por que tem uma pizza de calabresa no seu estoque?',
  ];
  return {
    id: 'phone',
    title: 'Telefone tocando',
    speaker: 'Número desconhecido',
    text: texts[variant % texts.length],
    options: [
      { id: 'listen', label: 'Ouvir com atenção', description: 'Pode revelar algo útil.' },
      { id: 'ask', label: '"Quem está falando?"', description: 'Educação acima de tudo.' },
      { id: 'hangup', label: 'Desligar na hora', description: 'Ninguém liga às 4 da manhã.' },
    ],
  };
}

export function facelessDialog(product: string): DecisionDialog {
  return {
    id: 'faceless',
    title: 'Pedido impossível',
    speaker: 'Freguês Sem Rosto',
    text: `Boa noite. Eu quero... ${product}. Vocês sempre têm. Vocês SEMPRE têm.`,
    options: [
      { id: 'search', label: 'Vou procurar no estoque', description: 'Procure na mesa de conferência e traga até o caixa.' },
      { id: 'deny', label: '"Não temos isso, senhor."', description: 'Tecnicamente verdade. Arriscado.' },
    ],
  };
}

export function noisyBoxDialog(): DecisionDialog {
  return {
    id: 'noisyBox',
    title: 'Barulho no estoque',
    speaker: 'Caixa de papelão',
    text: 'A caixa treme. Tem algo arranhando por dentro. Na etiqueta está escrito apenas "NÃO".',
    options: [
      { id: 'open', label: 'Abrir a caixa', description: 'Curiosidade é o combustível do plantonista.' },
      { id: 'tape', label: 'Passar mais fita adesiva', description: 'Problema do turno da manhã.' },
    ],
  };
}

export function voucherDialog(): DecisionDialog {
  return {
    id: 'voucher',
    title: 'Forma de pagamento duvidosa',
    speaker: 'Senhora de Chapéu',
    text: 'Aceita este vale-refeição de 1998? Tem um carimbo de "válido para sempre" que eu mesma fiz.',
    options: [
      { id: 'refuse', label: 'Recusar com educação', description: 'Ela paga em dinheiro.' },
      { id: 'accept', label: 'Aceitar o vale', description: 'O caixa não vai fechar...' },
    ],
  };
}
