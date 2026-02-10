// Global variables
let allLogs = [];
let filteredLogs = [];
let currentPage = 1;
const logsPerPage = 100;

// Log entry class
class LogEntry {
    constructor(timestamp, level, source, user, message, status = null) {
        this.timestamp = timestamp;
        this.level = level;
        this.source = source;
        this.user = user;
        this.message = message;
        this.status = status;
        this.id = Date.now() + Math.random();
    }

    toHTML() {
        const levelClass = this.level.toLowerCase();
        const statusText = this.status ? ` [${this.status}]` : '';

        return `
            <div class="log-entry ${levelClass}" data-id="${this.id}">
                <span class="log-timestamp">${this.timestamp}</span>
                <span class="log-level ${levelClass}">${this.level}</span>
                <span class="log-source">${this.source}</span>
                <span class="log-user">${this.user}</span>
                <span class="log-message">${this.message}${statusText}</span>
            </div>
        `;
    }

    matches(query, useRegex = false) {
        const searchText = `${this.timestamp} ${this.level} ${this.source} ${this.user} ${this.message} ${this.status || ''}`.toLowerCase();

        if (useRegex) {
            try {
                const regex = new RegExp(query, 'i');
                return regex.test(searchText);
            } catch (e) {
                return false;
            }
        }

        // Support field-specific search (e.g., "status:404", "user:admin")
        const fieldMatch = query.match(/(\w+):(.+)/);
        if (fieldMatch) {
            const [, field, value] = fieldMatch;
            const fieldValue = this[field];
            if (fieldValue) {
                return fieldValue.toString().toLowerCase().includes(value.toLowerCase());
            }
        }

        return searchText.includes(query.toLowerCase());
    }
}

// Generate sample logs
function generateSampleLogs() {
    const levels = ['INFO', 'WARNING', 'ERROR', 'CRITICAL'];
    const sources = ['web-server', 'database', 'api-gateway', 'auth-service', 'payment-service'];
    const users = ['admin', 'user123', 'guest', 'system', 'api_client'];
    const messages = [
        'Request processed successfully',
        'Database connection timeout',
        'Failed authentication attempt',
        'Payment transaction completed',
        'API rate limit exceeded',
        'Cache miss for key',
        'Session expired',
        'File not found',
        'Memory usage high',
        'Disk space low',
        'Network latency detected',
        'Configuration reloaded',
        'Backup completed',
        'Service started',
        'Service stopped',
        'Invalid input detected',
        'Permission denied',
        'Resource not available',
        'Request throttled',
        'Connection established'
    ];
    const statuses = [200, 201, 301, 400, 401, 403, 404, 500, 502, 503];

    allLogs = [];
    const now = new Date();

    // Generate 500 sample logs
    for (let i = 0; i < 500; i++) {
        const timestamp = new Date(now - Math.random() * 7 * 24 * 60 * 60 * 1000); // Last 7 days
        const level = levels[Math.floor(Math.random() * levels.length)];
        const source = sources[Math.floor(Math.random() * sources.length)];
        const user = users[Math.floor(Math.random() * users.length)];
        const message = messages[Math.floor(Math.random() * messages.length)];
        const status = Math.random() > 0.5 ? statuses[Math.floor(Math.random() * statuses.length)] : null;

        allLogs.push(new LogEntry(
            timestamp.toISOString(),
            level,
            source,
            user,
            message,
            status
        ));
    }

    // Sort by timestamp (newest first)
    allLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    filteredLogs = [...allLogs];
    displayLogs();
    updateStats();
    updateChart();
    updateTimeline();
}

// Display logs
function displayLogs() {
    const container = document.getElementById('logContainer');

    if (filteredLogs.length === 0) {
        container.innerHTML = '<div class="log-placeholder">Логи не найдены</div>';
        return;
    }

    const startIndex = (currentPage - 1) * logsPerPage;
    const endIndex = Math.min(startIndex + logsPerPage, filteredLogs.length);
    const logsToDisplay = filteredLogs.slice(startIndex, endIndex);

    container.innerHTML = logsToDisplay.map(log => log.toHTML()).join('');

    // Add pagination info
    const totalPages = Math.ceil(filteredLogs.length / logsPerPage);
    if (totalPages > 1) {
        container.innerHTML += `
            <div class="pagination">
                Страница ${currentPage} из ${totalPages}
                (показано ${startIndex + 1}-${endIndex} из ${filteredLogs.length})
            </div>
        `;
    }
}

// Search logs
function searchLogs() {
    const query = document.getElementById('searchInput').value;
    const useRegex = document.getElementById('regexMode').checked;

    if (!query) {
        filteredLogs = [...allLogs];
    } else {
        filteredLogs = allLogs.filter(log => log.matches(query, useRegex));
    }

    applyFilters();
}

// Apply filters
function applyFilters() {
    const levelFilter = document.getElementById('levelFilter').value;
    const timeFilter = document.getElementById('timeFilter').value;
    const searchQuery = document.getElementById('searchInput').value;
    const useRegex = document.getElementById('regexMode').checked;

    // Start with all logs or search results
    let logs = searchQuery
        ? allLogs.filter(log => log.matches(searchQuery, useRegex))
        : [...allLogs];

    // Apply level filter
    if (levelFilter) {
        logs = logs.filter(log => log.level === levelFilter);
    }

    // Apply time filter
    if (timeFilter !== 'all') {
        const now = new Date();
        let cutoffTime;

        switch(timeFilter) {
            case '1h':
                cutoffTime = new Date(now - 60 * 60 * 1000);
                break;
            case '24h':
                cutoffTime = new Date(now - 24 * 60 * 60 * 1000);
                break;
            case '7d':
                cutoffTime = new Date(now - 7 * 24 * 60 * 60 * 1000);
                break;
        }

        logs = logs.filter(log => new Date(log.timestamp) >= cutoffTime);
    }

    filteredLogs = logs;
    currentPage = 1;
    displayLogs();
    updateStats();
    updateChart();
    updateTimeline();
}

