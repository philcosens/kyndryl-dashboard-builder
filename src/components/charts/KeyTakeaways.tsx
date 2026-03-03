import React from 'react';

interface Takeaway {
  label: string;
  description: string;
}

interface KeyTakeawaysProps {
  takeaways?: Takeaway[];
}

const defaultTakeaways: Takeaway[] = [
  {
    label: 'MIPS Utilization:',
    description: '"Florida" and "GLOBESTAR" are the primary resource consumers, significantly outpacing other applications.'
  },
  {
    label: 'CICS Performance:',
    description: 'Transactions IA60 and CSMI show exceptionally high average response times (over 2,500 seconds), indicating severe bottlenecks or processing delays.'
  },
  {
    label: 'Anomaly Detection:',
    description: 'We\'ve identified extreme outliers in CICS response times, with some transactions deviating by over 100 standard deviations from the mean—reaching peaks of nearly 1,000,000 seconds.'
  },
  {
    label: 'Memory Footprint:',
    description: 'The "TRIUMPH" application represents the bulk of mean batch memory usage compared to "TRUE CENTRAL BILLING," warranting a review of its memory efficiency.'
  }
];

export const KeyTakeaways: React.FC<KeyTakeawaysProps> = ({ 
  takeaways = defaultTakeaways 
}) => {
  return (
    <div className="space-y-4">
      <h3 className="text-xl font-normal text-slate-600">
        Key Takeaways
      </h3>
      
      <ul className="space-y-3 list-disc list-outside pl-5">
        {takeaways.map((takeaway, index) => (
          <li key={index} className="text-slate-700 leading-relaxed">
            <span className="font-semibold">{takeaway.label}</span>{' '}
            {takeaway.description}
          </li>
        ))}
      </ul>
    </div>
  );
};
