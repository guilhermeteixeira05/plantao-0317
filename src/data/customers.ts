// Tipos de cliente. "Estranhos" alteram o minigame do caixa ou exigem decisão.

export type CustomerKind = 'normal' | 'coins' | 'oldVoucher' | 'whisper' | 'backwards';

export interface CustomerProfile {
  kind: CustomerKind;
  names: string[];
  lines: string[];
  strange: boolean;
}

export const CUSTOMER_PROFILES: CustomerProfile[] = [
  {
    kind: 'normal',
    strange: false,
    names: ['Dona Cida', 'Seu Valdir', 'Moça do Uber', 'Entregador Kauã', 'Vigia Tonho', 'Estudante Bia'],
    lines: ['Boa noite! Só isso aqui.', 'Nossa, aberto essa hora? Que bom.', 'Rapidinho que o motor tá ligado.', 'Tem troco pra cinquenta?'],
  },
  {
    kind: 'coins',
    strange: true,
    names: ['Moço das Moedinhas'],
    lines: ['Pago tudo em moeda. Juntei o ano inteiro.', 'Conta direitinho, hein? *tilinta*'],
  },
  {
    kind: 'oldVoucher',
    strange: true,
    names: ['Senhora de Chapéu'],
    lines: ['Aceita vale-refeição de 1998? Está dentro da validade... na minha cabeça.'],
  },
  {
    kind: 'whisper',
    strange: true,
    names: ['Cliente Sussurrante'],
    lines: ['*sussurrando* ...você também ouviu o freezer?', '*sussurrando* não olha pro mascote.'],
  },
  {
    kind: 'backwards',
    strange: true,
    names: ['Homem ao Contrário'],
    lines: ['!etio ab', '?atejracas ad acos ed ociuqnar mU'],
  },
];
