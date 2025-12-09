# 🔄 n8n Automation Workflow for Regulation Alert System

## 📋 Table of Contents
1. [Overview](#overview)
2. [Available Scripts](#available-scripts)
3. [n8n Workflow Design](#n8n-workflow-design)
4. [Workflow Configurations](#workflow-configurations)
5. [Installation & Setup](#installation--setup)
6. [Monitoring & Alerts](#monitoring--alerts)

---

## 🎯 Overview

This document describes the **n8n automation workflows** for the Regulation Alert System. The workflows automate:
- ✅ Daily bill scraping from PRS India
- ✅ Weekly data updates
- ✅ AI summary generation
- ✅ Data export for analytics
- ✅ Database maintenance
- ✅ Error notifications

---

## 📜 Available Scripts

### **1. Core Data Scripts**

| Script | Purpose | Runtime | Frequency |
|--------|---------|---------|-----------|
| `fetch_all_bill_data.py` | Fetch complete bill data | 30-60 min | Daily |
| `init_db.py` | Initialize database | 1 min | Once/Manual |
| `export_data_for_eda.py` | Export data for analysis | 2-5 min | Daily |
| `generate_summaries_on_search.py` | Generate AI summaries | 10-20 min | Daily |

### **2. Maintenance Scripts**

| Script | Purpose | Runtime | Frequency |
|--------|---------|---------|-----------|
| `clear_and_reset_db.py` | Reset database | 1 min | Manual |
| `clear_all_cache.py` | Clear cached data | <1 min | Weekly |
| `prefetch_ministries.py` | Pre-fetch ministry data | 5-10 min | Weekly |

### **3. Analysis Scripts**

| Script | Purpose | Runtime | Frequency |
|--------|---------|---------|-----------|
| `run_eda.py` | Run exploratory analysis | 3-5 min | Daily |
| `run_advanced_eda.py` | Advanced analytics | 5-10 min | Weekly |

### **4. Server Scripts**

| Script | Purpose | Runtime | Frequency |
|--------|---------|---------|-----------|
| `app.py` | Start Flask API server | Continuous | Always |
| `scheduler.py` | Background job scheduler | Continuous | Always |

---

## 🔄 n8n Workflow Design

### **Workflow Architecture**

```
┌────────────────────────────────────────────────────────────────┐
│                     n8n AUTOMATION WORKFLOWS                   │
└────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│  WORKFLOW 1: DAILY DATA COLLECTION                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  CRON    │→ │  Scrape  │→ │ Generate │→ │  Export  │      │
│  │ 02:00 AM │  │  Bills   │  │ Summary  │  │   Data   │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
│                      ↓             ↓              ↓             │
│                  [Database]    [AI Service]   [CSV/JSON]       │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│  WORKFLOW 2: WEEKLY MAINTENANCE                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  CRON    │→ │  Update  │→ │  Clear   │→ │  Backup  │      │
│  │ Sunday   │  │  Bills   │  │  Cache   │  │  Database│      │
│  │ 03:00 AM │  │  Data    │  │          │  │          │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│  WORKFLOW 3: ANALYTICS PIPELINE                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  CRON    │→ │  Export  │→ │   Run    │→ │  Share   │      │
│  │ 04:00 AM │  │  Data    │  │   EDA    │  │  Report  │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
│                      ↓             ↓              ↓             │
│                  [CSV]      [Jupyter NB]    [Email/Slack]       │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│  WORKFLOW 4: ERROR MONITORING                                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  Webhook │→ │  Check   │→ │  Detect  │→ │  Alert   │      │
│  │  Trigger │  │  Logs    │  │  Errors  │  │  Admin   │      │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘      │
│                      ↓             ↓              ↓             │
│              [Error Logs]   [Validation]   [Email/Slack]        │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Workflow 1: Daily Data Collection

### **Purpose**: Automatically scrape new bills, generate summaries, and export data

### **n8n Workflow JSON Structure**:

```json
{
  "name": "Daily Bill Scraping & Processing",
  "nodes": [
    {
      "id": "1",
      "name": "Cron Trigger",
      "type": "n8n-nodes-base.cron",
      "parameters": {
        "rule": {
          "hour": 2,
          "minute": 0,
          "timezone": "Asia/Kolkata"
        }
      }
    },
    {
      "id": "2",
      "name": "Activate Virtual Environment",
      "type": "n8n-nodes-base.executeCommand",
      "parameters": {
        "command": ".venv\\Scripts\\Activate.ps1"
      }
    },
    {
      "id": "3",
      "name": "Fetch New Bills",
      "type": "n8n-nodes-base.executeCommand",
      "parameters": {
        "command": "python fetch_all_bill_data.py --batch-size 100 --delay 0.3"
      }
    },
    {
      "id": "4",
      "name": "Check Success",
      "type": "n8n-nodes-base.if",
      "parameters": {
        "conditions": {
          "number": [
            {
              "value1": "={{$json.exitCode}}",
              "operation": "equal",
              "value2": 0
            }
          ]
        }
      }
    },
    {
      "id": "5",
      "name": "Generate Summaries",
      "type": "n8n-nodes-base.executeCommand",
      "parameters": {
        "command": "python generate_summaries_on_search.py --days 7 --top-n 30"
      }
    },
    {
      "id": "6",
      "name": "Export Data",
      "type": "n8n-nodes-base.executeCommand",
      "parameters": {
        "command": "python export_data_for_eda.py"
      }
    },
    {
      "id": "7",
      "name": "Success Notification",
      "type": "n8n-nodes-base.emailSend",
      "parameters": {
        "subject": "✅ Daily Bill Scraping Complete",
        "message": "Bills scraped: {{$node['Fetch New Bills'].json.billsProcessed}}\nSummaries generated: {{$node['Generate Summaries'].json.summariesCreated}}\nData exported: {{$node['Export Data'].json.recordsExported}}"
      }
    },
    {
      "id": "8",
      "name": "Error Notification",
      "type": "n8n-nodes-base.emailSend",
      "parameters": {
        "subject": "❌ Daily Bill Scraping Failed",
        "message": "Error: {{$json.error}}\nCheck logs for details."
      }
    }
  ],
  "connections": {
    "Cron Trigger": { "main": [[{ "node": "Activate Virtual Environment" }]] },
    "Activate Virtual Environment": { "main": [[{ "node": "Fetch New Bills" }]] },
    "Fetch New Bills": { "main": [[{ "node": "Check Success" }]] },
    "Check Success": {
      "main": [
        [{ "node": "Generate Summaries" }],
        [{ "node": "Error Notification" }]
      ]
    },
    "Generate Summaries": { "main": [[{ "node": "Export Data" }]] },
    "Export Data": { "main": [[{ "node": "Success Notification" }]] }
  }
}
```

### **Command Details**:

```powershell
# Step 1: Activate virtual environment
cd D:\internship\BDA\regulation-alert-system\backend
.\.venv\Scripts\Activate.ps1

# Step 2: Fetch bills (with error handling)
python fetch_all_bill_data.py --batch-size 100 --delay 0.3 2>&1 | Tee-Object -FilePath logs/fetch_$(Get-Date -Format 'yyyyMMdd').log

# Step 3: Generate summaries for popular bills
python generate_summaries_on_search.py --days 7 --top-n 30 2>&1 | Tee-Object -FilePath logs/summaries_$(Get-Date -Format 'yyyyMMdd').log

# Step 4: Export data for EDA
python export_data_for_eda.py 2>&1 | Tee-Object -FilePath logs/export_$(Get-Date -Format 'yyyyMMdd').log
```

---

## 🛠️ Workflow 2: Weekly Maintenance

### **Purpose**: Update existing bills, clear cache, backup database

### **n8n Workflow Nodes**:

1. **Cron Trigger** (Every Sunday 3:00 AM)
2. **Update Bills** - Re-fetch ministry and dates
3. **Clear Cache** - Remove old cached data
4. **Prefetch Ministries** - Update ministry list
5. **Backup Database** - Copy SQLite file
6. **Run Advanced EDA** - Generate weekly reports
7. **Notification** - Send summary email

### **Commands**:

```powershell
# 1. Update existing bills with missing data
python fetch_all_bill_data.py --update-existing --batch-size 50

# 2. Clear all cached data
python clear_all_cache.py

# 3. Prefetch ministry data
python prefetch_ministries.py

# 4. Backup database
$date = Get-Date -Format 'yyyyMMdd_HHmmss'
Copy-Item instance/regulation_alert.db backups/regulation_alert_$date.db

# 5. Run advanced EDA
python run_advanced_eda.py
```

---

## 🛠️ Workflow 3: Analytics Pipeline

### **Purpose**: Daily data export and analytics report generation

### **n8n Workflow Nodes**:

1. **Cron Trigger** (Every day 4:00 AM)
2. **Export Bills CSV** - Export to CSV
3. **Export Search Analytics** - Export search data
4. **Run EDA Notebook** - Execute Jupyter notebook
5. **Generate Visualizations** - Create charts
6. **Email Report** - Send to stakeholders
7. **Upload to Cloud** - Backup to Google Drive/S3

### **Commands**:

```powershell
# 1. Export all data
python export_data_for_eda.py

# 2. Run EDA analysis
python run_eda.py

# 3. Execute Jupyter notebook (optional)
jupyter nbconvert --to html --execute EDA_Bills_Analysis.ipynb

# 4. Copy outputs
Copy-Item eda_output/*.png reports/daily_$(Get-Date -Format 'yyyyMMdd')/
Copy-Item data_export/*.csv reports/daily_$(Get-Date -Format 'yyyyMMdd')/
```

---

## 🛠️ Workflow 4: Real-Time Error Monitoring

### **Purpose**: Monitor application health and send alerts

### **n8n Workflow Nodes**:

1. **Webhook Trigger** - Listen for health check
2. **HTTP Request** - Check API health (`/api/health`)
3. **IF Node** - Check response status
4. **Read Log Files** - Parse error logs
5. **Count Errors** - Aggregate error types
6. **Slack/Email Alert** - Notify if errors exceed threshold
7. **Create GitHub Issue** - Auto-create issues for critical errors

### **Commands**:

```powershell
# Health check script
$response = Invoke-RestMethod -Uri "http://localhost:5000/api/health"
if ($response.status -ne "healthy") {
    # Send alert
    Send-MailMessage -Subject "❌ API Health Check Failed"
}

# Check database
python check_db_status.py

# Parse logs for errors
Get-Content logs/*.log | Select-String "ERROR|CRITICAL" | Out-File error_summary.txt
```

---

## 🛠️ Workflow 5: User Notifications (Optional)

### **Purpose**: Notify users of new bills matching their interests

### **n8n Workflow Nodes**:

1. **Cron Trigger** (Daily 8:00 AM)
2. **Fetch New Bills** - Get bills from last 24h
3. **Match User Interests** - Query user subscriptions
4. **Generate Personalized Email** - Create HTML email
5. **Send Bulk Emails** - Send to subscribed users
6. **Track Opens** - Log email engagement

---

## 📦 Installation & Setup

### **1. Install n8n**

```bash
# Option 1: Using npm
npm install n8n -g

# Option 2: Using Docker
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n

# Option 3: Using npx (no installation)
npx n8n
```

### **2. Access n8n UI**

```
Open browser: http://localhost:5678
```

### **3. Create Credentials**

#### **Email (SMTP)**
- Host: smtp.gmail.com
- Port: 587
- User: your-email@gmail.com
- Password: App Password (not regular password)

#### **Slack Webhook**
- URL: https://hooks.slack.com/services/YOUR/WEBHOOK/URL

#### **File System Access**
- Base Path: `D:\internship\BDA\regulation-alert-system\backend`
- Python Path: `.venv\Scripts\python.exe`

### **4. Import Workflow**

1. Copy the JSON workflow
2. In n8n UI: Click "Import from File" or "Import from URL"
3. Paste JSON
4. Configure credentials
5. Activate workflow

---

## 🔧 n8n Node Configuration

### **Execute Command Node (PowerShell)**

```json
{
  "name": "Run Python Script",
  "type": "n8n-nodes-base.executeCommand",
  "parameters": {
    "command": "powershell.exe",
    "arguments": "-Command \"cd D:\\internship\\BDA\\regulation-alert-system\\backend; .\\.\\.venv\\Scripts\\Activate.ps1; python fetch_all_bill_data.py\""
  }
}
```

### **Cron Node Configuration**

```json
{
  "name": "Daily at 2 AM",
  "type": "n8n-nodes-base.cron",
  "parameters": {
    "mode": "everyDay",
    "hour": 2,
    "minute": 0,
    "timezone": "Asia/Kolkata"
  }
}
```

### **Email Send Node**

```json
{
  "name": "Send Success Email",
  "type": "n8n-nodes-base.emailSend",
  "credentials": {
    "smtp": "Gmail SMTP"
  },
  "parameters": {
    "fromEmail": "your-email@gmail.com",
    "toEmail": "admin@example.com",
    "subject": "✅ Daily Scraping Complete - {{$now.format('YYYY-MM-DD')}}",
    "text": "Bills processed: {{$node['Fetch Bills'].json.totalProcessed}}\nNew bills: {{$node['Fetch Bills'].json.newBills}}\nTime taken: {{$node['Fetch Bills'].json.duration}}"
  }
}
```

### **Slack Node**

```json
{
  "name": "Post to Slack",
  "type": "n8n-nodes-base.slack",
  "credentials": {
    "slackWebhookApi": "Slack Webhook"
  },
  "parameters": {
    "text": "🤖 *Daily Bill Scraping Complete*\n\n• Bills scraped: {{$node['Fetch Bills'].json.totalProcessed}}\n• New bills: {{$node['Fetch Bills'].json.newBills}}\n• Status: ✅ Success"
  }
}
```

---

## 📊 Monitoring & Alerts

### **Key Metrics to Monitor**

| Metric | Threshold | Action |
|--------|-----------|--------|
| Script execution time | > 60 min | Alert + investigate |
| Error rate | > 5% | Alert + review logs |
| New bills count | 0 for 3 days | Alert + check scraper |
| API response time | > 3 seconds | Alert + optimize |
| Database size | > 1 GB | Alert + cleanup |

### **Alert Channels**

1. **Email**: Critical errors, daily summaries
2. **Slack**: Real-time notifications, team updates
3. **SMS**: Critical failures only (Twilio)
4. **GitHub Issues**: Automatic bug reporting
5. **Dashboard**: Grafana/Metabase for metrics

---

## 🚀 Quick Start Commands

### **Manual Execution (For Testing)**

```powershell
# Test daily workflow manually
cd D:\internship\BDA\regulation-alert-system\backend
.\.venv\Scripts\Activate.ps1

# 1. Fetch bills
python fetch_all_bill_data.py --batch-size 50 --delay 0.5

# 2. Generate summaries
python generate_summaries_on_search.py --days 7 --top-n 20

# 3. Export data
python export_data_for_eda.py

# 4. Run EDA
python run_eda.py
```

### **Check Status**

```powershell
# Check database status
python check_db_status.py

# Check API health
curl http://localhost:5000/api/health

# Check recent logs
Get-Content logs/fetch_*.log -Tail 50
```

---

## 📝 n8n Workflow Best Practices

### **1. Error Handling**
✅ Always add error branches in IF nodes  
✅ Use Try-Catch patterns  
✅ Log all errors to file  
✅ Send alerts for critical failures  

### **2. Performance**
✅ Use batch processing (batch_size parameter)  
✅ Add delays between requests (rate limiting)  
✅ Run heavy tasks during off-peak hours (2-4 AM)  
✅ Archive old logs regularly  

### **3. Security**
✅ Store credentials in n8n Credential Manager  
✅ Never hardcode API keys in workflows  
✅ Use environment variables for sensitive data  
✅ Rotate passwords regularly  

### **4. Monitoring**
✅ Log every workflow execution  
✅ Track execution duration  
✅ Monitor resource usage (CPU, Memory, Disk)  
✅ Set up health checks  

---

## 🎯 Recommended Schedule

| Time | Workflow | Duration | Priority |
|------|----------|----------|----------|
| 02:00 AM | Daily Data Collection | 30-60 min | HIGH |
| 03:00 AM | Weekly Maintenance (Sunday) | 20-30 min | MEDIUM |
| 04:00 AM | Analytics Pipeline | 10-15 min | MEDIUM |
| Every 5 min | Health Check | <1 min | HIGH |
| 08:00 AM | User Notifications | 5-10 min | LOW |

---

## 📚 Additional Resources

- **n8n Documentation**: https://docs.n8n.io/
- **n8n Community**: https://community.n8n.io/
- **Workflow Templates**: https://n8n.io/workflows/
- **Python APScheduler**: https://apscheduler.readthedocs.io/

---

## 🎉 Summary

Your **Regulation Alert System** now has:
- ✅ Automated daily bill scraping
- ✅ Scheduled summary generation
- ✅ Automatic data export for analytics
- ✅ Weekly maintenance tasks
- ✅ Error monitoring and alerts
- ✅ Email/Slack notifications
- ✅ Database backups

**All automated with n8n! 🚀**
