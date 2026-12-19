/**
 * NEXUS Performance Monitor
 * Monitors and reports app performance metrics
 */
(function () {
  if (typeof window === 'undefined' || window.nexusPerformance) return;

  let metrics = {
    pageLoadTime: 0,
    domReady: 0,
    firstPaint: 0,
    firstContentfulPaint: 0,
    largestContentfulPaint: 0,
    timeToInteractive: 0,
    totalBlockingTime: 0,
    cumulativeLayoutShift: 0
  };

  let performanceObserver = null;

  function measurePageLoad() {
    if (!window.performance || !performance.timing) return;

    const timing = performance.timing;

    metrics.pageLoadTime = timing.loadEventEnd - timing.navigationStart;
    metrics.domReady = timing.domContentLoadedEventEnd - timing.navigationStart;
  }

  function measurePaintMetrics() {
    if (!window.PerformanceObserver) return;

    try {
      // First Paint & First Contentful Paint
      const paintObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === 'first-paint') {
            metrics.firstPaint = entry.startTime;
          }
          if (entry.name === 'first-contentful-paint') {
            metrics.firstContentfulPaint = entry.startTime;
          }
        }
      });
      paintObserver.observe({ entryTypes: ['paint'] });

      // Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        metrics.largestContentfulPaint = lastEntry.startTime;
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

      // Cumulative Layout Shift
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
            metrics.cumulativeLayoutShift = clsValue;
          }
        }
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });

      performanceObserver = { paintObserver, lcpObserver, clsObserver };
    } catch (error) {
      console.warn('Performance observation error:', error);
    }
  }

  function getScore() {
    // Calculate performance score (0-100)
    let score = 100;

    // LCP scoring (< 2.5s = good, < 4s = needs improvement, > 4s = poor)
    if (metrics.largestContentfulPaint > 4000) {
      score -= 30;
    } else if (metrics.largestContentfulPaint > 2500) {
      score -= 15;
    }

    // FCP scoring (< 1.8s = good, < 3s = needs improvement, > 3s = poor)
    if (metrics.firstContentfulPaint > 3000) {
      score -= 20;
    } else if (metrics.firstContentfulPaint > 1800) {
      score -= 10;
    }

    // CLS scoring (< 0.1 = good, < 0.25 = needs improvement, > 0.25 = poor)
    if (metrics.cumulativeLayoutShift > 0.25) {
      score -= 20;
    } else if (metrics.cumulativeLayoutShift > 0.1) {
      score -= 10;
    }

    // Page load scoring (< 3s = good, < 5s = needs improvement, > 5s = poor)
    if (metrics.pageLoadTime > 5000) {
      score -= 20;
    } else if (metrics.pageLoadTime > 3000) {
      score -= 10;
    }

    return Math.max(0, Math.min(100, score));
  }

  function getGrade() {
    const score = getScore();
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  }

  function formatTime(ms) {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  }

  function logMetrics() {
    console.group('📊 NEXUS Performance Metrics');
    console.log('Page Load Time:', formatTime(metrics.pageLoadTime));
    console.log('DOM Ready:', formatTime(metrics.domReady));
    console.log('First Paint:', formatTime(metrics.firstPaint));
    console.log('First Contentful Paint:', formatTime(metrics.firstContentfulPaint));
    console.log('Largest Contentful Paint:', formatTime(metrics.largestContentfulPaint));
    console.log('Cumulative Layout Shift:', metrics.cumulativeLayoutShift.toFixed(3));
    console.log('Performance Score:', `${getScore()}/100 (${getGrade()})`);
    console.groupEnd();
  }

  function sendToAnalytics() {
    // This would send metrics to your analytics service
    // For now, just log if in development mode
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      logMetrics();
    }

    // Example: Send to Google Analytics
    if (window.gtag) {
      gtag('event', 'timing_complete', {
        name: 'page_load',
        value: Math.round(metrics.pageLoadTime),
        event_category: 'Performance'
      });

      gtag('event', 'web_vitals', {
        lcp: Math.round(metrics.largestContentfulPaint),
        fcp: Math.round(metrics.firstContentfulPaint),
        cls: metrics.cumulativeLayoutShift.toFixed(3),
        performance_score: getScore()
      });
    }
  }

  // Memory monitoring
  function getMemoryUsage() {
    if (performance.memory) {
      return {
        used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
        total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
        limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)
      };
    }
    return null;
  }

  // Monitor long tasks (> 50ms)
  function monitorLongTasks() {
    if (!window.PerformanceObserver) return;

    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.duration > 50) {
            console.warn('⚠️ Long task detected:', {
              duration: `${Math.round(entry.duration)}ms`,
              start: `${Math.round(entry.startTime)}ms`,
              name: entry.name
            });

            // Add to total blocking time
            metrics.totalBlockingTime += entry.duration - 50;
          }
        }
      });

      observer.observe({ entryTypes: ['longtask'] });
    } catch (error) {
      // Long task API not supported
    }
  }

  // Show performance badge (dev mode only)
  function showPerformanceBadge() {
    const isDev = window.location.hostname === 'localhost' ||
                  window.location.hostname === '127.0.0.1';

    if (!isDev) return;

    const grade = getGrade();
    const score = getScore();

    const badge = document.createElement('div');
    badge.id = 'performance-badge';
    badge.style.cssText = `
      position: fixed;
      bottom: 80px;
      right: 16px;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: ${grade === 'A' ? '#10b981' : grade === 'B' ? '#3b82f6' : grade === 'C' ? '#f59e0b' : '#ef4444'};
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: 700;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      cursor: pointer;
      z-index: 9000;
      transition: transform 0.2s;
    `;
    badge.textContent = grade;
    badge.title = `Performance Score: ${score}/100\nClick for details`;

    badge.addEventListener('click', logMetrics);
    badge.addEventListener('mouseenter', () => {
      badge.style.transform = 'scale(1.1)';
    });
    badge.addEventListener('mouseleave', () => {
      badge.style.transform = 'scale(1)';
    });

    document.body.appendChild(badge);
  }

  // Resource timing analysis
  function analyzeResources() {
    if (!window.performance || !performance.getEntriesByType) return;

    const resources = performance.getEntriesByType('resource');
    const analysis = {
      total: resources.length,
      scripts: resources.filter(r => r.initiatorType === 'script').length,
      styles: resources.filter(r => r.initiatorType === 'link' || r.initiatorType === 'css').length,
      images: resources.filter(r => r.initiatorType === 'img').length,
      fonts: resources.filter(r => r.name.match(/\.(woff2?|ttf|otf|eot)$/)).length,
      totalSize: 0,
      totalDuration: 0,
      slowResources: []
    };

    resources.forEach(resource => {
      if (resource.transferSize) {
        analysis.totalSize += resource.transferSize;
      }
      analysis.totalDuration += resource.duration;

      if (resource.duration > 1000) {
        analysis.slowResources.push({
          name: resource.name.split('/').pop(),
          duration: Math.round(resource.duration)
        });
      }
    });

    return analysis;
  }

  // Initialize
  function init() {
    // Measure on page load
    window.addEventListener('load', () => {
      measurePageLoad();

      // Wait a bit for all metrics to be collected
      setTimeout(() => {
        sendToAnalytics();
        showPerformanceBadge();
      }, 3000);
    });

    // Start observing
    measurePaintMetrics();
    monitorLongTasks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  window.nexusPerformance = {
    getMetrics: () => ({ ...metrics }),
    getScore,
    getGrade,
    logMetrics,
    getMemoryUsage,
    analyzeResources
  };
})();
