import { useState, useEffect } from 'react';
import { getBillById, getBillSummary } from '../services/api';
import './BillDetailsModal.css';

export default function BillDetailsModal({ billId, onClose, onBillUpdate }) {
  const [billDetails, setBillDetails] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('content');

  useEffect(() => {
    const fetchBillDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getBillById(billId, 1, true); // user_id=1, track_reading=true
        
        if (response.success) {
          console.log('Bill details loaded:', response.bill);
          console.log('Has content:', !!response.bill.content);
          console.log('Content keys:', response.bill.content ? Object.keys(response.bill.content) : 'no content');
          setBillDetails(response.bill);
          // Notify parent component of updated bill data
          if (onBillUpdate && response.bill) {
            onBillUpdate(response.bill);
          }
        } else {
          setError('Failed to load bill details');
        }
      } catch (err) {
        setError(err.message || 'An error occurred');
        console.error('Error fetching bill details:', err);
      } finally {
        setLoading(false);
      }
    };

    if (billId) {
      fetchBillDetails();
    }
  }, [billId]); // onBillUpdate removed from deps to prevent infinite loop

  // Fetch summary when Summary tab is clicked
  useEffect(() => {
    const fetchSummary = async () => {
      if (activeTab === 'summary' && billId && !summary) {
        try {
          setSummaryLoading(true);
          const response = await getBillSummary(billId);
          
          if (response.success) {
            setSummary(response.summary);
          } else {
            // Backend returned error (e.g., content not available)
            console.log('Summary not available:', response.error);
            setSummary(null); // Show empty state message
          }
        } catch (err) {
          console.error('Error fetching summary:', err);
          setSummary(null); // Show empty state message
        } finally {
          setSummaryLoading(false);
        }
      }
    };

    fetchSummary();
  }, [activeTab, billId, summary]);

  const handleBackdropClick = (e) => {
    if (e.target.className === 'modal-backdrop') {
      onClose();
    }
  };

  if (!billId) return null;

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">Bill Details</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {loading && (
          <div className="modal-body">
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading bill details...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="modal-body">
            <div className="error-message">{error}</div>
          </div>
        )}

        {!loading && !error && billDetails && (
          <>
            <div className="bill-info">
              <h3 className="bill-detail-title">{billDetails.title}</h3>
              <div className="bill-detail-meta">
                {billDetails.ministry && (
                  <span className="bill-tag ministry">🏛️ {billDetails.ministry}</span>
                )}
                {billDetails.status && (
                  <span className="bill-tag status">📋 {billDetails.status}</span>
                )}
                {billDetails.bill_type && (
                  <span className="bill-tag">📄 {billDetails.bill_type}</span>
                )}
              </div>
              {billDetails.introduction_date && (
                <p className="bill-date-info">
                  <strong>Introduced:</strong> {new Date(billDetails.introduction_date).toLocaleDateString('en-IN', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              )}
            </div>

            <div className="modal-tabs">
              <button 
                className={`tab-button ${activeTab === 'content' ? 'active' : ''}`}
                onClick={() => setActiveTab('content')}
              >
                📄 Bill Content
              </button>
              <button 
                className={`tab-button ${activeTab === 'summary' ? 'active' : ''}`}
                onClick={() => setActiveTab('summary')}
              >
                📝 Summary
              </button>
            </div>

            <div className="modal-body">
              {activeTab === 'content' && (
                <div className="bill-content-section">
                  {/* Debug info - remove after fixing */}
                  {console.log('Rendering content tab, billDetails:', billDetails)}
                  {console.log('Has content check:', billDetails.content && (
                    (billDetails.content.sections && billDetails.content.sections.length > 0) || 
                    billDetails.content.paragraphs
                  ))}
                  
                  {billDetails.content && (
                    (billDetails.content.sections && billDetails.content.sections.length > 0) || 
                    billDetails.content.paragraphs
                  ) ? (
                    <div className="content-display">
                      {billDetails.content.sections && billDetails.content.sections.length > 0 ? (
                        <div className="sections-list">
                          {billDetails.content.sections.map((section, index) => (
                            <div key={index} className="section-item">
                              <h4 className="section-title">{section.title}</h4>
                              <div className="section-content">
                                {section.paragraphs && section.paragraphs.length > 0 ? (
                                  section.paragraphs.map((para, pIndex) => (
                                    <p key={pIndex} className="section-paragraph">{para}</p>
                                  ))
                                ) : (
                                  <p className="section-paragraph">{section.content || 'No content available'}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : billDetails.content.paragraphs ? (
                        <div className="paragraphs-content">
                          <div className="content-text">
                            {(() => {
                              const paras = billDetails.content.paragraphs;
                              // Handle both string and already-parsed formats
                              if (typeof paras === 'string') {
                                // Display as formatted text blocks
                                return paras.split(/\n{2,}/).filter(p => p.trim()).map((para, index) => (
                                  <p key={index} className="content-paragraph">{para.trim()}</p>
                                ));
                              } else if (Array.isArray(paras)) {
                                // Display array of paragraphs
                                return paras.filter(p => p && p.trim()).map((para, index) => (
                                  <p key={index} className="content-paragraph">{para}</p>
                                ));
                              } else {
                                return <p className="content-paragraph">{String(paras)}</p>;
                              }
                            })()}
                          </div>
                          
                          {/* Also show full_text if paragraphs seem incomplete */}
                          {billDetails.content.full_text && (
                            <div className="full-text-section">
                              <h4 style={{marginTop: '20px', color: '#666'}}>Complete Bill Text:</h4>
                              <div style={{whiteSpace: 'pre-wrap', lineHeight: '1.6'}}>
                                {billDetails.content.full_text}
                              </div>
                            </div>
                          )}
                          
                          {billDetails.content.pdf_link && (
                            <div className="pdf-link-container">
                              <a 
                                href={billDetails.content.pdf_link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="pdf-link"
                              >
                                📄 Download Full Bill PDF
                              </a>
                            </div>
                          )}
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <p>⏳ <strong>Bill content is being fetched...</strong></p>
                      <p>
                        We're attempting to scrape the full text of this bill from the PRS India website. 
                        {billDetails.content_error && (
                          <span> <strong>Status:</strong> {billDetails.content_error}</span>
                        )}
                      </p>
                      <p>If content fails to load, you can view it directly on the official website:</p>
                      {billDetails.url && (
                        <p>
                          <a 
                            href={billDetails.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="external-link"
                          >
                            📄 View Full Bill on PRS India →
                          </a>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'summary' && (
                <div className="bill-summary-section">
                  {summaryLoading ? (
                    <div className="loading">
                      <div className="spinner"></div>
                      <p>🤖 Generating AI summary...</p>
                    </div>
                  ) : summary ? (
                    <div className="summary-content">
                      <div className="summary-header">
                        <span className="summary-badge">
                          {summary.summary_type === 'api_llm' ? '🤖 AI Generated' : '📝 Quick Summary'}
                        </span>
                        {summary.source === 'generated' && (
                          <span className="summary-new">✨ Just generated</span>
                        )}
                        {summary.generated_at && (
                          <span className="summary-timestamp">
                            Generated: {new Date(summary.generated_at).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short'
                            })}
                          </span>
                        )}
                      </div>
                      <div className="summary-text" dangerouslySetInnerHTML={{ 
                        __html: summary.summary.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/###\s*(.*?)(<br\/>|$)/g, '<h3>$1</h3>').replace(/##\s*(.*?)(<br\/>|$)/g, '<h2>$1</h2>')
                      }} />
                    </div>
                  ) : (
                    <div className="empty-state">
                      <p>⏳ <strong>AI summary cannot be generated yet.</strong></p>
                      <p>The bill content needs to be scraped first before we can generate an AI-powered summary. Please check the "Bill Content" tab or visit PRS India for full details.</p>
                      <p className="summary-placeholder">
                        <strong>Basic Info:</strong><br/>
                        📋 Ministry: {billDetails?.ministry || 'N/A'}<br/>
                        📅 Introduced: {billDetails?.introduction_date ? 
                          new Date(billDetails.introduction_date).toLocaleDateString('en-IN') : 
                          'N/A'
                        }<br/>
                        📊 Status: {billDetails?.status || 'Unknown'}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {billDetails && billDetails.prs_url && (
            <a 
              href={billDetails.prs_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              View on PRS India ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
