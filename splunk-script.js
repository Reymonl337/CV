// Log storage and management
class LogMonitor {
    constructor() {
        this.logs = [];
        this.realtimeInterval = null;
        this.currentView = 'table';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSampleLogs();
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Search
        document.getElementById('searchBtn').addEventListener('click', () => this.search());
        document.getElementById('searchInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.search();
        });

        // Load sample data
        document.getElementById('loadSampleBtn').addEventListener('click', () => this.loadSampleLogs());

        // View switching
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchView(e.target.dataset.view));
        });

        // Filters
        document.getElementById('levelFilter').addEventListener('change', () => this.search());
        document.getElementById('sourceFilter').addEventListener('change', () => this.search());
        document.getElementById('timeRange').addEventListener('change', () => this.search());

        // Real-time monitoring
        document.getElementById('startRealtime').addEventListener('click', () => this.startRealtime());
        document.getElementById('stopRealtime').addEventListener('click', () => this.stopRealtime());
        document.getElementById('clearRealtime').addEventListener('click', () => this.clearRealtime());
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // Update dashboard when switching to it
        if (tabName === 'dashboard') {
            this.updateDashboard();
        }
    }

    switchView(view) {
        this.currentView = view;
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        this.search();
    }

    // Generate sample log data
    generateSampleLogs() {
        const levels = ['INFO', 'WARN', 'ERROR', 'DEBUG', 'FATAL'];
        const sources = ['server-1', 'server-2', 'database', 'nginx', 'app'];
        const messages = [
            'Application started successfully',
            'Database connection established',
            'User login attempt from IP 192.168.1.100',
            'Cache miss for key: user_session_12345',
            'HTTP request processed in 45ms',
            'Connection timeout after 30s',
            'Invalid credentials for user admin',
            'Memory usage at 85%',
            'Disk space low on /var/log',
            'Failed to connect to database',
            'SSL certificate expires in 7 days',
            'Rate limit exceeded for API key',
            'Scheduled backup completed',
            'Error parsing JSON response',
            'WebSocket connection closed unexpectedly',
            'CPU usage spike detected',
            'New user registered: user@example.com',
            'Payment transaction completed',
            'File upload failed: size limit exceeded',
            'Service health check passed'
        ];

        const statusCodes = [200, 201, 301, 400, 401, 403, 404, 500, 502, 503];

        const sampleLogs = [];
        const now = new Date();

        for (let i = 0; i < 500; i++) {
            const timestamp = new Date(now - Math.random() * 7 * 24 * 60 * 60 * 1000);
            const level = levels[Math.floor(Math.random() * levels.length)];
            const source = sources[Math.floor(Math.random() * sources.length)];
            const message = messages[Math.floor(Math.random() * messages.length)];
            const statusCode = statusCodes[Math.floor(Math.random() * statusCodes.length)];

            sampleLogs.push({
                timestamp,
                level,
                source,
                message,
                statusCode,
                host: source,
                pid: Math.floor(Math.random() * 10000),
                requestId: this.generateId()
            });
        }

        return sampleLogs.sort((a, b) => b.timestamp - a.timestamp);
    }

    generateId() {
        return Math.random().toString(36).substr(2, 9);
    }

    loadSampleLogs() {
        this.logs = this.generateSampleLogs();
        this.updateStats();
        this.search();
        this.showNotification('Загружено ' + this.logs.length + ' примеров логов');
    }

    // Search and filter logs
    search() {
        const query = document.getElementById('searchInput').value.toLowerCase();
        const levelFilter = document.getElementById('levelFilter').value;
        const sourceFilter = document.getElementById('sourceFilter').value;
        const timeRange = document.getElementById('timeRange').value;

        let filtered = [...this.logs];

        // Apply time range filter
        const now = new Date();
        switch (timeRange) {
            case '15m':
                filtered = filtered.filter(log => (now - log.timestamp) < 15 * 60 * 1000);
                break;
            case '1h':
                filtered = filtered.filter(log => (now - log.timestamp) < 60 * 60 * 1000);
                break;
            case '24h':
                filtered = filtered.filter(log => (now - log.timestamp) < 24 * 60 * 60 * 1000);
                break;
            case '7d':
                filtered = filtered.filter(log => (now - log.timestamp) < 7 * 24 * 60 * 60 * 1000);
                break;
        }

        // Apply level filter
        if (levelFilter) {
            filtered = filtered.filter(log => log.level === levelFilter);
        }

        // Apply source filter
        if (sourceFilter) {
            filtered = filtered.filter(log => log.source === sourceFilter);
        }

        // Apply search query
        if (query) {
            filtered = filtered.filter(log => {
                const searchText = `${log.message} ${log.level} ${log.source} ${log.statusCode}`.toLowerCase();

                // Support simple query syntax
                if (query.includes('and')) {
                    const terms = query.split('and').map(t => t.trim());
                    return terms.every(term => this.matchTerm(log, term, searchText));
                } else if (query.includes('or')) {
                    const terms = query.split('or').map(t => t.trim());
                    return terms.some(term => this.matchTerm(log, term, searchText));
                } else {
                    return this.matchTerm(log, query, searchText);
                }
            });
        }

        this.displayResults(filtered);
    }

    matchTerm(log, term, searchText) {
        // Check for field-specific search (e.g., level=ERROR)
        if (term.includes('=')) {
            const [field, value] = term.split('=').map(s => s.trim().replace(/"/g, ''));
            return log[field] && log[field].toString().toLowerCase() === value.toLowerCase();
        }
        return searchText.includes(term);
    }

    displayResults(logs) {
        const container = document.getElementById('resultsContainer');
        document.getElementById('resultCount').textContent = logs.length;

        if (logs.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>Ничего не найдено</p></div>';
            return;
        }

        if (this.currentView === 'table') {
            this.displayTableView(logs, container);
        } else if (this.currentView === 'raw') {
            this.displayRawView(logs, container);
        } else if (this.currentView === 'json') {
            this.displayJsonView(logs, container);
        }
    }

    displayTableView(logs, container) {
        container.innerHTML = logs.map(log => `
            <div class="log-entry ${log.level}">
                <div class="log-header">
                    <span class="log-level ${log.level}">${log.level}</span>
                    <span>${this.formatTimestamp(log.timestamp)}</span>
                    <span>Source: ${log.source}</span>
                    <span>Status: ${log.statusCode}</span>
                </div>
                <div class="log-message">${log.message}</div>
                <div class="log-meta">
                    Host: ${log.host} | PID: ${log.pid} | Request ID: ${log.requestId}
                </div>
            </div>
        `).join('');
    }

    displayRawView(logs, container) {
        const raw = logs.map(log =>
            `${this.formatTimestamp(log.timestamp)} [${log.level}] ${log.source} - ${log.message} (status=${log.statusCode}, pid=${log.pid})`
        ).join('\n');

        container.innerHTML = `<pre style="font-family: 'Courier New', monospace; line-height: 1.6;">${raw}</pre>`;
    }

    displayJsonView(logs, container) {
        const json = JSON.stringify(logs, null, 2);
        container.innerHTML = `<pre style="font-family: 'Courier New', monospace; line-height: 1.6;">${json}</pre>`;
    }

    formatTimestamp(date) {
        return date.toLocaleString('ru-RU', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    updateStats() {
        const now = new Date();
        const oneHourAgo = now - 60 * 60 * 1000;

        const recentLogs = this.logs.filter(log => log.timestamp > oneHourAgo);
        const errors = this.logs.filter(log => log.level === 'ERROR' || log.level === 'FATAL');

        document.getElementById('totalEvents').textContent = this.logs.length;
        document.getElementById('recentEvents').textContent = recentLogs.length;
        document.getElementById('errorCount').textContent = errors.length;
    }

    // Dashboard
    updateDashboard() {
        this.updateLevelChart();
        this.updateTopSources();
        this.updateTopErrors();
    }

    updateLevelChart() {
        const levelCounts = {};
        this.logs.forEach(log => {
            levelCounts[log.level] = (levelCounts[log.level] || 0) + 1;
        });

        const container = document.getElementById('levelChart').parentElement;
        const html = Object.entries(levelCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([level, count]) => {
                const percentage = (count / this.logs.length * 100).toFixed(1);
                return `
                    <div style="margin-bottom: 15px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                            <span class="log-level ${level}">${level}</span>
                            <span><strong>${count}</strong> (${percentage}%)</span>
                        </div>
                        <div style="background: #e0e0e0; height: 20px; border-radius: 10px; overflow: hidden;">
                            <div style="background: linear-gradient(90deg, #00ff88, #00cc6a); height: 100%; width: ${percentage}%; transition: width 0.3s;"></div>
                        </div>
                    </div>
                `;
            }).join('');

        document.getElementById('levelChart').outerHTML = `<div id="levelChart">${html}</div>`;
    }

    updateTopSources() {
        const sourceCounts = {};
        this.logs.forEach(log => {
            sourceCounts[log.source] = (sourceCounts[log.source] || 0) + 1;
        });

        const html = Object.entries(sourceCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([source, count]) => `
                <div class="source-item">
                    <span class="source-name">${source}</span>
                    <span class="source-count">${count}</span>
                </div>
            `).join('');

        document.getElementById('topSources').innerHTML = html;
    }

    updateTopErrors() {
        const errorLogs = this.logs.filter(log => log.level === 'ERROR' || log.level === 'FATAL');
        const errorCounts = {};

        errorLogs.forEach(log => {
            errorCounts[log.message] = (errorCounts[log.message] || 0) + 1;
        });

        const html = Object.entries(errorCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([message, count]) => `
                <div class="error-item">
                    <span class="error-text">${message.substring(0, 50)}${message.length > 50 ? '...' : ''}</span>
                    <span class="error-count">${count}</span>
                </div>
            `).join('');

        document.getElementById('topErrors').innerHTML = html || '<p style="text-align: center; color: #999;">Нет ошибок</p>';
    }

    // Real-time monitoring
    startRealtime() {
        document.getElementById('startRealtime').disabled = true;
        document.getElementById('stopRealtime').disabled = false;
        document.getElementById('realtimeStatus').textContent = 'Активно';
        document.getElementById('realtimeStatus').style.color = '#28a745';

        const container = document.getElementById('realtimeContainer');
        container.innerHTML = '';

        this.realtimeInterval = setInterval(() => {
            const log = this.generateRandomLog();
            this.logs.unshift(log);
            this.addRealtimeEntry(log);
            this.updateStats();
        }, 1000);
    }

    stopRealtime() {
        clearInterval(this.realtimeInterval);
        document.getElementById('startRealtime').disabled = false;
        document.getElementById('stopRealtime').disabled = true;
        document.getElementById('realtimeStatus').textContent = 'Остановлено';
        document.getElementById('realtimeStatus').style.color = '#dc3545';
    }

    clearRealtime() {
        document.getElementById('realtimeContainer').innerHTML = '';
    }

    generateRandomLog() {
        const levels = ['INFO', 'WARN', 'ERROR', 'DEBUG'];
        const sources = ['server-1', 'server-2', 'database', 'nginx', 'app'];
        const messages = [
            'Processing request...',
            'Query executed successfully',
            'Connection established',
            'Cache hit',
            'Request completed',
            'Warning: High memory usage',
            'Error connecting to service',
            'Timeout occurred'
        ];

        return {
            timestamp: new Date(),
            level: levels[Math.floor(Math.random() * levels.length)],
            source: sources[Math.floor(Math.random() * sources.length)],
            message: messages[Math.floor(Math.random() * messages.length)],
            statusCode: [200, 201, 400, 500][Math.floor(Math.random() * 4)],
            host: sources[Math.floor(Math.random() * sources.length)],
            pid: Math.floor(Math.random() * 10000),
            requestId: this.generateId()
        };
    }

    addRealtimeEntry(log) {
        const container = document.getElementById('realtimeContainer');
        const entry = document.createElement('div');
        entry.className = 'realtime-entry';

        const levelColors = {
            INFO: '#00ff88',
            WARN: '#ffc107',
            ERROR: '#ff4444',
            DEBUG: '#888',
            FATAL: '#ff0000'
        };

        entry.innerHTML = `
            <span class="realtime-timestamp">${this.formatTimestamp(log.timestamp)}</span>
            <span style="color: ${levelColors[log.level]}; font-weight: bold;">[${log.level}]</span>
            <span style="color: #00aaff;">${log.source}</span>
            <span>- ${log.message}</span>
        `;

        container.insertBefore(entry, container.firstChild);

        // Keep only last 100 entries
        while (container.children.length > 100) {
            container.removeChild(container.lastChild);
        }
    }

    showNotification(message) {
        // Simple notification - could be enhanced with a proper notification system
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #00ff88, #00cc6a);
            color: #000;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0, 255, 136, 0.3);
            z-index: 10000;
            font-weight: bold;
            animation: slideIn 0.3s;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize the application
const logMonitor = new LogMonitor();
