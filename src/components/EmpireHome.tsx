import React, { useMemo } from 'react';
import {
  Award,
  BarChart3,
  BookMarked,
  CalendarDays,
  Car,
  ChevronRight,
  Home,
  Image as ImageIcon,
  Scale,
  ShoppingBag,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { AppData, SectionId } from '../types/empire';
import { computeShoppingSummary, formatUGX, getItemLineTotal } from '../utils/formatters';
import { CategoryProgressChart, CompletionRing } from './Charts';

interface EmpireHomeProps {
  data: AppData;
  onNavigate: (sec: SectionId) => void;
}

export const EmpireHome: React.FC<EmpireHomeProps> = ({ data, onNavigate }) => {
  const summary = useMemo(() => computeShoppingSummary(data.items), [data.items]);

  const categoryChartData = useMemo(() => {
    return data.categories
      .map((cat) => {
        const catItems = data.items.filter((i) => i.categoryId === cat.id);
        const bought = catItems.filter((i) => i.bought).length;
        const cost = catItems.reduce((acc, i) => acc + (getItemLineTotal(i) ?? 0), 0);
        return {
          name: cat.name,
          totalItems: catItems.length,
          boughtItems: bought,
          recordedCost: cost,
        };
      })
      .filter((c) => c.totalItems > 0);
  }, [data.categories, data.items]);

  const navCards: {
    id: SectionId;
    title: string;
    subtitle: string;
    metric: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'shopping',
      title: 'MY SHOPPING',
      subtitle: 'Master 7-column item ledger, pricing & purchase status',
      metric: `${summary.boughtItemsCount} / ${summary.totalItems} Bought`,
      icon: <ShoppingBag className="w-5 h-5 text-[var(--accent-bright)]" />,
    },
    {
      id: 'dream-house',
      title: 'MY DREAM HOUSE',
      subtitle: 'Room-by-room completion & architectural material tracker',
      metric: `${data.rooms.length} Rooms`,
      icon: <Home className="w-5 h-5 text-[var(--accent-bright)]" />,
    },
    {
      id: 'dream-garage',
      title: 'MY DREAM GARAGE',
      subtitle: 'Nyati Motors fleet, target prices & savings milestones',
      metric: `${data.vehicles.length} Vehicles`,
      icon: <Car className="w-5 h-5 text-[var(--accent-bright)]" />,
    },
    {
      id: 'wealth-tracker',
      title: 'MY WEALTH TRACKER',
      subtitle: 'Capital saved, remaining budget, targets & allocations',
      metric: formatUGX(data.wealth.totalMoneySaved),
      icon: <Wallet className="w-5 h-5 text-[var(--accent-bright)]" />,
    },
    {
      id: 'vision-board',
      title: 'MY VISION BOARD',
      subtitle: 'Golden-framed dream gallery, milestones & target dates',
      metric: `${data.visionDreams.length} Dreams`,
      icon: <ImageIcon className="w-5 h-5 text-[var(--accent-bright)]" />,
    },
    {
      id: 'hustle-journal',
      title: 'MY HUSTLE JOURNAL',
      subtitle: 'Daily earnings, savings discipline & empire reflections',
      metric: `${data.hustleEntries.length} Entries`,
      icon: <BookMarked className="w-5 h-5 text-[var(--accent-bright)]" />,
    },
    {
      id: 'achievements',
      title: 'MY ACHIEVEMENTS',
      subtitle: 'Automatic golden badges unlocked as your empire grows',
      metric: `${Object.keys(data.unlockedAchievements).length} Unlocked`,
      icon: <Award className="w-5 h-5 text-[var(--accent-bright)]" />,
    },
    {
      id: 'calendar',
      title: 'MY SHOPPING CALENDAR',
      subtitle: 'Schedule purchase dates, reminders & completed trips',
      metric: `${data.calendarEvents.length} Planned`,
      icon: <CalendarDays className="w-5 h-5 text-[var(--accent-bright)]" />,
    },
    {
      id: 'price-comparison',
      title: 'MY PRICE COMPARISON',
      subtitle: 'Compare shop quotes & highlight lowest recorded prices',
      metric: `${data.priceComparisons.length} Quotes`,
      icon: <Scale className="w-5 h-5 text-[var(--accent-bright)]" />,
    },
    {
      id: 'financial-reports',
      title: 'MY FINANCIAL REPORTS',
      subtitle: 'Monthly spending, category analytics, PDF & CSV exports',
      metric: `${summary.completionPercentage}% Done`,
      icon: <BarChart3 className="w-5 h-5 text-[var(--accent-bright)]" />,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Executive KPI Overview */}
      <section aria-label="My Empire Overview" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-bright)]">
              MY EMPIRE
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              BUILDING DREAMS, ONE PURCHASE AT A TIME. · EVERY SHILLING BUILDS THE DREAM.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-gold)] hover:text-[var(--accent-bright)] transition-colors self-start sm:self-auto"
          >
            <Sparkles className="w-4 h-4" />
            Open Jay Smart Assistant
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="luxury-card rounded-2xl p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Total Shopping Items
            </span>
            <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              {summary.totalItems}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              {summary.boughtItemsCount} bought · {summary.unboughtItemsCount} remaining
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Total Recorded Shopping Cost
            </span>
            <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-[var(--accent-bright)]">
              {summary.pricedItemsCount > 0 ? formatUGX(summary.totalRecordedCost) : 'Not Set'}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              {summary.hasMissingPrices
                ? `Incomplete: ${summary.unpricedItemsCount} items have unpriced (Not Set) cost`
                : 'All items have recorded prices'}
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Amount Spent (Bought Items)
            </span>
            <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-[var(--emerald-text)]">
              {formatUGX(summary.amountSpent)}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Recorded cost of items marked BOUGHT
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Recorded Cost of Unbought Items
            </span>
            <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              {formatUGX(summary.unboughtRecordedCost)}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Pending items with entered prices only
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Total Money Saved
            </span>
            <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-[var(--accent-gold)]">
              {formatUGX(data.wealth.totalMoneySaved)}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Tracked separately from shopping expenditure
            </div>
          </div>

          <div className="luxury-card rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-medium text-[var(--text-muted)]">
                Overall Shopping Completion
              </span>
              <div className="font-mono-num text-2xl sm:text-3xl font-semibold text-[var(--accent-bright)]">
                {summary.completionPercentage}%
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                {summary.boughtItemsCount} of {summary.totalItems} items acquired
              </div>
            </div>
            <CompletionRing percentage={summary.completionPercentage} size={86} strokeWidth={8} label="Done" />
          </div>
        </div>
      </section>

      {/* Visual Progress & Flagship Spotlight */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 luxury-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-[var(--accent-gold)]">
                Category Acquisition Progress
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Live breakdown across all active empire categories
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('financial-reports')}
              className="text-xs font-medium text-[var(--accent-bright)] hover:underline whitespace-nowrap shrink-0"
            >
              Full Reports
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto pr-2">
            <CategoryProgressChart data={categoryChartData} />
          </div>
        </div>

        <div className="lg:col-span-5 luxury-card rounded-2xl overflow-hidden flex flex-col justify-between">
          <div className="relative h-52 sm:h-60 w-full overflow-hidden">
            <img
              src="/src/assets/images/nyati_gold_bull_1797512671534.jpg"
              alt="Nyati Motors Sculpted 24k Gold Bull Emblem"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5">
              <p className="font-display text-lg font-bold text-[var(--accent-bright)]">
                NYATI MOTORS SIGNATURE
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Every shilling saved and every asset acquired strengthens your portfolio.
              </p>
            </div>
          </div>
          <div className="p-5 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-secondary)]">
              Private local vault · Instant offline access
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dream-garage')}
              className="px-4 py-2 rounded-lg bg-[var(--accent-gold)] text-black text-xs font-semibold hover:bg-[var(--accent-bright)] transition-colors whitespace-nowrap shrink-0"
            >
              Open Garage
            </button>
          </div>
        </div>
      </section>

      {/* 10 Navigation Modules */}
      <section aria-label="Empire Modules" className="space-y-4">
        <div>
          <h3 className="font-display text-xl font-bold text-[var(--accent-gold)]">
            Empire Command Modules
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Select any module below to manage purchases, rooms, vehicles, savings, and reports
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {navCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="luxury-card luxury-card-hover rounded-2xl p-5 text-left flex flex-col justify-between gap-4 min-h-[150px] focus-visible:outline-2 focus-visible:outline-[var(--accent-bright)]"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <div className="w-10 h-10 rounded-xl bg-black/60 border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                  {card.icon}
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
              </div>
              <div className="space-y-1">
                <h4 className="font-display text-sm font-bold text-[var(--accent-bright)] tracking-wide">
                  {card.title}
                </h4>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                  {card.subtitle}
                </p>
              </div>
              <div className="pt-2 border-t border-[var(--border-subtle)] w-full font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {card.metric}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
