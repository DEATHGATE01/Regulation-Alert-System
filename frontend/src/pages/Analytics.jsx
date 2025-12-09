import { useAuth } from '../context/AuthContext';
import SystemStats from '../components/analytics/SystemStats';
import TrendingChart from '../components/analytics/TrendingChart';
import MinistryPieChart from '../components/analytics/MinistryPieChart';
import ReadingHeatmap from '../components/analytics/ReadingHeatmap';

export default function Analytics() {
  const { user } = useAuth();

  return (
    <div className="container">
      <div className="search-section">
        <h1 className="search-title">📊 Analytics Dashboard</h1>
        <p className="search-subtitle">
          Big Data insights from the Regulation Alert System
        </p>
      </div>

      <SystemStats />

      <div className="analytics-grid">
        <TrendingChart />
        <MinistryPieChart />
      </div>

      {user && (
        <div style={{ marginTop: '2rem' }}>
          <ReadingHeatmap userId={user.id} />
        </div>
      )}
    </div>
  );
}
