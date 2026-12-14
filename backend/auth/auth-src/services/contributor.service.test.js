import test from 'node:test';
import assert from 'node:assert/strict';

import { requestContributorRole } from './contributor.service.js';

function standardUser() {
    return {
        id: 7,
        email: 'user@example.com',
        username: 'user',
        role: 'user',
    };
}

test('returns already-contributor without checking the pool', async () => {
    const user = { ...standardUser(), role: 'contributor' };
    let poolCalls = 0;

    const result = await requestContributorRole(user, {
        isPoolContributor: async () => {
            poolCalls += 1;
            return true;
        },
    });

    assert.equal(result.alreadyContributor, true);
    assert.equal(result.user, user);
    assert.equal(poolCalls, 0);
});

test('rejects roles other than user or contributor', async () => {
    const user = { ...standardUser(), role: 'admin' };

    await assert.rejects(
        requestContributorRole(user, {
            isPoolContributor: async () => true,
        }),
        (error) => error.statusCode === 403
    );
});

test('rejects an ineligible pool member without updating the role', async () => {
    let updated = false;

    await assert.rejects(
        requestContributorRole(standardUser(), {
            isPoolContributor: async () => false,
            updateRole: async () => {
                updated = true;
            },
        }),
        (error) => error.statusCode === 403
    );

    assert.equal(updated, false);
});

test('returns unavailable when the pool check fails', async () => {
    await assert.rejects(
        requestContributorRole(standardUser(), {
            isPoolContributor: async () => {
                throw new Error('network failure');
            },
        }),
        (error) => error.statusCode === 503
    );
});

test('updates the role after a successful pool check', async () => {
    const user = standardUser();
    const updatedUser = { ...user, role: 'contributor' };
    let updatedId;

    const result = await requestContributorRole(user, {
        isPoolContributor: async (userId) => userId === user.id,
        updateRole: async (userId) => {
            updatedId = userId;
            return updatedUser;
        },
    });

    assert.equal(updatedId, user.id);
    assert.equal(result.alreadyContributor, false);
    assert.equal(result.user, updatedUser);
});
