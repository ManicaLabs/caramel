import React, { useState } from 'react';
import { X, GraduationCap, Sparkles, Trees } from 'lucide-react';
import {
  computeFamilyBonuses,
  isChildFullyMastered,
  MAX_SKILL_LEVEL,
  SURVIVAL_SKILLS,
  TRAIN_COST_LEAVES,
  type FamilyState,
  type SurvivalSkillId,
} from '../game/simulation';
import {
  EucalyptusLeafIcon,
  KoalaBadgeIcon,
  SchoolIcon,
  SkillIcon,
} from './KoalaIcons';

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

const SKILL_IDS: SurvivalSkillId[] = [
  'grimpette',
  'tri',
  'sieste',
  'danger',
  'saut',
];

export const KoalaSchoolModal: React.FC<KoalaSchoolModalProps> = ({
  family,
  onSelectSkill,
  onTrainChild,
  onGraduateToSanctuary,
  onClose,
}) => {
  const [selectedChildId, setSelectedChildId] = useState<string>(
    family.children.find((c) => c.stage !== 'baby')?.id ??
      family.children[0]?.id ??
      '',
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedChild =
    family.children.find((c) => c.id === selectedChildId) ?? family.children[0];
  const bonuses = computeFamilyBonuses(family.children, family.sanctuaryCount);
  const availableLeaves = family.nestStock + family.basket;
  const selectedFullyMastered = selectedChild
    ? isChildFullyMastered(selectedChild)
    : false;
  const canSanctuary = Boolean(
    selectedChild &&
      (selectedChild.stage === 'graduate' || selectedFullyMastered),
  );

  const handleGraduateSanctuary = (childId: string) => {
    const res = onGraduateToSanctuary(childId);
    if (!res.graduatedName) {
      setFeedback(res.reason ?? 'Envol impossible pour le moment.');
      return;
    }
    setFeedback(
      res.newBabyName
        ? `${res.graduatedName} s’envole vers le Sanctuaire (+bonus permanent) et Bébé ${res.newBabyName} rejoint le nid !`
        : `${res.graduatedName} s’envole vers le Sanctuaire et renforce tout le clan !`,
    );
  };

  const handleTrain = (childId: string) => {
    const res = onTrainChild(childId);
    if (!res.trained) {
      setFeedback(res.reason ?? 'Entraînement impossible pour le moment.');
      return;
    }
    if (res.graduatedNow) {
      setFeedback(
        `${selectedChild?.name} vient d’obtenir son diplôme de Koala Autonome !`,
      );
    } else if (res.leveledUp) {
      setFeedback(
        `Bravo ! ${selectedChild?.name} progresse au niveau supérieur !`,
      );
    } else {
      setFeedback(
        `Leçon réussie (+40 XP) grâce aux feuilles d’eucalyptus !`,
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="koala-school-title"
      data-testid="koala-school-modal"
    >
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#6e8a73] bg-[#1e2d23] text-[#f6f3ea] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#384d3e]">
          <div className="flex items-center gap-3">
            <SchoolIcon className="w-7 h-7" />
            <div>
              <h2
                id="koala-school-title"
                className="font-display text-xl font-bold text-[#fefce8]"
              >
                L’École des Koalas
              </h2>
              <p className="text-xs text-[#b7cab9]">
                Choisissez les compétences de survie et suivez les progrès de chaque enfant
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-[#d9f99d]">
              <EucalyptusLeafIcon className="w-4 h-4" />
              <span>
                Disponibles :{' '}
                <strong className="font-mono-num text-sm">
                  {availableLeaves}
                </strong>{' '}
                feuilles
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer l'école des koalas"
              className="w-9 h-9 rounded-lg border border-[#496250] flex items-center justify-center text-[#d8e3da] hover:bg-[#2c4033] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Enrolled Koala Children */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9db6a0]">
              Enfants de la famille ({family.children.length})
            </h3>

            <div className="space-y-2.5">
              {family.children.map((child) => {
                const isSelected = child.id === selectedChild?.id;
                const stageLabel =
                  child.stage === 'baby'
                    ? 'Bébé au nid'
                    : child.stage === 'graduate'
                      ? 'Koala diplômé'
                      : 'Élève koala';

                const activeDef = SURVIVAL_SKILLS[child.activeSkill];

                return (
                  <button
                    key={child.id}
                    type="button"
                    data-testid={`school-child-${child.id}`}
                    onClick={() => {
                      setSelectedChildId(child.id);
                      setFeedback(null);
                    }}
                    className={`w-full text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#2a3f31] border-[#a3e635]'
                        : 'bg-[#17231b] border-[#334639] hover:border-[#5b7762]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <KoalaBadgeIcon
                          role={child.stage === 'baby' ? 'baby' : 'student'}
                          className="w-8 h-8"
                        />
                        <div>
                          <div className="font-semibold text-sm text-[#fefce8] flex items-center gap-1.5">
                            <span>{child.name}</span>
                            {child.stage === 'graduate' && (
                              <GraduationCap className="w-4 h-4 text-[#fde68a]" />
                            )}
                          </div>
                          <div className="text-[11px] text-[#a7bca9]">
                            {stageLabel} · Humeur : {child.mood}
                          </div>
                        </div>
                      </div>
                    </div>

                    {child.stage === 'baby' ? (
                      <div className="mt-2.5">
                        <div className="flex justify-between text-[11px] text-[#fde68a] mb-1">
                          <span>Croissance vers l’école</span>
                          <span className="font-mono-num">
                            {Math.round(child.growthProgress)}%
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#111a14] overflow-hidden">
                          <div
                            className="h-full bg-[#f59e0b] rounded-full"
                            style={{ width: `${Math.min(100, child.growthProgress)}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 text-[11px] text-[#c8dec3]">
                        Cours actif : <strong>{activeDef.name}</strong>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Family Passive Bonuses Summary */}
            <div className="rounded-xl p-3.5 bg-[#16211a] border border-[#324638] space-y-1.5 text-xs">
              <div className="font-semibold text-[#fde68a] mb-1">
                Savoirs acquis par la famille
              </div>
              <div className="flex justify-between text-[#c9d7cb] gap-2">
                <span className="whitespace-nowrap">Vitesse d’escalade</span>
                <span className="font-mono-num font-semibold whitespace-nowrap">
                  +{Math.round(bonuses.speedBonus * 100)}%
                </span>
              </div>
              <div className="flex justify-between text-[#c9d7cb] gap-2">
                <span className="whitespace-nowrap">Jeunes pousses</span>
                <span className="font-mono-num font-semibold whitespace-nowrap">
                  +{Math.round(bonuses.tenderBonus * 100)}%
                </span>
              </div>
              <div className="flex justify-between text-[#c9d7cb] gap-2">
                <span className="whitespace-nowrap">Économie d’énergie</span>
                <span className="font-mono-num font-semibold whitespace-nowrap">
                  -{Math.round(bonuses.hungerReduction * 100)}% faim
                </span>
              </div>
              <div className="flex justify-between text-[#c9d7cb] gap-2">
                <span className="whitespace-nowrap">Protection vent & pies</span>
                <span className="font-mono-num font-semibold whitespace-nowrap">
                  -{Math.round(bonuses.dangerMitigation * 100)}%
                </span>
              </div>
              <div className="flex justify-between text-[#c9d7cb] gap-2">
                <span className="whitespace-nowrap">Récolte clan & élèves</span>
                <span className="font-mono-num font-semibold whitespace-nowrap">
                  +{bonuses.passiveLeavesPerTick} / cycle
                </span>
              </div>
              {family.sanctuaryCount > 0 && (
                <div className="pt-1.5 mt-1 border-t border-[#2d4033] text-[#a3e635]">
                  <span className="font-semibold">
                    Sanctuaire ({family.sanctuaryCount}) :
                  </span>{' '}
                  <span className="text-[#c9d7cb]">
                    {family.sanctuaryNames.join(', ')}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Selected Child Curriculum & Progress */}
          <div className="lg:col-span-8 flex flex-col justify-between gap-3">
            {selectedChild?.stage === 'baby' ? (
              <div className="rounded-xl p-6 bg-[#17231b] border border-[#354a3b] text-center space-y-3 my-auto">
                <KoalaBadgeIcon role="baby" className="w-14 h-14 mx-auto" />
                <h3 className="font-display text-lg font-bold text-[#fefce8]">
                  {selectedChild.name} est encore un bébé au nid
                </h3>
                <p className="text-sm text-[#bfd1c2] max-w-md mx-auto">
                  Continuez à rapporter des feuilles d’eucalyptus au nid familial pour faire grandir{' '}
                  {selectedChild.name}. À 100%, il rejoindra l’école des koalas pour apprendre les compétences de survie !
                </p>
                <div className="max-w-xs mx-auto pt-2">
                  <div className="flex justify-between text-xs text-[#fde68a] mb-1">
                    <span>Progression</span>
                    <span className="font-mono-num">
                      {Math.round(selectedChild.growthProgress)}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#0f1712] overflow-hidden">
                    <div
                      className="h-full bg-[#f59e0b] rounded-full"
                      style={{ width: `${Math.min(100, selectedChild.growthProgress)}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : selectedChild ? (
              <>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg font-bold text-[#fefce8]">
                        Programme de {selectedChild.name}
                      </h3>
                      <p className="text-xs text-[#b5c9b8]">
                        Choisissez la compétence étudiée en classe ou offrez une séance guidée.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {canSanctuary && (
                        <button
                          type="button"
                          data-testid="graduate-sanctuary-btn"
                          onClick={() => handleGraduateSanctuary(selectedChild.id)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1a1306] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                          title="Libère une place pour un nouveau bébé et accorde un bonus permanent au clan"
                        >
                          <Trees className="w-4 h-4" />
                          <span>
                            Envol Sanctuaire (+{selectedFullyMastered ? 650 : 400} pts)
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        data-testid="train-child-btn"
                        disabled={selectedFullyMastered}
                        onClick={() => handleTrain(selectedChild.id)}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs transition-colors whitespace-nowrap ${
                          selectedFullyMastered
                            ? 'bg-[#2a3b2f] text-[#8fa794] cursor-not-allowed'
                            : 'bg-[#6aa84f] hover:bg-[#76b859] text-[#0f1b12] cursor-pointer'
                        }`}
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {selectedFullyMastered
                            ? '5/5 Maîtrisé'
                            : `Séance guidée (${TRAIN_COST_LEAVES} f.)`}
                        </span>
                      </button>
                    </div>
                  </div>

                  {selectedFullyMastered && (
                    <div className="rounded-lg px-3.5 py-2 text-xs bg-[#2c341d] border border-[#eab308]/70 text-[#fef08a] flex items-center justify-between gap-3">
                      <span>
                        {selectedChild.name} maîtrise les 5 savoirs ! Célébrez son envol au Sanctuaire pour accueillir une nouvelle génération.
                      </span>
                    </div>
                  )}

                  {feedback && (
                    <div
                      role="status"
                      className="rounded-lg px-3.5 py-1.5 text-xs font-medium bg-[#273e2e] border border-[#729c6e] text-[#ecfccb]"
                    >
                      {feedback}
                    </div>
                  )}

                  <div className="space-y-2">
                    {SKILL_IDS.map((skillId) => {
                      const def = SURVIVAL_SKILLS[skillId];
                      const prog = selectedChild.skills[skillId];
                      const isActive = selectedChild.activeSkill === skillId;
                      const isMax = prog.level >= MAX_SKILL_LEVEL;

                      return (
                        <div
                          key={skillId}
                          className={`rounded-xl px-3.5 py-2.5 border transition-colors ${
                            isActive
                              ? 'bg-[#263a2d] border-[#a3e635]'
                              : 'bg-[#17231b] border-[#334639]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className="w-8 h-8 rounded-lg bg-[#121c15] border border-[#3a4f40] flex items-center justify-center shrink-0">
                                <SkillIcon skill={skillId} className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-sm text-[#fefce8] whitespace-nowrap">
                                    {def.name}
                                  </span>
                                  <span className="text-xs font-mono-num text-[#fde68a] whitespace-nowrap">
                                    Niv. {prog.level}/{MAX_SKILL_LEVEL}
                                  </span>
                                </div>
                                <div className="text-xs text-[#b3c5b6] truncate">
                                  {def.shortDesc} ·{' '}
                                  <span className="text-[#a3e635]">{def.bonusPerLevel}</span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              data-testid={`assign-skill-${skillId}`}
                              onClick={() => {
                                onSelectSkill(selectedChild.id, skillId);
                                setFeedback(
                                  `${selectedChild.name} étudie désormais : ${def.name}.`,
                                );
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                                isActive
                                  ? 'bg-[#a3e635] text-[#142217]'
                                  : 'bg-[#2b3f31] hover:bg-[#385240] text-[#e6efe7]'
                              }`}
                            >
                              {isActive ? 'En cours d’étude' : 'Choisir ce cours'}
                            </button>
                          </div>

                          <div className="mt-2 flex items-center gap-3">
                            <div className="flex-1 h-1.5 rounded-full bg-[#101913] overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-200"
                                style={{
                                  width: `${isMax ? 100 : Math.min(100, prog.xp)}%`,
                                  backgroundColor: isMax ? '#fde047' : '#84cc16',
                                }}
                              />
                            </div>
                            <span className="text-[11px] font-mono-num text-[#c6d6c8] w-16 text-right shrink-0">
                              {isMax ? 'Maîtrisé' : `${Math.round(prog.xp)}/100 XP`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#334639] text-xs text-[#a9bda9]">
                  <span>
                    Diplôme obtenu dès 2 compétences au niveau 2 (ou 5 niveaux cumulés).
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-1.5 rounded-lg bg-[#2e4436] hover:bg-[#3b5745] text-[#f6f3ea] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Retour à la canopée
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
