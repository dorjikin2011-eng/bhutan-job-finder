import React, { useState } from 'react';
import { Job } from '../types';
import ChatModal from './ChatModal';

interface JobCardProps {
  job: Job;
}

const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const descriptionId = `job-desc-${job.id}`;

  return (
    <>
      <div className={`bg-brand-surface rounded-lg shadow-lg p-6 border-l-4 ${job.isNew ? 'border-green-500 animate-fade-in-down' : 'border-brand-primary'} transition-all duration-300 hover:shadow-xl`}>
        <div className="flex justify-between items-start">
          <div>
              <h3 className="text-xl font-bold text-brand-secondary">{job.title}</h3>
              <p className="text-md text-gray-600 mt-1">{job.company}</p>
          </div>
          {job.isNew && (
            <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded-full h-fit flex-shrink-0 ml-4">NEW</span>
          )}
        </div>

        <div className="flex items-center text-xs text-gray-500 mt-3">
          <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          <span>Posted: {job.postedDate}</span>
        </div>
        
        <div 
          id={descriptionId}
          className={`mt-4 text-sm text-gray-700 overflow-hidden transition-all duration-500 ease-in-out ${isExpanded ? 'max-h-[1000px]' : 'max-h-20'}`}
        >
          <p className="whitespace-pre-wrap">{job.description}</p>
        </div>

        <div className="mt-4 flex justify-end items-center gap-4">
           <button
            onClick={() => setIsChatOpen(true)}
            className="text-blue-600 font-semibold hover:text-blue-800 text-sm transition-colors flex items-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-md p-1"
          >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
             </svg>
            Ask about this job
          </button>
           <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-brand-primary font-semibold hover:text-orange-700 text-sm transition-colors flex items-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-primary rounded-md p-1"
            aria-expanded={isExpanded}
            aria-controls={descriptionId}
          >
            {isExpanded ? 'Hide Details' : 'View Details'}
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ml-1 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>
      {isChatOpen && <ChatModal job={job} onClose={() => setIsChatOpen(false)} />}
    </>
  );
};

export default JobCard;