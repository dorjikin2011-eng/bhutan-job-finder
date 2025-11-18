import React, { useEffect, useState } from 'react';

interface NotificationToastProps {
  count: number;
  onDismiss: () => void;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ count, onDismiss }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (count > 0) {
      setVisible(true);
      const timer = setTimeout(() => {
        handleDismiss();
      }, 8000); // Auto-dismiss after 8 seconds
      return () => clearTimeout(timer);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  const handleDismiss = () => {
    setVisible(false);
    // Allow animation to finish before calling onDismiss
    setTimeout(() => {
      onDismiss();
    }, 300);
  };
  
  if (!visible) return null;

  return (
    <div className={`fixed top-20 right-4 z-50 transform transition-all duration-300 ${visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
      <div className="bg-blue-500 text-white rounded-lg shadow-2xl p-4 flex items-center max-w-sm">
        <div className="bg-blue-400 rounded-full h-8 w-8 flex items-center justify-center mr-3">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
        </div>
        <p className="flex-grow font-semibold">
          Found {count} new job listing{count > 1 ? 's' : ''}!
        </p>
        <button onClick={handleDismiss} className="ml-4 p-1 rounded-full hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-white">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
        </button>
      </div>
    </div>
  );
};

export default NotificationToast;