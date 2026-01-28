let xhr = null;

function addAuthHeaders(xhr) {
    // Add CSRF token if available (legacy support)
    if (typeof csrfToken !== 'undefined' && csrfToken) {
        xhr.setRequestHeader('X-CSRFToken', csrfToken);
    }
    // Add Basic Auth if available (primary for pyload-ng)
    if (typeof basicAuthUser !== 'undefined' && basicAuthUser && basicAuthPass) {
        xhr.setRequestHeader('Authorization', 'Basic ' + btoa(basicAuthUser + ':' + basicAuthPass));
    }
}

function getServerStatus(callback) {
    xhr = new XMLHttpRequest();
    xhr.withCredentials = true;

    // Endpoint: status_server (GET)
    let url = `${origin}/api/status_server`;
    if (typeof sessionId !== 'undefined' && sessionId) url += `?session=${sessionId}`;

    xhr.open('GET', url, true);
    addAuthHeaders(xhr);

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            try {
                if (xhr.status === 404) {
                    if (callback) callback(false, false, 'Server not found');
                    return;
                }
                const response = JSON.parse(xhr.responseText);
                if (xhr.status === 200) {
                    if (callback) callback(true, false, null, response);
                } else if (xhr.status === 403) {
                    if (callback) callback(false, true, 'Unauthorized', response);
                } else if (response.hasOwnProperty('error')) {
                    if (callback) callback(false, false, response.error);
                } else {
                    if (callback) callback(false, false, null, response);
                }
            } catch {
                if (callback) callback(false, false, 'Server unreachable');
            }
        }
    }
    xhr.timeout = 5000;
    xhr.ontimeout = function () {
        if (callback) callback(false, false, 'Server unreachable');
    }
    xhr.send();
}

function login(username, password, callback) {
    let xhr = new XMLHttpRequest();
    // Use standard Web Login (/login) to set cookies, as /api/login is often 404/deprecated
    xhr.withCredentials = true;
    xhr.open('POST', `${origin}/login`, true);
    xhr.setRequestHeader('Content-type', 'application/x-www-form-urlencoded');

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            // Check for Success (200 OK or 302 Redirect)
            if (xhr.status === 200 || xhr.status === 302) {
                // Save credentials for Basic Auth fallback
                setBasicAuth(username, password);

                // parsing response just in case it returns a session string
                try {
                    const response = JSON.parse(xhr.responseText);
                    if (response && typeof response === 'string' && response.length > 5) {
                        setSessionId(response);
                    }
                } catch (e) {
                    // Ignore HTML parsing errors
                }

                if (callback) callback(true);
            } else {
                if (callback) callback(false, `Login failed (Status ${xhr.status})`);
            }
        }
    }
    xhr.timeout = 5000;
    xhr.ontimeout = function () {
        if (callback) callback(false, 'Login failed, server unreachable');
    }
    xhr.send(`username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`);
}

function getStatusDownloads(callback) {
    let xhr = new XMLHttpRequest();
    xhr.withCredentials = true;

    // Endpoint: status_downloads (GET)
    let url = `${origin}/api/status_downloads`;
    if (typeof sessionId !== 'undefined' && sessionId) url += `?session=${sessionId}`;

    xhr.open('GET', url, true);
    addAuthHeaders(xhr);

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            try {
                const status = JSON.parse(xhr.responseText);
                if (callback) callback(status);
            } catch (e) {
                console.error("Parse error status_downloads", e);
            }
        }
    }
    xhr.send();
}

function getQueueData(callback) {
    let xhr = new XMLHttpRequest();
    xhr.withCredentials = true;

    // Endpoint: get_queue_data (GET)
    // Note: If this fails, user might need to check if endpoint is 'queue' or 'get_queue'
    let url = `${origin}/api/get_queue_data`;
    if (typeof sessionId !== 'undefined' && sessionId) url += `?session=${sessionId}`;

    xhr.open('GET', url, true);
    addAuthHeaders(xhr);

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            try {
                const queueData = JSON.parse(xhr.responseText);
                const urls = [];
                // Ensure queueData is array before iterating
                if (Array.isArray(queueData)) {
                    queueData.forEach(pack => {
                        if (pack.links) {
                            pack.links.forEach(link => {
                                urls.push(link.url);
                            });
                        }
                    });
                }
                if (callback) callback(urls);
            } catch (e) {
                console.error("Parse error get_queue_data", e);
            }
        }
    }
    xhr.send();
}

function getLimitSpeedStatus(callback) {
    let xhr = new XMLHttpRequest();
    xhr.withCredentials = true;

    // Endpoint: get_config_value (GET)
    let url = `${origin}/api/get_config_value?category="download"&option="limit_speed"`;
    if (typeof sessionId !== 'undefined' && sessionId) url += `&session=${sessionId}`;

    xhr.open('GET', url, true);
    addAuthHeaders(xhr);

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            try {
                // Returns string "True"/"False" or boolean? Handling both
                const resp = JSON.parse(xhr.responseText);
                const limitSpeed = String(resp).toLowerCase() === 'true';
                if (callback) callback(limitSpeed);
            } catch (e) {
                console.error("Parse error get_config_value", e);
            }
        }
    }
    xhr.send();
}

function setLimitSpeedStatus(limitSpeed, callback) {
    let xhr = new XMLHttpRequest();
    xhr.withCredentials = true;

    // Endpoint: set_config_value (POST)
    let url = `${origin}/api/set_config_value?category="download"&option="limit_speed"&value="${limitSpeed}"`;

    xhr.open('POST', url, true);
    xhr.setRequestHeader('Content-type', 'application/x-www-form-urlencoded');
    addAuthHeaders(xhr);

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            try {
                const success = JSON.parse(xhr.responseText);
                if (callback) callback(success);
            } catch (e) { }
        }
    }

    let body = "";
    if (typeof sessionId !== 'undefined' && sessionId) body = `session=${sessionId}`;
    xhr.send(body);
}

function addPackage(name, url, callback) {
    let xhr = new XMLHttpRequest();
    xhr.withCredentials = true;

    // Endpoint: add_package (POST)
    xhr.open('POST', `${origin}/api/add_package`, true);
    xhr.setRequestHeader('Content-type', 'application/x-www-form-urlencoded');
    addAuthHeaders(xhr);

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            try {
                const response = JSON.parse(xhr.responseText);
                if (response.hasOwnProperty('error')) {
                    if (callback) callback(false, response.error);
                } else {
                    if (callback) callback(true);
                }
            } catch (e) {
                if (callback) callback(false, "Parse Error");
            }
        }
    }
    const safeName = name.replace(/[^a-z0-9._\-]/gi, '_');
    let body = `name="${encodeURIComponent(safeName)}"&links=["${encodeURIComponent(url)}"]`;
    if (typeof sessionId !== 'undefined' && sessionId) body += `&session=${sessionId}`;
    xhr.send(body);
}

function checkURL(url, callback) {
    let xhr = new XMLHttpRequest();
    xhr.withCredentials = true;

    // Endpoint: check_urls (POST)
    xhr.open('POST', `${origin}/api/check_urls`, true);
    xhr.setRequestHeader('Content-type', 'application/x-www-form-urlencoded');
    addAuthHeaders(xhr);

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            try {
                const response = JSON.parse(xhr.responseText);
                if (callback) callback(!response.hasOwnProperty('BasePlugin') && !response.hasOwnProperty('error'));
            } catch (e) { }
        }
    }
    let body = `urls=["${encodeURIComponent(url)}"]`;
    if (typeof sessionId !== 'undefined' && sessionId) body += `&session=${sessionId}`;
    xhr.send(body);
}
