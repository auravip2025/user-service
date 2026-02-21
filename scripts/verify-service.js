const fetch = require('node-fetch'); // Assuming node-fetch is available or using built-in fetch in newer Node

const BASE_URL = 'http://localhost:3001/api/users';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runVerification() {
    console.log('Starting User Service Verification...');

    // 1. Create a User
    const randomId = Math.floor(Math.random() * 10000);
    const userData = {
        name: `Test User ${randomId}`,
        email: `test${randomId}@example.com`,
        password: 'password123'
    };

    console.log(`\n1. Creating User: ${userData.email}`);
    try {
        const createRes = await fetch(`${BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        if (!createRes.ok) {
            const err = await createRes.text();
            throw new Error(`Failed to create user: ${createRes.status} ${err}`);
        }

        const createdUser = await createRes.json();
        console.log('✅ User Created:', createdUser.id);

        // 2. Get the User
        console.log(`\n2. Fetching User: ${createdUser.id}`);
        const getRes = await fetch(`${BASE_URL}/${createdUser.id}`);

        if (!getRes.ok) {
            const err = await getRes.text();
            throw new Error(`Failed to get user: ${getRes.status} ${err}`);
        }

        const fetchedUser = await getRes.json();
        console.log('✅ User Fetched:', fetchedUser.email);

        if (fetchedUser.email === userData.email) {
            console.log('\n🎉 Verification SUCCESS!');
        } else {
            console.error('\n❌ Data mismatch!');
        }

    } catch (error) {
        console.error('\n❌ Verification FAILED:', error.message);
        console.log('Ensure the server is running on port 3001 and DB/Redis are connected.');
    }
}

// polyfill fetch if needed (Node 18+ has it built-in)
if (!globalThis.fetch) {
    console.log('Fetch API not found, please run with Node 18+ or install node-fetch');
} else {
    runVerification();
}
