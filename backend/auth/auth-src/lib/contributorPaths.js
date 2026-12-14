

const CONTRIBUTOR_ROUTES = [
    { method: 'POST', pattern: /^\/trustcircle\/create\/?$/ },
    { method: 'POST', pattern: /^\/trustcircle\/request\/?$/ },
    { method: 'POST', pattern: /^\/trustcircle\/\d+\/reject\/?$/ },
    { method: 'POST', pattern: /^\/trustcircle\/\d+\/accept\/?$/ },
    { method: 'GET', pattern: /^\/trustcircle\/requests\/\d+\/?$/ },
];


export function requiresContributor(method, originalUri) {
    if (!method || !originalUri) {
        return false;
    }

    const path = originalUri.split('?', 1)[0];
    const normalizedMethod = method.toUpperCase();

    return CONTRIBUTOR_ROUTES.some(
        (route) => route.method === normalizedMethod && route.pattern.test(path)
    );
}

