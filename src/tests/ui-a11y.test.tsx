// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MinigameHost } from '../components/minigames/MinigameHost';
import { ConfirmDialog } from '../components/Modal';
import { ChaosMeter } from '../components/ChaosMeter';
import { AppStoreProvider } from '../hooks/useAppStore';
import { SettingsScreen } from '../features/settings/SettingsScreen';
import { createRng } from '../utils/rng';
import { createChangePuzzle } from '../game/minigames/changeMaking';
import { GoalBriefing } from '../features/game/GoalBriefing';
import { Hud } from '../features/game/Hud';
import { ShiftController } from '../game/systems/ShiftController';
import { offlineWeather } from '../services/weatherService';
import type { HudSnapshot } from '../types/game';

afterEach(cleanup);
// O jsdom não implementa canvas; o axe só usa para detectar ícones-ligadura.
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;

/** axe-core no jsdom (contraste de cor é verificado à parte, no navegador real). */
async function axeViolations(node: Element) {
  const res = await axe.run(node, { rules: { 'color-contrast': { enabled: false } } });
  return res.violations.map((v) => `${v.id}: ${v.help}`);
}

describe('Minigame do caixa (componente)', () => {
  it('monta o troco por clique e conclui com sucesso', () => {
    const puzzle = { items: [{ name: 'Pão', cents: 735 }], totalCents: 735, paidCents: 1000, changeCents: 265 };
    const onDone = vi.fn();
    render(<MinigameHost req={{ type: 'change', customerName: 'Dona Cida', line: 'Boa noite!', puzzle }} showHints onDone={onDone} />);
    fireEvent.click(screen.getByRole('button', { name: /adicionar 2 reais/i }));
    fireEvent.click(screen.getByRole('button', { name: /adicionar 50 centavos/i }));
    fireEvent.click(screen.getByRole('button', { name: /adicionar 10 centavos/i }));
    fireEvent.click(screen.getByRole('button', { name: /adicionar 5 centavos/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Entregar troco' }));
    expect(onDone).toHaveBeenCalledWith({ type: 'change', success: true, mistakes: 0, perfect: true });
  });
  it('erro mostra mensagem e Esc cancela sem penalidade', () => {
    const puzzle = createChangePuzzle(createRng('ui'));
    const onDone = vi.fn();
    render(<MinigameHost req={{ type: 'change', customerName: 'X', line: 'Y', puzzle }} showHints onDone={onDone} />);
    fireEvent.click(screen.getByRole('button', { name: 'Entregar troco' }));
    expect(screen.getByRole('status').textContent).toMatch(/Errado/);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onDone).toHaveBeenLastCalledWith(expect.objectContaining({ cancelled: true, mistakes: 0 }));
  });
  it('não tem violações de acessibilidade detectáveis pelo axe', async () => {
    const puzzle = createChangePuzzle(createRng('ax'));
    const { container } = render(<MinigameHost req={{ type: 'change', customerName: 'X', line: 'Y', puzzle }} showHints onDone={() => {}} />);
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('Outros componentes acessíveis', () => {
  it('quadro de luz: um botão religa a energia, com foco nele ao abrir', async () => {
    const onDone = vi.fn();
    const { container } = render(<MinigameHost req={{ type: 'power' }} showHints onDone={onDone} />);
    const btn = screen.getByRole('button', { name: /Religar a energia/ });
    expect(document.activeElement).toBe(btn);
    fireEvent.click(btn);
    expect(onDone).toHaveBeenCalledWith({ type: 'power', success: true, mistakes: 0 });
    expect(await axeViolations(container)).toEqual([]);
  });
  it('quadro de luz: Esc fecha sem religar a energia', () => {
    const onDone = vi.fn();
    render(<MinigameHost req={{ type: 'power' }} showHints onDone={onDone} />);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ type: 'power', cancelled: true }));
  });
  it('medidor de caos expõe valor e faixa para leitores de tela', () => {
    render(<ChaosMeter value={62} tier={2} />);
    const meter = screen.getByRole('meter');
    expect(meter.getAttribute('aria-valuenow')).toBe('62');
    expect(meter.getAttribute('aria-valuetext')).toContain('Tenso');
  });
  it('confirmação destrutiva é um alertdialog com foco em Cancelar', async () => {
    const { container } = render(<ConfirmDialog title="Apagar?" message="Não dá para desfazer." confirmLabel="Apagar" danger onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    expect(document.activeElement?.textContent).toBe('Cancelar');
    expect(await axeViolations(container)).toEqual([]);
  });
  it('resumo "Como vencer": foco em Começar, Esc também começa, sem violações', async () => {
    const onStart = vi.fn();
    const { container } = render(<GoalBriefing touch={false} onStart={onStart} />);
    expect(screen.getByRole('dialog', { name: /Como vencer/ })).toBeTruthy();
    expect(document.activeElement?.textContent).toMatch(/Começar o turno/);
    expect(screen.getByText(/porta da frente antes das 06:00/)).toBeTruthy();
    expect(await axeViolations(container)).toEqual([]);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(onStart).toHaveBeenCalled();
  });
  it('HUD mostra o próximo passo (versão curta no celular) sem violações', async () => {
    const ctrl = new ShiftController(1, ['biscoitos']);
    const hud: HudSnapshot = {
      clock: ctrl.clock,
      progress: 0,
      secondsLeft: ctrl.secondsLeft,
      chaos: 5,
      chaosTier: 0,
      objectives: ctrl.objectiveViews(),
      carrying: null,
      activeEvents: [],
      customersWaiting: 0,
      score: 0,
      lightsOut: false,
      closingUnlocked: false,
      nextStep: ctrl.nextStep(),
      forgivesLeft: 2,
    };
    const props = { hud, zone: 'Caixa', weather: offlineWeather(), showObjectives: true, onToggleObjectives: () => {}, onPause: () => {} };
    const { container, rerender } = render(<Hud {...props} compact={false} />);
    const status = screen.getByRole('status');
    expect(status.textContent).toContain('PRÓXIMO PASSO');
    expect(status.textContent).toContain('e depois feche a loja');
    expect(status.textContent).toMatch(/Falta: caixa/);
    expect(await axeViolations(container)).toEqual([]);
    rerender(<Hud {...props} compact />);
    expect(screen.getByRole('status').textContent).toContain('depois fechar a loja');
    expect(screen.getByRole('status').textContent).not.toMatch(/Falta:/);
  });
  it('tela de configurações sem violações detectáveis', async () => {
    const { container } = render(
      <AppStoreProvider>
        <SettingsScreen onBack={() => {}} />
      </AppStoreProvider>,
    );
    expect(screen.getByLabelText(/Volume geral/)).toBeTruthy();
    expect(await axeViolations(container)).toEqual([]);
  });
});
