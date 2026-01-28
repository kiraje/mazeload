importScripts('js/storage.js');

const notify = function (title, message) {
    return chrome.notifications.create('', {
        type: 'basic',
        title: title || 'MazeLoad',
        message: message || '',
        iconUrl: './images/icon.png',
    });
}

const loadToastr = function (tab, callback) {
    chrome.scripting.insertCSS({
        target: { tabId: tab.id },
        files: ['css/toastr.min.css']
    }, function () {
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['js/lib/jquery-3.5.1.min.js', 'js/lib/toastr.min.js']
        }, function () {
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: () => {
                    toastr.options = {
                        closeButton: false,
                        newestOnTop: false,
                        progressBar: false,
                        positionClass: 'toastr-top-right',
                        containerId: 'toastr-container',
                        toastClass: 'toastr',
                        iconClasses: {
                            error: 'toastr-error',
                            info: 'toastr-info',
                            success: 'toastr-success',
                            warning: 'toastr-warning'
                        },
                        iconClass: 'toastr-info',
                        titleClass: 'toastr-title',
                        messageClass: 'toastr-message',
                        closeClass: 'toastr-close-button',
                        timeOut: 8000
                    };
                }
            }, function () {
                callback();
            });
        });
    });
}

const sendToast = function (tab, type, message) {
    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (type, message) => {
            toastr.remove();
            toastr[type](message);
        },
        args: [type, message]
    });
}

const getHeaders = function () {
    const headers = {};
    if (typeof csrfToken !== 'undefined' && csrfToken) {
        headers['X-CSRFToken'] = csrfToken;
    }
    if (typeof basicAuthUser !== 'undefined' && basicAuthUser && basicAuthPass) {
        headers['Authorization'] = 'Basic ' + btoa(basicAuthUser + ':' + basicAuthPass);
    }
    return headers;
}


const downloadLink = function (info, tab) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    // 1. Check Server Status
    // Endpoint: status_server (GET)
    let statusUrl = `${origin}/api/status_server`;
    if (typeof sessionId !== 'undefined' && sessionId) statusUrl += `?session=${sessionId}`;

    fetch(statusUrl, {
        signal: controller.signal,
        method: 'GET',
        headers: getHeaders(),
        credentials: 'include'
    })
        .then(response => {
            if (response.status === 404 || response.status === 405) {
                throw new Error('Endpoint mismatch');
            }
            return response.json();
        })
        .then(json => {
            clearTimeout(timeoutId);
            if (json.hasOwnProperty('error')) {
                if (json.error === 'Forbidden' || json.error === 'Unauthorized') sendToast(tab, 'error', `Invalid credentials, make sure you are logged in`);
                else sendToast(tab, 'error', `Server unreachable`);
                return;
            }

            // 2. Check URLs
            // Endpoint: check_urls (POST)
            let checkUrl = `${origin}/api/check_urls`;
            fetch(checkUrl, {
                method: 'POST',
                headers: {
                    ...getHeaders(),
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                credentials: 'include',
                body: `urls=["${encodeURIComponent(info.linkUrl)}"]` + (typeof sessionId !== 'undefined' && sessionId ? `&session=${sessionId}` : '')
            })
                .then(response => response.json())
                .then(json => {
                    if (json.hasOwnProperty('error')) {
                        sendToast(tab, 'error', `Error checking url: ${json.error}`);
                        return;
                    }

                    // 3. Add Package
                    // Endpoint: add_package (POST)
                    const safeName = encodeURIComponent(info.linkUrl.replace(/[^a-z0-9._\-]/gi, '_'));
                    let addUrl = `${origin}/api/add_package`;

                    fetch(addUrl, {
                        method: 'POST',
                        headers: {
                            ...getHeaders(),
                            'Content-Type': 'application/x-www-form-urlencoded'
                        },
                        credentials: 'include',
                        body: `name="${safeName}"&links=["${encodeURIComponent(info.linkUrl)}"]` + (typeof sessionId !== 'undefined' && sessionId ? `&session=${sessionId}` : '')
                    })
                        .then(response => response.json())
                        .then(json => {
                            if (json.hasOwnProperty('error')) {
                                sendToast(tab, 'error', `Error requesting download: ${json.error}`);
                                return;
                            }
                            sendToast(tab, 'success', 'Download added successfully');
                        });
                });
        })
        .catch(e => {
            console.error("Download Link Error", e);
            sendToast(tab, 'error', `Server unreachable or API error`);
        });
}



const createContextMenu = () => {
    chrome.contextMenus.create({
        id: 'yape',
        title: 'Download with MazeLoad',
        contexts: ['link']
    }, () => {
        if (chrome.runtime.lastError) {
            // Ignore error if item already exists
            console.log("Context menu create error (likely exists):", chrome.runtime.lastError.message);
        }
    });
};

chrome.runtime.onInstalled.addListener(() => {
    createContextMenu();
});

chrome.runtime.onStartup.addListener(() => {
    createContextMenu();
});

chrome.runtime.onMessage.addListener(data => {
    if (data.type === 'notification') {
        notify(data.title, data.message);
    }
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if ('yape' === info.menuItemId) {
        loadToastr(tab, function () {
            pullStoredData(function () {
                sendToast(tab, 'info', 'Requesting download...');
                downloadLink(info, tab);
            });
        });
    }
});

