import React, { useState, useEffect } from 'react';

const InteractionAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    pageViews: 0,
    timeSpent: 0,
    imagesAdded: 0,
    wordsHighlighted: 0,
    pagesCreated: 0
  });
  
  const [showAnalytics, setShowAnalytics] = useState(false);
  
  // Simulate analytics data
  useEffect(() => {
    // In a real app, this would be tracking actual user interactions
    const interval = setInterval(() => {
      setAnalytics(prev => ({
        ...prev,
        timeSpent: prev.timeSpent + 1
      }));
    }, 1000);
    
    const trackEvents = () => {
      document.addEventListener('click', (e) => {
        // Track image insertions
        if (e.target.tagName === 'IMG') {
          setAnalytics(prev => ({
            ...prev,
            imagesAdded: prev.imagesAdded + 1
          }));
        }
        
        // Track page views when navigating
        if (e.target.tagName === 'BUTTON' && e.target.textContent.includes('Page')) {
          setAnalytics(prev => ({
            ...prev,
            pageViews: prev.pageViews + 1
          }));
        }
      });
    };
    
    trackEvents();
    
    return () => {
      clearInterval(interval);
    };
  }, []);
  
  // Generate a report
  const generateReport = () => {
    const report = {
      ...analytics,
      generatedAt: new Date().toLocaleString(),
      summary: `User spent ${analytics.timeSpent} seconds creating a storybook with ${analytics.imagesAdded} images and ${analytics.wordsHighlighted} highlighted words across ${analytics.pagesCreated} pages.`
    };
    
    return report;
  };
  
  // Download report as JSON
  const downloadReport = () => {
    const report = generateReport();
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'storybook-analytics-report.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };
  
  return (
    <div className="p-4 border rounded bg-white">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold">Interaction Analytics</h3>
        <button
          onClick={() => setShowAnalytics(!showAnalytics)}
          className="text-sm bg-gray-200 px-2 py-1 rounded hover:bg-gray-300"
        >
          {showAnalytics ? 'Hide' : 'Show'} Analytics
        </button>
      </div>
      
      {showAnalytics && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-blue-50 rounded">
              <div className="text-xs text-gray-500">Time Spent</div>
              <div className="text-xl font-bold">{analytics.timeSpent} sec</div>
            </div>
            <div className="p-3 bg-green-50 rounded">
              <div className="text-xs text-gray-500">Images Added</div>
              <div className="text-xl font-bold">{analytics.imagesAdded}</div>
            </div>
            <div className="p-3 bg-yellow-50 rounded">
              <div className="text-xs text-gray-500">Words Highlighted</div>
              <div className="text-xl font-bold">{analytics.wordsHighlighted}</div>
            </div>
            <div className="p-3 bg-purple-50 rounded">
              <div className="text-xs text-gray-500">Pages Viewed</div>
              <div className="text-xl font-bold">{analytics.pageViews}</div>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold text-sm mb-2">User Engagement</h4>
            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
              <div 
                className="bg-deepseablue h-2.5 rounded-full" 
                style={{width: `${Math.min(analytics.timeSpent / 2, 100)}%`}}
              ></div>
            </div>
            <div className="flex justify-between text-xs">
              <span>Low</span>
              <span>Medium</span>
              <span>High</span>
            </div>
          </div>
          
          <div className="pt-2 border-t">
            <button
              onClick={downloadReport}
              className="w-full py-2 bg-deepseablue text-white rounded hover:bg-blue-700"
            >
              Download Analytics Report
            </button>
          </div>
        </div>
      )}
      
      {!showAnalytics && (
        <div className="text-sm text-gray-500">
          Click "Show Analytics" to view your interaction data and generate reports.
        </div>
      )}
    </div>
  );
};

export default InteractionAnalytics;
