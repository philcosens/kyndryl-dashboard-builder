import React from 'react';
import { PriorityBadge } from '@/components/ui/atoms/PriorityBadge';
import { RecommendationItem } from './RecommendationItem';

interface Recommendation {
  id: string;
  title: string;
  description: string;
  priority?: 'high' | 'medium' | 'low';
}

interface RecommendationsProps {
  recommendations?: Recommendation[];
}

const defaultRecommendations: Recommendation[] = [
  {
    id: '1',
    title: 'Investigate Critical CICS Transaction Bottlenecks',
    description: 'Severe delays in IA60 and CSMI require immediate triage to prevent broader service slowdowns.',
    priority: 'high'
  },
  {
    id: '2',
    title: 'MIPS Optimization Review for Top Consumers',
    description: 'Workload patterns for Florida and GLOBESTAR may reveal tuning opportunities to cut costs.',
    priority: 'medium'
  },
  {
    id: '3',
    title: 'Memory Efficiency Assessment for TRIUMPH Batch Jobs',
    description: "TRIUMPH's high memory usage suggests inefficiencies that could be improved with allocation review.",
    priority: 'low'
  }
];

export const Recommendations: React.FC<RecommendationsProps> = ({ 
  recommendations = defaultRecommendations 
}) => {
  // Find the first high priority item
  const highPriorityItem = recommendations.find(rec => rec.priority === 'high');
  const otherItems = recommendations.filter(rec => rec.priority !== 'high');

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-6 border-b border-slate-200">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-900">
          Recommendations
        </h2>
      </div>

      {/* Content */}
      <div className="px-6">
        {/* High Priority Section */}
        {highPriorityItem && (
          <>
            <div className="pt-6 pb-2">
              <PriorityBadge priority="high" />
            </div>
            <RecommendationItem
              title={highPriorityItem.title}
              description={highPriorityItem.description}
            />
          </>
        )}

        {/* Divider */}
        {highPriorityItem && otherItems.length > 0 && (
          <div className="border-t border-slate-200" />
        )}

        {/* Other Recommendations */}
        {otherItems.map((recommendation, index) => (
          <React.Fragment key={recommendation.id}>
            {recommendation.priority && (
              <div className="pt-6 pb-2">
                <PriorityBadge priority={recommendation.priority} />
              </div>
            )}
            <RecommendationItem
              title={recommendation.title}
              description={recommendation.description}
            />
            {index < otherItems.length - 1 && (
              <div className="border-t border-slate-200" />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
