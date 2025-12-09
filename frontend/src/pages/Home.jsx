import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import SearchBar from '../components/SearchBar';
import BillCard from '../components/BillCard';
import BillDetailsModal from '../components/BillDetailsModal';
import AdvancedFilters from '../components/AdvancedFilters';
import { searchBills, addFavorite } from '../services/api';
import { exportBillsToCSV } from '../utils/export';

export default function Home() {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [filteredBills, setFilteredBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedBillId, setSelectedBillId] = useState(null);
  const [activeFilters, setActiveFilters] = useState({});

  const handleSearch = async (keyword) => {
    setLoading(true);
    setError(null);
    setSearchKeyword(keyword);
    
    try {
      const response = await searchBills(keyword, user?.id);
      if (response.success) {
        const results = response.results || [];
        setBills(results);
        applyFilters(results, activeFilters);
      } else {
        setError('Failed to fetch bills');
      }
    } catch (err) {
      setError(err.message || 'An error occurred while searching');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (billsToFilter, filters) => {
    let filtered = [...billsToFilter];

    if (filters.ministry) {
      filtered = filtered.filter(bill => 
        bill.ministry && bill.ministry.toLowerCase().includes(filters.ministry.toLowerCase())
      );
    }

    if (filters.status) {
      filtered = filtered.filter(bill => 
        bill.status && bill.status.toLowerCase().includes(filters.status.toLowerCase())
      );
    }

    if (filters.billType) {
      filtered = filtered.filter(bill => 
        bill.bill_type && bill.bill_type.toLowerCase().includes(filters.billType.toLowerCase())
      );
    }

    if (filters.dateFrom) {
      filtered = filtered.filter(bill => 
        bill.introduction_date && new Date(bill.introduction_date) >= new Date(filters.dateFrom)
      );
    }

    if (filters.dateTo) {
      filtered = filtered.filter(bill => 
        bill.introduction_date && new Date(bill.introduction_date) <= new Date(filters.dateTo)
      );
    }

    setFilteredBills(filtered);
  };

  const handleFilterChange = (filters) => {
    setActiveFilters(filters);
    applyFilters(bills, filters);
  };

  const handleViewDetails = (bill) => {
    setSelectedBillId(bill.id);
  };

  const handleCloseModal = () => {
    setSelectedBillId(null);
  };

  const handleBillUpdate = (updatedBill) => {
    // Update the bill in the bills array
    setBills(prevBills => 
      prevBills.map(bill => 
        bill.id === updatedBill.id ? { ...bill, ...updatedBill } : bill
      )
    );
    
    // Also update filtered bills
    setFilteredBills(prevFiltered =>
      prevFiltered.map(bill =>
        bill.id === updatedBill.id ? { ...bill, ...updatedBill } : bill
      )
    );
  };

  const handleAddFavorite = async (billId) => {
    if (!user) {
      alert('Please login to add favorites');
      return;
    }
    try {
      await addFavorite(user.id, billId);
      console.log('Added to favorites:', billId);
    } catch (err) {
      console.error('Failed to add favorite:', err);
    }
  };

  const handleExport = () => {
    const billsToExport = filteredBills.length > 0 ? filteredBills : bills;
    exportBillsToCSV(billsToExport);
  };

  const displayBills = filteredBills.length > 0 || Object.values(activeFilters).some(v => v !== '') 
    ? filteredBills 
    : bills;

  return (
    <div className="container">
      <SearchBar onSearch={handleSearch} loading={loading} />

      <AdvancedFilters onFilterChange={handleFilterChange} loading={loading} />

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Searching PRS India BillTrack...</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {!loading && displayBills.length > 0 && (
        <div className="results-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 className="results-header">
              Found {displayBills.length} bill{displayBills.length !== 1 ? 's' : ''} for "{searchKeyword}"
            </h2>
            <button className="btn btn-secondary" onClick={handleExport}>
              📥 Export to CSV
            </button>
          </div>
          <div className="bills-grid">
            {displayBills.map((bill) => (
              <BillCard
                key={bill.id}
                bill={bill}
                onViewDetails={handleViewDetails}
                onAddFavorite={handleAddFavorite}
              />
            ))}
          </div>
        </div>
      )}

      {!loading && bills.length > 0 && displayBills.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <p className="empty-state-text">
            No bills match your filters. Try adjusting the filters!
          </p>
        </div>
      )}

      {!loading && bills.length === 0 && searchKeyword && (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <p className="empty-state-text">
            No bills found for "{searchKeyword}". Try a different keyword!
          </p>
        </div>
      )}

      {!loading && !searchKeyword && (
        <div className="empty-state">
          <div className="empty-state-icon">📚</div>
          <p className="empty-state-text">
            Start by searching for bills using keywords like "agriculture", "education", or "finance"
          </p>
        </div>
      )}

      {/* Bill Details Modal */}
      {selectedBillId && (
        <BillDetailsModal 
          billId={selectedBillId} 
          onClose={handleCloseModal}
          onBillUpdate={handleBillUpdate}
        />
      )}
    </div>
  );
}
