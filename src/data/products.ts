import type { ProductCategory } from '../types/game';

// Marcas e produtos são FICTÍCIOS (evita uso de marcas registradas).
export const CATEGORY_INFO: Record<ProductCategory, { label: string; shelf: string; emoji: string; color: number }> = {
  biscoitos: { label: 'Biscoitos', shelf: 'Gôndola 1', emoji: '🍪', color: 0xffb347 },
  limpeza: { label: 'Limpeza', shelf: 'Gôndola 2', emoji: '🧴', color: 0x4dd0ff },
  enlatados: { label: 'Enlatados', shelf: 'Gôndola 3', emoji: '🥫', color: 0xff5e5e },
  higiene: { label: 'Higiene', shelf: 'Gôndola 4', emoji: '🧼', color: 0xb388ff },
};

export const CATEGORIES: ProductCategory[] = ['biscoitos', 'limpeza', 'enlatados', 'higiene'];

export const PRODUCT_NAMES: Record<ProductCategory, string[]> = {
  biscoitos: ['Biscoito Tchuco', 'Rosquinha da Vó', 'Bolacha Lua Cheia', 'Wafer Madrugada', 'Polvilho Crocante'],
  limpeza: ['Sabão Espumão', 'Água Sanitária Brilho', 'Detergente Limão Zen', 'Desinfetante Lavanda', 'Esponja Dupla'],
  enlatados: ['Sardinha Maré Alta', 'Milho Dourado', 'Ervilha Feliz', 'Molho Tomatão', 'Atum do Seu Zé'],
  higiene: ['Sabonete Erva-Doce', 'Creme Dental Sorriso', 'Xampu Cachos', 'Papel Higiênico Nuvem', 'Desodorante Brisa'],
};

/** Itens para o caixa (preço em centavos). */
export const REGISTER_ITEMS: { name: string; cents: number }[] = [
  { name: 'Pão de forma', cents: 789 },
  { name: 'Café Madrugada 250g', cents: 1249 },
  { name: 'Refrigerante Guaraná Neon 2L', cents: 899 },
  { name: 'Leite integral 1L', cents: 549 },
  { name: 'Biscoito Tchuco', cents: 375 },
  { name: 'Miojo sabor galinha caipira', cents: 235 },
  { name: 'Pilha AA (par)', cents: 1190 },
  { name: 'Chiclete de tutti-frutti', cents: 50 },
  { name: 'Salgadinho Crocantão', cents: 685 },
  { name: 'Velas (pacote)', cents: 420 },
  { name: 'Água com gás', cents: 325 },
  { name: 'Coxinha de ontem (desconto)', cents: 150 },
];

/** Produtos impossíveis pedidos pelo Freguês Sem Rosto. */
export const IMPOSSIBLE_PRODUCTS = [
  'Leite condensado gasoso',
  'Biscoito de polvilho sabor silêncio',
  'Pilha que carrega o próprio tempo',
  'Fermento para fazer a noite crescer',
  'Sabonete que lava lembranças',
  'Guaraná sabor segunda-feira',
];
