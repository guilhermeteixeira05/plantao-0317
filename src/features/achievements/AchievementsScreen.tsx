import { ScreenFrame } from '../../components/ScreenFrame';
import { ACHIEVEMENTS } from '../../data/achievements';
import { useAppStore } from '../../hooks/useAppStore';

export function AchievementsScreen({ onBack }: { onBack: () => void }) {
  const { save } = useAppStore();
  const total = ACHIEVEMENTS.length;
  const have = ACHIEVEMENTS.filter((a) => save.achievements[a.id]).length;
  return (
    <ScreenFrame title="Conquistas" onBack={onBack}>
      <p>
        Desbloqueadas: <strong>{have}</strong> de {total}
      </p>
      <ul className="ach-grid">
        {ACHIEVEMENTS.map((a) => {
          const at = save.achievements[a.id];
          const hidden = a.secret && !at;
          return (
            <li key={a.id} className={`ach ${at ? 'unlocked' : 'locked'}`}>
              <span className="icon" aria-hidden="true">
                {hidden ? '❓' : a.icon}
              </span>
              <span>
                <strong>{hidden ? 'Conquista secreta' : a.title}</strong>
                <span className="sr-only">{at ? ' — desbloqueada' : ' — bloqueada'}</span>
                <br />
                <small className="muted">{hidden ? 'Continue jogando para descobrir.' : a.description}</small>
                {at && (
                  <>
                    <br />
                    <small>✔ {new Date(at).toLocaleDateString('pt-BR')}</small>
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </ScreenFrame>
  );
}
