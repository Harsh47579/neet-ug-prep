'use client';

import React, { useState } from 'react';
import { DailyProgress, MockTestScore } from '@/types/database';
import { Target, TrendingUp, BarChart2, Award } from 'lucide-react';

interface PersonalProgressChartProps {
  progressHistory: DailyProgress[];
  mockScores: MockTestScore[];
}

export const PersonalProgressChart: React.FC<PersonalProgressChartProps> = ({
  progressHistory,
  mockScores,
}) => {
  const [activeTab, setActiveTab] = useState<'questions' | 'accuracy' | 'scores'>('scores');

  // Max calculations for clean SVG scaling
  const maxQuestions = Math.max(...progressHistory.map(p => p.questions_solved), 150);
  const minScore = 500;
  const maxScore = 720;

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-5 shadow-xs">
      {/* Header and Tab Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 mb-4 border-b border-neutral-100 dark:border-neutral-800 gap-3">
        <div>
          <h2 className="text-base font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Performance & Score Trajectory
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Real-time tracking optimized for instant low-latency loading
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="inline-flex rounded-lg bg-neutral-100 dark:bg-neutral-800 p-1 text-xs">
          <button
            onClick={() => setActiveTab('scores')}
            className={`px-3 py-1 rounded-md font-medium transition-all ${
              activeTab === 'scores'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Mock Scores (/720)
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className={`px-3 py-1 rounded-md font-medium transition-all ${
              activeTab === 'questions'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Daily Questions
          </button>
          <button
            onClick={() => setActiveTab('accuracy')}
            className={`px-3 py-1 rounded-md font-medium transition-all ${
              activeTab === 'accuracy'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Accuracy %
          </button>
        </div>
      </div>

      {/* CHART 1: Mock Test Scores out of 720 */}
      {activeTab === 'scores' && (
        <div>
          <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 mb-2">
            <span>NEET Target: 720 Marks</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Latest: {mockScores[mockScores.length - 1]?.total_score || 0}/720
            </span>
          </div>

          {/* Lightweight SVG Mock Score Chart */}
          <div className="relative w-full h-56 flex items-end pt-4 pb-8 px-2 border-b border-neutral-100 dark:border-neutral-800">
            {/* Target 720 Line */}
            <div className="absolute top-4 left-0 right-0 border-t border-dashed border-emerald-400/50 dark:border-emerald-600/40 flex justify-between text-[10px] text-emerald-600 dark:text-emerald-400 px-1 pointer-events-none">
              <span>Goal: 720</span>
              <span>Top AIIMS Cutoff</span>
            </div>

            {/* Bars for each Mock Test */}
            <div className="w-full flex items-end justify-around gap-2 h-full z-10">
              {mockScores.map((test, index) => {
                const heightPercent = Math.min(100, Math.max(20, ((test.total_score - minScore) / (maxScore - minScore)) * 100));
                return (
                  <div key={test.id} className="flex-1 max-w-[100px] flex flex-col items-center group relative">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-16 opacity-0 group-hover:opacity-100 transition-opacity bg-neutral-900 text-white text-[11px] rounded px-2 py-1 pointer-events-none whitespace-nowrap shadow-md z-30">
                      <div className="font-bold">{test.test_name}</div>
                      <div>Total: {test.total_score} / 720</div>
                      <div className="text-[9px] text-neutral-300">
                        P: {test.physics_score} | C: {test.chemistry_score} | B: {test.botany_score} | Z: {test.zoology_score}
                      </div>
                    </div>

                    <span className="text-[11px] font-bold text-neutral-700 dark:text-neutral-200 mb-1">
                      {test.total_score}
                    </span>

                    {/* Stacked Bar breakdown for NEET: Physics (sky), Chem (amber), Botany (emerald), Zoology (teal) */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full rounded-t-md overflow-hidden flex flex-col justify-end bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700"
                    >
                      <div
                        style={{ height: `${(test.physics_score / test.total_score) * 100}%` }}
                        className="bg-blue-500 hover:brightness-110 transition-all"
                        title={`Physics: ${test.physics_score}/180`}
                      />
                      <div
                        style={{ height: `${(test.chemistry_score / test.total_score) * 100}%` }}
                        className="bg-amber-500 hover:brightness-110 transition-all"
                        title={`Chemistry: ${test.chemistry_score}/180`}
                      />
                      <div
                        style={{ height: `${(test.botany_score / test.total_score) * 100}%` }}
                        className="bg-emerald-500 hover:brightness-110 transition-all"
                        title={`Botany: ${test.botany_score}/180`}
                      />
                      <div
                        style={{ height: `${(test.zoology_score / test.total_score) * 100}%` }}
                        className="bg-teal-500 hover:brightness-110 transition-all"
                        title={`Zoology: ${test.zoology_score}/180`}
                      />
                    </div>

                    <span className="absolute -bottom-6 text-[10px] text-neutral-500 dark:text-neutral-400 truncate max-w-full">
                      Mock {index + 1}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subject Legend */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8 text-xs text-neutral-600 dark:text-neutral-300">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-blue-500" />
              <span>Physics (180)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-amber-500" />
              <span>Chemistry (180)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-emerald-500" />
              <span>Botany (180)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-teal-500" />
              <span>Zoology (180)</span>
            </div>
          </div>
        </div>
      )}

      {/* CHART 2: Daily Questions Solved */}
      {activeTab === 'questions' && (
        <div>
          <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 mb-2">
            <span>7-Day Problem Solving Velocity</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Avg: {Math.round(progressHistory.reduce((a, b) => a + b.questions_solved, 0) / progressHistory.length)} Qs/day
            </span>
          </div>

          <div className="relative w-full h-56 flex items-end pt-4 pb-8 px-2 border-b border-neutral-100 dark:border-neutral-800">
            <div className="w-full flex items-end justify-around gap-2 h-full z-10">
              {progressHistory.map((item, index) => {
                const heightPercent = Math.min(100, Math.max(15, (item.questions_solved / maxQuestions) * 100));
                const dayLabel = new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' });

                return (
                  <div key={item.id} className="flex-1 max-w-[65px] flex flex-col items-center group relative">
                    {/* Hover badge */}
                    <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-opacity bg-neutral-900 text-white text-[10px] rounded px-2 py-1 pointer-events-none whitespace-nowrap shadow-md z-30">
                      <div>{item.date}</div>
                      <div>Solved: {item.questions_solved} ({item.correct_answers} correct)</div>
                    </div>

                    <span className="text-[10px] font-bold text-neutral-700 dark:text-neutral-200 mb-1">
                      {item.questions_solved}
                    </span>

                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full rounded-t bg-emerald-500 dark:bg-emerald-600 hover:bg-emerald-400 transition-all flex items-end justify-center"
                    >
                      <div
                        style={{ height: `${(item.correct_answers / item.questions_solved) * 100}%` }}
                        className="w-full bg-emerald-600 dark:bg-emerald-500 rounded-t opacity-90"
                      />
                    </div>

                    <span className="absolute -bottom-6 text-[10px] text-neutral-500 dark:text-neutral-400">
                      {dayLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 mt-8 text-xs text-neutral-500 dark:text-neutral-400">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-emerald-600 dark:bg-emerald-500" />
              Correct Answers
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-emerald-300 dark:bg-emerald-800" />
              Total Attempted
            </span>
          </div>
        </div>
      )}

      {/* CHART 3: Daily Accuracy % */}
      {activeTab === 'accuracy' && (
        <div>
          <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 mb-2">
            <span>Accuracy Trend (Physics, Chem, Biology)</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Avg: {(progressHistory.reduce((a, b) => a + b.accuracy, 0) / progressHistory.length).toFixed(1)}%
            </span>
          </div>

          <div className="relative w-full h-56 flex flex-col justify-between py-2 px-1 border-b border-neutral-100 dark:border-neutral-800">
            {/* Grid marks */}
            <div className="absolute inset-0 flex flex-col justify-between text-[9px] text-neutral-400 pointer-events-none">
              <div className="border-b border-dashed border-neutral-200 dark:border-neutral-800">100%</div>
              <div className="border-b border-dashed border-neutral-200 dark:border-neutral-800">95%</div>
              <div className="border-b border-dashed border-neutral-200 dark:border-neutral-800">90%</div>
              <div className="border-b border-dashed border-neutral-200 dark:border-neutral-800">85%</div>
            </div>

            {/* SVG line chart */}
            <div className="relative w-full h-44 mt-4">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                {/* Accuracy Path */}
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={progressHistory
                    .map((item, idx) => {
                      const x = (idx / (progressHistory.length - 1)) * 100;
                      // map 80% - 100% to 100 - 0 in SVG y coordinates
                      const y = Math.max(0, Math.min(100, 100 - ((item.accuracy - 80) / 20) * 100));
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              </svg>

              {/* Data points */}
              <div className="absolute inset-0 flex justify-between items-center pointer-events-none">
                {progressHistory.map((item, idx) => {
                  const y = Math.max(0, Math.min(100, 100 - ((item.accuracy - 80) / 20) * 100));
                  const dayLabel = new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' });
                  return (
                    <div
                      key={item.id}
                      className="relative flex flex-col items-center pointer-events-auto group"
                      style={{ top: `${y - 50}%` }}
                    >
                      <div className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-neutral-900 group-hover:scale-125 transition-transform cursor-pointer" />
                      <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-neutral-900 text-white text-[10px] rounded px-1.5 py-0.5 whitespace-nowrap shadow-xs">
                        {item.accuracy}%
                      </div>
                      <span className="absolute top-4 text-[9px] text-neutral-500 whitespace-nowrap">
                        {dayLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="text-center mt-8 text-xs text-neutral-500 dark:text-neutral-400">
            Target benchmark: <strong className="text-emerald-600 dark:text-emerald-400">&gt; 90% accuracy</strong> for top Government Medical Colleges (GMCs).
          </div>
        </div>
      )}
    </div>
  );
};
