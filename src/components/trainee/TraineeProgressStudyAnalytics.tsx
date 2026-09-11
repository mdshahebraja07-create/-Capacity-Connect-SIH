import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  ResponsiveContainer,
  ComposedChart,
  LineChart,
  BarChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  Clock,
  Target,
  BarChart3,
  LineChart as LineChartIcon,
  Layers,
  Calendar,
  Award,
  BookOpen,
  ArrowUpRight,
  Sparkles,
  Info,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.tsx';
import { TraineeAnalyticsData, TraineeStudyDay, TraineeCourseProgressItem } from '../../types.ts';

interface TraineeProgressStudyAnalyticsProps {
  analytics: TraineeAnalyticsData | null;
  enrolledCoursesCount?: number;
  onNavigateToCourses?: () => void;
}

type ChartViewType = 'composed' | 'column' | 'line' | 'courses';
type TimeRangeType = '7d' | '14d';

export const TraineeProgressStudyAnalytics: React.FC<TraineeProgressStudyAnalyticsProps> = ({
  analytics,
  enrolledCoursesCount = 1,
  onNavigateToCourses,
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [chartView, setChartView] = useState<ChartViewType>('composed');
  const [timeRange, setTimeRange] = useState<TimeRangeType>('7d');

  // Fallback / default study days if analytics history is empty
  const defaultHistory: TraineeStudyDay[] = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const sampleHours = [1.8, 2.4, 1.5, 2.8, 2.2, 1.4, 0.9];
    let cumulative = 3.5;
    let progress = 42;
    return days.map((day, idx) => {
      const h = sampleHours[idx];
      cumulative = Math.round((cumulative + h) * 10) / 10;
      progress = Math.min(100, Math.round(progress + h * 2.5));
      return {
        date: `2026-09-0${idx + 1}`,
        day,
        hours: h,
        cumulativeHours: cumulative,
        progressPercentage: progress,
        modulesCompleted: Math.floor(progress / 20),
      };
    });
  }, []);

  const historyData = useMemo(() => {
    const raw = analytics?.studyHoursHistory && analytics.studyHoursHistory.length > 0
      ? analytics.studyHoursHistory
      : defaultHistory;

    if (timeRange === '7d') {
      return raw.slice(-7);
    }
    return raw.slice(-14);
  }, [analytics?.studyHoursHistory, defaultHistory, timeRange]);

  const courseBreakdown: TraineeCourseProgressItem[] = useMemo(() => {
    if (analytics?.courseProgressBreakdown && analytics.courseProgressBreakdown.length > 0) {
      return analytics.courseProgressBreakdown;
    }
    return [
      {
        courseId: 'course_cloud_arch_101',
        courseTitle: 'Enterprise Cloud Architecture & Resilient Systems',
        category: 'Cloud & Infrastructure',
        progress: analytics?.courses?.avgProgress || 68,
        hoursStudied: 16.5,
        totalHours: 24.0,
        status: 'IN_PROGRESS',
      },
      {
        courseId: 'course_devops_ci_201',
        courseTitle: 'Production Kubernetes & GitOps Automation',
        category: 'DevOps & SRE',
        progress: 45,
        hoursStudied: 9.0,
        totalHours: 20.0,
        status: 'IN_PROGRESS',
      },
    ];
  }, [analytics?.courseProgressBreakdown, analytics?.courses?.avgProgress]);

  // Aggregate stats
  const totalHours = useMemo(() => {
    return Math.round(historyData.reduce((acc, curr) => acc + curr.hours, 0) * 10) / 10;
  }, [historyData]);

  const avgDailyHours = useMemo(() => {
    return historyData.length > 0 ? (totalHours / historyData.length).toFixed(1) : '0.0';
  }, [historyData, totalHours]);

  const latestProgress = useMemo(() => {
    if (historyData.length > 0) {
      return historyData[historyData.length - 1].progressPercentage;
    }
    return analytics?.overallProgress || 68;
  }, [historyData, analytics?.overallProgress]);

  const progressGrowth = useMemo(() => {
    if (historyData.length > 1) {
      const first = historyData[0].progressPercentage;
      const last = historyData[historyData.length - 1].progressPercentage;
      return Math.max(0, last - first);
    }
    return 14;
  }, [historyData]);

  // Chart styling constants adapted to theme
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const columnColor = '#3b82f6'; // Bright Blue
  const columnHoverColor = '#60a5fa';
  const lineColor = '#10b981'; // Vivid Emerald for Progress %
  const linePointColor = '#34d399';

  // Custom chart tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataItem = payload[0].payload;
      return (
        <div
          className={`p-3.5 rounded-2xl border shadow-2xl backdrop-blur-xl text-xs transition-all ${
            isDark
              ? 'bg-slate-900/95 border-slate-700/80 text-white'
              : 'bg-white/95 border-slate-200 text-slate-900'
          }`}
        >
          <div className="flex items-center justify-between gap-3 mb-2 pb-1.5 border-b border-slate-500/20">
            <div className="flex items-center gap-1.5 font-bold font-mono">
              <Calendar className="w-3.5 h-3.5 text-blue-400" />
              <span>{dataItem.day} ({dataItem.date})</span>
            </div>
            {dataItem.modulesCompleted !== undefined && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-400 font-mono">
                {dataItem.modulesCompleted} Modules Done
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
                Study Hours:
              </span>
              <span className="font-extrabold font-mono text-blue-400">
                {dataItem.hours !== undefined ? `${dataItem.hours} hrs` : `${dataItem.hoursStudied} hrs`}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                Curriculum Progress:
              </span>
              <span className="font-extrabold font-mono text-emerald-400">
                {dataItem.progressPercentage !== undefined
                  ? `${dataItem.progressPercentage}%`
                  : `${dataItem.progress}%`}
              </span>
            </div>

            {dataItem.cumulativeHours !== undefined && (
              <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-500/10 text-[11px] text-slate-400">
                <span>Total Accumulated:</span>
                <span className="font-mono font-semibold text-slate-300">
                  {dataItem.cumulativeHours} hrs
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      id="trainee-progress-analytics-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-3xl border p-6 sm:p-8 transition-all shadow-xl backdrop-blur-xl mb-8 ${
        isDark
          ? 'bg-white/5 border-white/10 text-white'
          : 'bg-white border-slate-200/90 text-slate-900 shadow-slate-200/50'
      }`}
    >
      {/* Card Header & Controls */}
      <div
        className={`flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-8 pb-6 border-b ${
          isDark ? 'border-white/10' : 'border-slate-100'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 font-mono flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Continuous Performance Analytics
            </span>
            <span
              className={`text-xs font-mono ${
                isDark ? 'text-white/50' : 'text-slate-500'
              }`}
            >
              Study Hours & Milestone Velocity
            </span>
          </div>
          <h2
            className={`text-xl sm:text-2xl font-bold tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            Trainee Progress & Study Hours Graph
          </h2>
          <p
            className={`text-xs mt-1 max-w-2xl leading-relaxed ${
              isDark ? 'text-white/60' : 'text-slate-600'
            }`}
          >
            Track daily study hours (columns) paired with competency advancement progress (line trajectory) to optimize your learning velocity toward credential certification.
          </p>
        </div>

        {/* View Switchers */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Chart Mode Selector */}
          <div
            className={`p-1 rounded-2xl border flex items-center gap-1 ${
              isDark ? 'bg-black/30 border-white/10' : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              id="chart-view-composed"
              type="button"
              onClick={() => setChartView('composed')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                chartView === 'composed'
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white text-blue-600 shadow-md font-bold'
                  : isDark
                  ? 'text-white/60 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Combined Column and Line Graph"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Combined</span>
              <span className="sm:hidden">Dual</span>
            </button>

            <button
              id="chart-view-column"
              type="button"
              onClick={() => setChartView('column')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                chartView === 'column'
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white text-blue-600 shadow-md font-bold'
                  : isDark
                  ? 'text-white/60 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Column Graph (Study Hours)"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Column Graph</span>
            </button>

            <button
              id="chart-view-line"
              type="button"
              onClick={() => setChartView('line')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                chartView === 'line'
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white text-blue-600 shadow-md font-bold'
                  : isDark
                  ? 'text-white/60 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Line Graph (Progress %)"
            >
              <LineChartIcon className="w-3.5 h-3.5" />
              <span>Line Graph</span>
            </button>

            <button
              id="chart-view-courses"
              type="button"
              onClick={() => setChartView('courses')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                chartView === 'courses'
                  ? isDark
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                    : 'bg-white text-blue-600 shadow-md font-bold'
                  : isDark
                  ? 'text-white/60 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Per-Course Breakdown"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Courses</span>
            </button>
          </div>

          {/* Timeframe Selector (for daily graphs) */}
          {chartView !== 'courses' && (
            <div
              className={`p-1 rounded-2xl border flex items-center gap-1 ${
                isDark ? 'bg-black/30 border-white/10' : 'bg-slate-100 border-slate-200'
              }`}
            >
              <button
                id="time-range-7d"
                type="button"
                onClick={() => setTimeRange('7d')}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  timeRange === '7d'
                    ? isDark
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-900 shadow-sm font-bold'
                    : isDark
                    ? 'text-white/50 hover:text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                7 Days
              </button>
              <button
                id="time-range-14d"
                type="button"
                onClick={() => setTimeRange('14d')}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  timeRange === '14d'
                    ? isDark
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-900 shadow-sm font-bold'
                    : isDark
                    ? 'text-white/50 hover:text-white'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                14 Days
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Hero Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Metric 1: Hours Studied */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDark
              ? 'bg-white/[0.03] border-white/10 hover:border-blue-500/40'
              : 'bg-blue-50/60 border-blue-100 hover:border-blue-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span
              className={`text-xs font-medium ${
                isDark ? 'text-white/60' : 'text-slate-600'
              }`}
            >
              Hours Studied ({timeRange === '7d' ? '7 Days' : '14 Days'})
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold tracking-tight font-mono ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {totalHours} hrs
            </span>
            <span className="text-[11px] font-semibold text-blue-400 flex items-center">
              <ArrowUpRight className="w-3 h-3" />
              {avgDailyHours} h/day
            </span>
          </div>
          <p
            className={`text-[11px] mt-1 ${
              isDark ? 'text-white/40' : 'text-slate-500'
            }`}
          >
            Target pace: 2.0 hrs daily
          </p>
        </div>

        {/* Metric 2: Overall Progress */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDark
              ? 'bg-white/[0.03] border-white/10 hover:border-emerald-500/40'
              : 'bg-emerald-50/60 border-emerald-100 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span
              className={`text-xs font-medium ${
                isDark ? 'text-white/60' : 'text-slate-600'
              }`}
            >
              Current Progress Level
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold tracking-tight font-mono ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {latestProgress}%
            </span>
            <span className="text-[11px] font-semibold text-emerald-400 flex items-center">
              <ArrowUpRight className="w-3 h-3" />
              +{progressGrowth}% gain
            </span>
          </div>
          <p
            className={`text-[11px] mt-1 ${
              isDark ? 'text-white/40' : 'text-slate-500'
            }`}
          >
            Trajectory toward completion
          </p>
        </div>

        {/* Metric 3: Weekly Goal Pace */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDark
              ? 'bg-white/[0.03] border-white/10 hover:border-indigo-500/40'
              : 'bg-indigo-50/60 border-indigo-100 hover:border-indigo-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span
              className={`text-xs font-medium ${
                isDark ? 'text-white/60' : 'text-slate-600'
              }`}
            >
              Weekly Target Pace
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold tracking-tight font-mono ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {Math.min(100, Math.round((totalHours / 12.0) * 100))}%
            </span>
            <span
              className={`text-[11px] font-semibold ${
                isDark ? 'text-indigo-300' : 'text-indigo-600'
              }`}
            >
              {totalHours} / 12h
            </span>
          </div>
          <p
            className={`text-[11px] mt-1 ${
              isDark ? 'text-white/40' : 'text-slate-500'
            }`}
          >
            Weekly goal benchmark
          </p>
        </div>

        {/* Metric 4: Enrolled Programs */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDark
              ? 'bg-white/[0.03] border-white/10 hover:border-amber-500/40'
              : 'bg-amber-50/60 border-amber-100 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span
              className={`text-xs font-medium ${
                isDark ? 'text-white/60' : 'text-slate-600'
              }`}
            >
              Enrolled Curriculums
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold tracking-tight font-mono ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {courseBreakdown.length} Tracks
            </span>
            <span className="text-[11px] font-semibold text-amber-400">
              Active
            </span>
          </div>
          <p
            className={`text-[11px] mt-1 ${
              isDark ? 'text-white/40' : 'text-slate-500'
            }`}
          >
            Multi-competency roadmap
          </p>
        </div>
      </div>

      {/* Main Chart Canvas */}
      <div
        className={`p-4 sm:p-6 rounded-2xl border mb-6 ${
          isDark
            ? 'bg-black/20 border-white/10'
            : 'bg-slate-50/80 border-slate-200'
        }`}
      >
        {/* Legend and Graph Explainer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-4 text-xs">
            {(chartView === 'composed' || chartView === 'column') && (
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-blue-500 inline-block" />
                <span className="font-semibold text-blue-400">
                  Study Hours (Column)
                </span>
                <span className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                  [Left Axis]
                </span>
              </div>
            )}
            {(chartView === 'composed' || chartView === 'line') && (
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-1.5 rounded-full bg-emerald-500 inline-block" />
                <span className="font-semibold text-emerald-400">
                  Trainee Progress % (Line)
                </span>
                <span className={`text-[11px] ${isDark ? 'text-white/40' : 'text-slate-400'}`}>
                  [Right Axis]
                </span>
              </div>
            )}
            {chartView === 'courses' && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-blue-500 inline-block" />
                  <span className="font-semibold text-blue-400">Hours Invested (Column)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-1.5 rounded-full bg-emerald-500 inline-block" />
                  <span className="font-semibold text-emerald-400">Completion % (Line)</span>
                </div>
              </div>
            )}
          </div>

          <div
            className={`text-xs flex items-center gap-1.5 font-mono ${
              isDark ? 'text-white/50' : 'text-slate-500'
            }`}
          >
            <Info className="w-3.5 h-3.5 text-blue-400" />
            <span>Hover bars or points for detailed session breakdown</span>
          </div>
        </div>

        {/* 1. VIEW: COMPOSED CHART (COLUMN + LINE) */}
        {chartView === 'composed' && (
          <div className="w-full h-80 sm:h-96">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={historyData}
                margin={{ top: 15, right: 20, bottom: 20, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke={tickColor}
                  tick={{ fill: tickColor, fontSize: 12, fontWeight: 500 }}
                  tickLine={{ stroke: gridColor }}
                />
                {/* Left Axis for Hours */}
                <YAxis
                  yAxisId="left"
                  orientation="left"
                  stroke={tickColor}
                  domain={[0, 'dataMax + 1']}
                  tick={{ fill: tickColor, fontSize: 12 }}
                  tickLine={{ stroke: gridColor }}
                  label={{
                    value: 'Hours Studied',
                    angle: -90,
                    position: 'insideLeft',
                    fill: tickColor,
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                {/* Right Axis for Progress % */}
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke={tickColor}
                  domain={[0, 100]}
                  tick={{ fill: tickColor, fontSize: 12 }}
                  tickLine={{ stroke: gridColor }}
                  label={{
                    value: 'Progress %',
                    angle: 90,
                    position: 'insideRight',
                    fill: tickColor,
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine
                  yAxisId="left"
                  y={2.0}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{
                    value: 'Daily Goal (2.0h)',
                    position: 'right',
                    fill: '#f59e0b',
                    fontSize: 10,
                    fontWeight: 600,
                  }}
                />
                {/* Columns for Study Hours */}
                <Bar
                  yAxisId="left"
                  dataKey="hours"
                  name="Study Hours"
                  radius={[8, 8, 0, 0]}
                  fill={columnColor}
                  maxBarSize={48}
                >
                  {historyData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.hours >= 2.0 ? '#3b82f6' : '#60a5fa'}
                    />
                  ))}
                </Bar>
                {/* Line for Progress Percentage */}
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="progressPercentage"
                  name="Progress %"
                  stroke={lineColor}
                  strokeWidth={3}
                  dot={{ r: 5, fill: linePointColor, strokeWidth: 2, stroke: '#064e3b' }}
                  activeDot={{ r: 8, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 2. VIEW: COLUMN GRAPH ONLY (STUDY HOURS) */}
        {chartView === 'column' && (
          <div className="w-full h-80 sm:h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={historyData}
                margin={{ top: 15, right: 20, bottom: 20, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke={tickColor}
                  tick={{ fill: tickColor, fontSize: 12, fontWeight: 500 }}
                  tickLine={{ stroke: gridColor }}
                />
                <YAxis
                  stroke={tickColor}
                  domain={[0, 'dataMax + 1']}
                  tick={{ fill: tickColor, fontSize: 12 }}
                  tickLine={{ stroke: gridColor }}
                  label={{
                    value: 'Study Hours (hrs)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: tickColor,
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine
                  y={2.0}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{
                    value: 'Daily Benchmark: 2.0h',
                    position: 'top',
                    fill: '#f59e0b',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <Bar
                  dataKey="hours"
                  name="Study Hours"
                  radius={[10, 10, 0, 0]}
                  maxBarSize={56}
                >
                  {historyData.map((entry, index) => (
                    <Cell
                      key={`col-${index}`}
                      fill={entry.hours >= 2.0 ? '#2563eb' : '#38bdf8'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 3. VIEW: LINE GRAPH ONLY (TRAINEE PROGRESS TRAJECTORY) */}
        {chartView === 'line' && (
          <div className="w-full h-80 sm:h-96">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={historyData}
                margin={{ top: 15, right: 20, bottom: 20, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke={tickColor}
                  tick={{ fill: tickColor, fontSize: 12, fontWeight: 500 }}
                  tickLine={{ stroke: gridColor }}
                />
                <YAxis
                  stroke={tickColor}
                  domain={[0, 100]}
                  tick={{ fill: tickColor, fontSize: 12 }}
                  tickLine={{ stroke: gridColor }}
                  label={{
                    value: 'Curriculum Progress (%)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: tickColor,
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine
                  y={80}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  label={{
                    value: 'Certification Readiness (80%)',
                    position: 'right',
                    fill: '#10b981',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="progressPercentage"
                  name="Curriculum Progress"
                  stroke={lineColor}
                  strokeWidth={4}
                  dot={{ r: 6, fill: linePointColor, strokeWidth: 2, stroke: '#064e3b' }}
                  activeDot={{ r: 9, fill: '#10b981', stroke: '#ffffff', strokeWidth: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 4. VIEW: PER-COURSE BREAKDOWN (HOURS INVESTED & COMPLETION PROGRESS) */}
        {chartView === 'courses' && (
          <div className="w-full h-80 sm:h-96">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={courseBreakdown}
                margin={{ top: 15, right: 20, bottom: 40, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="courseTitle"
                  stroke={tickColor}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  tickLine={{ stroke: gridColor }}
                  tickFormatter={(val) =>
                    val.length > 22 ? `${val.slice(0, 20)}...` : val
                  }
                />
                <YAxis
                  yAxisId="hoursAxis"
                  stroke={tickColor}
                  domain={[0, 'dataMax + 5']}
                  tick={{ fill: tickColor, fontSize: 12 }}
                  label={{
                    value: 'Hours Studied',
                    angle: -90,
                    position: 'insideLeft',
                    fill: tickColor,
                    fontSize: 11,
                  }}
                />
                <YAxis
                  yAxisId="progressAxis"
                  orientation="right"
                  stroke={tickColor}
                  domain={[0, 100]}
                  tick={{ fill: tickColor, fontSize: 12 }}
                  label={{
                    value: 'Progress %',
                    angle: 90,
                    position: 'insideRight',
                    fill: tickColor,
                    fontSize: 11,
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar
                  yAxisId="hoursAxis"
                  dataKey="hoursStudied"
                  name="Hours Studied"
                  radius={[8, 8, 0, 0]}
                  fill="#3b82f6"
                  maxBarSize={56}
                />
                <Line
                  yAxisId="progressAxis"
                  type="monotone"
                  dataKey="progress"
                  name="Progress %"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ r: 6, fill: '#34d399' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Course Progress Breakdown Cards */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3
              className={`text-sm font-bold ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              Course-by-Course Learning Investment
            </h3>
            <p
              className={`text-xs ${
                isDark ? 'text-white/50' : 'text-slate-500'
              }`}
            >
              Detailed tracking of hours spent and curriculum completion rates
            </p>
          </div>
          {onNavigateToCourses && (
            <button
              onClick={onNavigateToCourses}
              className={`text-xs font-semibold flex items-center gap-1 transition-colors ${
                isDark
                  ? 'text-blue-400 hover:text-blue-300'
                  : 'text-blue-600 hover:text-blue-700'
              }`}
            >
              <span>Explore More Courses</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courseBreakdown.map((item) => (
            <div
              key={item.courseId}
              className={`p-4 rounded-2xl border transition-all ${
                isDark
                  ? 'bg-white/[0.03] border-white/10 hover:border-white/20'
                  : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 font-mono">
                  {item.category}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${
                    item.status === 'COMPLETED'
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                  }`}
                >
                  {item.status === 'COMPLETED' ? 'COMPLETED' : 'IN PROGRESS'}
                </span>
              </div>

              <h4
                className={`text-sm font-bold leading-snug line-clamp-1 ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {item.courseTitle}
              </h4>

              <div className="grid grid-cols-2 gap-2 my-3 text-xs">
                <div
                  className={`p-2 rounded-xl ${
                    isDark ? 'bg-white/5' : 'bg-slate-50'
                  }`}
                >
                  <span
                    className={`text-[10px] block ${
                      isDark ? 'text-white/50' : 'text-slate-500'
                    }`}
                  >
                    Hours Invested
                  </span>
                  <span
                    className={`font-mono font-bold text-sm text-blue-400`}
                  >
                    {item.hoursStudied} / {item.totalHours} hrs
                  </span>
                </div>

                <div
                  className={`p-2 rounded-xl ${
                    isDark ? 'bg-white/5' : 'bg-slate-50'
                  }`}
                >
                  <span
                    className={`text-[10px] block ${
                      isDark ? 'text-white/50' : 'text-slate-500'
                    }`}
                  >
                    Course Progress
                  </span>
                  <span
                    className={`font-mono font-bold text-sm text-emerald-400`}
                  >
                    {item.progress}%
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-200 dark:bg-white/10 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-500 rounded-full"
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
