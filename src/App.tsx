import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Job, GroundingChunk } from './types';
import { fetchJobsFromGemini } from './services/geminiService';
import Header from './components/Header';
import JobCard from './components/JobCard';
import NotificationToast from './components/NotificationToast';
import { SkeletonLoader } from './components/Spinner';

const POLLING_INTERVAL = 5 * 60 * 1000; // 5 minutes

const parsePostedDate = (dateString: string): Date | null => {
    if (!dateString) return null;
    
    // Case: "2024-07-29"
    const absoluteDate = new Date(dateString);
    if (!isNaN(absoluteDate.getTime()) && dateString.match(/^\d{4}-\d{2}-\d{2}/)) {
        return absoluteDate;
    }
    
    const now = new Date();
    const lowerCaseDateString = dateString.toLowerCase();
    
    // Case: "Posted X day(s) ago"
    const dayMatch = lowerCaseDateString.match(/(\d+)\s+day/);
    if (dayMatch) {
        const daysAgo = parseInt(dayMatch[1], 10);
        return new Date(new Date().setDate(now.getDate() - daysAgo));
    }
    
    // Case: "Posted X hour(s) ago"
    const hourMatch = lowerCaseDateString.match(/(\d+)\s+hour/);
    if (hourMatch) {
        const hoursAgo = parseInt(hourMatch[1], 10);
        return new Date(new Date().setHours(now.getHours() - hoursAgo));
    }

    if (lowerCaseDateString.includes('today') || lowerCaseDateString.includes('just now')) {
        return now;
    }

    if (lowerCaseDateString.includes('yesterday')) {
        return new Date(new Date().setDate(now.getDate() - 1));
    }

    return null;
};


const App: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [sources, setSources] = useState<GroundingChunk[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [newJobsCount, setNewJobsCount] = useState<number>(0);
  
  // Filtering states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCompany, setSelectedCompany] = useState<string>('all');
  const [selectedDateRange, setSelectedDateRange] = useState<string>('all');
  
  const jobsRef = useRef<Job[]>([]);
  jobsRef.current = jobs;

  const getJobs = useCallback(async (isPolling = false) => {
    if (!isPolling) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const { jobs: fetchedJobs, sources: fetchedSources } = await fetchJobsFromGemini();

      const existingJobIds = new Set(jobsRef.current.map(j => j.id));
      const newJobs = fetchedJobs.filter(j => !existingJobIds.has(j.id));
      
      if (newJobs.length > 0) {
        if(isPolling) {
            setNewJobsCount(prev => prev + newJobs.length);
        }
        const updatedJobs = [
          ...newJobs.map(j => ({ ...j, isNew: true })),
          ...jobsRef.current.map(j => ({...j, isNew: false}))
        ];
        setJobs(updatedJobs);
      }
      
      setSources(fetchedSources);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      if (!isPolling) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    getJobs();
    const intervalId = setInterval(() => getJobs(true), POLLING_INTERVAL);
    return () => clearInterval(intervalId);
  }, [getJobs]);

  const handleRefresh = () => {
    setJobs(currentJobs => currentJobs.map(j => ({...j, isNew: false})));
    getJobs();
  };
  
  const dismissNotification = () => {
    setNewJobsCount(0);
  };

  const companyOptions = useMemo(() => {
    const companies = [...new Set(jobs.map(job => job.company))].sort();
    return companies;
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const now = new Date();
    
    return jobs.filter(job => {
      // Search Query Filter
      const matchesSearch = searchQuery === '' ||
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.description.toLowerCase().includes(searchQuery.toLowerCase());

      // Company Filter
      const matchesCompany = selectedCompany === 'all' || job.company === selectedCompany;

      // Date Range Filter
      const matchesDate = (() => {
        if (selectedDateRange === 'all') return true;
        const postedDate = parsePostedDate(job.postedDate);
        if (!postedDate) return true; // Don't filter out if date is unparsable

        let timeLimit = new Date(now);
        if (selectedDateRange === '24h') {
          timeLimit.setDate(now.getDate() - 1);
        } else if (selectedDateRange === '7d') {
          timeLimit.setDate(now.getDate() - 7);
        } else if (selectedDateRange === '30d') {
            timeLimit.setDate(now.getDate() - 30);
        }
        return postedDate >= timeLimit;
      })();
      
      return matchesSearch && matchesCompany && matchesDate;
    });
  }, [jobs, searchQuery, selectedCompany, selectedDateRange]);
  
  const selectStyles = "w-full block py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm transition-shadow";

  return (
    <div className="min-h-screen bg-brand-background font-sans text-brand-secondary">
      <Header lastUpdated={lastUpdated} onRefresh={handleRefresh} isLoading={isLoading} />
      <NotificationToast count={newJobsCount} onDismiss={dismissNotification} />
      
      <main className="container mx-auto p-4 md:p-8">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md shadow-lg mb-6" role="alert">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <h2 className="text-2xl font-bold mb-4">Job Listings</h2>
            
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2 lg:col-span-3">
                  <label htmlFor="search-jobs" className="sr-only">Search Jobs</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      id="search-jobs"
                      className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-brand-primary focus:border-brand-primary sm:text-sm transition-shadow"
                      placeholder="Search by title or keyword..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Search jobs by title or keyword"
                    />
                  </div>
                </div>
                
                <div>
                  <label htmlFor="company-filter" className="sr-only">Filter by Company</label>
                  <select 
                    id="company-filter"
                    className={selectStyles}
                    value={selectedCompany}
                    onChange={(e) => setSelectedCompany(e.target.value)}
                    aria-label="Filter by company"
                  >
                    <option value="all">All Companies</option>
                    {companyOptions.map(company => (
                      <option key={company} value={company}>{company}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="date-filter" className="sr-only">Filter by Date Posted</label>
                  <select 
                    id="date-filter"
                    className={selectStyles}
                    value={selectedDateRange}
                    onChange={(e) => setSelectedDateRange(e.target.value)}
                    aria-label="Filter by date posted"
                  >
                    <option value="all">All Time</option>
                    <option value="24h">Last 24 hours</option>
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                  </select>
                </div>
              </div>
            </div>

            {isLoading && jobs.length === 0 ? (
              <SkeletonLoader />
            ) : filteredJobs.length > 0 ? (
              <div className="space-y-4">
                {filteredJobs.map(job => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
                !isLoading && (
                    <div className="text-center py-12 bg-white rounded-lg shadow-md">
                        <h3 className="text-xl font-semibold text-gray-700">
                          No Jobs Match Your Criteria
                        </h3>
                        <p className="text-gray-500 mt-2">
                          Try adjusting your search or filters.
                        </p>
                    </div>
                )
            )}
          </div>
          
          <aside className="md:col-span-1">
             <div className="bg-brand-surface rounded-lg shadow-lg p-6 sticky top-24">
                <h3 className="text-xl font-bold mb-4 border-b pb-2">Sources</h3>
                {sources.length > 0 ? (
                  <ul className="space-y-3">
                    {sources.map((source, index) => source.web && (
                      <li key={index} className="truncate">
                        <a 
                          href={source.web.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          title={source.web.title}
                          className="text-blue-600 hover:text-blue-800 hover:underline transition-colors duration-200 text-sm flex items-start"
                        >
                          <svg className="w-4 h-4 mr-2 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path></svg>
                          <span>{source.web.title || new URL(source.web.uri).hostname}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 text-sm">No sources provided for the current listings.</p>
                )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default App;