// Clear search
function clearSearch() {
    document.getElementById('searchInput').value = '';
    document.getElementById('levelFilter').value = '';
    document.getElementById('timeFilter').value = 'all';
    document.getElementById('regexMode').checked = false;
    filteredLogs = [...allLogs];
    currentPage = 1;
    displayLogs();
    updateStats();
    updateChart();
    updateTimeline();
}

// Update statistics
function updateStats() {
    const total = filteredLogs.length;
    const errors = filteredLogs.filter(log => log.level === 'ERROR' || log.level === 'CRITICAL').length;
    const warnings = filteredLogs.filter(log => log.level === 'WARNING').length;
    const matched = filteredLogs.length;

    document.getElementById('totalLogs').textContent = allLogs.length;
    document.getElementById('errorCount').textContent = errors;
    document.getElementById('warningCount').textContent = warnings;
    document.getElementById('matchCount').textContent = matched;
}

// Update chart
function updateChart() {
    const levelCounts = {
        'INFO': 0,
        'WARNING': 0,
        'ERROR': 0,
        'CRITICAL': 0
    };

    filteredLogs.forEach(log => {
        if (levelCounts.hasOwnProperty(log.level)) {
            levelCounts[log.level]++;
        }
    });

    const total = filteredLogs.length || 1;
    const chartContainer = document.getElementById('levelChart');

    chartContainer.innerHTML = Object.entries(levelCounts).map(([level, count]) => {
        const percentage = (count / total * 100).toFixed(1);
        return `
            <div class="chart-bar">
                <div class="chart-label">${level}</div>
                <div class="chart-bar-container">
                    <div class="chart-bar-fill ${level.toLowerCase()}" style="width: ${percentage}%"></div>
                    <span class="chart-value">${count} (${percentage}%)</span>
                </div>
            </div>
        `;
    }).join('');
}

// Update timeline
function updateTimeline() {
    const timeline = document.getElementById('timeline');

    if (filteredLogs.length === 0) {
        timeline.innerHTML = '<div class="timeline-empty">Нет данных для отображения</div>';
        return;
    }

    // Group logs by hour
    const hourlyData = {};

    filteredLogs.forEach(log => {
        const date = new Date(log.timestamp);
        const hourKey = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')} ${String(date.getHours()).padStart(2,'0')}:00`;

        if (!hourlyData[hourKey]) {
            hourlyData[hourKey] = { total: 0, errors: 0 };
        }
        hourlyData[hourKey].total++;
        if (log.level === 'ERROR' || log.level === 'CRITICAL') {
            hourlyData[hourKey].errors++;
        }
    });

    const sortedKeys = Object.keys(hourlyData).sort();
    const maxCount = Math.max(...Object.values(hourlyData).map(d => d.total));

    timeline.innerHTML = sortedKeys.slice(-24).map(key => {
        const data = hourlyData[key];
        const height = (data.total / maxCount * 100);
        const errorHeight = (data.errors / data.total * 100);

        return `
            <div class="timeline-bar" title="${key}: ${data.total} событий (${data.errors} ошибок)">
                <div class="timeline-bar-fill" style="height: ${height}%">
                    <div class="timeline-bar-error" style="height: ${errorHeight}%"></div>
                </div>
                <div class="timeline-label">${key.split(' ')[1]}</div>
            </div>
        `;
    }).join('');
}

// Export logs to CSV
function exportLogs() {
    if (filteredLogs.length === 0) {
        alert('Нет логов для экспорта');
        return;
    }

    const headers = ['Timestamp', 'Level', 'Source', 'User', 'Message', 'Status'];
    const rows = filteredLogs.map(log => [
        log.timestamp,
        log.level,
        log.source,
        log.user,
        `"${log.message}"`,
        log.status || ''
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

// Upload logs from file
function uploadLogs() {
    document.getElementById('fileInput').click();
}

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const content = e.target.result;
        parseLogs(content);
    };
    reader.readAsText(file);
}

// Parse uploaded log file
function parseLogs(content) {
    const lines = content.split('\n').filter(line => line.trim());
    allLogs = [];

    lines.forEach(line => {
        // Try to parse common log formats
        // Example: "2024-01-15 10:30:45 ERROR web-server admin Failed login attempt"
        const match = line.match(/(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})\s+(INFO|WARNING|ERROR|CRITICAL)\s+(\S+)\s+(\S+)\s+(.+)/);

        if (match) {
            const [, timestamp, level, source, user, message] = match;
            allLogs.push(new LogEntry(timestamp, level, source, user, message));
        } else {
            // If format doesn't match, create a generic entry
            allLogs.push(new LogEntry(
                new Date().toISOString(),
                'INFO',
                'uploaded',
                'user',
                line
            ));
        }
    });

    allLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    filteredLogs = [...allLogs];
    displayLogs();
    updateStats();
    updateChart();
    updateTimeline();
}

// Handle Enter key in search
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchLogs();
        }
    });
});

// Initialize with empty state
updateStats();
