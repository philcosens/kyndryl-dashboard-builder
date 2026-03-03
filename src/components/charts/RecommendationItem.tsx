import React from 'react';

interface RecommendationItemProps {
  title: string;
  description: string;
}

export const RecommendationItem: React.FC<RecommendationItemProps> = ({ 
  title,
  description 
}) => {
  return (
    <div className="py-6">
      <h3 className="text-xl md:text-2xl font-bold text-slate-900 mb-3">
        {title}
      </h3>
      <p className="text-base md:text-lg text-slate-600 leading-relaxed">
        {description}
      </p>
    </div>
  );
};
