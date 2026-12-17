import React from 'react';
import { Award, Lock } from 'lucide-react';
import { ACHIEVEMENT_DEFINITIONS } from '../data/preloadedData';
import { formatReadableDate } from '../utils/formatters';

interface AchievementsSectionProps {
  unlockedMap: Record<string, string>;
}

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({ unlockedMap }) => {
  const unlockedCount = Object.keys(unlockedMap).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
            MY ACHIEVEMENTS
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Golden empire milestones unlocked automatically as you build, save, and acquire.
          </p>
        </div>
        <div className="font-mono-num text-sm font-semibold text-[var(--accent-gold)]">
          {unlockedCount} / {ACHIEVEMENT_DEFINITIONS.length} Unlocked
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ACHIEVEMENT_DEFINITIONS.map((badge) => {
          const unlockedAt = unlockedMap[badge.id];
          const isUnlocked = Boolean(unlockedAt);

          return (
            <div
              key={badge.id}
              className={`luxury-card rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all ${
                isUnlocked
                  ? 'border-[#FFD700] bg-gradient-to-br from-[#2a210a]/70 via-[#111111] to-[#1B5E20]/25'
                  : 'opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                    isUnlocked
                      ? 'bg-gradient-to-br from-[#FFD700] to-[#9A7B1C] text-black border-[#FFF1B8]'
                      : 'bg-black/70 text-[var(--text-muted)] border-[var(--border-subtle)]'
                  }`}
                >
                  {isUnlocked ? <Award className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </div>
                <span className="text-[11px] font-medium text-[var(--accent-gold)]">
                  {badge.tier}
                </span>
              </div>

              <div className="space-y-1">
                <h3
                  className={`font-display text-sm font-bold tracking-wide ${
                    isUnlocked ? 'text-[var(--accent-bright)]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {badge.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {badge.description}
                </p>
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] text-[11px] font-mono-num">
                {isUnlocked ? (
                  <span className="text-[var(--emerald-text)]">
                    Unlocked {formatReadableDate(unlockedAt.slice(0, 10))}
                  </span>
                ) : (
                  <span className="text-[var(--text-muted)]">In Progress</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
