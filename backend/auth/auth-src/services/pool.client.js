const POOL_TIMEOUT_MS = 2000;

function unavailable() {
    return Object.assign(new Error('Pool service is unavailable'), { status: 503 });
}

export async function isPoolContributor(userId) {
    const baseUrl = process.env.POOL_SVC_URL?.replace(/\/+$/, '');
    if (!baseUrl) {
        throw unavailable();
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), POOL_TIMEOUT_MS);

    let response;
    try {
        response = await fetch(
            `${baseUrl}/internal/v1/members/${userId}/contributor`,
            {
                headers: { Accept: 'application/json' },
                signal: controller.signal,
            }
        );
    } catch {
        throw unavailable();
    } finally {
        clearTimeout(timeout);
    }

    if (!response.ok) {
        throw unavailable();
    }

    let body;
    try {
        body = await response.json();
    } catch {
        throw unavailable();
    }

    return body?.is_contributor === true;
}
