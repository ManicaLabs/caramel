import React, { useState } from 'react';
import { Star } from 'lucide-react';
import {
  isChildFullyMastered,
  MAX_SKILL_LEVEL,
  SURVIVAL_SKILLS,
  TRAIN_COST_LEAVES,
  type FamilyState,
  type SurvivalSkillId,
} from '../game/simulation';
import { Card } from './Cards';
import { KoalaFace } from './KoalaFace';

interface KoalaSchoolModalProps {
  family: FamilyState;
  onSelectSkill: (childId: string, skillId: SurvivalSkillId) => void;
  onTrainChild: (childId: string) => {
    trained: boolean;
    leveledUp: boolean;
    graduatedNow: boolean;
    reason?: string;
  };
  onGraduateToSanctuary: (childId: string) => {
    graduatedName: string | null;
    newBabyName: string | null;
    reason?: string;
  };
  onClose: () => void;
}

export const KoalaSchoolModal: React.FC<KoalaSchoolModalProps> = ({
  family,
  onSelectSkill,
  onTrainChild,
  onGraduateToSanctuary,
  onClose,
}) => {
  const [childId, setChildId] = useState(
    () => (family.children.find((c) => c.stage !== 'baby') ?? family.children[0])?.id ?? '',
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const child = family.children.find((c) => c.id === childId) ?? family.children[0];
  const leaves = family.nestStock + family.basket;
  const mastered = Boolean(child && isChildFullyMastered(child));
  const canLeave = mastered || child?.stage === 'graduate';

  const train = () => {
    const res = onTrainChild(child.id);
    setFeedback(
      !res.trained
        ? res.reason ?? 'Pas de leçon pour le moment.'
        : res.graduatedNow
          ? `${child.name} a son diplôme !`
          : res.leveledUp
            ? `Bravo ! ${child.name} gagne une étoile.`
            : 'Bonne leçon ! Encore un peu pour une étoile.',
    );
  };

  const leaveNest = () => {
    const res = onGraduateToSanctuary(child.id);
    setFeedback(
      !res.graduatedName
        ? res.reason ?? 'Pas encore prêt à partir.'
        : `${res.graduatedName} part vivre dans son arbre${res.newBabyName ? `, et voici bébé ${res.newBabyName}` : ''} !`,
    );
  };

  return (
    <Card label="L’école des koalas" testId="koala-school-modal" className="is-school">
      <div className="mg-side">
        <h2 className="mg-title">L’école des koalas</h2>
        <div role="group" aria-label="Enfants" className="mg-kids">
          {family.children.map((c) => (
            <button
              key={c.id}
              type="button"
              data-testid={`school-child-${c.id}`}
              aria-pressed={c.id === child?.id}
              onClick={() => {
                setChildId(c.id);
                setFeedback(null);
              }}
            >
              <KoalaFace who={c.stage === 'student' ? 'kid' : c.stage} size={46} />
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {child && child.stage === 'baby' ? (
        <div className="mg-skills is-baby">
          <p className="mg-hint">{child.name} est encore au nid. Rapporte des feuilles : à 100 %, c’est l’école !</p>
          <span className="mg-goal-bar is-good" role="img" aria-label={`Grandi à ${Math.round(child.growthProgress)} %`}>
            <i style={{ width: `${Math.min(100, child.growthProgress)}%` }} />
          </span>
        </div>
      ) : child && (
        <div role="group" aria-label="Leçons" className="mg-skills">
          {Object.values(SURVIVAL_SKILLS).map((skill) => {
            const { level, xp } = child.skills[skill.id];
            const active = child.activeSkill === skill.id;
            return (
              <button
                key={skill.id}
                type="button"
                data-testid={`assign-skill-${skill.id}`}
                aria-pressed={active}
                onClick={() => {
                  onSelectSkill(child.id, skill.id);
                  setFeedback(null);
                }}
              >
                <span aria-hidden="true">{skill.icon}</span>
                <span>
                  <b>{skill.name}</b>
                  {active && level < MAX_SKILL_LEVEL ? (
                    <span className="mg-goal-bar"><i style={{ width: `${Math.min(100, xp)}%` }} /></span>
                  ) : <small>{skill.effect}</small>}
                </span>
                <span className="mg-stars" role="img" aria-label={`${level} étoile${level > 1 ? 's' : ''} sur ${MAX_SKILL_LEVEL}`}>
                  {Array.from({ length: MAX_SKILL_LEVEL }, (_, i) => <Star key={i} className={i < level ? 'is-on' : ''} />)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mg-side">
        <p className="mg-hint" role="status">
          {feedback ?? (child?.stage === 'baby' ? '' : canLeave
            ? `${child?.name} est prêt pour la grande vie dans son arbre !`
            : `Choisis une leçon. Tu as ${leaves} feuille${leaves > 1 ? 's' : ''}.`)}
        </p>
        <div className="mg-actions">
          {child && child.stage !== 'baby' && (canLeave ? (
            <button type="button" data-testid="graduate-sanctuary-btn" onClick={leaveNest} className="mg-go">
              Grand départ <i>🌳</i>
            </button>
          ) : (
            <button type="button" data-testid="train-child-btn" onClick={train} className="mg-go">
              Leçon <i className="is-cost">{TRAIN_COST_LEAVES} 🌿</i>
            </button>
          ))}
          <div className="mg-row">
            {canLeave && !mastered && (
              <button type="button" data-testid="train-child-btn" onClick={train} className="mg-btn">Leçon ({TRAIN_COST_LEAVES} 🌿)</button>
            )}
            <button type="button" onClick={onClose} className="mg-btn">Retour au jeu</button>
          </div>
        </div>
      </div>
    </Card>
  );
};
