let serverPort, serverIp, serverProtocol, serverPath, origin, csrfToken, basicAuthUser, basicAuthPass, sessionId;


function pullStoredData(callback) {
    chrome.storage.sync.get(['serverIp', 'serverPort', 'serverPath', 'serverProtocol', 'csrfToken', 'basicAuthUser', 'basicAuthPass', 'sessionId'], function (data) {
        serverIp = data.serverIp || '127.0.0.1';
        serverPort = data.serverPort || 8443;
        serverPath = data.serverPath || '/';
        serverProtocol = data.serverProtocol || 'https';
        csrfToken = data.csrfToken || '';
        basicAuthUser = data.basicAuthUser || '';
        basicAuthPass = data.basicAuthPass || '';
        sessionId = data.sessionId || '';

        origin = `${serverProtocol}://${serverIp}:${serverPort}${serverPath}`;
        if (origin.endsWith('/')) {
            origin = origin.slice(0, origin.length - 1);
        }
        if (callback) callback(data);
    });
}

function isLoggedIn(callback) {
    getServerStatus(function (success, unauthorized, error, response) {
        if (callback) {
            callback(success, unauthorized, error, response);
        }
    });
}

function setOrigin(ip, port, protocol, path, callback) {
    serverIp = ip;
    serverPort = port;
    serverProtocol = protocol;
    serverPath = path;
    origin = `${serverProtocol}://${serverIp}:${serverPort}${serverPath}`;
    if (origin.endsWith('/')) {
        origin = origin.slice(0, origin.length - 1);
    }
    chrome.storage.sync.set({
        serverIp: serverIp,
        serverPort: serverPort,
        serverProtocol: serverProtocol,
        serverPath: serverPath
    }, function () {
        if (callback) callback();
    });
}

function setBasicAuth(user, pass) {
    chrome.storage.sync.set({
        basicAuthUser: user,
        basicAuthPass: pass
    });
}

function setSessionId(id, callback) {
    sessionId = id;
    chrome.storage.sync.set({
        sessionId: sessionId
    }, function () {
        if (callback) callback();
    });
}

